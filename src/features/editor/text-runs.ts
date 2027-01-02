import type { PDFPageProxy } from 'pdfjs-dist/legacy/build/pdf.mjs';
import type { TextItem, TextStyle } from 'pdfjs-dist/types/src/display/api';
import { loadBidi, visualLine } from '@/lib/pdf/bidi';
import {
  isRtlText,
  SPACE_GAP,
  type PdfFontRef,
  type RemovalTarget,
  type ScanSource,
  type SourceGlyph,
  type TextFill,
  type TextOutline,
  type TextPaint,
  type TextRemoval,
  type TextSource,
} from '@/lib/pdf/editor-model';
import { toVisualTopLeft } from '@/lib/pdf/geometry';
import { fileBytes, PdfTaskError, runPdfTask } from '@/lib/pdf/client';
import { parseFontName, type ParsedFontName } from '@/lib/pdf/font-names';
import { reusableGlyphs, type PdfFontDescriptor } from '@/lib/pdf/pdf-fonts';
import { loadPdfJs, openPdf } from '@/lib/pdf/render';
import { alignGlyphs, turn, type LineGlyph } from '@/lib/pdf/local-edit';
import { KEPT, onTarget } from '@/lib/pdf/remove-text';
import type { DocumentFont, PageScan, ScannedShow } from '@/lib/pdf/scan-page';
import en from '@/i18n/messages/en/workspaces/editor';
import { standardFamily } from './font-resolver';
import { programFace, systemFace, unicodeFace, type PdfJsFont } from './pdf-face';
import {
  saneMetrics,
  separateNumbers,
  toParagraphs,
  type Blank,
  type TextParagraph,
  type TextSegment,
} from './paragraphs';

/**
 * An editable paragraph of existing page text, in visual page points (top-left origin), with what saving a
 * replacement will do to the original (removed from the page content, or covered).
 */
export type TextRun = TextParagraph & {
  removal?: TextRemoval;
  /** Per line: where each character starts and where the line ends (see local-edit.ts alignGlyphs). */
  glyphLines?: {
    lines: { xs: number[]; end: number; glyphs: SourceGlyph[]; visual?: string }[];
    fonts: TextSource['fonts'];
  };
  /** A line of a scanned page read by OCR (scan-text.ts): where its words are in the picture, and its look. */
  scan?: Omit<ScanSource, 'style' | 'at'>;
};

type PdfJsOps = Awaited<ReturnType<typeof loadPdfJs>>['OPS'];

// ---------------------------------------------------------------------------
// The page's own text shows, read in the engine worker (scan-page.ts)
// ---------------------------------------------------------------------------

/** The steepest slant (synthetic italic) offered for editing: about 27°. */
const MAX_SKEW = 0.5;

/** Larger files are not scanned: detection uses pdf.js alone (exact fonts and colour spaces unknown). */
const MAX_SCAN_BYTES = 60 * 1024 * 1024;
const tokens = new WeakMap<Blob, string>();
const loaded = new Set<string>();

/**
 * Run a document task in the engine worker. The bytes go once per document (a fresh copy, transferred);
 * when the worker no longer has them (it was restarted) it answers NEED_BYTES and they are sent again.
 */
export async function withDocument<T>(
  file: Blob,
  run: (token: string, bytes: Uint8Array | null) => Promise<T>,
) {
  let token = tokens.get(file);
  if (!token) tokens.set(file, (token = crypto.randomUUID()));
  if (loaded.has(token)) {
    try {
      return await run(token, null);
    } catch (err) {
      if (!(err instanceof PdfTaskError && err.code === 'NEED_BYTES')) throw err;
    }
  }
  loaded.add(token);
  return run(token, await fileBytes(file));
}

/** Text shows, fonts and colours of one page, or null when the file cannot be scanned. */
async function scanPageStyles(file: Blob, pageIndex: number): Promise<PageScan | null> {
  if (file.size > MAX_SCAN_BYTES) return null;
  try {
    return await withDocument(file, (token, bytes) => runPdfTask('scanPageText', token, pageIndex, bytes));
  } catch {
    return null;
  }
}

/** The document's font resources (resource dictionaries only), for the "Document fonts" list. */
export async function loadDocumentFonts(file: Blob): Promise<DocumentFont[]> {
  if (file.size > MAX_SCAN_BYTES) return [];
  try {
    return await withDocument(file, (token, bytes) => runPdfTask('documentFonts', token, bytes));
  } catch {
    return [];
  }
}

/** Free the worker's copy of a document (every document without an argument). */
export function releaseScans(file?: Blob): void {
  const token = file && tokens.get(file);
  if (file ? !token || !loaded.has(token) : !loaded.size) return;
  if (token) loaded.delete(token);
  else loaded.clear();
  runPdfTask('releaseDoc', token || undefined).catch(() => {
    /* The worker is gone, and its documents with it. */
  });
}

if (typeof window !== 'undefined') window.addEventListener('pdf-nova-document-closed', () => releaseScans());

// ---------------------------------------------------------------------------
// Detection
// ---------------------------------------------------------------------------

/**
 * Text on a page (as the reader sees it, at any angle), grouped into paragraphs
 * so "Edit text" replaces a whole paragraph at once (see paragraphs.ts).
 * Mirrored text and steeply slanted text are skipped: they cannot be replaced faithfully.
 */
