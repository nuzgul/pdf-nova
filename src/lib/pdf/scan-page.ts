/**
 * Engine-worker side of Edit Text detection: reads a page's own text shows (font resource, exact colour,
 * Tc/Tw/Tz/Tr, alpha, glyph origins) with pdf-lib + content-stream.ts, which pdf.js does not expose.
 *
 * One pdf-lib document is cached per document token (bounded LRU) so each page scan after the first costs
 * only that page's content. The bytes are posted once per document; a scan without bytes for an unknown
 * token answers NEED_BYTES so the client resends them (e.g. after the worker was restarted).
 */
import { PDFDict, PDFDocument, PDFName, PDFRef, PDFStream, type PDFObject } from 'pdf-lib';
import { mul, type Fill, type Matrix } from './content-stream';
import { toVisualTopLeft, visualBox, type VisualBox } from './geometry';
import { PdfOpError } from './ops';
import { showIssue } from './remove-text';
import {
  pathKey,
  readFontDescriptor,
  scanPageText,
  type FontSubtype,
  type PdfFontDescriptor,
} from './pdf-fonts';

const MAX_DOCS = 2;
const MAX_DOCUMENT_FONTS = 512;
const MAX_POINTS = 200_000;

/** One text show of the page, with its style in the units the editor uses. */
export interface ScannedShow {
  /** Key into PageScan.fonts, null before any Tf or for an unreadable font. */
  font: string | null;
  /** Font resource name ("F1") and form XObject path ([] = page content). */
  resource: string | null;
  path: string[];
  opIndex: number;
  /** Effective size in points (Tf × text matrix × CTM), decimals kept. */
  size: number;
  /** First glyph origin in PDF user space. */
  origin: [number, number];
  /** First glyph origin in visual page points (top-left origin), and the baseline angle clockwise. */
  visual: { x: number; y: number; angle: number };
  /** Glyph origins in user space, flattened [x0, y0, x1, y1…] (the origin alone without font metrics). */
  points: number[];
  /**
   * Per glyph of `points` (when known): its text ('' when the font does not say) and the x where its advance
   * ends, in user space. Where each original character sits, for edits that keep the others (local-edit.ts).
   */
  chars?: string[];
  ends?: number[];
  /** The y of those ends, for a show whose baseline is not horizontal in user space. */
  endsY?: number[];
  codes?: number[];
  fill: Fill;
  alpha: number;
  /** Stroke colour and line width in page points, for outlined text (render modes 1 and 2). */
  stroke: Fill;
  lineWidth: number;
  /** Tc and Tw in points at the effective `size` (scaled by the vertical scale of Tm × CTM), before hScale. */
  charSpacing: number;
  wordSpacing: number;
  /** Horizontal scaling in percent: Tz times the width/height ratio of Tm × CTM (100 for uniform scaling). */
  hScale: number;
  /** Ts in points as the reader sees them. */
  rise: number;
  renderMode: number;
  /** Why this show's glyphs could not be removed from the page content on save, or null (remove-text.ts). */
  removeIssue: string | null;
}

export interface PageScan {
  /** 0-based page index. */
  page: number;
  box: VisualBox;
  shows: ScannedShow[];
  /** Font descriptors by id (the indirect reference "12 0 R", or page + path + resource for direct dicts). */
  fonts: Record<string, PdfFontDescriptor>;
  /** True when the operator budget ran out (very large pages): later shows are missing. */
  truncated: boolean;
  /** Images drawn and paths filled on the page, forms included: what kind of page it is (text-runs.ts pageKind). */
  images: number;
  fills: number;
}

/** A font resource of the document, for the "Document fonts" list. */
export interface DocumentFont {
  id: string;
  /** "Arial Bold"; the raw name when it carries no family. */
  display: string;
  family: string;
  weight: number;
  italic: boolean;
  subsetTag: string | null;
  subtype: FontSubtype;
  embedded: boolean;
  reusable: boolean;
}

const fontId = (d: PdfFontDescriptor, page: number, path: readonly string[]) =>
  d.ref ?? `p${page}:${pathKey(path)}:${d.resourceName}`;

