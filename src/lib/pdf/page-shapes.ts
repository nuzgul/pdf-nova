/**
 * The page's own vector shapes: the filled and stroked paths its content paints (a table row's coloured band, a
 * box, a rule). `pageShapes` lists the ones that can be changed; `changeShapes` moves, resizes, recolours or
 * removes them IN the page content, at their own place in the drawing order, so a band stays under the text it was
 * drawn under. Nothing is drawn on top and nothing is flattened.
 *
 * How a shape is changed: its path operators are taken out and the new path is written where the paint operator
 * was, inside its own q … Q when a colour or a line width changes. A shape moved outside a clip it was drawn fully
 * inside is written just before the q that set that clip, with the graphics state it was painted in.
 *
 * Limits, said by the editor: only the page content itself (not form XObjects, patterns or annotations); a path
 * that is also a clip, or is painted with a pattern, a shading or a special colour space, is not offered.
 * All or nothing: the new content is read again and compared with the plan; on any difference the page stays as
 * it was.
 */
import {
  PDFArray,
  PDFName,
  PDFRef,
  type PDFDict,
  type PDFDocument,
  type PDFObject,
  type PDFPage,
} from 'pdf-lib';
import { colorHex, mul, tokenizeContent, type ColorSpaceKind, type Matrix } from './content-stream';
import { hexToRgb, type Box } from './editor-model';
import { toVisualTopLeft, visualBox } from './geometry';
import { at, fmt, inside, invert, type Pt } from './page-images';
import { colorSpaceKind, pageContentBytes } from './pdf-fonts';
import { decodable, dictAt, sweep } from './remove-text';

export interface PageShape {
  /** Its place among the painted paths of the page content. */
  index: number;
  /** A box with upright sides, one straight line, or any other outline. */
  kind: 'rect' | 'line' | 'path';
  /** Around its outline, in visual page points (top-left origin). */
  box: Box;
  /** Its outline as SVG path data in visual page points: where it can be pressed, and what a preview draws. */
  d: string;
  /** "#rrggbb", null when it is not filled / not stroked. */
  fill: string | null;
  stroke: string | null;
  /** In visual page points; 0 is the thinnest line a device draws. */
  strokeWidth: number;
  /** Where the page content paints it (a byte offset): what is painted later lies over it (PageImage.at). */
  at: number;
}

export interface ShapeChange {
  index: number;
  remove?: boolean;
  /** Where its outline's box goes (visual page points): a move, a resize, or both. */
  box?: Box;
  /** A new colour, or null for none. Left out: as it is. */
  fill?: string | null;
  stroke?: string | null;
  strokeWidth?: number;
}

export const SHAPE_REFUSED = {
  page: 'This page’s content could not be read completely.',
  index: 'That shape is not one of the page’s shapes that can be changed.',
  box: 'The new place of the shape is not a valid box.',
  check: 'Changing it would have changed other content, so the page was left as it was.',
} as const;

/** A filled shape covering this much of the page is its background, not a shape on it. */
const WHOLE_PAGE = 0.85;
/** ponytail: the largest shapes are kept past this many (a page of outlined text or a map has thousands). */
const MAX_SHAPES = 1500;
const MAX_OPS = 1_000_000;
const MAX_STACK = 256;
const IDENTITY: Matrix = [1, 0, 0, 1, 0, 0];

type SegOp = 'm' | 'l' | 'c' | 'v' | 'y' | 'h' | 're';
const SEG_ARGS: Record<SegOp, number> = { m: 2, l: 2, c: 6, v: 4, y: 4, h: 0, re: 4 };
const PAINTS: Record<string, { fill: boolean; stroke: boolean; close: boolean; evenOdd: boolean }> = {
  f: { fill: true, stroke: false, close: false, evenOdd: false },
  F: { fill: true, stroke: false, close: false, evenOdd: false },
  'f*': { fill: true, stroke: false, close: false, evenOdd: true },
  S: { fill: false, stroke: true, close: false, evenOdd: false },
  s: { fill: false, stroke: true, close: true, evenOdd: false },
  B: { fill: true, stroke: true, close: false, evenOdd: false },
  'B*': { fill: true, stroke: true, close: false, evenOdd: true },
  b: { fill: true, stroke: true, close: true, evenOdd: false },
  'b*': { fill: true, stroke: true, close: true, evenOdd: true },
};
/** Graphics state set by one operator, written again as it was when a shape is drawn elsewhere. */
const PARAMS = new Set(['w', 'J', 'j', 'M', 'd', 'ri', 'i']);
/** Operators a change may add, take out or rewrite; every other one must come out exactly as it went in. */
const OWN = new Set([
  ...Object.keys(SEG_ARGS),
  ...Object.keys(PAINTS),
  ...PARAMS,
  ...[
    'n',
    'W',
    'W*',
    'q',
    'Q',
    'cm',
    'gs',
    'g',
    'G',
    'rg',
    'RG',
    'k',
    'K',
    'cs',
    'CS',
    'sc',
    'SC',
    'scn',
    'SCN',
  ],
]);