export async function pageText(file: Blob, pageIndex: number): Promise<{ runs: TextRun[]; kind: PageKind }> {
  const r = await openPdf(file);
  if (!r.ok) return { runs: [], kind: 'empty' };
  const [page, scan] = await Promise.all([r.doc.getPage(pageIndex + 1), scanPageStyles(file, pageIndex)]);
  const runs = await textRunsFromPage(page, scan, async () => (await loadPdfJs()).OPS);
  return { runs, kind: pageKind(scan, runs.length) };
}

/**
 * What Edit Text is looking at: `text` native text it can edit; `scan` an image of a page; `ocr` a scan with a
 * hidden text layer from OCR (not the page's real text, never offered as it: like a plain scan, its picture is
 * read again by scan-text.ts); `outlines` text converted to shapes;
 * `unreadable` text drawn with fonts that give no usable characters (or mirrored); `empty` nothing to edit.
 */
export type PageKind = 'text' | 'scan' | 'ocr' | 'outlines' | 'unreadable' | 'empty';

/** As many filled shapes, with no text and no image, are the letters of a page converted to outlines. */
const OUTLINE_SHAPES = 40;

export function pageKind(
  scan: Pick<PageScan, 'shows' | 'images' | 'fills'> | null,
  editable: number,
): PageKind {
  if (editable > 0) return 'text';
  if (!scan) return 'empty';
  const hidden = scan.shows.filter((s) => s.renderMode === 3 || s.renderMode === 7).length;
  if (scan.shows.length > hidden) return 'unreadable';
  if (hidden && scan.images) return 'ocr';
  if (scan.images) return 'scan';
  return scan.fills >= OUTLINE_SHAPES ? 'outlines' : 'empty';
}

/**
 * pdf.js text items joined with the page scan: each item takes the style of the show whose glyph starts
 * where the item starts. pdf.js's operator list is read only for items the scan cannot explain (no scan,
 * an unmatched item, or a colour in a special colour space).
 */
export async function textRunsFromPage(
  page: PDFPageProxy,
  scan: PageScan | null,
  ops: () => Promise<PdfJsOps>,
): Promise<TextRun[]> {
  const glyphs = scan ? pageGlyphs(scan) : [];
  const blanks: Blank[] = [];
  const segments = await textSegmentsFromPage(page, scan, ops, blanks);
  // Each font's preview face, for the characters of a locally edited line drawn in their own font.
  const faces = new Map(
    segments.flatMap((s) => (s.pdfFont?.face ? [[s.pdfFont.descriptorId, s.pdfFont.face]] : [])),
  );
  const paragraphs = toParagraphs(segments, blanks).filter((p) => p.text && p.w > 0);
  // Right-to-left lines are matched to their glyphs in visual order, which needs the bidi algorithm.
  if (scan && paragraphs.some((p) => isRtlText(p.text))) await loadBidi().catch(() => undefined);
  return paragraphs.map((found) => {
    // Other subsets of the paragraph's typeface on the page count as its own fonts: a letter its subset lacks
    // is written with the same font's glyph from there (font status, preview and export all go by otherFonts).
    const more = (scan && found.pdfFont ? siblingFonts(scan, found.pdfFont.descriptorId) : [])
      .filter((id) => !found.otherFonts?.some((f) => f.descriptorId === id))
      .map((id) => siblingRef(scan!, id, faces));
    const p = more.length ? { ...found, otherFonts: [...(found.otherFonts ?? []), ...more] } : found;
    const removal = removalOf(p, scan);
    // Next to another cell, exactly this text's glyphs: the usual tolerance would take the neighbour's first digit.
    if (removal.target)
      removal.target.lines = removal.target.lines.map((l) =>
        crowded(p, l, paragraphs, found) ? { ...l, cut: true } : l,
      );
    const glyphLines =
      scan && removal.method === 'content'
        ? glyphLinesOf(p, glyphs, scan, faces, removal.target?.lines)
        : undefined;
    return { ...p, removal, ...(glyphLines ? { glyphLines } : {}) };
  });
}

/**
 * Whether other text lies within the line tolerance (0.3 em, see onTarget) of one end of a line of `p`.
 * ponytail: upright text only; rotated paragraphs each have a frame of their own, compare them on the page if needed.
 */
function crowded(
  p: TextParagraph,
  l: { x: number; baseline: number; w: number },
  paragraphs: readonly TextParagraph[],
  self: TextParagraph,
): boolean {
  if (p.rotation) return false;
  const tol = p.size * 0.3;
  return paragraphs.some(
    (q) =>
      q !== self &&
      !q.rotation &&
      q.lines.some(
        (m) => Math.abs(m.baseline - l.baseline) <= tol && m.x <= l.x + l.w + tol && m.x + m.w >= l.x - tol,
      ),
  );
}

/** A glyph of the page: where it starts and its advance ends (visual points), its code and the show drawing it. */
type PageGlyph = {
  ch: string;
  start: [number, number];
  end: [number, number];
  code: number;
  show: ScannedShow;
};

const fillOf = (f: ScannedShow['fill']): TextFill => ({
  space: f.space,
  comps: f.comps,
  ...(f.name ? { name: f.name } : {}),
});

/** The outline of stroked text (render modes 1, 2 and their clipping forms 5, 6), when its colour is known. */
function outlineOf(s: ScannedShow): TextOutline | undefined {
  const mode = s.renderMode % 4;
  if ((mode !== 1 && mode !== 2) || !s.stroke.hex) return undefined;
  return { mode, color: s.stroke.hex, stroke: fillOf(s.stroke), width: s.lineWidth };
}

