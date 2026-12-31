/**
 * The pictures of a page (doc-engines round): every image a page's content draws, XObject or inline, at page level
 * or inside form XObjects (followed as deep as the text scan follows them), with where it lands in visual page
 * points; and in-place changes to one draw: remove it, draw the same image somewhere else, or draw another picture
 * in its place.
 *
 * Changes go through the text engine's rewriter (remove-text.ts): the page gets a NEW content stream and every form
 * on the way a NEW copy that only this drawing uses, so a stream or resource dictionary shared with anything else is
 * never changed, and what nothing uses any more leaves the file. A moved picture is the same XObject (bytes, colour
 * space, soft mask and filters untouched), drawn at the same point of the content in the same graphics state, with
 * one extra `cm` inside its own q … Q. When its clip would cut it at the new place, it is drawn at the end of the
 * page content instead ("raised"). All or nothing: the page is interpreted again, every glyph (by the rewriter) and
 * every image draw (here) must be exactly where the change says, else the file is put back as it was.
 */
import {
  PDFArray,
  PDFBool,
  PDFDict,
  PDFName,
  PDFNumber,
  PDFRef,
  PDFStream,
  type PDFDocument,
  type PDFObject,
  type PDFPage,
} from 'pdf-lib';
import {
  mul,
  tokenizeContent,
  type Matrix,
  type Operand,
  type PdfDictToken,
  type TextShow,
} from './content-stream';
import { toUserSpace, toVisualTopLeft, visualBox, type VisualBox } from './geometry';
import { pageContentBytes, scanPageText, streamBytes } from './pdf-fonts';
import { decodable, dictAt, KEPT, pdfName, referenced, rewriter, sweep } from './remove-text';

/** A box in visual page points (top-left origin, after /Rotate and the crop box). */
interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type Pt = [number, number];

export interface PageImage {
  /** Position of this draw among the page's image draws, in drawing order (forms followed like the text scan). */
  index: number;
  /** Resource name and, for an indirect XObject, its reference ("12 0 R"); null for an inline image. */
  name: string | null;
  ref: string | null;
  kind: 'xobject' | 'inline';
  /**
   * Where the picture lands, in visual page points: its corners (top-left, top-right, bottom-right, bottom-left of
   * the picture as it is stored), their bounding box, and the turn in clockwise degrees (the picture's "up" against
   * the page's). For pattern and Type 3 pictures the position is not tracked: the page itself.
   */
  quad: [Pt, Pt, Pt, Pt];
  box: Box;
  rotation: number;
  /** The picture's own box before the turn (turned about its centre): what `place` takes back unchanged. */
  frame: Box;
  /** Mirrored or sheared draws cannot be shown as a plain turned box. */
  flipped: boolean;
  skewed: boolean;
  pixelWidth: number;
  pixelHeight: number;
  /** A stencil mask (ImageMask true) painted in the fill colour. */
  stencil: boolean;
  /** Share of the page the draw covers (0–1): a draw near 1 on a page with no text is the scan itself. */
  coverage: number;
  /** Drawn through a form XObject, and whether a form on the way is drawn again here or used by anything else. */
  inForm: boolean;
  formShared: boolean;
  /** A clip cuts it where it is drawn (a clip that is not a rectangle counts, whatever it covers). */
  clipped: boolean;
  /** What draws it: the page content, an annotation's appearance, a tiling pattern or a Type 3 glyph. */
  where: Where;
  /**
   * Where the page content paints it: the byte offset of its operator, or of the form draw that leads to it. A
   * shape painted later lies over it (PageShape.at). Null for what the page content does not paint.
   */
  at: number | null;
  /** Why this draw cannot be changed in place, or null. */
  issue: string | null;
}

type Where = 'page' | 'annotation' | 'pattern' | 'type3';

export type ImageChange =
  | { index: number; action: 'remove' }
  | { index: number; action: 'place'; box: Box; rotation?: number }
  | {
      index: number;
      action: 'replace';
      bytes: Uint8Array;
      mime: 'image/png' | 'image/jpeg';
      box?: Box;
      rotation?: number;
    };

export interface ImageChangeResult {
  ok: boolean;
  /** Draws that had to be redrawn on top of the page instead of in place. */
  raised: number[];
  /** Why it was refused, when !ok. */
  reason?: string;
}

/** Why a picture cannot be changed in place (user-facing). */
export const IMAGE_ISSUE = {
  page: KEPT.page,
  annotation: 'This picture belongs to an annotation, not to the page content.',
  pattern: 'This picture is part of a repeating pattern fill.',
  type3: 'This picture is a character of a Type 3 font.',
  flat: 'This picture has no area on the page.',
} as const;

/** Why a change was refused (user-facing). */
export const IMAGE_REFUSED = {
  index: 'This picture was not found on the page.',
  twice: 'A picture can only be changed once in one save.',
  box: 'The new place of the picture is not a valid box.',
  image: 'The new picture could not be read.',
  raise:
    'This picture is clipped, and outside its clip it would lose part of how it is drawn, so it was not moved there.',
  check: 'Changing it would have moved other content, so the page was left as it was.',
} as const;

// ---------------------------------------------------------------------------------------------- the page's draws

/** A clip in default user space: a rectangle's four corners (any parallelogram), or null for any other shape. */
type Clip = Pt[] | null;

