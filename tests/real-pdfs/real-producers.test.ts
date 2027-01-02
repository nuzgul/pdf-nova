/**
 * Edit Text on PDFs written by a real producer (Chromium / Skia, real Windows system fonts), not by pdf-lib.
 * The corpus comes from scripts/real-pdf-corpus.mjs; not part of the normal test run:
 *
 *   node scripts/real-pdf-corpus.mjs
 *   REAL_PDFS=1 npx vitest run tests/real-pdfs/real-producers.test.ts --maxWorkers=2
 *
 * Every planned edit goes through the editor's own pipeline exactly as precision-corpus.test.ts does it (detect →
 * lift → edit → export; detect/liftFor/engineEdit/pdfiumPage/diffBox below are copies of that file's helpers, which
 * are not exported). Measured, never judged by a loosened tolerance (any channel difference is a changed pixel):
 *
 * - found as editable text, font status, capability level, path, after-save check;
 * - changed pixels OUTSIDE the edited line (pdf.js 2×, PDFium 2×): outside the line's own box, and outside where the
 *   native reference (Chromium printing the edited HTML) itself differs from the original on the line's rows;
 * - inside that region, pixels differing from the native reference (pdf.js 2×, PDFium 2×);
 * - other pages identical, the new line in pdf.js's and PDFium's text;
 * - the fonts drawing the line before and after (the content interpreter), and whether the PDF's own fonts have
 *   every new character (a subset that lacks it is the level-2 case);
 * - edit back and save: the original render again (pdf.js 2×), and nothing left that draws nothing;
 * - the edge the line keeps (left, right, centre; a justified line both), as the editor reads the export.
 *
 * Since round 4 (2026-11-22) every edit is also held to `violations` (KNOWN lists the measured exceptions and why).
 *
 * Writes tests/fixtures/real-pdfs/out/report.json, report.md and, for each row with a finding, a picture
 * (original | export | difference, the line's rows, pdf.js 2×).
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { PDFiumLibrary } from '@hyzyla/pdfium';
import { PDFDict, PDFDocument, PDFName } from 'pdf-lib';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { FONT_REGISTRY, libraryFontUrl } from '@/features/editor/font-library';
import { resolveFont, type FontChoice } from '@/features/editor/font-resolver';
import { liftRun, lineAnchor, normalizeObject, sourceChoices } from '@/features/editor/lift';
import { textRunsFromPage, type TextRun } from '@/features/editor/text-runs';
import { verifyTextExportBytes } from '@/features/editor/verify-export';
import { exportEdits } from '@/lib/pdf/edit';
import type { EmbeddedFont, TextObject } from '@/lib/pdf/editor-model';
import { encodePng } from '@/lib/pdf/png';
import { scanPage } from '@/lib/pdf/scan-page';
import { renderPage, type Raster } from '../support/pdf-inspect';

const DIR = path.resolve('tests/fixtures/real-pdfs');
const OUT = path.join(DIR, 'out');
const run = process.env.REAL_PDFS === '1' && existsSync(DIR);
const SCALE = 2;

interface Edit {
  kind: string;
  find: string | null;
  replace: string | null;
  reference?: string;
  note?: string;
}
interface Target {
  id: string;
  page: number;
  font: { family: string; size: string; weight: string; style: string };
  text: string;
  edits: Edit[];
}
interface Desc {
  name: string;
  file: string;
  producer: string;
  pages: number;
  targets: Target[];
}
const DOCS: Desc[] = run
  ? readdirSync(DIR)
      .filter((f) => f.endsWith('.json'))
      .map((f) => JSON.parse(readFileSync(path.join(DIR, f), 'utf8')) as Desc)
      // Only the corpus descriptions (other JSON files may lie there).
      .filter((d) => Array.isArray(d.targets) && existsSync(path.join(DIR, d.file ?? '')))
  : [];

type PdfJs = typeof import('pdfjs-dist/legacy/build/pdf.mjs');
let pdfjs: PdfJs;
let pdfium: PDFiumLibrary;
beforeAll(async () => {
  if (!run) return;
  pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  pdfium = await PDFiumLibrary.init();
});
const opts = () => ({
  standardFontDataUrl: `${process.cwd().replaceAll('\\', '/')}/node_modules/pdfjs-dist/standard_fonts/`,
});
// NFKC: a presentation form (pdf.js reads Skia's Arabic and ligature glyphs as them) is the same text as its letters.
const squash = (t: string) => t.normalize('NFKC').replace(/\s+/g, '');
const read = (file: string) => new Uint8Array(readFileSync(path.join(DIR, file)));

/* ------------------------------------------- copies of precision-corpus.test.ts helpers (not exported there) */