interface Seg {
  op: SegOp;
  v: number[];
  ctm: Matrix;
  start: number;
  end: number;
}
/** A colour as the content set it: the colour-space operator (when one was used) and the colour operator. */
interface Paint {
  cs: string;
  op: string;
  space: ColorSpaceKind;
  comps: number[];
}
/** The q that opened a level of the graphics state stack, and the state before it. */
interface Scope {
  start: number;
  state: State;
}
interface Clip {
  /** The clip's four corners in default user space, null for any other outline. */
  quad: Pt[] | null;
  scope: Scope | null;
}
/** Never changed in place: every operator makes a new one, so the ones kept by a scope or a shape stay true. */
interface State {
  ctm: Matrix;
  clips: Clip[];
  fill: Paint;
  stroke: Paint;
  width: number;
  params: Record<string, string>;
  gs: string[];
  tr: number;
}
interface Found {
  segs: Seg[];
  paint: { op: string; start: number; end: number };
  state: State;
  /** The path is also a clip, or holds numbers that cannot be read. */
  locked: boolean;
}
interface Scan {
  content: Uint8Array;
  found: Found[];
  /** Every operator a change never touches, with the state it runs in. */
  rest: string[];
  depth: number;
  ok: boolean;
}

const BLACK: Paint = { cs: '', op: '', space: 'gray', comps: [0] };
const DEFAULT_COMPS: Record<ColorSpaceKind, number[]> = {
  gray: [0],
  rgb: [0, 0, 0],
  cmyk: [0, 0, 0, 1],
  other: [],
};
const paintKey = (p: Paint) => `${p.cs} ${p.op}`.trim();
const scaleOf = (m: Matrix) => Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2]));

function resourcesOf(page: PDFPage): PDFDict | undefined {
  try {
    return page.node.Resources();
  } catch {
    return undefined;
  }
}

/** The corners of a path that is one four-sided outline (an `re`, or m and three or four l), in user space. */
function corners(segs: readonly Seg[]): Pt[] | null {
  const body = segs.filter((s) => s.op !== 'h');
  if (body.length === 1 && body[0].op === 're' && segs[0] === body[0]) {
    const { v, ctm } = body[0];
    return [
      at(ctm, v[0], v[1]),
      at(ctm, v[0] + v[2], v[1]),
      at(ctm, v[0] + v[2], v[1] + v[3]),
      at(ctm, v[0], v[1] + v[3]),
    ];
  }
  if (body.length < 4 || body.length > 5 || body[0].op !== 'm' || body.slice(1).some((s) => s.op !== 'l'))
    return null;
  const pts = body.map((s) => at(s.ctm, s.v[0], s.v[1]));
  if (pts.length === 5) {
    if (Math.hypot(pts[4][0] - pts[0][0], pts[4][1] - pts[0][1]) > 1e-6) return null;
    pts.pop();
  }
  return pts;
}