/** A content stream the page draws: the page content (key '') or one drawing of a form. */
interface Stream {
  /** remove-text's chain key: the byte offsets of the `Do` operators that lead here. */
  key: string;
  /** The same path by the position of each form `Do` among its stream's form draws: it survives a rewrite. */
  ord: string;
  path: string[];
  chain: number[];
  holder: PDFStream | null;
  ref: PDFRef | null;
  /** Where its names are looked up, and whether that is its own dictionary (not its parent's). */
  resources: PDFDict | undefined;
  own: boolean;
}

interface Draw {
  where: Where;
  kind: 'xobject' | 'inline';
  name: string | null;
  ref: PDFRef | null;
  object: PDFStream | null;
  /** An inline image's operator bytes (BI … EI). */
  bytes: Uint8Array | null;
  stream: Stream | null;
  start: number;
  end: number;
  /** Null when the position is not tracked (pattern and Type 3 pictures). */
  ctm: Matrix | null;
  clips: Clip[];
  /** An ExtGState is in force (opacity, blend mode, soft mask). */
  gs: boolean;
  /** The fill colour as a device colour operator ("1 0 0 rg"), null for any other colour. */
  fill: string | null;
  /** An inline image whose colour space is a resource name. */
  named: boolean;
  forms: PDFRef[];
  /** The `cm` right before the draw when a Q right after it ends its effect: rewritten to move the draw exactly. */
  cm: OwnCm | null;
  pixelWidth: number;
  pixelHeight: number;
  stencil: boolean;
}

/** A `cm` operator's byte range and the CTM before it. */
interface OwnCm {
  start: number;
  end: number;
  before: Matrix;
}

interface Graphics {
  draws: Draw[];
  streams: Map<string, Stream>;
  /** Every name a `Do` of the page draws (any stream). */
  uses: Set<string>;
  /** Every XObject resource name of the dictionaries seen. */
  names: Set<string>;
  /** Some page content could not be followed (too deep, undecodable, over the operator budget). */
  unread: boolean;
  /** The page content's own q depth when it ends, an unmatched Q, a text object left open. */
  root: { depth: number; underflow: boolean; textOpen: boolean };
}

interface State {
  ctm: Matrix;
  clips: Clip[];
  gs: boolean;
  fill: string | null;
  tr: number;
}

const IDENTITY: Matrix = [1, 0, 0, 1, 0, 0];
/** Form nesting followed: interpretContent's default, so exactly the forms the text scan (and its check) sees. */
const MAX_DEPTH = 3;
const MAX_STACK = 256;
const DEVICE = new Set(['DeviceGray', 'DeviceRGB', 'DeviceCMYK', 'G', 'RGB', 'CMYK']);
const N = (key: string) => PDFName.of(key);

export const at = (m: readonly number[], x: number, y: number): Pt => [
  x * m[0] + y * m[2] + m[4],
  x * m[1] + y * m[3] + m[5],
];
const rect = (m: readonly number[], x: number, y: number, w: number, h: number): Pt[] => [
  at(m, x, y),
  at(m, x + w, y),
  at(m, x + w, y + h),
  at(m, x, y + h),
];

export function invert(m: Matrix): Matrix | null {
  const det = m[0] * m[3] - m[1] * m[2];
  if (!(Math.abs(det) > 1e-12)) return null;
  return [
    m[3] / det,
    -m[1] / det,
    -m[2] / det,
    m[0] / det,
    (m[2] * m[5] - m[3] * m[4]) / det,
    (m[1] * m[4] - m[0] * m[5]) / det,
  ];
}

/** A number as written in content, to 15 significant digits: a moved picture lands where it is asked to. */
export const fmt = (n: number) => {
  if (!(Math.abs(n) >= 1e-12)) return '0';
  const digits = Math.min(20, Math.max(0, 15 - Math.ceil(Math.log10(Math.abs(n)))));
  const s = n.toFixed(digits);
  return s.includes('.') ? s.replace(/\.?0+$/, '') : s;
};
const matrix = (m: readonly number[]) => m.map(fmt).join(' ');

const numbers = (args: Operand[], n: number): number[] | null => {
  if (args.length < n) return null;
  const v = args.slice(-n);
  return v.every((x) => typeof x === 'number' && Number.isFinite(x)) ? (v as number[]) : null;
};
const nameArg = (v: Operand | undefined): string | null =>
  v && typeof v === 'object' && !Array.isArray(v) && v.type === 'name' ? v.name : null;

function look(doc: PDFDocument, v: PDFObject | undefined): PDFObject | undefined {
  try {
    return v instanceof PDFRef ? doc.context.lookup(v) : v;
  } catch {
    return undefined;
  }
}
const get = (doc: PDFDocument, dict: PDFDict, key: string) => look(doc, dict.get(N(key)));
const nameOf = (v: PDFObject | undefined) => (v instanceof PDFName ? v.decodeText() : undefined);
const numberOf = (v: PDFObject | undefined) => (v instanceof PDFNumber ? v.asNumber() : undefined);
function numberArray(doc: PDFDocument, dict: PDFDict, key: string, n: number): number[] | null {
  const a = get(doc, dict, key);
  if (!(a instanceof PDFArray) || a.size() !== n) return null;
  const out = a.asArray().map((x) => numberOf(look(doc, x)));
  return out.every((x) => x !== undefined && Number.isFinite(x)) ? (out as number[]) : null;
}

function imageInfo(doc: PDFDocument, dict: PDFDict) {
  const mask = get(doc, dict, 'ImageMask');
  return {
    pixelWidth: numberOf(get(doc, dict, 'Width')) ?? 0,
    pixelHeight: numberOf(get(doc, dict, 'Height')) ?? 0,
    stencil: mask instanceof PDFBool && mask.asBoolean(),
  };
}