/** Scan one page (0-based). Pure apart from pdf-lib reads; never throws for malformed content. */
export function scanPage(doc: PDFDocument, pageIndex: number): PageScan {
  const page = doc.getPage(pageIndex);
  const box = visualBox(page);
  const scan = scanPageText(page);
  const fonts: Record<string, PdfFontDescriptor> = {};
  const ids = new Map<string, Map<string, string>>();
  for (const [key, map] of scan.fonts) {
    const byName = new Map<string, string>();
    ids.set(key, byName);
    for (const [name, descriptor] of map) {
      const id = fontId(descriptor, pageIndex, JSON.parse(key) as string[]);
      fonts[id] = descriptor;
      byName.set(name, id);
    }
  }
  let budget = MAX_POINTS;
  const decoders = new Map<PdfFontDescriptor, Map<number, string>>();
  const decoder = (d: PdfFontDescriptor) => {
    let map = decoders.get(d);
    if (!map) {
      map = new Map(d.toUnicode ?? []);
      for (const [text, code] of d.fromUnicode) if (!map.has(code)) map.set(code, text);
      decoders.set(d, map);
    }
    return map;
  };
  const shows = scan.shows.map((s): ScannedShow => {
    const unscaled = mul(s.textMatrix, s.ctm);
    const sx = Math.hypot(unscaled[0], unscaled[1]);
    // The height of the text: the part of the up vector across the baseline (a slanted matrix, synthetic italic,
    // keeps its size).
    const sy = sx > 0 ? Math.abs(unscaled[0] * unscaled[3] - unscaled[1] * unscaled[2]) / sx : 0;
    const points: number[] = [s.origin[0], s.origin[1]];
    let chars: string[] | undefined;
    let ends: number[] | undefined;
    let endsY: number[] | undefined;
    let codes: number[] | undefined;
    if (s.glyphs && budget > 0) {
      points.length = 0;
      for (const g of s.glyphs) points.push(g.x, g.y);
      budget -= s.glyphs.length;
      const d = s.font ? scan.fonts.get(pathKey(s.path))?.get(s.font) : undefined;
      if (d) {
        const text = decoder(d);
        chars = s.glyphs.map((g) => text.get(g.code) ?? '');
        ends = s.glyphs.map((g) => g.x + g.advance * unscaled[0]);
        if (unscaled[1]) endsY = s.glyphs.map((g) => g.y + g.advance * unscaled[1]);
        codes = s.glyphs.map((g) => g.code);
      }
    }
    return {
      font: (s.font && ids.get(pathKey(s.path))?.get(s.font)) ?? null,
      resource: s.font,
      path: s.path,
      opIndex: s.opIndex,
      size: across(s.matrix),
      origin: s.origin,
      visual: visualPoint(box, s.matrix),
      points,
      ...(chars ? { chars, ends, codes, ...(endsY ? { endsY } : {}) } : {}),
      fill: s.fill,
      alpha: s.alpha,
      stroke: s.stroke,
      lineWidth: s.lineWidth * Math.sqrt(Math.abs(s.ctm[0] * s.ctm[3] - s.ctm[1] * s.ctm[2])),
      // Spacing is scaled by sy like the size, and the width ratio sx/sy goes into Tz: a squeezed matrix
      // (`9 0 0 12 Tm`) is a size of 12 at 75 %, which advances and spaces exactly as the original does.
      charSpacing: s.charSpacing * sy,
      wordSpacing: s.wordSpacing * sy,
      hScale: sy > 0 ? Math.round((s.hScale * sx * 1e4) / sy) / 1e4 : s.hScale, // rounding keeps 100 exact
      rise: s.rise * sy,
      renderMode: s.renderMode,
      removeIssue: showIssue(s, s.font ? scan.fonts.get(pathKey(s.path))?.get(s.font) : undefined),
    };
  });
  return {
    page: pageIndex,
    box,
    shows,
    fonts,
    truncated: scan.truncated,
    images: scan.xobjects.filter((x) => x.kind === 'image').length + scan.inlineImages,
    fills: scan.fills,
  };
}

/** The size of a text matrix: its height across the baseline (equal to |(c, d)| unless it is slanted). */
function across(m: Matrix): number {
  const base = Math.hypot(m[0], m[1]);
  return base > 0 ? Math.abs(m[0] * m[3] - m[1] * m[2]) / base : Math.hypot(m[2], m[3]);
}

/** Origin and clockwise baseline angle of a text-space → user-space matrix, in visual page points. */
function visualPoint(box: VisualBox, m: Matrix): ScannedShow['visual'] {
  const origin = toVisualTopLeft(box, m[4], m[5]);
  const length = Math.hypot(m[0], m[1]) || 1;
  const ahead = toVisualTopLeft(box, m[4] + m[0] / length, m[5] + m[1] / length);
  const angle = (Math.atan2(ahead.y - origin.y, ahead.x - origin.x) * 180) / Math.PI;
  return { x: origin.x, y: origin.y, angle: Math.abs(angle) < 1e-9 ? 0 : angle };
}

// ---------------------------------------------------------------------------
// Document fonts (resource dictionaries only; content streams are not read)
// ---------------------------------------------------------------------------