/** Reads the page content: its painted paths in order, with the graphics state each is painted in. */
function scan(page: PDFPage): Scan {
  const content = pageContentBytes(page);
  const { ops, truncated } = tokenizeContent(content, { maxOps: MAX_OPS });
  const raw = (start: number, end: number) =>
    Array.from(content.subarray(start, end), (b) => String.fromCharCode(b)).join('');
  const spaces = dictAt(resourcesOf(page), 'ColorSpace');
  const spaceOf = (name: string): ColorSpaceKind => {
    if (name === 'DeviceGray' || name === 'G') return 'gray';
    if (name === 'DeviceRGB' || name === 'RGB') return 'rgb';
    if (name === 'DeviceCMYK' || name === 'CMYK') return 'cmyk';
    try {
      return (spaces && colorSpaceKind(spaces, spaces.lookup(PDFName.of(name)))) || 'other';
    } catch {
      return 'other';
    }
  };
  const out: Scan = { content, found: [], rest: [], depth: 0, ok: !truncated };
  let st: State = {
    ctm: IDENTITY,
    clips: [],
    fill: BLACK,
    stroke: BLACK,
    width: 1,
    params: {},
    gs: [],
    tr: 0,
  };
  const stack: Scope[] = [];
  let segs: Seg[] = [];
  let clip = false;
  let bad = false;
  let text = false;
  let textClip = false;

  for (const { op, args, start, end } of ops) {
    const nums = (n: number) => {
      const v = args.slice(-n);
      return v.length === n && v.every((x) => typeof x === 'number' && Number.isFinite(x))
        ? (v as number[])
        : null;
    };
    if (!OWN.has(op))
      out.rest.push(
        `${raw(start, end)}|${st.ctm.map((v) => v.toFixed(6)).join(' ')}|${st.clips.length}|${paintKey(st.fill)}`,
      );
    if (op in SEG_ARGS) {
      if (text) continue;
      const v = nums(SEG_ARGS[op as SegOp]);
      if (!v) bad = true;
      segs.push({ op: op as SegOp, v: v ?? [], ctm: st.ctm, start, end });
      continue;
    }
    if (op === 'n' || op in PAINTS) {
      if (text) continue;
      if (op !== 'n' && segs.length)
        out.found.push({ segs, paint: { op, start, end }, state: st, locked: clip || bad });
      if (clip && segs.length)
        st = {
          ...st,
          clips: [...st.clips, { quad: bad ? null : corners(segs), scope: stack.at(-1) ?? null }],
        };
      segs = [];
      clip = bad = false;
      continue;
    }
    switch (op) {
      case 'q':
        if (stack.length >= MAX_STACK) out.ok = false;
        else stack.push({ start, state: st });
        break;
      case 'Q':
        if (stack.length) st = stack.pop()!.state;
        else out.ok = false;
        break;
      case 'cm': {
        const m = nums(6);
        if (m) st = { ...st, ctm: mul(m, st.ctm) };
        else out.ok = false;
        break;
      }
      case 'W':
      case 'W*':
        clip = true;
        break;
      case 'w': {
        const v = nums(1);
        st = { ...st, width: v ? v[0] : st.width, params: { ...st.params, w: raw(start, end) } };
        break;
      }
      case 'gs':
        st = { ...st, gs: [...st.gs, raw(start, end)] };
        break;
      case 'g':
      case 'rg':
      case 'k':
      case 'G':
      case 'RG':
      case 'K': {
        const lower = op.toLowerCase();
        const space = lower === 'g' ? 'gray' : lower === 'rg' ? 'rgb' : 'cmyk';
        const comps = nums(DEFAULT_COMPS[space].length);
        const paint: Paint = {
          cs: '',
          op: raw(start, end),
          space: comps ? space : 'other',
          comps: comps ?? [],
        };
        st = op === lower ? { ...st, fill: paint } : { ...st, stroke: paint };
        break;
      }
      case 'cs':
      case 'CS': {
        const name = args.at(-1);
        const space =
          name && typeof name === 'object' && !Array.isArray(name) && name.type === 'name'
            ? spaceOf(name.name)
            : 'other';
        const paint: Paint = { cs: raw(start, end), op: '', space, comps: DEFAULT_COMPS[space] };
        st = op === 'cs' ? { ...st, fill: paint } : { ...st, stroke: paint };
        break;
      }
      case 'sc':
      case 'scn':
      case 'SC':
      case 'SCN': {
        const mine = op === 'sc' || op === 'scn';
        const before = mine ? st.fill : st.stroke;
        // A pattern name among the operands, or a count that is not the space's: not a plain colour.
        const comps = args.every((x) => typeof x === 'number' && Number.isFinite(x))
          ? (args as number[])
          : null;
        const plain = comps && comps.length === DEFAULT_COMPS[before.space].length && comps.length > 0;
        const paint: Paint = {
          cs: before.cs,
          op: raw(start, end),
          space: plain ? before.space : 'other',
          comps: plain ? comps : [],
        };
        st = mine ? { ...st, fill: paint } : { ...st, stroke: paint };
        break;
      }
      case 'BT':
        text = true;
        textClip = false;
        break;
      case 'ET':
        if (textClip) st = { ...st, clips: [...st.clips, { quad: null, scope: stack.at(-1) ?? null }] };
        text = textClip = false;
        break;
      case 'Tr': {
        const v = nums(1);
        if (v) st = { ...st, tr: v[0] };
        break;
      }
      case 'Tj':
      case 'TJ':
      case "'":
      case '"':
        if (st.tr >= 4) textClip = true;
        break;
      default:
        if (PARAMS.has(op)) st = { ...st, params: { ...st.params, [op]: raw(start, end) } };
    }
  }
  out.depth = stack.length;
  return out;
}