/** Every image draw of a page, in drawing order: its content (forms followed), annotations, patterns, Type 3. */
function scanGraphics(doc: PDFDocument, page: PDFPage): Graphics {
  const out: Graphics = {
    draws: [],
    streams: new Map(),
    uses: new Set(),
    names: new Set(),
    unread: false,
    root: { depth: 0, underflow: false, textOpen: false },
  };
  let budget = 2_000_000;
  const seen = new Set<PDFDict>();
  const note = (res: PDFDict | undefined) => {
    if (!res || seen.has(res)) return;
    seen.add(res);
    for (const key of dictAt(res, 'XObject')?.keys() ?? []) out.names.add(key.decodeText());
  };

  const run = (
    bytes: Uint8Array,
    stream: Stream | null,
    where: Where,
    resources: PDFDict | undefined,
    start: State,
    forms: PDFRef[],
  ) => {
    const { ops, truncated } = tokenizeContent(bytes, { maxOps: Math.max(0, budget) });
    budget -= ops.length;
    if (truncated && where === 'page') out.unread = true;
    note(resources);
    const path = stream?.path ?? [];
    const chain = stream?.chain ?? [];
    let st: State = { ...start };
    const stack: State[] = [];
    let overflow = 0;
    let underflow = false;
    let rects: Pt[][] = [];
    let other = false;
    let clip = false;
    let text = false;
    let textClip = false;
    let formCount = 0;
    let index = 0;
    let lastCm: (OwnCm & { index: number }) | null = null;
    const draw = (d: Pick<Draw, 'kind' | 'name' | 'ref' | 'object' | 'bytes' | 'start' | 'end' | 'named'>) =>
      out.draws.push({
        ...d,
        // `… cm <draw> Q`: that cm places this draw alone.
        cm:
          lastCm && lastCm.index === index - 1 && ops[index + 1]?.op === 'Q' && stack.length > 0 && !overflow
            ? { start: lastCm.start, end: lastCm.end, before: lastCm.before }
            : null,
        ...(d.object ? imageInfo(doc, d.object.dict) : { pixelWidth: 0, pixelHeight: 0, stencil: false }),
        where,
        stream,
        ctm: st.ctm,
        clips: st.clips,
        gs: st.gs,
        fill: st.fill,
        forms,
      });

    for (const [i, { op, args, start: s, end: e }] of ops.entries()) {
      index = i;
      switch (op) {
        case 'q':
          if (stack.length < MAX_STACK) stack.push({ ...st });
          else overflow++;
          break;
        case 'Q':
          if (overflow > 0) overflow--;
          else if (stack.length) st = stack.pop()!;
          else underflow = true;
          break;
        case 'cm': {
          const m = numbers(args, 6);
          if (m) {
            lastCm = { start: s, end: e, before: st.ctm, index: i };
            st.ctm = mul(m, st.ctm);
          }
          break;
        }
        case 'gs':
          st.gs = true;
          break;
        case 'g':
        case 'rg':
        case 'k': {
          const v = numbers(args, op === 'g' ? 1 : op === 'rg' ? 3 : 4);
          if (v) st.fill = `${v.map(fmt).join(' ')} ${op}`;
          break;
        }
        case 'cs':
        case 'sc':
        case 'scn':
          st.fill = null;
          break;
        case 'Tr': {
          const v = numbers(args, 1);
          if (v) st.tr = v[0];
          break;
        }
        case 'BT':
          text = true;
          textClip = false;
          break;
        case 'ET':
          if (textClip) st.clips = [...st.clips, null];
          text = textClip = false;
          break;
        case 'Tj':
        case 'TJ':
        case "'":
        case '"':
          if (st.tr >= 4) textClip = true;
          break;
        case 're': {
          const v = numbers(args, 4);
          if (v) rects.push(rect(st.ctm, v[0], v[1], v[2], v[3]));
          else other = true;
          break;
        }
        case 'm':
        case 'l':
        case 'c':
        case 'v':
        case 'y':
        case 'h':
          other = true;
          break;
        case 'W':
        case 'W*':
          clip = true;
          break;
        case 'n':
        case 'f':
        case 'F':
        case 'f*':
        case 'S':
        case 's':
        case 'B':
        case 'B*':
        case 'b':
        case 'b*':
          if (clip) st.clips = [...st.clips, rects.length === 1 && !other ? rects[0] : null];
          rects = [];
          other = clip = false;
          break;
        case 'BI': {
          const dict = args[0] as PdfDictToken | undefined;
          const entry = (a: string, b: string) => dict?.entries.get(a) ?? dict?.entries.get(b);
          const cs = entry('CS', 'ColorSpace');
          const csName = nameArg(cs);
          const size = (v: Operand | undefined) => (typeof v === 'number' ? v : 0);
          draw({
            kind: 'inline',
            name: null,
            ref: null,
            object: null,
            bytes: bytes.slice(s, e),
            start: s,
            end: e,
            named: Array.isArray(cs) || (csName !== null && !DEVICE.has(csName)),
          });
          const d = out.draws[out.draws.length - 1];
          d.pixelWidth = size(entry('W', 'Width'));
          d.pixelHeight = size(entry('H', 'Height'));
          d.stencil = entry('IM', 'ImageMask') === true;
          break;
        }
        case 'Do': {
          const name = nameArg(args[args.length - 1]);
          if (name === null) break;
          out.uses.add(name);
          let raw: PDFObject | undefined;
          try {
            raw = dictAt(resources, 'XObject')?.get(N(name));
          } catch {
            raw = undefined;
          }
          const value = look(doc, raw);
          if (!(value instanceof PDFStream)) break;
          const subtype = nameOf(get(doc, value.dict, 'Subtype'));
          const ref = raw instanceof PDFRef ? raw : null;
          if (subtype === 'Image') {
            draw({ kind: 'xobject', name, ref, object: value, bytes: null, start: s, end: e, named: false });
            break;
          }
          if (subtype !== 'Form') break;
          const ord = `${stream?.ord ?? ''}/${formCount++}`;
          const content = path.length < MAX_DEPTH ? streamBytes(value) : null;
          if (!content) {
            if (where === 'page') out.unread = true;
            break;
          }
          const own = dictAt(value.dict, 'Resources');
          const childChain = [...chain, s];
          const child: Stream | null = stream && {
            key: childChain.join('/'),
            ord,
            path: [...path, name],
            chain: childChain,
            holder: value,
            ref,
            resources: own ?? resources,
            own: !!own,
          };
          if (child) out.streams.set(child.key, child);
          const ctm = mul(numberArray(doc, value.dict, 'Matrix', 6) ?? IDENTITY, st.ctm);
          const bbox = numberArray(doc, value.dict, 'BBox', 4);
          const clips = bbox
            ? [...st.clips, rect(ctm, bbox[0], bbox[1], bbox[2] - bbox[0], bbox[3] - bbox[1])]
            : st.clips;
          run(
            content,
            child ?? { ...emptyStream, path: [...path, name], chain: childChain },
            where,
            own ?? resources,
            { ...st, ctm, clips },
            ref ? [...forms, ref] : forms,
          );
          break;
        }
      }
    }
    return { depth: stack.length + overflow, underflow, textOpen: text };
  };

  let resources: PDFDict | undefined;
  try {
    resources = page.node.Resources();
  } catch {
    resources = undefined;
  }
  const root: Stream = { ...emptyStream, resources, own: true };
  out.streams.set('', root);
  const initial: State = { ctm: IDENTITY, clips: [], gs: false, fill: '0 g', tr: 0 };
  out.root = run(pageContentBytes(page), root, 'page', resources, initial, []);

  // Annotation appearances: the BBox (through Matrix) fitted to the Rect (ISO 32000-1, 12.5.5).
  let annots: PDFArray | undefined;
  try {
    annots = page.node.Annots();
  } catch {
    annots = undefined;
  }
  for (const item of annots?.asArray() ?? []) {
    try {
      const annot = look(doc, item);
      if (!(annot instanceof PDFDict)) continue;
      const ap = get(doc, annot, 'AP');
      let normal = ap instanceof PDFDict ? get(doc, ap, 'N') : undefined;
      if (normal instanceof PDFDict) {
        const state = get(doc, annot, 'AS');
        normal = state instanceof PDFName ? look(doc, normal.get(state)) : undefined;
      }
      if (!(normal instanceof PDFStream)) continue;
      const content = streamBytes(normal);
      const r = numberArray(doc, annot, 'Rect', 4);
      const bbox = numberArray(doc, normal.dict, 'BBox', 4);
      if (!content || !r || !bbox) continue;
      const m = numberArray(doc, normal.dict, 'Matrix', 6) ?? IDENTITY;
      const corners = rect(m, bbox[0], bbox[1], bbox[2] - bbox[0], bbox[3] - bbox[1]);
      const xs = corners.map((p) => p[0]);
      const ys = corners.map((p) => p[1]);
      const [x0, y0, x1, y1] = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
      if (!(x1 > x0 && y1 > y0)) continue;
      const sx = Math.abs(r[2] - r[0]) / (x1 - x0);
      const sy = Math.abs(r[3] - r[1]) / (y1 - y0);
      const fit: Matrix = [sx, 0, 0, sy, Math.min(r[0], r[2]) - x0 * sx, Math.min(r[1], r[3]) - y0 * sy];
      run(
        content,
        null,
        'annotation',
        dictAt(normal.dict, 'Resources'),
        { ...initial, ctm: mul(m, fit) },
        [],
      );
    } catch {
      // An unreadable annotation draws nothing we could list.
    }
  }

  // Tiling patterns and Type 3 glyphs of every resource dictionary seen: listed (they cannot be changed), not placed.
  const done = new Set<PDFObject>();
  const count = (holder: PDFStream, res: PDFDict | undefined, where: Where) => {
    if (done.has(holder)) return;
    done.add(holder);
    const bytes = streamBytes(holder);
    if (!bytes) return;
    for (const { op, args, start, end } of tokenizeContent(bytes, { maxOps: 100_000 }).ops) {
      let object: PDFStream | null = null;
      let ref: PDFRef | null = null;
      let name: string | null = null;
      if (op === 'Do') {
        name = nameArg(args[args.length - 1]);
        const raw = name === null ? undefined : dictAt(res, 'XObject')?.get(N(name));
        const value = look(doc, raw);
        if (!(value instanceof PDFStream) || nameOf(get(doc, value.dict, 'Subtype')) !== 'Image') continue;
        object = value;
        ref = raw instanceof PDFRef ? raw : null;
      } else if (op !== 'BI') continue;
      out.draws.push({
        where,
        kind: object ? 'xobject' : 'inline',
        name,
        ref,
        object,
        bytes: object ? null : bytes.slice(start, end),
        stream: null,
        start,
        end,
        ctm: null,
        clips: [],
        gs: false,
        fill: null,
        named: false,
        forms: [],
        cm: null,
        ...(object ? imageInfo(doc, object.dict) : { pixelWidth: 0, pixelHeight: 0, stencil: false }),
      });
    }
  };
  for (const res of [...seen]) {
    try {
      for (const [, raw] of dictAt(res, 'Pattern')?.entries() ?? []) {
        const p = look(doc, raw);
        if (p instanceof PDFStream && numberOf(get(doc, p.dict, 'PatternType')) === 1)
          count(p, dictAt(p.dict, 'Resources'), 'pattern');
      }
      for (const [, raw] of dictAt(res, 'Font')?.entries() ?? []) {
        const font = look(doc, raw);
        if (!(font instanceof PDFDict) || nameOf(get(doc, font, 'Subtype')) !== 'Type3') continue;
        for (const [, proc] of dictAt(font, 'CharProcs')?.entries() ?? []) {
          const glyph = look(doc, proc);
          if (glyph instanceof PDFStream) count(glyph, dictAt(font, 'Resources') ?? res, 'type3');
        }
      }
    } catch {
      // A damaged pattern or font dictionary holds nothing we could list.
    }
  }
  return out;
}