async function pdfiumPage(bytes: Uint8Array, pageNumber: number, scale: number) {
  const doc = await pdfium.loadDocument(bytes);
  try {
    const page = doc.getPage(pageNumber - 1);
    const image = await page.render({ scale, render: 'bitmap' });
    const raster: Raster = {
      width: image.width,
      height: image.height,
      data: new Uint8ClampedArray(image.data),
    };
    return { raster, text: page.getText() };
  } finally {
    doc.destroy();
  }
}

function face(choice: FontChoice): EmbeddedFont | undefined {
  if (choice.source !== 'library') return undefined;
  const f = FONT_REGISTRY.find((entry) => entry.name === choice.family)!;
  const file = `public/fonts/library/${libraryFontUrl(f, choice.weight, choice.italic).split('/fonts/library/')[1]}`;
  return {
    id: `${f.name}-${choice.weight}-${choice.italic}`,
    name: f.name,
    bytes: new Uint8Array(readFileSync(file)),
    subset: true,
    bold: choice.weight >= 600,
    italic: choice.italic,
    library: true,
    weight: choice.weight,
  };
}

async function detect(bytes: Uint8Array, pageIndex: number) {
  const doc = await pdfjs.getDocument({ data: new Uint8Array(bytes), ...opts() }).promise;
  try {
    const page = await doc.getPage(pageIndex + 1);
    const runs = await textRunsFromPage(
      page,
      scanPage(await PDFDocument.load(bytes), pageIndex),
      async () => pdfjs.OPS,
    );
    return { runs, width: page.getViewport({ scale: 1 }).width };
  } finally {
    await doc.loadingTask.destroy();
  }
}

async function liftFor(bytes: Uint8Array, pageIndex: number, find: string) {
  const { runs, width } = await detect(bytes, pageIndex);
  const run = runs.filter((r) => r.text.includes(find)).sort((a, b) => a.y - b.y)[0];
  if (!run) throw new Error(`"${find}" not detected: ${runs.map((r) => r.text).join(' | ')}`);
  const choice = resolveFont({
    sourceFont: run.sourceFont,
    weight: run.weight ?? 400,
    italic: run.italic,
    font: run.font,
    text: run.text,
  });
  const lifted = liftRun(run, {
    ids: { cover: 'c', text: 't' },
    page: pageIndex,
    background: '#ffffff',
    choice,
    face: face(choice),
    pageRuns: runs,
    pageWidth: width,
    sourceFaces: sourceChoices(run).map((ch) => (ch ? face(ch) : undefined)),
  });
  return { ...lifted, run, choice };
}

async function engineEdit(bytes: Uint8Array, pageIndex: number, find: string, replace: string) {
  const lifted = await liftFor(bytes, pageIndex, find);
  const edited = normalizeObject({
    ...lifted.text,
    text: lifted.text.text.replace(find, replace),
  }) as TextObject;
  const result = await exportEdits(bytes, [lifted.cover, edited]);
  const report = await verifyTextExportBytes(
    pdfjs,
    { output: result.pdf, original: bytes },
    [edited],
    {},
    opts(),
  );
  return {
    ...result,
    lifted,
    edited,
    removal: lifted.run.removal?.method,
    problems: report.problems,
    level: result.levels[edited.id],
    over: result.overflow.includes(edited.id),
  };
}

type Rect = [number, number, number, number];
function diffBox(a: Raster, b: Raster, pad: number): Rect | null {
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
  for (let y = 0; y < a.height; y++)
    for (let x = 0; x < a.width; x++) {
      const i = (y * a.width + x) * 4;
      if (a.data[i] !== b.data[i] || a.data[i + 1] !== b.data[i + 1] || a.data[i + 2] !== b.data[i + 2]) {
        x0 = Math.min(x0, x);
        y0 = Math.min(y0, y);
        x1 = Math.max(x1, x);
        y1 = Math.max(y1, y);
      }
    }
  if (x0 === Infinity) return null;
  return [x0 - pad, y0 - pad, x1 - x0 + 1 + 2 * pad, y1 - y0 + 1 + 2 * pad];
}

/* ----------------------------------------------------------------------------------------- measuring */