/** How a show paints its glyphs, when its fill colour is known. */
function paintOf(s: ScannedShow): TextPaint | undefined {
  if (!s.fill.hex) return undefined;
  const outline = outlineOf(s);
  return { color: s.fill.hex, fill: fillOf(s.fill), ...(outline ? { outline } : {}) };
}

/**
 * A glyph's text as pdf.js gives it: a ligature mapped to its compatibility character (Skia maps Calibri's ffi
 * glyph to U+FB03) holds its letters ("ffi"), so it matches the line's text as one glyph for several characters.
 */
const glyphText = (ch: string) => (/[ﬀ-ﬆ]/.test(ch) ? ch.normalize('NFKC') : ch);

/** The page's glyphs that a save can remove and write again, in visual page points. */
function pageGlyphs(scan: PageScan): PageGlyph[] {
  const out: PageGlyph[] = [];
  for (const s of scan.shows) {
    if (!s.chars || !s.ends || !s.codes || s.removeIssue) continue;
    // Written again by reference: only fonts the export can find (an indirect font dictionary).
    if (!s.font || !s.resource || !scan.fonts[s.font]?.ref) continue;
    for (let k = 0; k < s.chars.length; k++) {
      const [ux, uy] = [s.points[2 * k], s.points[2 * k + 1]];
      const start = toVisualTopLeft(scan.box, ux, uy);
      // Where the advance ends, along the show's baseline.
      const end = toVisualTopLeft(scan.box, s.ends[k], s.endsY?.[k] ?? uy);
      out.push({
        ch: glyphText(s.chars[k]),
        start: [start.x, start.y],
        end: [end.x, end.y],
        code: s.codes[k],
        show: s,
      });
    }
  }
  return out;
}

/**
 * Each line's characters matched to the glyphs on it (alignGlyphs) with their own font and code, or undefined when
 * a line does not match (local-edit.ts then never applies).
 */
function glyphLinesOf(
  p: TextParagraph,
  glyphs: readonly PageGlyph[],
  scan: PageScan,
  faces: ReadonlyMap<string, string>,
  /** The removal target's lines, in the paragraph's order: `cut` ones hold only glyphs centred on them. */
  targets: RemovalTarget['lines'] = [],
) {
  const tol = p.size * 0.3;
  // A rotated paragraph's lines are upright in its own frame, turned about its centre (paragraphs.ts).
  const [cx, cy] = [p.x + p.w / 2, p.y + p.h / 2];
  const upright: (LineGlyph & { y: number; code: number; show: ScannedShow })[] = [];
  for (const g of glyphs) {
    const [x, y] = p.rotation ? turn(g.start[0], g.start[1], -p.rotation, cx, cy) : g.start;
    const [end, endY] = p.rotation ? turn(g.end[0], g.end[1], -p.rotation, cx, cy) : g.end;
    if (Math.abs(endY - y) > 0.01 || end < x) continue;
    upright.push({ ch: g.ch, x, end, y, code: g.code, show: g.show });
  }
  const fonts: TextSource['fonts'] = [];
  const fontOf = (s: ScannedShow) => {
    const paint = paintOf(s);
    const known = fonts.findIndex(
      (f) =>
        f.ref.descriptorId === s.font &&
        f.size === s.size &&
        f.hScale === s.hScale &&
        (f.rise ?? 0) === s.rise &&
        (f.tc ?? 0) === s.charSpacing &&
        (f.tw ?? 0) === (scan.fonts[s.font!]?.bytesPerCode === 1 ? s.wordSpacing : 0) &&
        JSON.stringify(f.paint) === JSON.stringify(paint),
    );
    if (known >= 0) return known;
    const d = scan.fonts[s.font!];
    const ref = {
      descriptorId: s.font!,
      resourceName: s.resource!,
      objectRef: d.ref,
      path: [],
      // What new characters can be written with in this font (local-edit.ts: a letter typed in the value of
      // "Location: Tunisia" takes the value's own font and weight, not the paragraph's).
      glyphs: glyphsOf(d),
      face: faces.get(s.font!),
    };
    const bold = (d.weight ?? 400) >= 600;
    const entry: TextSource['fonts'][number] = {
      ref,
      size: s.size,
      hScale: s.hScale,
      bold,
      italic: !!d.italic,
      name: d.baseFont.raw,
      ...(paint ? { paint } : {}),
      ...(s.rise ? { rise: s.rise } : {}),
      // The show's own Tc and Tw (Tw only moves a one-byte space): a new letter's advance (local-edit.ts).
      ...(s.charSpacing ? { tc: s.charSpacing } : {}),
      ...(d.bytesPerCode === 1 && s.wordSpacing ? { tw: s.wordSpacing } : {}),
    };
    const index = fonts.push(entry) - 1;
    // Other subsets of the same typeface on the page: a letter this one lacks is the SAME font's glyph there.
    const siblings = siblingFonts(scan, s.font!).map(
      (id) =>
        fonts.push({ ...entry, ref: siblingRef(scan, id, faces), name: scan.fonts[id].baseFont.raw }) - 1,
    );
    if (siblings.length) entry.siblings = siblings;
    return index;
  };
  const lines: { xs: number[]; end: number; glyphs: SourceGlyph[]; visual?: string }[] = [];
  for (const [i, l] of p.lines.entries()) {
    const pad = targets[i]?.cut ? 0 : tol;
    const place = (g: LineGlyph) => (pad ? g.x : (g.x + g.end) / 2);
    let on = upright
      .filter(
        (g) => Math.abs(g.y - l.baseline) <= tol && place(g) >= l.x - pad && place(g) <= l.x + l.w + pad,
      )
      .sort((a, b) => a.x - b.x);
    // Right-to-left text: the glyphs lie in the order the line is SEEN in (bidi.ts), and a font may name them by
    // their presentation forms where pdf.js reads plain letters.
    const visual = isRtlText(l.text) ? visualLine(l.text) : undefined;
    if (visual === null) return undefined;
    if (visual) on = on.map((g) => ({ ...g, ch: g.ch.normalize('NFKC') }));
    const matched = alignGlyphs(visual ?? l.text, on);
    if (!matched) return undefined;
    // The characters of a ligature share one ref (the same array): it is written once (local-edit.ts).
    const shared = new Map<number, SourceGlyph>();
    const refs = matched.at.map((k): SourceGlyph => {
      if (k < 0) return null;
      if (!shared.has(k)) shared.set(k, [fontOf(on[k].show), on[k].code, on[k].end - on[k].x]);
      return shared.get(k)!;
    });
    lines.push({ xs: matched.xs, end: matched.end, glyphs: refs, ...(visual ? { visual } : {}) });
  }
  return { lines, fonts };
}

