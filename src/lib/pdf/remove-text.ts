/**
 * Real removal of replaced text (plan step S26): the page's own content stream is rewritten so the glyphs of
 * a lifted paragraph are gone, instead of only being covered. A show that is only partly inside is split: each
 * removed glyph becomes a TJ adjustment of exactly its advance, so everything after it stays where it was.
 *
 * Page-level text and text in form XObjects are rewritten, at any nesting depth and however often a form is drawn
 * (rewriter: one drawing gets its own copy of the form, the others keep the original). Clipping text and fonts whose
 * advances cannot be trusted are left alone: the caller covers them instead and says why. The page gets a NEW
 * content stream, and a rewritten form a NEW form object that only this drawing points to, so a stream shared with
 * other pages is never changed; an old one is deleted from the file when nothing else uses it. Every rewrite is
 * checked by interpreting the page again: all other glyphs must keep their codes and positions, else the page is
 * restored.
 *
 * In-place substitution (substituteText, owner master prompt 2026-11-10): a local edit (local-edit.ts) changes the
 * glyphs of the original shows where they are, in the page's own content: a replaced glyph's code is swapped for the
 * new one in the same show, glyphs that move get a TJ adjustment, and every show still ends where it ended. The
 * edited text keeps its drawing order, clipping, graphics state, colour space and marked content (tags), and
 * nothing else in the stream changes. A letter the show's font lacks is drawn at its place in another font, between
 * two parts of the same show (2026-11-13), so the rest of the line still is the original glyphs where they were.
 */
import {
  PDFArray,
  PDFDict,
  PDFName,
  PDFRef,
  PDFStream,
  type PDFDocument,
  type PDFObject,
  type PDFPage,
} from 'pdf-lib';
import { mul, type Glyph, type TextShow } from './content-stream';
import type { RemovalTarget } from './editor-model';
import { toVisualTopLeft, visualBox, type VisualBox } from './geometry';
import { turn } from './local-edit';
import {
  glyphWidth,
  pageContentParts,
  pathKey,
  scanPageText,
  streamBytes,
  type PdfFontDescriptor,
} from './pdf-fonts';

/** Why an original stays in the file under a cover (user-facing). */
export const KEPT = {
  // No longer given (forms are rewritten at any depth); kept for drafts saved with it.
  form: 'Part of this text is inside a shared page object (a form XObject), which is not rewritten.',
  clip: 'This text also clips other content, so removing it could change the page.',
  font: 'The font of this text cannot be read well enough to rewrite it safely.',
  vertical: 'Vertical text is not rewritten.',
  notFound: 'The original text was not found in the page content.',
  page: 'This page’s content could not be read completely.',
  check: 'Removing it would have moved other content, so it was not rewritten.',
  noScan: 'This file could not be read in detail.',
  scan: 'This page is a scanned picture: the new words are drawn over it and the old ones stay in the picture underneath.',
} as const;

/**
 * Whether a point (visual page points) lies on one of the target's lines: within 0.3 em of a baseline (the
 * distance below which paragraphs.ts joins pieces into one line) and inside the line's extent.
 */
export function onTarget(t: RemovalTarget, px: number, py: number): boolean {
  let [x, y] = [px, py];
  if (t.rotation) {
    const [cx, cy] = [t.x + t.w / 2, t.y + t.h / 2];
    const r = (-t.rotation * Math.PI) / 180;
    const [dx, dy] = [px - cx, py - cy];
    x = cx + dx * Math.cos(r) - dy * Math.sin(r);
    y = cy + dx * Math.sin(r) + dy * Math.cos(r);
  }
  const tol = t.size * 0.3;
  return t.lines.some((l) => {
    const pad = l.cut ? 0 : tol;
    return Math.abs(y - l.baseline) <= tol && x >= l.x - pad && x <= l.x + l.w + pad;
  });
}

/** Why a show's glyphs cannot be removed, or null. Shared by the export and the editor's prediction. */
export function showIssue(
  s: Pick<TextShow, 'renderMode' | 'glyphs' | 'size' | 'hScale' | 'parts'>,
  d: PdfFontDescriptor | undefined,
): string | null {
  if (s.renderMode >= 4) return KEPT.clip;
  if (!s.glyphs || !d || d.subtype === 'unknown' || Math.abs(s.size) < 1e-3 || !s.hScale) return KEPT.font;
  if (d.vertical) return KEPT.vertical;
  // A CMap other than Identity (UniGB-UCS2-H, 90ms-RKSJ-H…) maps codes to CIDs and code lengths in ways the scan does
  // not model (it takes the code as the CID): positions and widths would be wrong, and so would the re-check.
  if (d.subtype === 'Type0' && d.encoding === 'cmap') return KEPT.font;
  // Without /Widths a viewer takes advances from the font program, which the compensation could not match.
  if (d.subtype !== 'Type0' && d.subtype !== 'Type3' && !d.widths.length) return KEPT.font;
  const covered = new Map<number, number>();
  for (const g of s.glyphs) covered.set(g.part, (covered.get(g.part) ?? 0) + g.length);
  if (s.parts.some((p, i) => p.kind === 'string' && (covered.get(i) ?? 0) !== p.bytes.length))
    return KEPT.font;
  return null;
}

