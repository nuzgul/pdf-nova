/**
 * Real removal of replaced text (plan step S26): the page's own content stream is rewritten so the glyphs of
 * a lifted paragraph are gone, instead of only being covered. A show that is only partly inside is split: each
 * removed glyph becomes a TJ adjustment of exactly its advance, so everything after it stays where it was.
 *
 * Page-level text and text in a form XObject drawn once by the page itself are rewritten. Text in nested or
 * repeated forms, clipping text, and fonts whose advances cannot be trusted are left alone: the caller covers them
 * instead and says why. The page gets a NEW content stream, and a rewritten form a NEW form object that only this
 * page's own resources point to, so a stream shared with other pages is never changed; an old one is deleted from
 * the file when nothing else uses it. Every rewrite is checked by interpreting the page again: all other glyphs
 * must keep their codes and positions, else the page is restored.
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
import { mul, type Glyph, type InterpretResult, type TextShow } from './content-stream';
import type { RemovalTarget } from './editor-model';
import { toVisualTopLeft, visualBox, type VisualBox } from './geometry';
import { pathKey, scanPageText, streamBytes, type PdfFontDescriptor } from './pdf-fonts';

/** Why an original stays in the file under a cover (user-facing). */
export const KEPT = {
  form: 'Part of this text is inside a shared page object (a form XObject), which is not rewritten.',
  clip: 'This text also clips other content, so removing it could change the page.',
  font: 'The font of this text cannot be read well enough to rewrite it safely.',
  vertical: 'Vertical text is not rewritten.',
  notFound: 'The original text was not found in the page content.',
  page: 'This page’s content could not be read completely.',
  check: 'Removing it would have moved other content, so it was not rewritten.',
  noScan: 'This file could not be read in detail.',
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
  s: Pick<TextShow, 'path' | 'renderMode' | 'glyphs' | 'size' | 'hScale' | 'parts'>,
  d: PdfFontDescriptor | undefined,
  /** How often the page draws the form the show is in (formUses). */
  uses = 0,
): string | null {
  if (s.path.length > 1 || (s.path.length === 1 && uses !== 1)) return KEPT.form;
  if (s.renderMode >= 4) return KEPT.clip;
  if (!s.glyphs || !d || d.subtype === 'unknown' || Math.abs(s.size) < 1e-3 || !s.hScale) return KEPT.font;
  if (d.vertical) return KEPT.vertical;
  // Without /Widths a viewer takes advances from the font program, which the compensation could not match.
  if (d.subtype !== 'Type0' && d.subtype !== 'Type3' && !d.widths.length) return KEPT.font;
  const covered = new Map<number, number>();
  for (const g of s.glyphs) covered.set(g.part, (covered.get(g.part) ?? 0) + g.length);
  if (s.parts.some((p, i) => p.kind === 'string' && (covered.get(i) ?? 0) !== p.bytes.length))
    return KEPT.font;
  return null;
}

/** How many times the page's own content draws each form XObject (by resource name). */
export function formUses(scan: Pick<InterpretResult, 'xobjects'>): Map<string, number> {
  const uses = new Map<string, number>();
  for (const x of scan.xobjects)
    if (!x.path.length && x.kind === 'form') uses.set(x.name, (uses.get(x.name) ?? 0) + 1);
  return uses;
}