const inRect = (r: Rect | null, x: number, y: number) =>
  !!r && x >= r[0] && x < r[0] + r[2] && y >= r[1] && y < r[1] + r[3];
const hit = (a: Raster, b: Raster, i: number) =>
  a.data[i] !== b.data[i] || a.data[i + 1] !== b.data[i + 1] || a.data[i + 2] !== b.data[i + 2];

/** Differing pixels inside / outside the union of `rects` (exact: any channel). */
function count(a: Raster, b: Raster, rects: (Rect | null)[]) {
  if (a.width !== b.width || a.height !== b.height) return { inside: -1, outside: -1 };
  let [inside, outside] = [0, 0];
  for (let y = 0; y < a.height; y++)
    for (let x = 0; x < a.width; x++)
      if (hit(a, b, (y * a.width + x) * 4)) {
        if (rects.some((r) => inRect(r, x, y))) inside++;
        else outside++;
      }
  return { inside, outside };
}

/** The edited line's box in visual page points (rotated paragraphs: the upright bounds of the turned line). */
function lineBox(run: TextRun, find: string): Rect {
  const line = run.lines.find((l) => l.text.includes(find)) ?? run.lines[0];
  const [asc, desc] = [run.ascent ?? 0.92, run.descent ?? -0.26];
  const [x0, y0, x1, y1] = [
    line.x,
    line.baseline - asc * run.size,
    line.x + line.w,
    line.baseline - desc * run.size,
  ];
  const turn = ((run.rotation ?? 0) * Math.PI) / 180;
  if (!turn) return [x0, y0, x1 - x0, y1 - y0];
  const [cx, cy] = [run.x + run.w / 2, run.y + run.h / 2];
  const pts = [
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1],
  ].map(([x, y]) => [
    cx + (x - cx) * Math.cos(turn) - (y - cy) * Math.sin(turn),
    cy + (x - cx) * Math.sin(turn) + (y - cy) * Math.cos(turn),
  ]);
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  return [
    Math.min(...xs),
    Math.min(...ys),
    Math.max(...xs) - Math.min(...xs),
    Math.max(...ys) - Math.min(...ys),
  ];
}
const scaled = (r: Rect, s: number, pad: number): Rect => [
  r[0] * s - pad,
  r[1] * s - pad,
  r[2] * s + 2 * pad,
  r[3] * s + 2 * pad,
];
/** Part of `r` on the rows of `band` (the reference's changes on the edited line's rows, not on other lines). */
const onRows = (r: Rect | null, band: Rect): Rect | null => {
  if (!r) return null;
  const [y0, y1] = [Math.max(r[1], band[1]), Math.min(r[1] + r[3], band[1] + band[3])];
  return y1 > y0 ? [r[0], y0, r[2], y1 - y0] : null;
};

/** The fonts (BaseFont) of the shows whose first glyph lies in `box` (visual points). */
async function fontsIn(bytes: Uint8Array, pageIndex: number, box: Rect) {
  const scan = scanPage(await PDFDocument.load(bytes, { updateMetadata: false }), pageIndex);
  const names = new Set<string>();
  for (const s of scan.shows)
    if (s.font && s.chars?.some((c) => c.trim()) && inRect(box, s.visual.x, s.visual.y))
      names.add(scan.fonts[s.font]?.baseFont.raw ?? s.font);
  return [...names].sort();
}

/**
 * What a save left in the page that draws nothing (D9): shows that draw no glyph and are not a pen move of the
 * original (they hold an empty string), and page fonts no show selects.
 */
async function leftovers(bytes: Uint8Array, pageIndex: number, original: Uint8Array) {
  const count = async (b: Uint8Array) => {
    const doc = await PDFDocument.load(b, { updateMetadata: false });
    const scan = scanPage(doc, pageIndex);
    const used = new Set(
      scan.shows.filter((s) => s.points.length && s.path.length === 0).map((s) => s.resource),
    );
    const names = (
      doc.getPage(pageIndex).node.Resources()?.lookupMaybe(PDFName.of('Font'), PDFDict)?.keys() ?? []
    ).map((k) => k.decodeText());
    return {
      empty: scan.shows.filter((s) => !s.points.length).length,
      unused: names.filter((n) => !used.has(n)).length,
    };
  };
  const [a, b] = [await count(original), await count(bytes)];
  return { empty: b.empty - a.empty, unused: b.unused - a.unused };
}