/** A font of the page as a text refers to it (PdfFontRef), for a sibling subset. */
function siblingRef(scan: PageScan, id: string, faces: ReadonlyMap<string, string>): PdfFontRef {
  const d = scan.fonts[id];
  return {
    descriptorId: id,
    resourceName: d.resourceName,
    objectRef: d.ref,
    path: [],
    label: d.baseFont.opaque ? (d.fontFamily ?? d.baseFont.display) : d.baseFont.display,
    glyphs: glyphsOf(d),
    face: faces.get(id),
  };
}

/**
 * A Type 3 font made from a variable font carries the family's default name whatever its weight or optical size:
 * two of them are one face only when the letters they share are equally wide.
 */
function sameInstance(a: ReturnType<typeof glyphsOf>, b: ReturnType<typeof glyphsOf>): boolean {
  if (!a || !b) return false;
  const shared = Object.keys(a).filter((ch) => ch.trim() && b[ch]);
  return shared.length >= 2 && shared.every((ch) => Math.abs(a[ch][1] - b[ch][1]) < 0.002);
}

/** The most other subsets of a typeface a text keeps for letters its own font lacks. */
const MAX_SIBLINGS = 3;

/**
 * The page's other fonts in the same typeface and style as font `id` that new letters can be written with: same
 * family name (a subset tag aside), weight (Light is not Regular) and slant, in an indirect font dictionary. A named family only:
 * fonts whose names say nothing are never taken for one another.
 */
function siblingFonts(scan: PageScan, id: string): string[] {
  const d = scan.fonts[id];
  const family = d?.baseFont.opaque ? '' : (d?.baseFont.family ?? '').toLowerCase();
  if (!family) return [];
  return Object.keys(scan.fonts)
    .filter((other) => {
      const o = scan.fonts[other];
      return (
        other !== id &&
        !!o.ref &&
        !o.baseFont.opaque &&
        o.baseFont.family.toLowerCase() === family &&
        (o.weight ?? 400) === (d.weight ?? 400) &&
        !!o.italic === !!d.italic &&
        !!glyphsOf(o) &&
        (d.subtype !== 'Type3' || sameInstance(glyphsOf(d), glyphsOf(o)))
      );
    })
    .slice(0, MAX_SIBLINGS);
}

/**
 * Whether saving a replacement can remove the paragraph's original glyphs from the page content: every show
 * with a glyph on its lines must be one remove-text.ts can rewrite. The export decides again on the real file
 * and reports any paragraph it had to cover after all.
 */
function removalOf(p: TextParagraph, scan: PageScan | null): TextRemoval {
  const target: RemovalTarget = {
    x: p.x,
    y: p.y,
    w: p.w,
    h: p.h,
    ...(p.rotation ? { rotation: p.rotation } : {}),
    size: p.size,
    lines: p.lines.map(({ x, baseline, w }) => ({ x, baseline, w })),
  };
  if (!scan || scan.truncated) return { method: 'cover', reason: scan ? KEPT.page : KEPT.noScan, target };
  let found = false;
  for (const s of scan.shows)
    for (let k = 0; k + 1 < s.points.length; k += 2) {
      const v = toVisualTopLeft(scan.box, s.points[k], s.points[k + 1]);
      if (!onTarget(target, v.x, v.y)) continue;
      if (s.removeIssue) return { method: 'cover', reason: s.removeIssue, target };
      found = true;
    }
  return found ? { method: 'content', target } : { method: 'cover', reason: KEPT.notFound, target };
}