const emptyStream: Stream = {
  key: '',
  ord: '',
  path: [],
  chain: [],
  holder: null,
  ref: null,
  resources: undefined,
  own: false,
};

// ---------------------------------------------------------------------------------------------- describing

/** Whether every point lies inside the convex quad (either orientation), to 1e-6 pt. */
export function inside(points: readonly Pt[], quad: readonly Pt[]): boolean {
  const d: number[] = [];
  for (let i = 0; i < quad.length; i++) {
    const [a, b] = [quad[i], quad[(i + 1) % quad.length]];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (!(len > 0)) return false;
    for (const p of points) d.push(((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / len);
  }
  return d.every((v) => v >= -1e-6) || d.every((v) => v <= 1e-6);
}

/** Area of a polygon cut to the rectangle [0, w] × [0, h] (Sutherland–Hodgman). */
function areaWithin(poly: readonly Pt[], w: number, h: number): number {
  let pts: Pt[] = [...poly];
  for (const f of [(p: Pt) => p[0], (p: Pt) => w - p[0], (p: Pt) => p[1], (p: Pt) => h - p[1]]) {
    const next: Pt[] = [];
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % pts.length];
      const [fp, fq] = [f(p), f(q)];
      if (fp >= 0) next.push(p);
      if (fp >= 0 !== fq >= 0) {
        const t = fp / (fp - fq);
        next.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]);
      }
    });
    pts = next;
    if (!pts.length) return 0;
  }
  let sum = 0;
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % pts.length];
    sum += p[0] * q[1] - q[0] * p[1];
  });
  return Math.abs(sum) / 2;
}