/** Whether any object of the file other than those in `except` refers to `ref` (direct values, not followed). */
export function referenced(doc: PDFDocument, ref: PDFRef, except: ReadonlySet<PDFRef>): boolean {
  const seen = (v: PDFObject | undefined, depth: number): boolean => {
    if (v === ref) return true;
    if (depth > 32 || !v) return false;
    if (v instanceof PDFDict) return [...v.entries()].some(([, x]) => seen(x, depth + 1));
    if (v instanceof PDFArray) return v.asArray().some((x) => seen(x, depth + 1));
    if (v instanceof PDFStream) return seen(v.dict, depth + 1);
    return false;
  };
  return doc.context.enumerateIndirectObjects().some(([r, v]) => !except.has(r) && seen(v, 0));
}

/** Each glyph's centre on its baseline, in visual page points. */
function glyphCentres(s: TextShow, box: VisualBox) {
  const m = mul(s.textMatrix, s.ctm);
  return (s.glyphs ?? []).map((g) =>
    toVisualTopLeft(box, g.x + (g.advance / 2) * m[0], g.y + (g.advance / 2) * m[1]),
  );
}

const num = (n: number) => {
  const s = n.toFixed(6).replace(/\.?0+$/, '');
  return s === '-0' ? '0' : s;
};
/**
 * A number as written in content with all its digits (a font size set back after a glyph of another font must be
 * the very size the show had: Skia writes sizes such as 14.6599991875, which six decimals would change).
 */
const exact = (n: number) => (/e/i.test(String(n)) ? num(n) : String(n));
const hex = (bytes: Uint8Array) => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');

/** Each glyph's text-space offset from the show's start, and where the show ends (as the interpreter moves). */
function offsets(s: TextShow): { at: number[]; end: number } {
  const th = s.hScale / 100;
  const at: number[] = [];
  let pen = 0;
  let k = 0;
  s.parts.forEach((part, i) => {
    if (part.kind === 'adjust') {
      pen += (-part.value / 1000) * s.size * th;
      return;
    }
    for (; k < s.glyphs!.length && s.glyphs![k].part === i; k++) {
      at.push(pen);
      pen += s.glyphs![k].advance;
    }
  });
  return { at, end: pen };
}

/**
 * A glyph a rewritten show draws: its code bytes (hex), text-space offset and advance. With `font` it is drawn in
 * that font resource instead of the show's own (a letter the show's font lacks).
 */
interface ShowItem {
  hex: string;
  at: number;
  advance: number;
  font?: string;
}