interface Described extends PageShape {
  /** Can be offered and changed. */
  open: boolean;
  fills: boolean;
  strokes: boolean;
  /** Its outline's box in default user space, as four corners. */
  quad: Pt[];
}

/** A shape as the editor sees it. `view` maps default user space to visual page points. */
function describe(f: Found, index: number, view: Matrix, pageArea: number): Described {
  const { fill: fills, stroke: strokes } = PAINTS[f.paint.op];
  const d: string[] = [];
  const pts: Pt[] = [];
  const put = (m: Matrix, x: number, y: number) => {
    const p = at(view, ...at(m, x, y));
    pts.push(p);
    return `${+p[0].toFixed(3)} ${+p[1].toFixed(3)}`;
  };
  let cur: [number, number] = [0, 0];
  let from: [number, number] = [0, 0];
  if (!f.locked)
    for (const { op, v, ctm } of f.segs) {
      if (op === 'm') d.push(`M${put(ctm, v[0], v[1])}`);
      else if (op === 'l') d.push(`L${put(ctm, v[0], v[1])}`);
      else if (op === 'c') d.push(`C${put(ctm, v[0], v[1])} ${put(ctm, v[2], v[3])} ${put(ctm, v[4], v[5])}`);
      else if (op === 'v') d.push(`C${put(ctm, ...cur)} ${put(ctm, v[0], v[1])} ${put(ctm, v[2], v[3])}`);
      else if (op === 'y') d.push(`C${put(ctm, v[0], v[1])} ${put(ctm, v[2], v[3])} ${put(ctm, v[2], v[3])}`);
      else if (op === 're')
        d.push(
          `M${put(ctm, v[0], v[1])}L${put(ctm, v[0] + v[2], v[1])}L${put(ctm, v[0] + v[2], v[1] + v[3])}L${put(ctm, v[0], v[1] + v[3])}Z`,
        );
      else d.push('Z');
      if (op === 'm' || op === 're') from = [v[0], v[1]];
      if (op === 'h' || op === 're') cur = from;
      else cur = [v.at(-2)!, v.at(-1)!];
    }
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const [x0, y0, x1, y1] = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  const box = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  const back = invert(view)!;
  const quad = [at(back, x0, y0), at(back, x1, y0), at(back, x1, y1), at(back, x0, y1)];
  const four = f.locked ? null : corners(f.segs)?.map((p) => at(view, p[0], p[1]));
  const upright =
    !!four &&
    four.every(
      (p) =>
        (Math.abs(p[0] - x0) < 1e-3 || Math.abs(p[0] - x1) < 1e-3) &&
        (Math.abs(p[1] - y0) < 1e-3 || Math.abs(p[1] - y1) < 1e-3),
    );
  const line = f.segs.length === 2 && f.segs[0].op === 'm' && f.segs[1].op === 'l';
  const fill = fills ? colorHex(f.state.fill.space, f.state.fill.comps) : null;
  const stroke = strokes ? colorHex(f.state.stroke.space, f.state.stroke.comps) : null;
  // Inside every clip it is painted under (their boxes), or it does not show at all.
  const shows = f.state.clips.every((c) => {
    if (!c.quad) return true;
    const q = c.quad.map((p) => at(view, p[0], p[1]));
    return (
      Math.min(...q.map((p) => p[0])) <= x1 &&
      Math.max(...q.map((p) => p[0])) >= x0 &&
      Math.min(...q.map((p) => p[1])) <= y1 &&
      Math.max(...q.map((p) => p[1])) >= y0
    );
  });
  return {
    index,
    kind: upright ? 'rect' : line ? 'line' : 'path',
    box,
    d: d.join(''),
    fill,
    stroke,
    strokeWidth: strokes ? f.state.width * scaleOf(f.state.ctm) : 0,
    at: f.paint.start,
    fills,
    strokes,
    quad,
    open:
      !f.locked &&
      pts.length > 0 &&
      [x0, y0, x1, y1].every(Number.isFinite) &&
      (!fills || fill !== null) &&
      (!strokes || stroke !== null) &&
      shows &&
      Math.max(box.w, box.h) >= 0.5 &&
      !(fills && box.w * box.h >= pageArea * WHOLE_PAGE),
  };
}