const clean = (v: number) => (Math.abs(v) < 1e-9 ? 0 : Math.round(v * 1e9) / 1e9);

function describe(doc: PDFDocument, page: PDFPage, g: Graphics, unread: boolean): PageImage[] {
  const box = visualBox(page);
  const [W, H] = [box.visualWidth, box.visualHeight];
  const vis = (p: Pt): Pt => {
    const v = toVisualTopLeft(box, p[0], p[1]);
    return [v.x, v.y];
  };
  // Shared forms: drawn twice here, or referred to by anything but this page and its own resources and forms.
  const drawings = new Map<PDFRef, number>();
  const own = new Set<PDFRef>([page.ref]);
  const keep = (v: PDFObject | undefined) => {
    if (v instanceof PDFRef) own.add(v);
  };
  keep(page.node.get(N('Resources')));
  for (const s of g.streams.values()) {
    if (s.ref) drawings.set(s.ref, (drawings.get(s.ref) ?? 0) + 1);
    if (s.ref) own.add(s.ref);
    if (s.holder) keep(s.holder.dict.get(N('Resources')));
    if (s.resources) keep(s.resources.get(N('XObject')));
  }
  const shared = new Map<PDFRef, boolean>();
  const isShared = (ref: PDFRef) => {
    if (!shared.has(ref)) shared.set(ref, (drawings.get(ref) ?? 0) > 1 || referenced(doc, ref, own));
    return shared.get(ref)!;
  };

  return g.draws.map((d, index): PageImage => {
    const corners = (
      d.ctm
        ? [at(d.ctm, 0, 1), at(d.ctm, 1, 1), at(d.ctm, 1, 0), at(d.ctm, 0, 0)].map(vis)
        : [
            [0, 0],
            [W, 0],
            [W, H],
            [0, H],
          ]
    ).map(([x, y]) => [clean(x), clean(y)] as Pt) as [Pt, Pt, Pt, Pt];
    const [tl, tr, , bl] = corners;
    const u: Pt = [tr[0] - tl[0], tr[1] - tl[1]];
    const v: Pt = [bl[0] - tl[0], bl[1] - tl[1]];
    const [lu, lv] = [Math.hypot(...u), Math.hypot(...v)];
    const cross = u[0] * v[1] - u[1] * v[0];
    const xs = corners.map((p) => p[0]);
    const ys = corners.map((p) => p[1]);
    const [cx, cy] = [xs.reduce((a, b) => a + b) / 4, ys.reduce((a, b) => a + b) / 4];
    const turn = lv > 0 ? (((Math.atan2(v[1], v[0]) * 180) / Math.PI - 90) % 360) + 360 : 0;
    const rotation = clean(turn % 360) % 360;
    const user = d.ctm ? [at(d.ctm, 0, 0), at(d.ctm, 1, 0), at(d.ctm, 1, 1), at(d.ctm, 0, 1)] : [];
    return {
      index,
      name: d.name,
      ref: d.ref ? d.ref.toString() : null,
      kind: d.kind,
      quad: corners,
      box: {
        x: Math.min(...xs),
        y: Math.min(...ys),
        w: clean(Math.max(...xs) - Math.min(...xs)),
        h: clean(Math.max(...ys) - Math.min(...ys)),
      },
      rotation,
      frame: { x: clean(cx - lu / 2), y: clean(cy - lv / 2), w: clean(lu), h: clean(lv) },
      flipped: cross < 0,
      skewed: lu > 0 && lv > 0 && Math.abs(u[0] * v[0] + u[1] * v[1]) > 1e-6 * lu * lv,
      pixelWidth: d.pixelWidth,
      pixelHeight: d.pixelHeight,
      stencil: d.stencil,
      coverage: W > 0 && H > 0 ? Math.min(1, areaWithin(corners, W, H) / (W * H)) : 0,
      inForm: d.forms.length > 0,
      formShared: d.forms.some(isShared),
      clipped: d.clips.some((c) => !c || !inside(user, c)),
      where: d.where,
      at: d.where === 'page' ? (d.stream?.chain[0] ?? d.start) : null,
      issue:
        d.where !== 'page'
          ? IMAGE_ISSUE[d.where]
          : unread
            ? IMAGE_ISSUE.page
            : !d.ctm || !invert(d.ctm)
              ? IMAGE_ISSUE.flat
              : null,
    };
  });
}