/** A name as written in content (#xx for what a name cannot hold as is). */
export const pdfName = (name: string) =>
  `/${Array.from(new TextEncoder().encode(name), (b) =>
    b > 0x20 && b < 0x7f && !'#()<>[]{}/%'.includes(String.fromCharCode(b))
      ? String.fromCharCode(b)
      : `#${b.toString(16).padStart(2, '0')}`,
  ).join('')}`;

/**
 * The show drawing `items` in order, each at its offset, then moving on to where the original show ended, so that
 * everything after it stays where it was. A TJ number n moves the pen by -n/1000 × size × Tz. A glyph of another
 * font is its own show between two parts of the original one, the font switched back right after it. Everything
 * stays relative to the pen (no Tm): a viewer that rounds glyph widths its own way (PDFium keeps whole units)
 * then places the rest of the line as it placed the original, to within that one glyph's rounding.
 */
function showText(s: TextShow, items: readonly ShowItem[], end: number, tail = true): string {
  const unit = -1000 / (s.size * (s.hScale / 100));
  const segments: string[] = [];
  let out: (string | number)[] = [];
  let pen = 0;
  const move = (to: number) => {
    const n = (to - pen) * unit;
    if (Math.abs(n) <= 1e-6) return;
    out.push(n);
    pen = to;
  };
  const flush = () => {
    if (out.length)
      segments.push(`[${out.map((v) => (typeof v === 'string' ? `<${v}>` : num(v))).join(' ')}] TJ`);
    out = [];
  };
  for (const item of items) {
    move(item.at);
    if (item.font) {
      flush();
      segments.push(
        `${pdfName(item.font)} ${exact(s.size)} Tf <${item.hex}> Tj ${pdfName(s.font!)} ${exact(s.size)} Tf`,
      );
      pen = item.at + item.advance;
      continue;
    }
    const last = out.length - 1;
    if (last >= 0 && typeof out[last] === 'string') out[last] += item.hex;
    else out.push(item.hex);
    pen = item.at + item.advance;
  }
  // Where the show ended, for what follows it pen-relative (`tail`: the caller verifies nothing does).
  if (tail || !items.at(-1)?.font) move(end);
  flush();
  // ' and " also move to the next line (and " sets Tw and Tc): keep that.
  const prefix =
    s.op === "'" ? 'T* ' : s.op === '"' ? `${num(s.wordSpacing)} Tw ${num(s.charSpacing)} Tc T* ` : '';
  return `\n${prefix}${segments.join(' ')}\n`;
}

/** The bytes of glyph k of a show, as hex. */
const glyphHex = (s: TextShow, k: number) => {
  const g = s.glyphs![k];
  const part = s.parts[g.part];
  return part.kind === 'string' ? hex(part.bytes.subarray(g.offset, g.offset + g.length)) : '';
};

/** The show without its `gone` glyphs: everything else stays exactly where it was. */
function rewriteShow(s: TextShow, gone: (k: number) => boolean): string {
  const { at, end } = offsets(s);
  const items = s.glyphs!.flatMap((g, k) =>
    gone(k) ? [] : [{ hex: glyphHex(s, k), at: at[k], advance: g.advance }],
  );
  return showText(s, items, end);
}

function splice(content: Uint8Array, edits: { start: number; end: number; text: string }[]): Uint8Array {
  const parts: Uint8Array[] = [];
  let at = 0;
  for (const e of [...edits].sort((a, b) => a.start - b.start)) {
    parts.push(content.subarray(at, e.start), new TextEncoder().encode(e.text));
    at = e.end;
  }
  parts.push(content.subarray(at));
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let pos = 0;
  for (const p of parts) {
    out.set(p, pos);
    pos += p.length;
  }
  return out;
}

/** The content streams (and the array holding them) a /Contents value refers to. */
function contentRefs(doc: PDFDocument, raw: PDFObject | undefined): PDFRef[] {
  const refs = raw instanceof PDFRef ? [raw] : [];
  const value = raw instanceof PDFRef ? doc.context.lookup(raw) : raw;
  if (value instanceof PDFArray)
    for (const item of value.asArray()) if (item instanceof PDFRef) refs.push(item);
  return refs;
}

/** Every content stream part decodes, all within the scan's budget (a part left out would be lost by the rewrite). */
export function decodable(page: PDFPage): boolean {
  try {
    return pageContentParts(page).every((bytes) => bytes !== null);
  } catch {
    return false;
  }
}

/**
 * Delete from the file those of `candidates` (a page's previous content, resources and forms) that nothing refers
 * to any more, so the text they held does not stay in the saved file. Repeated, since one may hold the last
 * reference to another.
 */
export function sweep(doc: PDFDocument, candidates: readonly PDFRef[]) {
  const left = new Set(candidates);
  for (let again = true; again;) {
    again = false;
    for (const ref of left) {
      if (referenced(doc, ref, new Set([ref]))) continue;
      doc.context.delete(ref);
      left.delete(ref);
      again = true;
    }
  }
}

/**
 * What a rewritten show draws afterwards: one of its own glyphs (code and user-space origin), or a glyph of another
 * font (`foreign`: its origin only).
 */
type Drawn = Pick<Glyph, 'code' | 'x' | 'y'> & { foreign?: boolean };

/** A show's new operator text and what it must draw afterwards, in order. */
interface Rewrite {
  text: string;
  drawn: readonly Drawn[];
  /** The bytes it replaces when more than the show itself (switchSpan). */
  span?: { start: number; end: number };
}

/**
 * One drawing of a content stream: the page's content, or a form as one chain of `Do` operators draws it. A form
 * drawn twice is two of these, so that one drawing can change and the other stay.
 */
interface StreamNode {
  key: string;
  parent: StreamNode | null;
  /** The name its parent draws it by and the byte range of that `Do` there. */
  name: string;
  call: { start: number; end: number };
  /** Null for the page content. */
  form: { ref: PDFRef | null; stream: PDFStream } | null;
  bytes: Uint8Array;
  /** Where its resource names are looked up: its own resources, else its parent's. */
  resources: PDFDict | undefined;
  edits: { start: number; end: number; text: string }[];
  /** Resources it gains: fonts of glyphs its own fonts lack, and changed forms it draws (by name). */
  fonts: Map<PDFRef, string>;
  xobjects: Map<string, PDFRef>;
}

export const dictAt = (dict: PDFDict | undefined, key: string): PDFDict | undefined => {
  try {
    return dict?.lookupMaybe(PDFName.of(key), PDFDict);
  } catch {
    return undefined;
  }
};

const chainKey = (chain: readonly number[]) => chain.join('/');

/**
 * Rewrites shows of a page where they are: in a NEW page content stream, and for text inside form XObjects (at any
 * depth, drawn once or several times) in a NEW copy of each form on the way, which only this drawing uses. Shared
 * streams and resource dictionaries are never changed. The page is then interpreted again and must draw exactly
 * what the rewrites say, else everything is put back.
 */
export function rewriter(doc: PDFDocument, page: PDFPage, scan: ReturnType<typeof scanPageText>) {
  let pageResources: PDFDict | undefined;
  try {
    pageResources = page.node.Resources();
  } catch {
    pageResources = undefined;
  }
  const blank = () => ({ edits: [], fonts: new Map<PDFRef, string>(), xobjects: new Map<string, PDFRef>() });
  const root: StreamNode = {
    key: '',
    parent: null,
    name: '',
    call: { start: 0, end: 0 },
    form: null,
    bytes: scan.content,
    resources: pageResources,
    ...blank(),
  };
  const nodes = new Map<string, StreamNode | null>([['', root]]);
  const nodeOf = (path: readonly string[], chain: readonly number[]): StreamNode | null => {
    const key = chainKey(chain);
    if (nodes.has(key)) return nodes.get(key)!;
    let node: StreamNode | null = null;
    const parent = path.length === chain.length ? nodeOf(path.slice(0, -1), chain.slice(0, -1)) : null;
    if (parent) {
      const name = path[path.length - 1];
      const start = chain[chain.length - 1];
      const use = scan.xobjects.find(
        (x) => x.name === name && x.start === start && chainKey(x.chain) === parent.key,
      );
      let form: StreamNode['form'] = null;
      try {
        const raw = dictAt(parent.resources, 'XObject')?.get(PDFName.of(name));
        const value = raw instanceof PDFRef ? doc.context.lookup(raw) : raw;
        if (value instanceof PDFStream) form = { ref: raw instanceof PDFRef ? raw : null, stream: value };
      } catch {
        form = null;
      }
      const bytes = form && streamBytes(form.stream);
      if (use && form && bytes)
        node = {
          key,
          parent,
          name,
          call: { start: use.start, end: use.end },
          form,
          bytes,
          resources: dictAt(form.stream.dict, 'Resources') ?? parent.resources,
          ...blank(),
        };
    }
    nodes.set(key, node);
    return node;
  };

  // New resource names never collide with a name the page or its forms already use.
  const taken = new Set<string>(scan.xobjects.map((x) => x.name));
  for (const map of scan.fonts.values()) for (const name of map.keys()) taken.add(name);
  for (const s of scan.shows) if (s.font) taken.add(s.font);
  let counter = 0;
  const fresh = (prefix: string) => {
    let name: string;
    do name = `${prefix}${++counter}`;
    while (taken.has(name));
    taken.add(name);
    return name;
  };
  /** Fonts added for glyphs of another font, by their new resource name: each glyph's width (bytes as hex). */
  const foreign = new Map<string, Map<string, number>>();

  /**
   * The resource name of a font a show's stream gains for a glyph its own font lacks (`hex` bytes, `width` at size
   * 1), or null.
   */
  const fontName = (s: TextShow, glyph: { ref: PDFRef; hex: string; width: number }): string | null => {
    const node = nodeOf(s.path, s.chain);
    if (!node) return null;
    let name = node.fonts.get(glyph.ref);
    if (!name) {
      node.fonts.set(glyph.ref, (name = fresh('NvF')));
      foreign.set(name, new Map());
    }
    foreign.get(name)!.set(glyph.hex.toLowerCase(), glyph.width);
    return name;
  };
  /** Those glyphs' metrics for the check: the fonts may only be written into the file when it is saved. */
  const metrics = (name: string) => {
    const widths = foreign.get(name);
    return widths
      ? {
          codes: (bytes: Uint8Array) => [{ code: parseInt(hex(bytes) || '0', 16), length: bytes.length }],
          width: (code: number) => [...widths].find(([h]) => parseInt(h, 16) === code)?.[1] ?? 0,
        }
      : undefined;
  };

  /** A copy of `base` with the fonts and forms a stream gained (the dictionaries it changes are copied too). */
  const resourcesWith = (base: PDFDict | undefined, node: StreamNode): PDFDict => {
    const out = base ? base.clone(doc.context) : doc.context.obj({});
    const groups: [string, [string, PDFRef][]][] = [
      ['Font', [...node.fonts].map(([ref, name]) => [name, ref])],
      ['XObject', [...node.xobjects]],
    ];
    for (const [group, entries] of groups) {
      if (!entries.length) continue;
      const dict = dictAt(out, group)?.clone(doc.context) ?? doc.context.obj({});
      for (const [name, ref] of entries) dict.set(PDFName.of(name), ref);
      out.set(PDFName.of(group), dict);
    }
    return out;
  };

  /**
   * The page's fonts of earlier edits (NvF) that its new content no longer selects, taken out of a copy of its
   * resources; returns their references (to be swept).
   */
  const pruneFonts = (content: Uint8Array): PDFRef[] => {
    let resources: PDFDict | undefined;
    try {
      resources = page.node.Resources();
    } catch {
      return [];
    }
    const fonts = dictAt(resources, 'Font');
    if (!resources || !fonts) return [];
    const text = new TextDecoder('latin1').decode(content);
    const unused = fonts
      .keys()
      .map((k) => k.decodeText())
      .filter((name) => /^NvF\d+$/.test(name) && !new RegExp(`/${name}\\s`).test(text));
    if (!unused.length) return [];
    const copy = fonts.clone(doc.context);
    const refs: PDFRef[] = [];
    for (const name of unused) {
      const v = copy.get(PDFName.of(name));
      if (v instanceof PDFRef) refs.push(v);
      copy.delete(PDFName.of(name));
    }
    const out = resources.clone(doc.context);
    out.set(PDFName.of('Font'), copy);
    page.node.set(PDFName.of('Resources'), out);
    return refs;
  };
  /** `prune`: the page's fonts of earlier edits (NvF) that its new content no longer selects leave its resources. */
  const apply = (
    rewrites: ReadonlyMap<TextShow, Rewrite>,
    prune = false,
    /** Other byte ranges of the page content to replace (the /ActualText of a span whose glyphs changed). */
    extra: readonly { start: number; end: number; text: string }[] = [],
  ): boolean => {
    const expected: Drawn[] = [];
    root.edits.push(...extra);
    for (const s of scan.shows) {
      const r = rewrites.get(s);
      expected.push(...(r ? r.drawn : (s.glyphs ?? [])));
      if (!r) continue;
      const node = nodeOf(s.path, s.chain);
      if (!node) return false;
      node.edits.push({ start: r.span?.start ?? s.start, end: r.span?.end ?? s.end, text: r.text });
    }
    for (const n of nodes.values()) {
      const sorted = [...(n?.edits ?? [])].sort((a, b) => a.start - b.start);
      if (sorted.some((e, i) => i > 0 && e.start < sorted[i - 1].end)) return false;
    }

    const created: PDFRef[] = [];
    const old = page.node.get(PDFName.of('Contents'));
    const oldResources = page.node.get(PDFName.of('Resources'));
    const stale: PDFRef[] = [];
    let ok = true;
    try {
      // Deepest first: a changed form becomes a copy, and what draws it then draws the copy.
      const forms = [...nodes.values()]
        .filter((n): n is StreamNode => !!n && !!n.form)
        .sort((a, b) => b.key.split('/').length - a.key.split('/').length);
      for (const n of forms) {
        if (!n.edits.length && !n.fonts.size && !n.xobjects.size) continue;
        const copy = doc.context.flateStream(splice(n.bytes, n.edits));
        for (const [k, v] of n.form!.stream.dict.entries())
          if (!['Length', 'Filter', 'DecodeParms'].includes(k.decodeText())) copy.dict.set(k, v);
        if (n.fonts.size || n.xobjects.size)
          copy.dict.set(PDFName.of('Resources'), resourcesWith(n.resources, n));
        const ref = doc.context.register(copy);
        created.push(ref);
        const parent = n.parent!;
        const uses = scan.xobjects.filter((x) => x.name === n.name && chainKey(x.chain) === parent.key);
        if (uses.length === 1) {
          // The only drawing of it there: the same name now means the copy.
          parent.xobjects.set(n.name, ref);
          if (n.form!.ref) stale.push(n.form!.ref);
        } else {
          // Drawn several times: this drawing alone goes to the copy, under a new name.
          const name = fresh('NvX');
          parent.xobjects.set(name, ref);
          parent.edits.push({ start: n.call.start, end: n.call.end, text: `${pdfName(name)} Do` });
        }
      }
      if (root.edits.length) {
        const content = doc.context.register(doc.context.flateStream(splice(scan.content, root.edits)));
        created.push(content);
        page.node.set(PDFName.of('Contents'), content);
      }
      if (root.fonts.size || root.xobjects.size)
        page.node.set(PDFName.of('Resources'), resourcesWith(root.resources, root));
    } catch {
      ok = false;
    }

    let same = false;
    try {
      const after = ok ? scanPageText(page, { metrics }) : null;
      const now: Drawn[] = [];
      for (const s of after?.shows ?? [])
        if (s.font && foreign.has(s.font))
          now.push({ code: -1, x: s.origin[0], y: s.origin[1], foreign: true });
        else now.push(...(s.glyphs ?? []));
      same =
        !!after &&
        !after.truncated &&
        now.length === expected.length &&
        now.every(
          (g, i) =>
            !!g.foreign === !!expected[i].foreign &&
            (g.foreign || g.code === expected[i].code) &&
            Math.abs(g.x - expected[i].x) < 0.01 &&
            Math.abs(g.y - expected[i].y) < 0.01,
        );
    } catch {
      same = false;
    }
    if (!same) {
      if (old) page.node.set(PDFName.of('Contents'), old);
      else page.node.delete(PDFName.of('Contents'));
      if (oldResources) page.node.set(PDFName.of('Resources'), oldResources);
      else page.node.delete(PDFName.of('Resources'));
      for (const ref of created) doc.context.delete(ref);
      return false;
    }
    // What the page no longer uses leaves the file when nothing else uses it (its text would stay in the file).
    const gone = [...stale];
    if (prune && root.edits.length) gone.push(...pruneFonts(splice(scan.content, root.edits)));
    if (root.edits.length) gone.push(...contentRefs(doc, old));
    if (oldResources instanceof PDFRef && oldResources !== page.node.get(PDFName.of('Resources')))
      gone.push(oldResources);
    sweep(doc, gone);
    return true;
  };

  return { apply, fontName };
}

/**
 * Remove the original glyphs on each target's lines from the page content. Returns, per target, null when
 * its glyphs are gone, or why it was left in place (the caller then covers it). Never throws for bad content.
 */
export function removeText(
  doc: PDFDocument,
  page: PDFPage,
  targets: readonly RemovalTarget[],
): (string | null)[] {
  if (!targets.length) return [];
  const all = (reason: string) => targets.map(() => reason);
  if (!decodable(page)) return all(KEPT.page);
  const scan = scanPageText(page);
  // A form nested deeper than the scan follows could hold text on the lines without our seeing it.
  if (scan.truncated || scan.xobjects.some((x) => x.kind === 'form' && !x.expanded)) return all(KEPT.page);

  const box = visualBox(page);
  const reasons: (string | null)[] = targets.map(() => null);
  const found = targets.map(() => false);
  const hits = new Map<TextShow, number[]>();
  for (const s of scan.shows) {
    const issue = showIssue(s, s.font ? scan.fonts.get(pathKey(s.path))?.get(s.font) : undefined);
    const points = s.glyphs ? glyphCentres(s, box) : [toVisualTopLeft(box, s.origin[0], s.origin[1])];
    const at = points.map((p) => targets.findIndex((t) => onTarget(t, p.x, p.y)));
    for (const i of at) {
      if (i < 0) continue;
      found[i] = true;
      if (issue) reasons[i] ??= issue;
    }
    if (s.glyphs && at.some((i) => i >= 0)) hits.set(s, at);
  }
  found.forEach((f, i) => {
    if (!f) reasons[i] ??= KEPT.notFound;
  });

  const rewrites = new Map<TextShow, Rewrite>();
  for (const s of scan.shows) {
    const at = hits.get(s);
    const gone = (k: number) => !!at && at[k] >= 0 && reasons[at[k]] === null;
    if (at && s.glyphs!.some((_, k) => gone(k)))
      rewrites.set(s, { text: rewriteShow(s, gone), drawn: s.glyphs!.filter((_, k) => !gone(k)) });
  }
  if (!rewrites.size) return reasons;
  return rewriter(doc, page, scan).apply(rewrites) ? reasons : reasons.map((r) => r ?? KEPT.check);
}

/** An original glyph of a line: where it starts (visual page points) and its code. */
interface LineGlyphRef {
  x: number;
  code: number;
}

/**
 * A new glyph of a line: a code of the font of the show it joins, or (`foreign`) a glyph of another font of the
 * file, for a letter the show's font lacks: that font, the glyph's bytes as hex and its width at size 1 (as the
 * font's widths give it to a viewer). Nothing else of the show changes.
 */
export interface AddedGlyph {
  x: number;
  code: number;
  foreign?: { ref: PDFRef; hex: string; width: number };
}

/**
 * One changed line of a local edit, for in-place substitution: the original glyphs that go, those that move along
 * the baseline (visual points), and the new glyphs, written in the show of the original glyph `anchor` right before
 * it (or after it with `after`) at visual x.
 */
export interface Substitution {
  /** Rotated text: positions are in the text's upright frame, turned by `deg` about (cx, cy) on the page. */
  frame?: { deg: number; cx: number; cy: number };
  baseline: number;
  size: number;
  remove: LineGlyphRef[];
  move: (LineGlyphRef & { dx: number })[];
  add: AddedGlyph[];
  anchor: LineGlyphRef & { after: boolean };
}

/**
 * Change a local edit's glyphs where they are in the page content (see the file comment). All or nothing: false
 * (and the page as it was) when a glyph cannot be found exactly once, a show cannot be rewritten, the text does not
 * run left to right on the page, or the result is not exactly the planned glyphs; the caller then falls back.
 */
export function substituteText(doc: PDFDocument, page: PDFPage, lines: readonly Substitution[]): boolean {
  if (!lines.length || !decodable(page)) return false;
  let scan: ReturnType<typeof scanPageText>;
  try {
    scan = scanPageText(page);
  } catch {
    return false;
  }
  if (scan.truncated || scan.xobjects.some((x) => x.kind === 'form' && !x.expanded)) return false;
  const box = visualBox(page);
  const descriptor = (s: TextShow) => (s.font ? scan.fonts.get(pathKey(s.path))?.get(s.font) : undefined);

  // Where each glyph of the page starts, visually, and in a line's frame (upright for rotated text).
  const starts = scan.shows.map((s) => (s.glyphs ?? []).map((g) => toVisualTopLeft(box, g.x, g.y)));
  const framed = (f: Substitution['frame'], x: number, y: number): [number, number] =>
    f ? turn(x, y, -f.deg, f.cx, f.cy) : [x, y];
  const find = (ref: LineGlyphRef, l: Substitution): [TextShow, number] | null => {
    let hit: [TextShow, number] | null = null;
    for (const [i, s] of scan.shows.entries())
      for (const [k, v] of starts[i].entries()) {
        if (s.glyphs![k].code !== ref.code) continue;
        const [x, y] = framed(l.frame, v.x, v.y);
        if (Math.abs(x - ref.x) < 0.02 && Math.abs(y - l.baseline) <= l.size * 0.3) {
          if (hit) return null;
          hit = [s, k];
        }
      }
    return hit;
  };

  /** Per show: what happens to its glyphs and what it gains. */
  type Plan = {
    gone: Set<number>;
    moved: Map<number, number>;
    added: (AddedGlyph & { before: number; after: boolean; ax: number })[];
    frame?: Substitution['frame'];
  };
  const plans = new Map<TextShow, Plan>();
  const plan = (s: TextShow) => {
    if (!plans.has(s)) plans.set(s, { gone: new Set(), moved: new Map(), added: [] });
    return plans.get(s)!;
  };
  for (const l of lines) {
    for (const ref of l.remove) {
      const hit = find(ref, l);
      if (!hit) return false;
      plan(hit[0]).gone.add(hit[1]);
      plan(hit[0]).frame = l.frame;
    }
    for (const ref of l.move) {
      const hit = find(ref, l);
      if (!hit) return false;
      plan(hit[0]).moved.set(hit[1], ref.dx);
      plan(hit[0]).frame = l.frame;
    }
    if (l.add.length) {
      const hit = find(l.anchor, l);
      if (!hit) return false;
      const p = plan(hit[0]);
      p.frame = l.frame;
      for (const a of l.add) p.added.push({ ...a, before: hit[1], after: l.anchor.after, ax: l.anchor.x });
    }
  }

  // A show left with no glyph is dropped, with the switch to a font of an earlier edit around it (D9: nothing
  // empty or unused stays in the file), when the page then still draws everything else where it was (text placed
  // by Td, as Skia writes it); else only the switch goes and the show stays as the pen move it was (text placed
  // pen-relative); else, as a last resort, both stay.
  return attempt('drop') || attempt('move') || attempt('keep');

  function attempt(emptied: 'drop' | 'move' | 'keep'): boolean {
    const streams = rewriter(doc, page, scan);
    const rewrites = new Map<TextShow, Rewrite>();
    for (const [s, p] of plans) {
      const d = descriptor(s);
      if (showIssue(s, d) || !d) return false;
      // The baseline must run left to right in the line's frame: a text-space unit along it is `len` points.
      const m = mul(s.textMatrix, s.ctm);
      const u0 = toVisualTopLeft(box, m[4], m[5]);
      const u1 = toVisualTopLeft(box, m[4] + m[0], m[5] + m[1]);
      const v0 = framed(p.frame, u0.x, u0.y);
      const v1 = framed(p.frame, u1.x, u1.y);
      const len = v1[0] - v0[0];
      if (!(len > 1e-9) || Math.abs(v1[1] - v0[1]) > len * 1e-4) return false;
      const th = s.hScale / 100;
      const { at, end } = offsets(s);
      const position = (offset: number) => ({
        x: offset * m[0] + s.rise * m[2] + m[4],
        y: offset * m[1] + s.rise * m[3] + m[5],
      });
      const items: ShowItem[] = [];
      const drawn: Drawn[] = [];
      let failed = false;
      const insert = (k: number, after: boolean) => {
        for (const a of p.added.filter((n) => n.before === k && n.after === after)) {
          const offset = at[k] + (a.x - a.ax) / len;
          if (a.foreign) {
            const font = streams.fontName(s, a.foreign);
            const advance = (a.foreign.width * s.size + s.charSpacing) * th;
            if (font) items.push({ hex: a.foreign.hex, at: offset, advance, font });
            else failed = true;
            drawn.push({ code: -1, ...position(offset), foreign: true });
            continue;
          }
          const advance =
            (glyphWidth(d, a.code) * s.size +
              s.charSpacing +
              (d.bytesPerCode === 1 && a.code === 32 ? s.wordSpacing : 0)) *
            th;
          items.push({ hex: a.code.toString(16).padStart(d.bytesPerCode * 2, '0'), at: offset, advance });
          drawn.push({ code: a.code, ...position(offset) });
        }
      };
      s.glyphs!.forEach((g, k) => {
        insert(k, false);
        if (!p.gone.has(k)) {
          const dx = p.moved.get(k);
          const offset = dx === undefined ? at[k] : at[k] + dx / len;
          items.push({ hex: glyphHex(s, k), at: offset, advance: g.advance });
          drawn.push(dx === undefined ? g : { code: g.code, ...position(offset) });
        }
        insert(k, true);
      });
      if (failed) return false;
      const span = emptied !== 'keep' && !items.length ? switchSpan(s, scan.content) : null;
      rewrites.set(s, {
        // 'move': the pen move alone, in the font switched back to (the same size, so the same move).
        text: emptied === 'drop' && !items.length ? '\n' : showText(s, items, end, emptied !== 'drop'),
        drawn,
        ...(span ? { span } : {}),
      });
    }
    // A page-level span whose glyphs changed loses its /ActualText (Skia wraps a ligature in one saying "fi"):
    // the text of what it now draws is its glyphs' own.
    const texts = new Map<number, { start: number; end: number; text: string }>();
    for (const [s, p] of plans)
      if (!s.chain.length && (p.gone.size || p.added.length))
        for (const r of actualTexts(scan.content, s.start)) texts.set(r.start, { ...r, text: '' });
    return streams.apply(rewrites, emptied !== 'keep', [...texts.values()]);
  }
}

/**
 * The `/ActualText …` entries of the marked-content spans (`BDC` with an inline property list) still open at byte
 * `at` of a content stream.
 */
export function actualTexts(content: Uint8Array, at: number): { start: number; end: number }[] {
  const text = new TextDecoder('latin1').decode(content.subarray(0, at));
  const open: { start: number; dict: string }[] = [];
  const marks =
    /(<<(?:[^<>]|<[^<>]*>|<<(?:[^<>]|<[^<>]*>)*>>)*>>)\s*BDC(?=[\s/[<(]|$)|(?:^|[\s\]>)])(BDC|BMC|EMC)(?=[\s/[<(]|$)/g;
  for (let m = marks.exec(text); m; m = marks.exec(text)) {
    if (m[1] !== undefined) open.push({ start: m.index, dict: m[1] });
    else if (m[2] === 'EMC') open.pop();
    else open.push({ start: m.index, dict: '' });
  }
  return open.flatMap(({ start, dict }) => {
    const a = /\/ActualText\s*(\((?:\\.|[^\\)])*\)|<[0-9a-fA-F\s]*>)/.exec(dict);
    return a ? [{ start: start + a.index, end: start + a.index + a[0].length }] : [];
  });
}

/**
 * The bytes of a page-level show of a font an earlier edit added (`NvF`, see rewriter) with the switches to it and
 * back around it ("/NvF1 12 Tf <0037> Tj /F4 12 Tf"), or null.
 */
function switchSpan(s: TextShow, content: Uint8Array): { start: number; end: number } | null {
  if (s.chain.length || !s.font?.startsWith('NvF')) return null;
  const text = (a: number, b: number) => new TextDecoder('latin1').decode(content.subarray(a, b));
  const before = text(Math.max(0, s.start - 80), s.start);
  const after = text(s.end, s.end + 80);
  const a = /\/NvF\d+\s+[-+\d.]+\s+Tf\s*$/.exec(before);
  const b = /^\s*\/[^\s/<>[\]()%]+\s+[-+\d.]+\s+Tf/.exec(after);
  return a && b ? { start: s.start - (before.length - a.index), end: s.end + b[0].length } : null;
}