/** Default user space → visual page points (top-left origin), as a matrix. */
function viewOf(page: PDFPage): { view: Matrix; area: number } {
  const vb = visualBox(page);
  const o = toVisualTopLeft(vb, 0, 0);
  const ex = toVisualTopLeft(vb, 1, 0);
  const ey = toVisualTopLeft(vb, 0, 1);
  return {
    view: [ex.x - o.x, ex.y - o.y, ey.x - o.x, ey.y - o.y, o.x, o.y],
    area: vb.visualWidth * vb.visualHeight,
  };
}

/** The shapes of a page that can be selected and changed, in drawing order. Empty when the page cannot be read. */
export function pageShapes(doc: PDFDocument, pageIndex: number): PageShape[] {
  try {
    const page = doc.getPage(pageIndex);
    if (!decodable(page)) return [];
    const s = scan(page);
    if (!s.ok) return [];
    const { view, area } = viewOf(page);
    let list = s.found.map((f, i) => describe(f, i, view, area)).filter((x) => x.open);
    if (list.length > MAX_SHAPES) {
      const least = list.map((x) => x.box.w * x.box.h).sort((a, b) => b - a)[MAX_SHAPES - 1];
      list = list.filter((x) => x.box.w * x.box.h >= least).slice(0, MAX_SHAPES);
    }
    return list.map(({ index, kind, box, d, fill, stroke, strokeWidth, at }) => ({
      index,
      kind,
      box,
      d,
      fill,
      stroke,
      strokeWidth,
      at,
    }));
  } catch {
    return [];
  }
}

const matrixText = (m: readonly number[]) => m.map(fmt).join(' ');
const same = (a: readonly number[], b: readonly number[]) => a.every((v, i) => Math.abs(v - b[i]) < 1e-9);

/** The path again, each point moved by `move` (default user space) and written for the CTM `into`. */
function pathText(segs: readonly Seg[], move: Matrix, into: Matrix): string | null {
  const back = invert(into);
  if (!back) return null;
  const out: string[] = [];
  for (const { op, v, ctm } of segs) {
    const m = mul(mul(ctm, move), back);
    const p = (x: number, y: number) => at(m, x, y).map(fmt).join(' ');
    if (op === 'h') out.push('h');
    else if (op === 're') {
      // Still an upright box for this CTM: an `re`; else its four sides.
      if (Math.abs(m[1]) < 1e-12 && Math.abs(m[2]) < 1e-12)
        out.push(`${p(v[0], v[1])} ${fmt(v[2] * m[0])} ${fmt(v[3] * m[3])} re`);
      else
        out.push(
          `${p(v[0], v[1])} m ${p(v[0] + v[2], v[1])} l ${p(v[0] + v[2], v[1] + v[3])} l ${p(v[0], v[1] + v[3])} l h`,
        );
    } else {
      const parts: string[] = [];
      for (let i = 0; i < v.length; i += 2) parts.push(p(v[i], v[i + 1]));
      out.push(`${parts.join(' ')} ${op}`);
    }
  }
  return out.join(' ');
}

const colourOp = (hex: string, op: 'rg' | 'RG') => {
  const { r, g, b } = hexToRgb(hex);
  return `${fmt(r)} ${fmt(g)} ${fmt(b)} ${op}`;
};

/** What a shape should be once the changes are in: what the check compares the rewritten page with. */
interface Expect {
  box: Box;
  fill: string | null;
  stroke: string | null;
  fills: boolean;
  strokes: boolean;
}