/** Original | export | difference, the rows from `y0` to `y1` (pixels) only. */
async function picture(file: string, a: Raster, b: Raster, y0: number, y1: number) {
  [y0, y1] = [Math.max(0, Math.floor(y0)), Math.min(a.height, Math.ceil(y1))];
  const H = y1 - y0;
  const W = a.width * 3;
  const data = new Uint8ClampedArray(W * H * 4);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < a.width; x++) {
      const i = ((y + y0) * a.width + x) * 4;
      const put = (col: number, px: ArrayLike<number>) => data.set(px, (y * W + col * a.width + x) * 4);
      put(0, [a.data[i], a.data[i + 1], a.data[i + 2], 255]);
      put(1, [b.data[i], b.data[i + 1], b.data[i + 2], 255]);
      put(
        2,
        hit(a, b, i) ? [255, 0, 0, 255] : [0, 1, 2].map((c) => 255 - (255 - b.data[i + c]) / 4).concat(255),
      );
    }
  writeFileSync(file, await encodePng(W, H, 'rgba', data));
}

/* ------------------------------------------------------------------------------------- what must hold */

/**
 * Edits whose result is known not to be exact, and why (docs/edit-pdf-precision/real-producers-2026-11-22.md). Any
 * other edit must meet every rule of `violations`; an entry here excuses only the rule it names.
 */
const KERNING =
  'a word typed again: the pairs Chromium kerned are kerned only where the paragraph still shows that pair, or the ' +
  'look-alike face kerns as the paragraph shows (measured: Tuesday, T-u 0.408 pt; approved, 0.088 pt)';
const WIDTHS =
  'a word typed again is placed by the PDF widths (1/1000 em) where Chromium used the font units (1/2048 em): ' +
  'up to 0.005 pt a glyph (measured: deliverables, the rest of the line 0.0038 pt off)';
const LIGATURE =
  'the edit broke a ligature glyph of the subset; editing back writes its letters as single glyphs (no GSUB in the ' +
  'subset, and the page shows that ligature nowhere else)';
const SUBPIXEL =
  'glyph positions restored to within 2e-5 pt (measured); a few anti-aliased edge pixels differ (a TJ number instead ' +
  "of Chromium's Td)";
const KNOWN: Record<string, { outside?: string; roundTrip?: string; edge?: string }> = {
  'arabic/ar-0-ar-letter': {
    outside:
      'Arabic letters are shaped again in Noto Sans Arabic (level 3), wider than Arial: the line grows left',
    roundTrip:
      'level 3 both ways, in the library face; the line written again leaves the emptied original shows and the ' +
      'face of the first edit behind',
  },
  'justified/j1-3-word': {
    edge: 'narrower by 26 pt, more than its word gaps may take (half a natural gap each): the rest of the line moves',
    roundTrip: 'the word typed again (see KERNING)',
  },
  'font-arial/r-3-word': { roundTrip: KERNING },
  'font-cambria/r-3-word': { roundTrip: KERNING },
  'font-georgia/r-3-word': { roundTrip: KERNING },
  'font-tahoma/r-3-word': { roundTrip: KERNING },
  'font-times-new-roman/r-3-word': { roundTrip: KERNING },
  'font-verdana/r-3-word': { roundTrip: KERNING },
  'background-image/tint-3-word': { roundTrip: KERNING },
  'background-image/tint-4-delete': { roundTrip: KERNING },
  'rotated/tilt-3-word': { roundTrip: KERNING },
  'accents/fr-4-word': { roundTrip: KERNING },
  'spacing/ls-3-word': { roundTrip: KERNING },
  'two-columns/c1-2-word': { roundTrip: WIDTHS },
  'table-amounts/d0-1-iw': { roundTrip: LIGATURE },
  'table-amounts/d0-2-word': { roundTrip: LIGATURE },
  'font-calibri/b-1-iw': { roundTrip: LIGATURE },
  'ligatures-calibri/lig-3-delete': { roundTrip: LIGATURE },
  'ligatures-calibri/lig-4-word': { roundTrip: LIGATURE },
  'ligatures-cambria/lig-3-delete': { roundTrip: LIGATURE },
  'ligatures-cambria/lig-4-word': { roundTrip: LIGATURE },
  'aligned/centre-2-word': { roundTrip: SUBPIXEL },
  'font-georgia/b-2-insert': { roundTrip: SUBPIXEL },
  'rotated/tilt-1-iw': { roundTrip: SUBPIXEL },
  'sizes-arial/s7-3-word': { roundTrip: SUBPIXEL },
  'sizes-arial/s28-3-word': { roundTrip: SUBPIXEL },
};