/** The styled pieces textRunsFromPage groups (one per pdf.js text item). */
export async function textSegmentsFromPage(
  page: PDFPageProxy,
  scan: PageScan | null,
  ops: () => Promise<PdfJsOps>,
  /** Filled with the upright spaces pdf.js reports as items of their own (paragraphs.ts Blank). */
  blanks?: Blank[],
): Promise<TextSegment[]> {
  const viewport = page.getViewport({ scale: 1 });
  const content = await page.getTextContent();
  const find = scan ? showFinder(scan) : null;
  let legacy: Promise<LegacyMatcher> | undefined;
  const legacyPaint = async (item: TextItem) => {
    legacy ??= Promise.all([page.getOperatorList(), ops()])
      .then(([list, OPS]) => legacyMatcher(list, OPS))
      .catch(() => () => undefined);
    return (await legacy)(item.fontName, item.str);
  };

  const segments: TextSegment[] = [];
  let spaced: SpacedGlyphs | undefined;
  const items = content.items.flatMap((it) =>
    !('str' in it) || !it.str ? [] : scan ? splitNumbers(it, (spaced ??= spacedGlyphs(scan))) : [it],
  );
  for (const it of items) {
    // Text matrix in viewport space (y down): [a b c d e f]. Upright text has a negative determinant there.
    const [a, b, c, d, e, f] = pdfjsTransform(viewport.transform, it.transform);
    const det = a * d - b * c;
    // Slant (synthetic italic): how far the glyphs lean right per unit of height. Mirrored text and steep slants
    // are skipped.
    const slant = det ? -(a * c + b * d) / det : 0;
    if (!(det < 0) || Math.abs(slant) > MAX_SKEW) continue;
    const skew = Math.abs(slant) > 0.01 ? Math.round(slant * 1e4) / 1e4 : 0;
    if (!it.str.trim()) {
      if (Math.abs(b) < 1e-6) blanks?.push({ x: e, baseline: f, w: it.width * viewport.scale });
      continue;
    }
    const str = plainArabic(scan ? trueSpaces(it, (spaced ??= spacedGlyphs(scan))) : it.str);
    // Clockwise angle of the baseline as the reader sees it.
    const angle = (Math.atan2(b, a) * 180) / Math.PI;
    const rotation = Math.abs(angle) < 0.01 ? 0 : (angle + 360) % 360;
    const fontData = page.commonObjs.has(it.fontName) ? page.commonObjs.get(it.fontName) : null;
    const pdfjsName = String(fontData?.name ?? '');
    const show = find?.(it.transform[4], it.transform[5], pdfjsName);
    const descriptor = show?.font ? scan!.fonts[show.font] : undefined;
    const paint = show?.fill.hex ? undefined : await legacyPaint(it);
    const renderMode = show?.renderMode ?? paint?.renderMode ?? 0;
    // Invisible (OCR) and clip-only text is not offered for editing.
    if (renderMode === 3 || renderMode === 7) continue;
    segments.push(
      segmentOf(
        str === it.str ? it : { ...it, str },
        content.styles[it.fontName],
        { x: e, baseline: f, size: Math.abs(det) / Math.hypot(a, b), rotation, skew },
        viewport.scale,
        {
          show,
          descriptor,
          paint,
          pdfjsName,
          font: fontData,
          flags: { bold: !!fontData?.bold, black: !!fontData?.black, italic: !!fontData?.italic },
        },
      ),
    );
  }
  // Do not clean up a page concurrently used by the editor canvas.
  return segments;
}

/**
 * Arabic text as letters: a font whose ToUnicode names its glyphs by their presentation forms (Skia: "ﻗ" for the
 * initial qaf) reads as forms in pdf.js, which neither search nor typing nor the glyph match (local-edit.ts, which
 * reads glyphs the same way) can use. Each form becomes its letter (lam-alef its two letters).
 */
const plainArabic = (text: string) => text.replace(/[ﭐ-﷿ﹰ-﻾]/g, (ch) => ch.normalize('NFKC'));

/** The page's glyphs on upright baselines, by baseline (user space): their text, start and end (Tc included). */
type SpacedGlyphs = Map<number, { ch: string; x: number; y: number; end: number }[]>;

function spacedGlyphs(scan: PageScan): SpacedGlyphs {
  const rows: SpacedGlyphs = new Map();
  for (const s of scan.shows) {
    if (!s.chars || !s.ends) continue;
    for (let k = 0; k < s.chars.length; k++) {
      const [x, y] = [s.points[2 * k], s.points[2 * k + 1]];
      if (!(s.ends[k] >= x)) continue;
      const key = Math.round(y * 10);
      if (!rows.has(key)) rows.set(key, []);
      rows.get(key)!.push({ ch: glyphText(s.chars[k]), x, y, end: s.ends[k] });
    }
  }
  for (const row of rows.values()) row.sort((a, b) => a.x - b.x);
  return rows;
}

/**
 * The item's text without the spaces pdf.js adds between letters set apart by character spacing (Tc): pdf.js reads
 * "S P A C E D" where the page shows "SPACED" with wide tracking. A space stays when the page has a space glyph
 * there or a gap between the glyphs (words placed apart). Unchanged when the glyphs do not match the text.
 */
function trueSpaces(it: Pick<TextItem, 'str' | 'transform' | 'width'>, rows: SpacedGlyphs): string {
  const [a, b, c, , x0, y0] = it.transform;
  if (!it.str.includes(' ') || Math.abs(b) > 1e-6 || Math.abs(c) > 1e-6 || !(a > 0)) return it.str;
  const size = Math.abs(it.transform[3]) || 1;
  const row = rows.get(Math.round(y0 * 10));
  if (!row) return it.str;
  const on = row.filter((g) => g.x >= x0 - 0.5 && g.x <= x0 + it.width + 0.5);
  let out = '';
  let g = 0;
  for (let i = 0; i < it.str.length;) {
    const ch = it.str[i];
    const glyph = on[g];
    if (ch === ' ') {
      if (glyph && !glyph.ch.trim()) {
        out += ' ';
        g++;
      } else if (!(g > 0 && glyph && Math.abs(glyph.x - on[g - 1].end) < size * 0.1)) out += ' ';
      i++;
      continue;
    }
    while (on[g] && !on[g].ch) g++;
    const text = on[g]?.ch;
    if (!text || !it.str.startsWith(text, i)) return it.str;
    out += text;
    i += text.length;
    g++;
  }
  return out;
}