/** Every image a page draws, in drawing order (see PageImage). Never throws for bad content. */
export function pageImages(doc: PDFDocument, pageIndex: number): PageImage[] {
  const page = doc.getPage(pageIndex);
  const g = scanGraphics(doc, page);
  return describe(doc, page, g, g.unread || !decodable(page));
}

// ---------------------------------------------------------------------------------------------- changing

/** The matrix taking the unit square to a picture in `frame` turned by `rotation` (visual), mirrored with `flip`. */
function targetMatrix(box: VisualBox, frame: Box, rotation: number, flip: boolean): Matrix {
  const r = (rotation * Math.PI) / 180;
  const snap = (v: number) => (Math.abs(v) < 1e-12 ? 0 : v);
  const [cos, sin] = [snap(Math.cos(r)), snap(Math.sin(r))];
  const [cx, cy] = [frame.x + frame.w / 2, frame.y + frame.h / 2];
  const sx = flip ? -1 : 1;
  const point = (dx: number, dy: number): Pt => {
    const u = toUserSpace(box, cx + dx * cos - dy * sin, box.visualHeight - (cy + dx * sin + dy * cos));
    return [u.x, u.y];
  };
  const tl = point((-sx * frame.w) / 2, -frame.h / 2);
  const tr = point((sx * frame.w) / 2, -frame.h / 2);
  const bl = point((-sx * frame.w) / 2, frame.h / 2);
  return [tr[0] - tl[0], tr[1] - tl[1], tl[0] - bl[0], tl[1] - bl[1], bl[0], bl[1]];
}

/** What a page-content draw must be after the change: the same picture (object or inline bytes), CTM and clips. */
interface Expect {
  id: PDFStream | Uint8Array;
  ctm: Matrix;
  clips: Clip[];
}

const close = (a: number, b: number) => Math.abs(a - b) <= 1e-6 * (1 + Math.abs(a) + Math.abs(b));
const sameBytes = (a: Uint8Array | null, b: Uint8Array) =>
  !!a && a.length === b.length && a.every((v, i) => v === b[i]);
function matches(d: Draw, e: Expect): boolean {
  const id = e.id instanceof Uint8Array ? sameBytes(d.bytes, e.id) : d.object === e.id;
  return (
    id &&
    !!d.ctm &&
    d.ctm.every((v, i) => close(v, e.ctm[i])) &&
    d.clips.length === e.clips.length &&
    d.clips.every((c, i) => {
      const x = e.clips[i];
      return c === null || x === null
        ? c === x
        : c.every((p, k) => close(p[0], x[k][0]) && close(p[1], x[k][1]));
    })
  );
}

const ascii = (bytes: Uint8Array) => bytes.every((b) => b < 0x80);

/**
 * Remove, move or replace image draws of a page in its own content (see the file comment). All or nothing: on any
 * doubt the page and the file stay exactly as they were and `ok` is false with the reason. Never throws for bad
 * content.
 */