/** Arabic letters taken out or put in (shaped again in the library face: level 3 by design). */
const ARABIC_LETTER = /[ؠ-يٮ-ۓ]/;

/** The rules every edit of the corpus must meet after round 4 (2026-11-22). */
function violations(r: Row): string[] {
  if (r.error) return [`error: ${r.error}`];
  if (!r.detected) return ['the line is not detected as editable text'];
  const known = KNOWN[r.id] ?? {};
  const v: string[] = [];
  if ((r.outside || r.pdfiumOutside) && !known.outside)
    v.push(`${r.outside} / ${r.pdfiumOutside} px changed outside the line`);
  if (r.otherPages) v.push(`${r.otherPages} px changed on other pages`);
  if (r.check !== 'clean') v.push(`after-save check: ${r.check}`);
  if (!r.text || !r.pdfiumText || !r.editorText) v.push('the export does not read as the intended line');
  if (Math.abs(r.edgeMoved ?? 0) > 0.01) v.push(`the ${r.anchor} edge moved ${r.edgeMoved} pt`);
  if (Math.abs(r.rightMoved ?? 0) > 0.01 && !known.edge)
    v.push(`the justified right edge moved ${r.rightMoved} pt`);
  // Every new letter in the PDF's own fonts (ligature lines and Arabic lines included): in place, original glyphs.
  if (!r.missing && !ARABIC_LETTER.test(r.find + r.replace) && r.level !== 1)
    v.push(`level ${r.level} although the PDF's fonts have every new letter`);
  if (r.roundTrip !== 0 && !known.roundTrip) v.push(`round trip: ${r.roundTrip} px differ from the original`);
  if (r.leftovers?.unused && !known.roundTrip)
    v.push(`${r.leftovers.unused} unused fonts left after the round trip`);
  return v;
}

/* ------------------------------------------------------------------------------------------ the rows */

interface Row {
  id: string;
  doc: string;
  line: string;
  kind: string;
  find: string;
  replace: string;
  font: string;
  detected: boolean;
  /** The detected paragraph's text when the find string was not in any paragraph. */
  detectNote?: string;
  sourceFont?: string;
  /** Font status of the lifted text (exact: the PDF's own font; matched / fallback: a stand-in face). */
  status?: string;
  /** Font status after the edit (normalizeObject: exact while the PDF's own fonts cover the new text). */
  statusAfter?: string;
  /** New characters none of the PDF's own fonts of the line has (the subset lacks them). */
  missing?: string;
  level?: number;
  path?: string;
  overflow?: boolean;
  kept?: string;
  check?: string;
  /** pdf.js 2×: changed pixels outside the line (any is a defect); inside the line, vs the native reference. */
  outside?: number;
  vsReference?: number;
  /** PDFium 2×: the same two numbers. */
  pdfiumOutside?: number;
  pdfiumVsReference?: number;
  /** The reference differs from the original outside the edited line's rows (Chromium laid other lines out again). */
  referenceElsewhere?: number;
  /** Line width in the reference minus the original's (pt): 0 = an edit that keeps the line's width. */
  widthDelta?: number;
  otherPages?: number;
  text?: boolean;
  pdfiumText?: boolean;
  editorText?: boolean;
  /** The edge the line keeps (start, end, center) and how far it moved in the export (pt), upright lines. */
  anchor?: string;
  edgeMoved?: number;
  /** A justified line's right edge: how far it moved. */
  rightMoved?: number;
  fontsBefore?: string[];
  fontsAfter?: string[];
  /** Fonts drawing the line after the export that did not draw it before (a stand-in). */
  newFonts?: string[];
  roundTrip?: number;
  roundTripLevel?: number;
  /** After the round trip, more than the original: shows drawing nothing, page fonts no show selects. */
  leftovers?: { empty: number; unused: number };
  /** Where the page changed, original against export, in points: x y w h. */
  changed?: number[];
  error?: string;
  findings: string[];
}
const rows: Row[] = [];