function lookup(dict: PDFDict | undefined, key: string): PDFObject | undefined {
  try {
    return dict?.lookup(PDFName.of(key));
  } catch {
    return undefined;
  }
}
const dictOf = (v: PDFObject | undefined) => (v instanceof PDFDict ? v : undefined);

/** Every font resource of the page and of the page's form XObjects (one level), deduplicated. */
export function documentFonts(doc: PDFDocument): DocumentFont[] {
  const seen = new Map<string, DocumentFont>();
  const add = (resources: PDFDict | undefined, page: number, path: string[]) => {
    const fonts = dictOf(lookup(resources, 'Font'));
    if (!fonts) return;
    for (const [key, raw] of fonts.entries()) {
      if (seen.size >= MAX_DOCUMENT_FONTS) return;
      const ref = raw instanceof PDFRef ? raw : null;
      const id = ref?.toString() ?? `p${page}:${pathKey(path)}:${key.decodeText()}`;
      if (seen.has(id)) continue;
      let dict: PDFDict | undefined;
      try {
        dict = dictOf(ref ? doc.context.lookup(ref) : raw);
      } catch {
        dict = undefined;
      }
      if (!dict) continue;
      const d = readFontDescriptor(dict, key.decodeText(), ref);
      seen.set(id, {
        id,
        display: d.baseFont.opaque ? (d.fontFamily ?? d.baseFont.display) : d.baseFont.display,
        family: d.baseFont.family || d.fontFamily || '',
        weight: d.weight,
        italic: d.italic,
        subsetTag: d.baseFont.subsetTag,
        subtype: d.subtype,
        embedded: !!d.embedded,
        reusable: d.reusable,
      });
    }
  };
  const pages = doc.getPages();
  for (const [index, page] of pages.entries()) {
    if (seen.size >= MAX_DOCUMENT_FONTS) break;
    let resources: PDFDict | undefined;
    try {
      resources = page.node.Resources();
    } catch {
      continue;
    }
    add(resources, index, []);
    const xobjects = dictOf(lookup(resources, 'XObject'));
    for (const [name] of xobjects?.entries() ?? []) {
      const form = lookup(xobjects, name.decodeText());
      if (!(form instanceof PDFStream) || lookup(form.dict, 'Subtype') !== PDFName.of('Form')) continue;
      add(dictOf(lookup(form.dict, 'Resources')), index, [name.decodeText()]);
    }
  }
  return [...seen.values()].sort((a, b) => a.display.localeCompare(b.display) || a.id.localeCompare(b.id));
}

// ---------------------------------------------------------------------------
// Worker tasks
// ---------------------------------------------------------------------------

const docs = new Map<string, Promise<PDFDocument | null>>();

export async function cachedDoc(token: string, bytes: Uint8Array | null): Promise<PDFDocument | null> {
  let entry = docs.get(token);
  if (entry) {
    docs.delete(token); // refresh LRU order
    docs.set(token, entry);
    return entry;
  }
  if (!bytes) throw new PdfOpError('NEED_BYTES', 'pdf.notLoaded');
  entry = (async () => {
    const doc = await PDFDocument.load(bytes, {
      ignoreEncryption: true,
      updateMetadata: false,
      throwOnInvalidObject: false,
    });
    doc.getPageCount(); // throws for a file without a usable page tree, so it is not cached
    // Encrypted content streams cannot be read by pdf-lib; detection falls back to pdf.js.
    return doc.isEncrypted ? null : doc;
  })();
  docs.set(token, entry);
  while (docs.size > MAX_DOCS) docs.delete(docs.keys().next().value!);
  entry.catch(() => docs.get(token) === entry && docs.delete(token));
  return entry;
}

/** Worker task: scan a page of the document identified by `token`. null when the file cannot be scanned. */
export async function scanPageTask(
  token: string,
  pageIndex: number,
  bytes: Uint8Array | null,
): Promise<PageScan | null> {
  const doc = await cachedDoc(token, bytes);
  if (!doc || !Number.isInteger(pageIndex) || pageIndex < 0 || pageIndex >= doc.getPageCount()) return null;
  return scanPage(doc, pageIndex);
}

/** Worker task: the document's font resources. */
export async function documentFontsTask(token: string, bytes: Uint8Array | null): Promise<DocumentFont[]> {
  const doc = await cachedDoc(token, bytes);
  return doc ? documentFonts(doc) : [];
}

/** Worker task: forget one document (or all of them). */
export function releaseDoc(token?: string): boolean {
  if (token === undefined) docs.clear();
  else docs.delete(token);
  return true;
}