export async function changeImages(
  doc: PDFDocument,
  pageIndex: number,
  changes: readonly ImageChange[],
): Promise<ImageChangeResult> {
  const refuse = (reason: string): ImageChangeResult => ({ ok: false, raised: [], reason });
  if (!changes.length) return { ok: true, raised: [] };
  let page: PDFPage;
  try {
    page = doc.getPage(pageIndex);
  } catch {
    return refuse(IMAGE_REFUSED.index);
  }
  if (!decodable(page)) return refuse(IMAGE_ISSUE.page);
  const g = scanGraphics(doc, page);
  let text: ReturnType<typeof scanPageText>;
  try {
    text = scanPageText(page);
  } catch {
    return refuse(IMAGE_ISSUE.page);
  }
  if (g.unread || text.truncated || text.xobjects.some((x) => x.kind === 'form' && !x.expanded))
    return refuse(IMAGE_ISSUE.page);
  const images = describe(doc, page, g, false);
  const indices = new Set<number>();
  for (const c of changes) {
    const image = images[c.index];
    if (!image || !Number.isInteger(c.index)) return refuse(IMAGE_REFUSED.index);
    if (image.issue) return refuse(image.issue);
    if (indices.has(c.index)) return refuse(IMAGE_REFUSED.twice);
    indices.add(c.index);
    if (c.action === 'remove') continue;
    const b = c.box;
    if (c.action === 'place' && !b) return refuse(IMAGE_REFUSED.box);
    if (b && ![b.x, b.y, b.w, b.h].every(Number.isFinite)) return refuse(IMAGE_REFUSED.box);
    if (b && !(b.w > 0 && b.h > 0)) return refuse(IMAGE_REFUSED.box);
    if (c.rotation !== undefined && !Number.isFinite(c.rotation)) return refuse(IMAGE_REFUSED.box);
  }

  const snapshot = new Map(doc.context.enumerateIndirectObjects());
  const oldContents = page.node.get(N('Contents'));
  const oldResources = page.node.get(N('Resources'));
  const restore = () => {
    for (const [ref] of [...doc.context.enumerateIndirectObjects()])
      if (!snapshot.has(ref)) doc.context.delete(ref);
    for (const [ref, object] of snapshot) doc.context.assign(ref, object);
    if (oldContents) page.node.set(N('Contents'), oldContents);
    else page.node.delete(N('Contents'));
    if (oldResources) page.node.set(N('Resources'), oldResources);
    else page.node.delete(N('Resources'));
  };
  try {
    const result = await rewrite(doc, page, g, text, images, changes, snapshot);
    if (typeof result === 'string') {
      restore();
      return refuse(result);
    }
    return result;
  } catch {
    restore();
    return refuse(IMAGE_REFUSED.check);
  }
}