const cache = new Map<string, Promise<{ js: Raster; pdfium: Awaited<ReturnType<typeof pdfiumPage>> }>>();
const originalRenders = (file: string, bytes: Uint8Array, page: number) => {
  const key = `${file}#${page}`;
  if (!cache.has(key))
    cache.set(
      key,
      (async () => ({
        js: await renderPage(bytes, page + 1, SCALE),
        pdfium: await pdfiumPage(bytes, page + 1, SCALE),
      }))(),
    );
  return cache.get(key)!;
};

async function measure(
  d: Desc,
  t: Target,
  n: number,
  e: Edit & { find: string; replace: string },
): Promise<Row> {
  const row: Row = {
    id: `${d.name}/${t.id}-${n}-${e.kind}`,
    doc: d.name,
    line: t.id,
    kind: e.kind,
    find: e.find,
    replace: e.replace,
    font: `${t.font.family.replaceAll('"', '')} ${t.font.weight}${t.font.style === 'italic' ? ' italic' : ''} ${Math.round(parseFloat(t.font.size) * 0.75 * 100) / 100}pt`,
    detected: false,
    findings: [],
  };
  const original = read(d.file);
  const reference = read(e.reference!);
  const page = t.page;
  try {
    // Detection: is the line there as editable text, holding the find string?
    const { runs } = await detect(original, page);
    const found = runs.filter((r) => r.text.includes(e.find)).sort((a, b) => a.y - b.y)[0];
    if (!found) {
      const near = runs.find((r) => squash(r.text).toLowerCase().includes(squash(e.find).toLowerCase()));
      row.detectNote = near
        ? `found as "${near.text}"`
        : `not in any paragraph: ${runs
            .map((r) => r.text)
            .filter((x) => x.length > 2)
            .slice(0, 8)
            .join(' | ')}`;
      row.findings.push('not detected');
      return row;
    }
    row.detected = true;

    const out = await engineEdit(original, page, e.find, e.replace);
    const { run } = out.lifted;
    row.sourceFont = run.sourceFont;
    row.status = out.lifted.text.fontStatus;
    row.statusAfter = out.edited.fontStatus;
    const own = [out.edited.pdfFont, ...(out.edited.otherFonts ?? [])].filter((f) => f?.glyphs);
    const needed = new Set([...e.replace].filter((c) => c.trim()));
    row.missing = [...needed].filter((c) => !own.some((f) => f!.glyphs![c])).join('');
    row.level = out.level;
    row.path = out.inPlace.length ? 'in place' : 'line rewritten';
    row.overflow = out.over;
    row.kept = out.kept.map((k) => k.reason).join(' ') || undefined;
    row.check = out.problems.length ? out.problems.join(' ') : 'clean';

    const box = lineBox(run, e.find);
    const band = scaled(box, SCALE, 2 * SCALE);
    const [o, r, x] = [
      await originalRenders(d.file, original, page),
      {
        js: await renderPage(reference, page + 1, SCALE),
        pdfium: await pdfiumPage(reference, page + 1, SCALE),
      },
      { js: await renderPage(out.pdf, page + 1, SCALE), pdfium: await pdfiumPage(out.pdf, page + 1, SCALE) },
    ];
    const rowsBand: Rect = [-1e9, band[1], 2e9, band[3]];
    // pdf.js: the line's box plus where the native reference itself changed on the line's rows.
    const refBox = diffBox(o.js, r.js, 2 * SCALE);
    // A turned line runs across rows: there, all of where the native reference changed (it changed only along the line).
    const allowed = [band, run.rotation ? refBox : onRows(refBox, rowsBand)];
    row.outside = count(o.js, x.js, allowed).outside;
    row.vsReference = count(r.js, x.js, allowed).inside;
    row.referenceElsewhere = count(o.js, r.js, [rowsBand]).outside;
    const changed = diffBox(o.js, x.js, 0);
    row.changed = changed?.map((v) => Math.round((v / SCALE) * 10) / 10);
    // PDFium.
    const refBoxP = diffBox(o.pdfium.raster, r.pdfium.raster, 2 * SCALE);
    const allowedP = [band, run.rotation ? refBoxP : onRows(refBoxP, rowsBand)];
    row.pdfiumOutside = count(o.pdfium.raster, x.pdfium.raster, allowedP).outside;
    row.pdfiumVsReference = count(r.pdfium.raster, x.pdfium.raster, allowedP).inside;

    // Text: the edited line, as both engines extract it.
    const line = run.lines.find((l) => l.text.includes(e.find))?.text ?? run.text;
    const newLine = line.replace(e.find, e.replace);
    const jsText = async (bytes: Uint8Array) => {
      const doc = await pdfjs.getDocument({ data: new Uint8Array(bytes), ...opts() }).promise;
      try {
        const c = await (await doc.getPage(page + 1)).getTextContent();
        return c.items.map((i) => ('str' in i ? i.str : '')).join('');
      } finally {
        await doc.loadingTask.destroy();
      }
    };
    // pdf.js joins the items of a right-to-left line in content order: judged only where the original reads right.
    row.text =
      !squash(await jsText(original)).includes(squash(line)) ||
      squash(await jsText(out.pdf)).includes(squash(newLine));
    // The editor itself, reopening the export, reads the intended line (in reading order).
    const outRuns = (await detect(out.pdf, page)).runs;
    row.editorText = outRuns.some((rr) => squash(rr.text).includes(squash(newLine)));
    // The edge the line keeps (lift.ts lineAnchor), as the editor reads the export: how far it moved.
    const page0 = await detect(original, page);
    const anchor = lineAnchor(run, page0.runs, page0.width);
    const before = run.lines.find((l) => l.text === line);
    const after = outRuns
      .flatMap((rr) => rr.lines)
      .find(
        (l) => squash(l.text) === squash(newLine) && before && Math.abs(l.baseline - before.baseline) < 1,
      );
    if (before && after && !run.rotation) {
      const edge = (l: { x: number; w: number }) =>
        anchor === 'end' ? l.x + l.w : anchor === 'center' ? l.x + l.w / 2 : l.x;
      row.anchor = anchor;
      row.edgeMoved = Math.round((edge(after) - edge(before)) * 1000) / 1000;
      // A justified line (not the paragraph's last) keeps its right edge too.
      if (run.align === 'justify' && before !== run.lines.at(-1))
        row.rightMoved = Math.round((after.x + after.w - (before.x + before.w)) * 1000) / 1000;
    }
    // PDFium gives some right-to-left text in another order than pdf.js, in the original already (as in the corpus).
    row.pdfiumText =
      !squash(o.pdfium.text).includes(squash(line)) || squash(x.pdfium.text).includes(squash(newLine));

    // Width of the edited line natively (the reference, detected the same way).
    const refRuns = (await detect(reference, page)).runs;
    const refLine = refRuns
      .flatMap((rr) => rr.lines)
      .find(
        (l) =>
          l.text.includes(e.replace) &&
          Math.abs(l.baseline - (run.lines.find((k) => k.text === line)?.baseline ?? l.baseline)) < 2,
      );
    const origLine = run.lines.find((l) => l.text === line);
    if (refLine && origLine) row.widthDelta = Math.round((refLine.w - origLine.w) * 1000) / 1000;

    // Fonts drawing the line before and after.
    const fontBox: Rect = [
      box[0] - 2,
      box[1] - 2,
      box[2] + 4 + Math.max(0, (e.replace.length - e.find.length) * run.size),
      box[3] + 4,
    ];
    row.fontsBefore = await fontsIn(original, page, fontBox);
    row.fontsAfter = await fontsIn(out.pdf, page, fontBox);
    row.newFonts = row.fontsAfter.filter((f) => !row.fontsBefore!.includes(f));

    // Other pages.
    row.otherPages = 0;
    for (let p = 0; p < d.pages; p++)
      if (p !== page) {
        const [a, b] = [await renderPage(original, p + 1, 1), await renderPage(out.pdf, p + 1, 1)];
        row.otherPages += count(a, b, []).outside;
      }

    // Edit back, save: the original again?
    try {
      const back = await engineEdit(out.pdf, page, e.replace, e.find);
      row.roundTripLevel = back.level;
      const restored = await renderPage(back.pdf, page + 1, SCALE);
      row.roundTrip = count(o.js, restored, []).outside;
      row.leftovers = await leftovers(back.pdf, page, original);
      if (row.roundTrip) {
        // Original | edited back | difference.
        mkdirSync(OUT, { recursive: true });
        await picture(
          path.join(OUT, `${row.id.replaceAll('/', '__')}--round-trip.png`),
          o.js,
          restored,
          band[1] - 30,
          band[1] + band[3] + 30,
        );
      }
    } catch (err) {
      row.roundTrip = -1;
      row.findings.push(`round trip failed: ${(err as Error).message.slice(0, 160)}`);
    }

    // Findings.
    if (row.outside) row.findings.push(`pdf.js: ${row.outside} px changed outside the line`);
    if (row.pdfiumOutside) row.findings.push(`PDFium: ${row.pdfiumOutside} px changed outside the line`);
    if (row.otherPages) row.findings.push(`${row.otherPages} px changed on other pages`);
    if (!row.text) row.findings.push('pdf.js text of the line is not the intended text');
    if (!row.pdfiumText) row.findings.push('PDFium text of the line is not the intended text');
    if (!row.editorText) row.findings.push('the editor does not read the intended line in the export');
    if (row.check !== 'clean') row.findings.push(`after-save check: ${row.check}`);
    if (row.kept) row.findings.push(`kept: ${row.kept}`);
    if (row.level === 1 && row.newFonts.length)
      row.findings.push(`level 1 but drawn with ${row.newFonts.join(', ')}`);
    if (row.leftovers?.empty || row.leftovers?.unused)
      row.findings.push(
        `after the round trip: ${row.leftovers.empty} empty shows, ${row.leftovers.unused} unused fonts`,
      );
    if (row.roundTrip && row.roundTrip > 0)
      row.findings.push(`round trip: ${row.roundTrip} px differ from the original`);
    if (row.widthDelta === 0 && row.vsReference)
      row.findings.push(`same width, ${row.vsReference} px differ from the reference`);

    if (row.findings.length) {
      mkdirSync(OUT, { recursive: true });
      const top = Math.min(band[1], changed ? changed[1] : band[1]) - 30;
      const bottom = Math.max(band[1] + band[3], changed ? changed[1] + changed[3] : 0) + 30;
      await picture(path.join(OUT, `${row.id.replaceAll('/', '__')}.png`), o.js, x.js, top, bottom);
    }
  } catch (err) {
    row.error = (err as Error).message.slice(0, 300);
    row.findings.push(`error: ${row.error}`);
  }
  return row;
}