/** Whether any object of the file other than those in `except` refers to `ref` (direct values, not followed). */
function referenced(doc: PDFDocument, ref: PDFRef, except: ReadonlySet<PDFRef>): boolean {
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

/** The form a page draws by name, from its (possibly inherited) resources. */
function pageForm(page: PDFPage, name: string): { ref: PDFRef | null; stream: PDFStream } | null {
  try {
    const xobjects = page.node.Resources()?.lookupMaybe(PDFName.of('XObject'), PDFDict);
    const raw = xobjects?.get(PDFName.of(name));
    const value = raw instanceof PDFRef ? page.doc.context.lookup(raw) : raw;
    return value instanceof PDFStream ? { ref: raw instanceof PDFRef ? raw : null, stream: value } : null;
  } catch {
    return null;
  }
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
const hex = (bytes: Uint8Array) => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');

/** The show without its `gone` glyphs: a TJ whose adjustments replace them by their exact advance. */
function rewriteShow(s: TextShow, gone: (k: number) => boolean): string {
  const glyphs = s.glyphs!;
  // A TJ number n moves the pen by -n/1000 × size × Tz; a glyph's advance already includes Tc, Tw and Tz.
  const unit = -1000 / (s.size * (s.hScale / 100));
  const out: (string | number)[] = [];
  const add = (v: string | number) => {
    const last = out.length - 1;
    if (last >= 0 && typeof out[last] === typeof v) out[last] = (out[last] as never) + (v as never);
    else out.push(v);
  };
  let k = 0;
  s.parts.forEach((part, i) => {
    if (part.kind === 'adjust') return add(part.value);
    for (; k < glyphs.length && glyphs[k].part === i; k++) {
      const g = glyphs[k];
      add(gone(k) ? g.advance * unit : hex(part.bytes.subarray(g.offset, g.offset + g.length)));
    }
  });
  const body = out
    .filter((v) => typeof v === 'string' || Math.abs(v) > 1e-9)
    .map((v) => (typeof v === 'string' ? `<${v}>` : num(v)))
    .join(' ');
  // ' and " also move to the next line (and " sets Tw and Tc): keep that.
  const prefix =
    s.op === "'" ? 'T* ' : s.op === '"' ? `${num(s.wordSpacing)} Tw ${num(s.charSpacing)} Tc T* ` : '';
  return `\n${prefix}${body ? `[${body}] TJ` : ''}\n`;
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

/** The page's content streams (and the array holding them), as references. */
function contentRefs(page: PDFPage): PDFRef[] {
  const raw = page.node.get(PDFName.of('Contents'));
  const refs = raw instanceof PDFRef ? [raw] : [];
  const value = raw instanceof PDFRef ? page.doc.context.lookup(raw) : raw;
  if (value instanceof PDFArray)
    for (const item of value.asArray()) if (item instanceof PDFRef) refs.push(item);
  return refs;
}

/** Every content stream part decodes (an undecodable part would be lost by the rewrite). */
function decodable(page: PDFPage): boolean {
  try {
    const contents = page.node.Contents();
    const parts = contents instanceof PDFArray ? contents.asArray() : contents ? [contents] : [];
    return parts.every((p: PDFObject) => streamBytes(page.doc.context.lookup(p)) !== null);
  } catch {
    return false;
  }
}

/** Delete the page's previous content objects from the file when no other page uses them. */
function dropUnused(doc: PDFDocument, page: PDFPage, old: PDFRef[]) {
  const used = new Set<PDFRef>();
  for (const other of doc.getPages()) if (other !== page) for (const ref of contentRefs(other)) used.add(ref);
  for (const ref of old) {
    const value = doc.context.lookup(ref);
    if (!used.has(ref) && (value instanceof PDFStream || value instanceof PDFArray)) doc.context.delete(ref);
  }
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
  const uses = formUses(scan);
  const reasons: (string | null)[] = targets.map(() => null);
  const found = targets.map(() => false);
  const hits = new Map<TextShow, number[]>();
  for (const s of scan.shows) {
    const issue = showIssue(
      s,
      s.font ? scan.fonts.get(pathKey(s.path))?.get(s.font) : undefined,
      s.path.length ? (uses.get(s.path[0]) ?? 0) : 0,
    );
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

  // Edits per stream: '' for the page content, else the name of a form the page draws once.
  const edits = new Map<string, { start: number; end: number; text: string }[]>();
  const kept: Glyph[] = [];
  for (const s of scan.shows) {
    const at = hits.get(s);
    const gone = (k: number) => !!at && at[k] >= 0 && reasons[at[k]] === null;
    s.glyphs?.forEach((g, k) => !gone(k) && kept.push(g));
    if (at && s.glyphs!.some((_, k) => gone(k))) {
      const key = s.path[0] ?? '';
      if (!edits.has(key)) edits.set(key, []);
      edits.get(key)!.push({ start: s.start, end: s.end, text: rewriteShow(s, gone) });
    }
  }
  if (!edits.size) return reasons;

  const created: PDFRef[] = [];
  const old = page.node.get(PDFName.of('Contents'));
  const oldResources = page.node.get(PDFName.of('Resources'));
  const oldRefs = contentRefs(page);
  const oldForms: PDFRef[] = [];
  let ok = true;
  for (const [key, list] of edits) {
    if (!key) {
      const fresh = doc.context.register(doc.context.flateStream(splice(scan.content, list)));
      created.push(fresh);
      page.node.set(PDFName.of('Contents'), fresh);
      continue;
    }
    // A copy of the form without the glyphs; only this page's resources (copied too) point to it.
    const form = pageForm(page, key);
    const bytes = form && streamBytes(form.stream);
    const resources = page.node.Resources()?.clone(doc.context);
    const xobjects = resources?.lookupMaybe(PDFName.of('XObject'), PDFDict)?.clone(doc.context);
    if (!form || !bytes || !resources || !xobjects) {
      ok = false;
      break;
    }
    const copy = doc.context.flateStream(splice(bytes, list));
    for (const [k, v] of form.stream.dict.entries())
      if (!['Length', 'Filter', 'DecodeParms'].includes(k.decodeText())) copy.dict.set(k, v);
    const ref = doc.context.register(copy);
    created.push(ref);
    if (form.ref) oldForms.push(form.ref);
    xobjects.set(PDFName.of(key), ref);
    resources.set(PDFName.of('XObject'), xobjects);
    page.node.set(PDFName.of('Resources'), resources);
  }
  let same = false;
  try {
    const after = ok ? scanPageText(page) : null;
    const now = after ? after.shows.flatMap((s) => s.glyphs ?? []) : [];
    same =
      !!after &&
      !after.truncated &&
      now.length === kept.length &&
      now.every(
        (g, i) =>
          g.code === kept[i].code && Math.abs(g.x - kept[i].x) < 0.01 && Math.abs(g.y - kept[i].y) < 0.01,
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
    return reasons.map((r) => r ?? KEPT.check);
  }
  if (edits.has('')) dropUnused(doc, page, oldRefs);
  // The original form leaves the file when nothing else draws it (its text would stay in the file).
  for (const ref of oldForms) if (!referenced(doc, ref, new Set([ref]))) doc.context.delete(ref);
  return reasons;
}