/**
 * An item pdf.js joined from two cells of a table row as one item per number, by where the page's glyphs are:
 * "12 473,508 3 291,046" (the second number half an em further on), "7,2505 017 300,000" (it touches the first one,
 * on a baseline a point higher). Unchanged when the glyphs do not match the text.
 */
function splitNumbers(it: TextItem, rows: SpacedGlyphs): TextItem[] {
  const [a, b, c, d, x0, y0] = it.transform;
  if (!/\d[.,]\d.*\d[.,]\d/.test(it.str) || Math.abs(b) > 1e-6 || Math.abs(c) > 1e-6 || !(a > 0)) return [it];
  const size = Math.abs(d) || 1;
  const on = [...rows]
    .filter(([key]) => Math.abs(key / 10 - y0) <= size * 0.3)
    .flatMap(([, row]) => row)
    .filter((g) => g.x >= x0 - 0.5 && g.x <= x0 + it.width + 0.5)
    .sort((g, h) => g.x - h.x);
  const line = alignGlyphs(it.str, on);
  if (!line) return [it];
  const out: TextItem[] = [];
  let from = 0;
  const push = (to: number, end: number) => {
    const x = line.xs[from];
    const y = on[line.at[from]].y;
    out.push({ ...it, str: it.str.slice(from, to), transform: [a, b, c, d, x, y], width: end - x });
  };
  // `last`: the last character before `k` that is not a space.
  for (let k = 1, last = 0; k < it.str.length; k++) {
    if (!it.str[k].trim()) continue;
    const [left, right] = [on[line.at[last]], on[line.at[k]]];
    const apart = Math.abs(left?.y - right.y) > size * 0.05 ? Infinity : (right.x - left?.end) / size;
    if (left && separateNumbers(it.str.slice(from, last + 1), it.str.slice(k), apart)) {
      push(last + 1, left.end);
      from = k;
    }
    last = k;
  }
  if (!out.length) return [it];
  push(it.str.length, line.end);
  return out;
}

interface Evidence {
  show?: ScannedShow;
  descriptor?: PdfFontDescriptor;
  paint?: Paint;
  pdfjsName: string;
  /** pdf.js's font object (its program and code map, see pdf-face.ts). */
  font?: PdfJsFont | null;
  /** pdf.js flags, set for non-embedded fonts. */
  flags: { bold: boolean; black: boolean; italic: boolean };
}

function segmentOf(
  it: TextItem,
  style: TextStyle | undefined,
  at: { x: number; baseline: number; size: number; rotation: number; skew: number },
  scale: number,
  { show, descriptor, paint, pdfjsName, font, flags }: Evidence,
): TextSegment {
  const name: ParsedFontName = descriptor?.baseFont ?? parseFontName(pdfjsName || style?.fontFamily || '');
  const sourceFont = descriptor?.baseFont.raw || pdfjsName || style?.fontFamily || 'Unknown font';
  const flagged = flags.black ? 900 : flags.bold ? 700 : 400;
  const weight =
    descriptor?.weight ?? (name.opaque ? flagged : Math.max(name.weight, flagged > 400 ? flagged : 0));
  const italic = descriptor?.italic ?? (name.italic || flags.italic);
  const fontLabel = name.opaque ? (descriptor?.fontFamily ?? name.display) : name.display;
  const family = standardFamily(
    `${name.family} ${descriptor?.fontFamily ?? ''}`,
    descriptor,
    style?.fontFamily,
  );
  const fill: TextFill | undefined = show?.fill.hex ? fillOf(show.fill) : undefined;
  const outline = show && outlineOf(show);
  // The font itself is resolved when the text is lifted (font-resolver.ts), which discloses any fallback.
  const warnings = [
    !show?.fill.hex && !paint
      ? en.styleWarnings.colorUnmatched
      : show && !show.fill.hex
        ? en.styleWarnings.colorSpace
        : undefined,
  ].filter(Boolean);
  const [ascent, descent] = metricsOf(descriptor, style);
  const segment: TextSegment = {
    text: it.str,
    x: at.x,
    baseline: at.baseline,
    w: it.width * scale,
    size: at.size,
    font: family,
    bold: weight >= 600,
    italic,
    weight,
    fontLabel,
    color: show?.fill.hex ?? paint?.color ?? '#000000',
    fill,
    alpha: show?.alpha,
    ...(outline ? { outline } : {}),
    sourceFont,
    letterSpacing: show ? show.charSpacing : (paint?.charSpacing ?? 0),
    // Tw only moves the single-byte code 32: it does nothing in a font with two-byte codes (Identity-H).
    wordSpacing: descriptor?.bytesPerCode === 2 ? 0 : show ? show.wordSpacing : (paint?.wordSpacing ?? 0),
    hScale: show?.hScale ?? paint?.hScale ?? 100,
    renderMode: show?.renderMode ?? paint?.renderMode ?? 0,
    pdfFont:
      show?.font && show.resource && descriptor
        ? {
            descriptorId: show.font,
            resourceName: show.resource,
            objectRef: descriptor.ref,
            path: show.path,
            label: fontLabel,
            glyphs: glyphsOf(descriptor),
            // A Type 3 font's outlines (pdf.js has no program for it), else pdf.js's program of the font.
            face:
              programFace(descriptor.program) ?? unicodeFace(font, glyphsOf(descriptor)) ?? systemFace(font),
            pdfjsName: pdfjsName || undefined,
          }
        : undefined,
    dir: it.dir === 'rtl' ? 'rtl' : 'ltr',
    ...(at.rotation ? { rotation: at.rotation } : {}),
    ...(at.skew ? { skew: at.skew } : {}),
    ...(ascent !== undefined ? { ascent, descent } : {}),
    styleWarning: warnings.length ? warnings.join(' ') : undefined,
  };
  const tracking = trackingOf(segment);
  return tracking ? { ...segment, tracking } : segment;
}