afterAll(() => {
  if (!run) return;
  pdfium?.destroy();
  mkdirSync(OUT, { recursive: true });
  writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(rows, null, 1));
  const v = (n?: number) => (n === undefined ? '' : String(n));
  const md = [
    '| Edit | Font | Change | Found | Status (before → after) | Missing from subset | Level | Path | Outside px pdf.js / PDFium | vs reference px pdf.js / PDFium | Width Δ pt | Ref. elsewhere px | Text pdf.js / PDFium | Other pages px | New fonts | Round trip px | Findings |',
    '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |',
    ...rows.map(
      (r) =>
        `| ${r.id} | ${r.font} | ${r.find} → ${r.replace} | ${r.detected ? 'yes' : 'NO'} | ${r.status ?? ''}${r.statusAfter ? ` → ${r.statusAfter}` : ''} | ${r.missing ?? ''} | ${v(r.level)} | ${r.path ?? ''}${r.overflow ? ', overflow' : ''} | ${v(r.outside)} / ${v(r.pdfiumOutside)} | ${v(r.vsReference)} / ${v(r.pdfiumVsReference)} | ${v(r.widthDelta)} | ${v(r.referenceElsewhere)} | ${v(r.text as unknown as number)} / ${v(r.pdfiumText as unknown as number)} | ${v(r.otherPages)} | ${(r.newFonts ?? []).join(', ')} | ${v(r.roundTrip)} | ${r.findings.join('; ').replaceAll('|', '/')} |`,
    ),
  ].join('\n');
  writeFileSync(path.join(OUT, 'report.md'), `${md}\n`);
});

describe.runIf(run)('Edit Text on real-producer PDFs', () => {
  const only = process.env.REAL_ONLY?.split(',');
  const planned = DOCS.flatMap((d) =>
    d.targets.flatMap((t) =>
      t.edits.flatMap((e, n) =>
        e.find && e.replace && (!only || only.some((o) => `${d.name}/${t.id}`.includes(o)))
          ? [{ d, t, n, e: e as Edit & { find: string; replace: string } }]
          : [],
      ),
    ),
  );
  it('has a corpus', () => expect(planned.length).toBeGreaterThan(0));
  for (const { d, t, n, e } of planned)
    it(`${d.name}/${t.id}-${n}-${e.kind}: ${e.find} → ${e.replace}`, async () => {
      // Measured first (findings go to the report, never into a pass by a tolerance), then held to the rules.
      const row = await measure(d, t, n, e);
      rows.push(row);
      expect(violations(row)).toEqual([]);
    }, 300_000);
});