/**
 * Move, resize, recolour or remove shapes of a page in its own content (see the file comment). All or nothing: on
 * any doubt the page stays exactly as it was and `ok` is false with the reason. Never throws for bad content.
 */
export function changeShapes(
  doc: PDFDocument,
  pageIndex: number,
  changes: readonly ShapeChange[],
): { ok: boolean; reason?: string } {
  const refuse = (reason: string) => ({ ok: false, reason });
  if (!changes.length) return { ok: true };
  let page: PDFPage;
  try {
    page = doc.getPage(pageIndex);
  } catch {
    return refuse(SHAPE_REFUSED.index);
  }
  if (!decodable(page)) return refuse(SHAPE_REFUSED.page);
  let before: Scan;
  try {
    before = scan(page);
  } catch {
    return refuse(SHAPE_REFUSED.page);
  }
  if (!before.ok) return refuse(SHAPE_REFUSED.page);
  const { view, area } = viewOf(page);
  const back = invert(view)!;
  const shapes = before.found.map((f, i) => describe(f, i, view, area));
  const expected = new Map<number, Expect | null>();
  const edits: { start: number; end: number; text: string }[] = [];

  const lower = (v: string | null | undefined) => (typeof v === 'string' ? v.toLowerCase() : v);
  for (const given of [...changes].sort((a, b) => a.index - b.index)) {
    const c = { ...given, fill: lower(given.fill), stroke: lower(given.stroke) };
    const shape = shapes[c.index];
    const f = before.found[c.index];
    if (!shape?.open || expected.has(c.index)) return refuse(SHAPE_REFUSED.index);
    const b = c.box;
    if (b && !([b.x, b.y, b.w, b.h].every(Number.isFinite) && b.w >= 0 && b.h >= 0))
      return refuse(SHAPE_REFUSED.box);
    for (const s of f.segs) edits.push({ start: s.start, end: s.end, text: '' });
    const was = PAINTS[f.paint.op];
    const fills = c.fill === undefined ? was.fill : c.fill !== null;
    const strokes = c.stroke === undefined ? was.stroke : c.stroke !== null;
    if (c.remove || (!fills && !strokes)) {
      edits.push({ start: f.paint.start, end: f.paint.end, text: '' });
      expected.set(c.index, null);
      continue;
    }
    // The move in visual points, then in default user space. A side of no length keeps its length.
    const ob = shape.box;
    const nb = b ?? ob;
    const sx = ob.w > 1e-6 ? nb.w / ob.w : 1;
    const sy = ob.h > 1e-6 ? nb.h / ob.h : 1;
    const move = mul(mul(view, [sx, 0, 0, sy, nb.x - ob.x * sx, nb.y - ob.y * sy]), back);
    const ctm = f.state.ctm;
    const path = pathText(f.segs, move, ctm);
    const scale = scaleOf(ctm);
    if (!path || !(scale > 0)) return refuse(SHAPE_REFUSED.check);

    const set: string[] = [];
    if (fills && c.fill && c.fill !== shape.fill) set.push(colourOp(c.fill, 'rg'));
    if (strokes && c.stroke && c.stroke !== shape.stroke) set.push(colourOp(c.stroke, 'RG'));
    if (strokes && c.strokeWidth !== undefined && Number.isFinite(c.strokeWidth) && c.strokeWidth >= 0)
      set.push(`${fmt(c.strokeWidth / scale)} w`);
    const star = was.evenOdd ? '*' : '';
    const paint =
      fills && strokes
        ? `${was.close ? 'b' : 'B'}${star}`
        : fills
          ? `${was.close ? 'h ' : ''}f${star}`
          : was.close
            ? 's'
            : 'S';
    expected.set(c.index, {
      box: { x: nb.x, y: nb.y, w: ob.w > 1e-6 ? nb.w : ob.w, h: ob.h > 1e-6 ? nb.h : ob.h },
      fill: fills ? (c.fill ?? shape.fill) : null,
      stroke: strokes ? (c.stroke ?? shape.stroke) : null,
      fills,
      strokes,
    });

    // A clip the shape was fully inside and would now leave: it is drawn before the q that set that clip.
    const to = shape.quad.map((p) => at(move, p[0], p[1]));
    const out = b
      ? f.state.clips.find(
          (clip) => !(clip.quad && inside(to, clip.quad)) && !!clip.quad && inside(shape.quad, clip.quad),
        )
      : undefined;
    const firstOut = b ? f.state.clips.find((clip) => !(clip.quad && inside(to, clip.quad))) : undefined;
    if (out && out === firstOut && out.scope) {
      const outer = out.scope.state;
      const place = invert(outer.ctm);
      if (!place) return refuse(SHAPE_REFUSED.check);
      const x = mul(ctm, place);
      const state: string[] = [];
      if (!same(x, IDENTITY)) state.push(`${matrixText(x)} cm`);
      if (fills && paintKey(f.state.fill) !== paintKey(outer.fill))
        state.push(paintKey(f.state.fill) || '0 g');
      if (strokes && paintKey(f.state.stroke) !== paintKey(outer.stroke))
        state.push(paintKey(f.state.stroke) || '0 G');
      for (const key of PARAMS)
        if (f.state.params[key] !== outer.params[key])
          state.push(f.state.params[key] ?? (key === 'w' ? '1 w' : ''));
      state.push(...f.state.gs.slice(outer.gs.length));
      edits.push({ start: f.paint.start, end: f.paint.end, text: '' });
      edits.push({
        start: out.scope.start,
        end: out.scope.start,
        text: `q ${[...state, ...set].filter(Boolean).join(' ')} ${path} ${paint} Q\n`,
      });
    } else
      edits.push({
        start: f.paint.start,
        end: f.paint.end,
        text: set.length ? ` q ${set.join(' ')} ${path} ${paint} Q ` : ` ${path} ${paint} `,
      });
  }

  // The new content: the old bytes with the edits, in one new stream (the old streams are not touched).
  const order = edits
    .map((e, i) => ({ ...e, i }))
    .sort((a, b) => a.start - b.start || a.end - b.end || a.i - b.i);
  const parts: Uint8Array[] = [];
  let pos = 0;
  for (const e of order) {
    if (e.start < pos) return refuse(SHAPE_REFUSED.check);
    parts.push(
      before.content.subarray(pos, e.start),
      Uint8Array.from(e.text, (ch) => ch.charCodeAt(0)),
    );
    pos = e.end;
  }
  parts.push(before.content.subarray(pos));
  const bytes = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let offset = 0;
  for (const p of parts) {
    bytes.set(p, offset);
    offset += p.length;
  }

  const key = PDFName.of('Contents');
  const old: PDFObject | undefined = page.node.get(key);
  const ref = doc.context.register(doc.context.flateStream(bytes));
  page.node.set(key, ref);
  const restore = () => {
    if (old) page.node.set(key, old);
    else page.node.delete(key);
    doc.context.delete(ref);
    return refuse(SHAPE_REFUSED.check);
  };
  try {
    const after = scan(page);
    if (!after.ok || after.depth !== before.depth || after.rest.length !== before.rest.length)
      return restore();
    if (after.rest.some((line, i) => line !== before.rest[i])) return restore();
    // Every shape that should be there is there, as planned; nothing else is.
    const plan: Expect[] = shapes.flatMap((s) =>
      expected.has(s.index) ? (expected.get(s.index) ?? []) : [s],
    );
    const now = after.found.map((f, i) => describe(f, i, view, area));
    if (now.length !== plan.length) return restore();
    const near = (a: number, b: number) =>
      Math.abs(a - b) <= 0.01 || (!Number.isFinite(a) && !Number.isFinite(b));
    for (const want of plan) {
      const i = now.findIndex(
        (s) =>
          s.fills === want.fills &&
          s.strokes === want.strokes &&
          s.fill === want.fill &&
          s.stroke === want.stroke &&
          near(s.box.x, want.box.x) &&
          near(s.box.y, want.box.y) &&
          near(s.box.w, want.box.w) &&
          near(s.box.h, want.box.h),
      );
      if (i < 0) return restore();
      now.splice(i, 1);
    }
  } catch {
    return restore();
  }
  const resolved = old instanceof PDFRef ? doc.context.lookup(old) : old;
  sweep(doc, [
    ...(old instanceof PDFRef ? [old] : []),
    ...(resolved instanceof PDFArray
      ? resolved.asArray().filter((x): x is PDFRef => x instanceof PDFRef)
      : []),
  ]);
  return { ok: true };
}