/**
 * Extra advance per character, beyond Tc, that a piece was laid out with: what its width has that its own
 * glyph widths, Tc, Tw and Tz (measured like styledMeasure) do not explain. Kerning, or words placed one by one
 * (converted scans), make it negative; edited text keeps it, so it keeps the original's length. Undefined under a
 * quarter of the size in all (rounding, the Tc after the last glyph) and beyond a tenth of the size per character
 * (a gap between words, not tracking).
 */
export function trackingOf(s: TextSegment): number | undefined {
  const glyphs = s.pdfFont?.glyphs;
  const chars = [...s.text];
  if (!glyphs || s.dir === 'rtl' || chars.length < 2 || chars.some((ch) => !glyphs[ch] && ch !== ' '))
    return undefined;
  const scale = (s.hScale ?? 100) / 100;
  const spaces = chars.filter((ch) => ch === ' ').length;
  const advance = chars.reduce((w, ch) => w + (glyphs[ch]?.[1] ?? SPACE_GAP), 0);
  const natural =
    (advance * s.size + (chars.length - 1) * s.letterSpacing + spaces * (s.wordSpacing ?? 0)) * scale;
  const extra = s.w - natural;
  const perChar = extra / ((chars.length - 1) * scale);
  return Math.abs(extra) > s.size / 4 && Math.abs(perChar) <= s.size / 10 ? perChar : undefined;
}

const glyphTables = new WeakMap<PdfFontDescriptor, Record<string, readonly [number, number]> | undefined>();
/**
 * What new text can be written with in a font of the page (shared by every run in that font). Only fonts
 * referenced indirectly qualify: the export finds the font again by its object reference.
 */
function glyphsOf(d: PdfFontDescriptor) {
  if (!glyphTables.has(d)) {
    const glyphs = d.ref ? reusableGlyphs(d) : null;
    glyphTables.set(d, glyphs?.size ? Object.fromEntries(glyphs) : undefined);
  }
  return glyphTables.get(d);
}

/** Ascent/descent as multiples of the size: the font descriptor's, else pdf.js's. */
function metricsOf(d: PdfFontDescriptor | undefined, style: TextStyle | undefined): [number?, number?] {
  if (d && d.subtype !== 'Type3' && saneMetrics(d.ascent / 1000, d.descent / 1000))
    return [d.ascent / 1000, d.descent / 1000];
  if (style && saneMetrics(style.ascent, style.descent)) return [style.ascent, style.descent];
  return [];
}

const fontKey = (name: string) =>
  name
    .replace(/^[A-Z]{6}\+/, '')
    .replace(/[^a-z0-9]/gi, '')
    .toLowerCase();

/**
 * Finds the show a pdf.js item belongs to: a glyph origin within 0.5 pt (user space) of the item's
 * origin, preferring the same font. Works for merged Tj, split TJ and right-to-left items alike,
 * because it compares positions rather than text.
 */
function showFinder(scan: PageScan) {
  const TOL = 0.5;
  const cells = new Map<string, number[]>();
  const xs: number[] = [];
  const ys: number[] = [];
  const owner: number[] = [];
  const cell = (x: number, y: number) => `${Math.round(x)}:${Math.round(y)}`;
  scan.shows.forEach((s, i) => {
    for (let k = 0; k + 1 < s.points.length; k += 2) {
      const key = cell(s.points[k], s.points[k + 1]);
      if (!cells.has(key)) cells.set(key, []);
      cells.get(key)!.push(xs.length);
      xs.push(s.points[k]);
      ys.push(s.points[k + 1]);
      owner.push(i);
    }
  });
  const names = scan.shows.map((s) => (s.font ? fontKey(scan.fonts[s.font]?.baseFont.raw ?? '') : ''));
  return (x: number, y: number, fontName: string): ScannedShow | undefined => {
    const want = fontKey(fontName);
    let best = -1;
    let bestScore = Infinity;
    for (let dx = -1; dx <= 1; dx++)
      for (let dy = -1; dy <= 1; dy++)
        for (const p of cells.get(cell(x + dx, y + dy)) ?? []) {
          const distance = Math.hypot(xs[p] - x, ys[p] - y);
          if (distance > TOL) continue;
          const score = distance + (want && names[owner[p]] !== want ? 10 : 0);
          if (score < bestScore || (score === bestScore && owner[p] < owner[best])) {
            best = p;
            bestScore = score;
          }
        }
    return best >= 0 ? scan.shows[owner[best]] : undefined;
  };
}