/** The change itself; a string is why it was refused (the caller then restores the file). */
async function rewrite(
  doc: PDFDocument,
  page: PDFPage,
  g: Graphics,
  text: ReturnType<typeof scanPageText>,
  images: PageImage[],
  changes: readonly ImageChange[],
  snapshot: ReadonlyMap<PDFRef, PDFObject>,
): Promise<ImageChangeResult | string> {
  const box = visualBox(page);
  // New resource names never collide with a name the page, its forms or the rewriter (NvX, NvF) use.
  const taken = new Set([...g.names, ...g.uses, ...text.xobjects.map((x) => x.name)]);
  let counter = 0;
  const fresh = () => {
    let name: string;
    do name = `NvI${++counter}`;
    while (taken.has(name));
    taken.add(name);
    return name;
  };
  const edits = new Map<string, { start: number; end: number; text: string }[]>();
  const edit = (key: string, start: number, end: number, value: string) => {
    if (!edits.has(key)) edits.set(key, []);
    edits.get(key)!.push({ start, end, text: value });
  };
  const adds = new Map<string, Map<string, PDFRef>>();
  const add = (key: string, name: string, ref: PDFRef) => {
    if (!adds.has(key)) adds.set(key, new Map());
    adds.get(key)!.set(name, ref);
  };
  const expected = new Map<Draw, Expect | null>();
  const tail: string[] = [];
  const tailExpected: Expect[] = [];
  const raised: number[] = [];
  /** Names a stream may stop using, and objects that may leave the file (deleted only when nothing uses them). */
  const gone: { key: string; name: string }[] = [];
  const candidates: PDFRef[] = [];
  const forget = (d: Draw) => {
    if (d.name) gone.push({ key: d.stream!.key, name: d.name });
    if (!d.ref || !d.object) return;
    candidates.push(d.ref);
    for (const key of ['SMask', 'Mask']) {
      const v = d.object.dict.get(N(key));
      if (v instanceof PDFRef) candidates.push(v);
    }
  };

  for (const c of [...changes].sort((a, b) => a.index - b.index)) {
    const d = g.draws[c.index];
    const image = images[c.index];
    const key = d.stream!.key;
    if (c.action === 'remove') {
      edit(key, d.start, d.end, '\n');
      expected.set(d, null);
      forget(d);
      continue;
    }
    let id: PDFStream | Uint8Array = d.object ?? d.bytes!;
    let ref = d.ref;
    let frame = c.box ?? image.frame;
    let flip = image.flipped;
    const rotation = c.rotation ?? image.rotation;
    if (c.action === 'replace') {
      let embedded;
      try {
        embedded = c.mime === 'image/png' ? await doc.embedPng(c.bytes) : await doc.embedJpg(c.bytes);
        await embedded.embed();
      } catch {
        return IMAGE_REFUSED.image;
      }
      ref = embedded.ref;
      id = doc.context.lookup(ref) as PDFStream;
      flip = false;
      // Fitted inside the box with its own proportions, centred: never stretched.
      const s = Math.min(frame.w / embedded.width, frame.h / embedded.height);
      const [w, h] = [embedded.width * s, embedded.height * s];
      frame = { x: frame.x + (frame.w - w) / 2, y: frame.y + (frame.h - h) / 2, w, h };
      forget(d);
    }
    const T = targetMatrix(box, frame, rotation, flip);
    const corners = [at(T, 0, 0), at(T, 1, 0), at(T, 1, 1), at(T, 0, 1)];
    if (d.clips.every((q) => q && inside(corners, q))) {
      // In place: same point of the content, same graphics state; the CTM becomes T. When the draw's own `cm`
      // places it alone, that cm is written again (T over the CTM before it), so no second matrix is stacked on it.
      const before = d.cm && invert(d.cm.before);
      const name = c.action === 'replace' ? fresh() : null;
      if (name) add(key, name, ref!);
      if (d.cm && before) {
        edit(key, d.cm.start, d.cm.end, ` ${matrix(mul(T, before))} cm `);
        if (name) edit(key, d.start, d.end, ` ${pdfName(name)} Do `);
        expected.set(d, { id, ctm: T, clips: d.clips });
        continue;
      }
      const X = mul(T, invert(d.ctm!)!);
      if (!name) {
        edit(key, d.start, d.start, `\nq ${matrix(X)} cm\n`);
        edit(key, d.end, d.end, '\nQ\n');
      } else edit(key, d.start, d.end, `\nq ${matrix(X)} cm ${pdfName(name)} Do Q\n`);
      expected.set(d, { id, ctm: T, clips: d.clips });
      continue;
    }

    // Raised: removed where it is and drawn at the end of the page content, outside every clip.
    if (g.root.underflow || g.root.textOpen || d.gs) return IMAGE_REFUSED.raise;
    let draw: string;
    if (c.action === 'place' && d.kind === 'inline') {
      if (d.named || !ascii(d.bytes!)) return IMAGE_REFUSED.raise;
      draw = Array.from(d.bytes!, (b) => String.fromCharCode(b)).join('');
    } else {
      let name: string;
      if (c.action === 'place' && key === '' && d.name && /^[\x21-\x7e]+$/.test(d.name)) name = d.name;
      else if (ref) add('', (name = fresh()), ref);
      else return IMAGE_REFUSED.raise;
      draw = `${pdfName(name)} Do`;
    }
    let fill = '';
    if (c.action === 'place' && d.stencil) {
      if (!d.fill) return IMAGE_REFUSED.raise;
      fill = `${d.fill} `;
    }
    edit(key, d.start, d.end, '\n');
    expected.set(d, null);
    if (c.action === 'place') forget(d);
    tail.push(`q ${fill}${matrix(T)} cm ${draw} Q`);
    tailExpected.push({ id, ctm: T, clips: [] });
    raised.push(c.index);
  }
  if (tail.length) {
    // The page content is closed in its own q … Q first, so whatever state it leaves cannot reach the raised draws.
    if (!edits.has('')) edits.set('', []);
    const root = edits.get('')!;
    root.unshift({ start: 0, end: 0, text: 'q\n' });
    const end = text.content.length;
    root.push({ start: end, end, text: `\n${'Q\n'.repeat(g.root.depth + 1)}${tail.join('\n')}\n` });
  }

  // The text engine's rewriter writes the streams: each edit is a "show" of its stream that draws no glyph.
  const shows: TextShow[] = [];
  const rewrites = new Map<TextShow, { text: string; drawn: [] }>();
  for (const [key, list] of edits) {
    const s = g.streams.get(key)!;
    for (const e of list) {
      const show = { path: s.path, chain: s.chain, start: e.start, end: e.end } as unknown as TextShow;
      shows.push(show);
      rewrites.set(show, { text: e.text, drawn: [] });
    }
  }
  if (!rewriter(doc, page, { ...text, shows: [...text.shows, ...shows] }).apply(rewrites))
    return IMAGE_REFUSED.check;

  // Resource names: new pictures in, names nothing draws any more out, in the page's and the copies' resources.
  const after = scanGraphics(doc, page);
  const byOrd = new Map([...after.streams.values()].map((s) => [s.ord, s]));
  const holders = new Map<Stream, { add: Map<string, PDFRef>; drop: Set<string> }>();
  const holder = (key: string) => {
    const now = byOrd.get(g.streams.get(key)!.ord);
    // Only the page and a copy the rewriter just made (used by this drawing alone) may change.
    if (!now || (now.ref && snapshot.has(now.ref)) || (now.holder && !now.ref)) throw new Error('holder');
    if (!holders.has(now)) holders.set(now, { add: new Map(), drop: new Set() });
    return holders.get(now)!;
  };
  for (const [key, names] of adds) for (const [name, ref] of names) holder(key).add.set(name, ref);
  for (const { key, name } of gone) {
    const now = byOrd.get(g.streams.get(key)!.ord);
    if (!after.uses.has(name) && now && (now.own || !now.holder)) holder(key).drop.add(name);
  }
  for (const s of g.streams.values()) {
    const raw = (s.holder ? s.holder.dict : page.node).get(N('Resources'));
    if (raw instanceof PDFRef) candidates.push(raw);
    const xobjects = s.resources?.get(N('XObject'));
    if (xobjects instanceof PDFRef) candidates.push(xobjects);
  }
  for (const [s, change] of holders) {
    const target = s.holder ? s.holder.dict : page.node;
    const raw = target.get(N('Resources'));
    if (raw instanceof PDFRef) candidates.push(raw);
    const res = s.resources ? s.resources.clone(doc.context) : doc.context.obj({});
    const xobjects = dictAt(res, 'XObject')?.clone(doc.context) ?? doc.context.obj({});
    for (const name of change.drop) xobjects.delete(N(name));
    for (const [name, ref] of change.add) xobjects.set(N(name), ref);
    res.set(N('XObject'), xobjects);
    target.set(N('Resources'), res);
  }

  // The check: the page draws exactly the planned pictures, in order, where planned, under the same clips.
  const final = scanGraphics(doc, page);
  const plan: Expect[] = [];
  for (const d of g.draws) {
    if (d.where !== 'page') continue;
    if (!expected.has(d)) plan.push({ id: d.object ?? d.bytes!, ctm: d.ctm!, clips: d.clips });
    else if (expected.get(d)) plan.push(expected.get(d)!);
  }
  plan.push(...tailExpected);
  const now = final.draws.filter((d) => d.where === 'page');
  if (final.unread || now.length !== plan.length || !now.every((d, i) => matches(d, plan[i])))
    return IMAGE_REFUSED.check;

  sweep(doc, candidates);
  return { ok: true, raised };
}