// ---------------------------------------------------------------------------
// Fallback: pdf.js's operator list (no scan, or items the scan cannot explain)
// ---------------------------------------------------------------------------

interface Paint {
  font: string;
  color: string;
  charSpacing: number;
  wordSpacing: number;
  hScale: number;
  renderMode: number;
  compact: string;
  rest: string;
}
type LegacyMatcher = (fontName: string, str: string) => Paint | undefined;

const toHex = (c: unknown) =>
  typeof c === 'string'
    ? c.toLowerCase()
    : `#${Array.from(c as ArrayLike<number>, (v) => v.toString(16).padStart(2, '0')).join('')}`;

/**
 * Text shows from pdf.js's operator list with their state, matched to items by font and text: the next
 * show containing the item's text, else one with all its characters, else one with its first four.
 * ponytail: text heuristic, used only without the worker scan (files over 60 MB, encrypted or unreadable).
 */
function legacyMatcher(operators: { fnArray: number[]; argsArray: unknown[] }, OPS: PdfJsOps): LegacyMatcher {
  const paints: Paint[] = [];
  type State = Omit<Paint, 'compact' | 'rest'>;
  let state: State = {
    font: '',
    color: '#000000',
    charSpacing: 0,
    wordSpacing: 0,
    hScale: 100,
    renderMode: 0,
  };
  const stack: State[] = [];
  operators.fnArray.forEach((fn, i) => {
    const args = (operators.argsArray[i] ?? []) as unknown[];
    switch (fn) {
      case OPS.save:
      case OPS.paintFormXObjectBegin:
        stack.push({ ...state });
        break;
      case OPS.restore:
      case OPS.paintFormXObjectEnd:
        state = stack.pop() ?? state;
        break;
      case OPS.setFont:
        state.font = String(args[0]);
        break;
      case OPS.setCharSpacing:
        state.charSpacing = Number(args[0]) || 0;
        break;
      case OPS.setWordSpacing:
        state.wordSpacing = Number(args[0]) || 0;
        break;
      case OPS.setHScale:
        state.hScale = Number(args[0]) || 100;
        break;
      case OPS.setTextRenderingMode:
        state.renderMode = Number(args[0]) || 0;
        break;
      case OPS.setFillRGBColor:
        state.color = args[0] ? toHex(args[0]) : '#000000';
        break;
      case OPS.showText:
      case OPS.showSpacedText:
      case OPS.nextLineShowText:
      case OPS.nextLineSetSpacingShowText: {
        const glyphs = (args[fn === OPS.nextLineSetSpacingShowText ? 2 : 0] ?? []) as unknown[];
        const text = glyphs
          .map((g) => (g && typeof g === 'object' ? ((g as { unicode?: string }).unicode ?? '') : ''))
          .join('')
          .normalize('NFKC')
          .replace(/\s/g, '');
        paints.push({ ...state, compact: text, rest: text });
      }
    }
  });
  let cursor = 0;
  return (fontName, str) => {
    const want = str.normalize('NFKC').replace(/\s/g, '');
    let at = paints.findIndex((p, i) => i >= cursor && p.font === fontName && p.rest.includes(want));
    if (at >= 0) {
      const p = paints[at];
      p.rest = p.rest.slice(p.rest.indexOf(want) + want.length);
      cursor = p.rest ? at : at + 1;
      return p;
    }
    // pdf.js reorders right-to-left text and merges neighbouring shows into one item.
    for (const chars of [[...want], [...want].slice(0, 4)]) {
      at = paints.findIndex((p) => p.font === fontName && chars.every((ch) => p.compact.includes(ch)));
      if (at >= 0) return paints[at];
    }
    return undefined;
  };
}

/** Existing text of visited pages, for one file (the editor's per-page cache). */
export interface RunCache {
  file: Blob | null;
  pages: Map<number, TextRun[]>;
}

/** Store a page's runs, keeping only the pages listed in `recent` (the pages used last, any order). */
export function rememberRuns(
  cache: RunCache,
  file: Blob,
  page: number,
  runs: TextRun[],
  recent: readonly number[],
): RunCache {
  const pages = new Map(cache.file === file ? cache.pages : []);
  pages.set(page, runs);
  for (const key of pages.keys()) if (key !== page && !recent.includes(key)) pages.delete(key);
  return { file, pages };
}

/** Distinct colours of the text read so far, most used first, for the colour picker. */
export function documentPalette(pages: Iterable<readonly TextRun[]>, max = 12): string[] {
  const use = new Map<string, number>();
  for (const runs of pages)
    for (const run of runs) {
      const color = run.color.toLowerCase();
      use.set(color, (use.get(color) ?? 0) + run.text.length);
    }
  return [...use]
    .sort((a, b) => b[1] - a[1])
    .slice(0, max)
    .map(([color]) => color);
}

/** Multiply pdf.js transforms (viewport · text matrix). */
function pdfjsTransform(m1: number[], m2: number[]): number[] {
  return [
    m1[0] * m2[0] + m1[2] * m2[1],
    m1[1] * m2[0] + m1[3] * m2[1],
    m1[0] * m2[2] + m1[2] * m2[3],
    m1[1] * m2[2] + m1[3] * m2[3],
    m1[0] * m2[4] + m1[2] * m2[5] + m1[4],
    m1[1] * m2[4] + m1[3] * m2[5] + m1[5],
  ];
}
