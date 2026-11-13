/**
 * Edit Text on a scanned page. The page is a picture, so its lines are read by OCR on the device (tesseract.js,
 * the engine of the OCR tool) and offered like page text, one run per line. Each line's look is measured on its
 * own pixels: paper and ink colour, size and baseline, the library face that matches its letters best (family,
 * weight, slant), the blur of its edges and the grain of its paper.
 *
 * A changed line is shown and saved as a small picture laid over the scan (scan-look.ts): words left alone keep
 * their own pixels, new words are drawn in the matched face and softened like the scan. The scan itself is never
 * rewritten, so the old words stay in the picture underneath (said in the editor: KEPT.scan).
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { PDFPageProxy } from 'pdfjs-dist/legacy/build/pdf.mjs';
import en from '@/i18n/messages/en/workspaces/editor';
import { createOcrEngine, type OcrEngine, type OcrLanguage, type OcrLine } from '@/lib/ocr/tesseract';
import {
  isRtlText,
  type Box,
  type EditorObject,
  type FontFamily,
  type ImageObject,
  type ScanLook,
  type TextObject,
  type WhiteoutObject,
} from '@/lib/pdf/editor-model';
import { loadPdfJs, openPdf } from '@/lib/pdf/render';
import { KEPT } from '@/lib/pdf/remove-text';
import {
  alike,
  baselineRow,
  composePatch,
  core,
  darkness,
  encodePng,
  gaussian,
  grain,
  hexOf,
  inkEdges,
  inkRows,
  lean,
  levels,
  normal,
  randomSource,
  rgbOf,
  scanPlan,
  scanStyle,
  seedOf,
  sharpness,
  shrink,
  type Levels,
  type PxRect,
  type ScanPlan,
} from '@/lib/pdf/scan-look';
import { fontCss, libraryFont } from './font-library';
import { baseMeasure, fittedText, textCss, textMeasure } from './fonts';
import type { TextRun } from './text-runs';

// ---------------------------------------------------------------------------
// The page as pixels
// ---------------------------------------------------------------------------

/** The most pixels a page is rendered at (A4 at about 400 dpi). ponytail: finer scans are patched at this density. */
const MAX_PIXELS = 16_000_000;
/** Pixels per point when the page does not say how fine its picture is: 300 dpi. */
const DEFAULT_PPP = 300 / 72;

interface PageRaster {
  ctx: CanvasRenderingContext2D;
  /** Pixels per page point. */
  ppp: number;
  w: number;
  h: number;
}

/** ponytail: the pixels of the two pages used last are kept (up to 64 MB each); more pages, more memory. */
const rasters: { file: Blob; page: number; raster: Promise<PageRaster | null> }[] = [];

function pageRaster(file: Blob, pageIndex: number): Promise<PageRaster | null> {
  const at = rasters.findIndex((r) => r.file === file && r.page === pageIndex);
  if (at >= 0) {
    const [hit] = rasters.splice(at, 1);
    rasters.push(hit);
    return hit.raster;
  }
  const entry = { file, page: pageIndex, raster: renderRaster(file, pageIndex).catch(() => null) };
  rasters.push(entry);
  while (rasters.length > 2) rasters.shift();
  // A page that could not be rendered is tried again next time.
  void entry.raster.then((r) => {
    if (!r && rasters.includes(entry)) rasters.splice(rasters.indexOf(entry), 1);
  });
  return entry.raster;
}

type PdfJsOps = Awaited<ReturnType<typeof loadPdfJs>>['OPS'];

/**
 * How fine the page's picture is, in pixels per point: from the largest image drawn on it, when that image covers
 * at least half the page. Rendering at this density shows the scan pixel for pixel.
 */
async function pictureDensity(page: PDFPageProxy, OPS: PdfJsOps): Promise<number | null> {
  const list = await page.getOperatorList();
  const [x0, y0, x1, y1] = page.view;
  const pageArea = Math.abs((x1 - x0) * (y1 - y0));
  // Only the area a unit square is drawn at matters: the determinant of the current matrix.
  let det = 1;
  const stack: number[] = [];
  let best = { area: 0, ppp: 0 };
  const scale = (m: unknown) => {
    const a = m as ArrayLike<number> | undefined;
    if (a?.length === 6) det *= a[0] * a[3] - a[1] * a[2];
  };
  list.fnArray.forEach((fn, i) => {
    const args = (list.argsArray[i] ?? []) as unknown[];
    if (fn === OPS.save) stack.push(det);
    else if (fn === OPS.restore || fn === OPS.paintFormXObjectEnd) det = stack.pop() ?? det;
    else if (fn === OPS.transform) scale(args);
    else if (fn === OPS.paintFormXObjectBegin) {
      stack.push(det);
      scale(args[0]);
    } else {
      const sized = args[0] as { width?: number; height?: number } | undefined;
      const [w, h] =
        fn === OPS.paintImageXObject
          ? [Number(args[1]), Number(args[2])]
          : fn === OPS.paintInlineImageXObject || fn === OPS.paintImageMaskXObject
            ? [Number(sized?.width), Number(sized?.height)]
            : [0, 0];
      const area = Math.abs(det);
      if (w > 0 && h > 0 && area > best.area) best = { area, ppp: Math.sqrt((w * h) / area) };
    }
  });
  return best.area >= pageArea * 0.5 && best.ppp >= 1 && best.ppp <= 12 ? best.ppp : null;
}

async function renderRaster(file: Blob, pageIndex: number): Promise<PageRaster | null> {
  const r = await openPdf(file);
  if (!r.ok) return null;
  const page = await r.doc.getPage(pageIndex + 1);
  const base = page.getViewport({ scale: 1 });
  const native = await pictureDensity(page, (await loadPdfJs()).OPS).catch(() => null);
  const viewport = page.getViewport({
    scale: Math.min(native ?? DEFAULT_PPP, Math.sqrt(MAX_PIXELS / (base.width * base.height))),
  });
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(viewport.width));
  canvas.height = Math.max(1, Math.round(viewport.height));
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  // The editor's own canvas may be drawing this page too: it is never cleaned up here.
  await page.render({ canvas, viewport }).promise;
  return { ctx, ppp: canvas.width / base.width, w: canvas.width, h: canvas.height };
}

// ---------------------------------------------------------------------------
// OCR
// ---------------------------------------------------------------------------

const OCR_OF: Record<string, OcrLanguage> = {
  en: 'eng',
  fr: 'fra',
  es: 'spa',
  de: 'deu',
  it: 'ita',
  ar: 'ara',
};

/**
 * The languages a scan is read in: the page language, the reader's own languages and English, three at most.
 * ponytail: no script detection; a scan in a language outside these is read badly (the OCR tool lets one choose).
 */
export function ocrLanguages(locale: string): OcrLanguage[] {
  const spoken = typeof navigator === 'undefined' ? [] : navigator.languages;
  const known = [locale, ...spoken].flatMap((l) => OCR_OF[l.slice(0, 2).toLowerCase()] ?? []);
  return [...new Set<OcrLanguage>([...known, 'eng'])].slice(0, 3);
}

/** One engine for the editor, started on the first scanned page and stopped after two idle minutes. */
let shared: { key: string; engine: Promise<OcrEngine>; idle?: ReturnType<typeof setTimeout> } | null = null;

function stopOcr() {
  const s = shared;
  shared = null;
  if (!s) return;
  clearTimeout(s.idle);
  s.engine.then((e) => e.terminate()).catch(() => undefined);
}

function ocrEngine(languages: OcrLanguage[]): Promise<OcrEngine> {
  const key = languages.join('+');
  if (shared?.key !== key) {
    stopOcr();
    const mine = (shared = { key, engine: createOcrEngine(languages) });
    mine.engine.catch(() => shared === mine && (shared = null));
  }
  clearTimeout(shared!.idle);
  shared!.idle = setTimeout(stopOcr, 120_000);
  return shared!.engine;
}

if (typeof window !== 'undefined')
  window.addEventListener('pdf-nova-document-closed', () => {
    stopOcr();
    rasters.length = 0;
  });

// ---------------------------------------------------------------------------
// A line of the scan and its look
// ---------------------------------------------------------------------------

/** A line read by OCR, in the raster's pixels. */
interface ScanLine {
  text: string;
  words: { text: string; x0: number; x1: number }[];
  x0: number;
  x1: number;
  /** The row of the crop the line stands on at its middle, and the baseline's drop per pixel to the right. */
  base: number;
  slope: number;
  /** The picture around the line (crop origin and size), its paper and ink, and how much ink each pixel holds. */
  cx: number;
  cy: number;
  cw: number;
  ch: number;
  lv: Levels;
  /** Ink per pixel with the line's fullest strokes at 1 (see `full`), and where those are between paper and `lv.ink`. */
  d: Float32Array;
  depth: number;
  /** The grain of the paper around the line (grey levels), and the ink (on the scale of `d`) it can pass for. */
  grain: number;
  floor: number;
  /** First and last inked row of the crop, on the line's own slope about its middle. */
  top: number;
  bottom: number;
}

/** Lines the engine is less sure of than this are not offered (noise, drawings, handwriting). */
const MIN_CONFIDENCE = 55;
/** A baseline steeper than this (about 3°) is not edited in place. ponytail: straighten the scan first. */
const MAX_SLOPE = 0.05;

function lineOf(raster: PageRaster, l: OcrLine, zoom: number): ScanLine | null {
  const words = l.words
    .filter((w) => w.text.trim())
    .map((w) => ({ text: w.text.trim(), x0: w.x0 / zoom, x1: w.x1 / zoom }));
  // The text in reading order; the boxes from left to right (a right-to-left line is read from its right end).
  const text = words.map((w) => w.text).join(' ');
  words.sort((a, z) => a.x0 - z.x0);
  if (l.confidence < MIN_CONFIDENCE || !/[\p{L}\p{N}]/u.test(text)) return null;
  const [x0, x1] = [Math.min(...words.map((w) => w.x0)), Math.max(...words.map((w) => w.x1))];
  const [y0, y1] = [l.y0 / zoom, l.y1 / zoom];
  const b = l.baseline;
  const slope = b.x1 - b.x0 > 20 ? (b.y1 - b.y0) / (b.x1 - b.x0) : 0;
  if (y1 - y0 < 6 || x1 - x0 < 4 || Math.abs(slope) > MAX_SLOPE) return null;
  const pad = Math.round(Math.max(3, (y1 - y0) * 0.3));
  const cx = Math.max(0, Math.floor(x0) - pad);
  const cy = Math.max(0, Math.floor(y0) - pad);
  const cw = Math.min(raster.w, Math.ceil(x1) + pad) - cx;
  const ch = Math.min(raster.h, Math.ceil(y1) + pad) - cy;
  if (cw < 4 || ch < 4) return null;
  const img = raster.ctx.getImageData(cx, cy, cw, ch);
  const lv = levels(img);
  if (!lv) return null;
  const { map: inked, core: depth } = full(darkness(img, lv.paperL, lv.inkL));
  // The grain of the paper is not ink: what stays under three of its deviations counts for nothing.
  const speck = grain(img, lv.paperL);
  const floor = Math.max(0.05, (3 * speck) / Math.abs(lv.paperL - lv.inkL) / (depth || 1));
  const d = clean(inked, floor);
  const rows = inkRows(d, cw, ch, Math.floor(x0) - cx, Math.ceil(x1) - cx, slope);
  if (!rows || rows.bottom - rows.top < 4) return null;
  // The engine's word boxes, set on the ink (new words are set by theirs).
  const edges = inkEdges(
    d,
    cw,
    ch,
    words.map((w) => ({ x0: w.x0 - cx, x1: w.x1 - cx })),
    Math.max(2, (y1 - y0) * 0.15),
  );
  edges.forEach((e, i) => Object.assign(words[i], { x0: e.x0 + cx, x1: e.x1 + cx }));
  // The engine's baseline, set on the row where the letters really end.
  const engine = (b.y0 + slope * ((l.x0 + l.x1) / 2 - b.x0)) / zoom - cy;
  const stands = baselineRow(rows.rows, engine, Math.max(2, (rows.bottom - rows.top) * 0.2));
  const base = stands - rows.top >= 4 ? stands : rows.bottom + 1;
  return {
    text,
    words,
    x0: words[0].x0,
    x1: words[words.length - 1].x1,
    base,
    slope,
    cx,
    cy,
    cw,
    ch,
    lv,
    d,
    depth,
    grain: speck,
    floor,
    top: rows.top,
    bottom: rows.bottom,
  };
}

/** A library face as a canvas draws it. */
interface Face {
  family: string;
  css: string;
  weight: number;
  italic: boolean;
}
const fontOf = (f: Face, px: number) => `${f.italic ? 'italic ' : ''}${f.weight} ${px}px ${f.css}`;

async function faceOf(family: string, weight: number, italic: boolean): Promise<Face | null> {
  try {
    const font = await libraryFont(family, weight, italic);
    return { family, css: fontCss(font)!, weight: font.weight, italic: font.italic };
  } catch {
    return null;
  }
}

/** The faces a scanned line is compared with. ponytail: four document families; any other design gets the closest. */
const LATIN = ['Arimo', 'Tinos', 'Cousine', 'Carlito'];
const ARABIC = ['Noto Naskh Arabic', 'Noto Sans Arabic'];
const STANDARD: Record<string, FontFamily> = {
  Tinos: 'Times',
  'Noto Naskh Arabic': 'Times',
  Cousine: 'Courier',
};

let scratch: { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } | undefined;
let measurer: CanvasRenderingContext2D | undefined;
function measureCtx(): CanvasRenderingContext2D {
  measurer ??= document.createElement('canvas').getContext('2d')!;
  return measurer;
}

/** Ink drawn by `draw` on a w × h picture, at `k` times its density (the edges of letters, before any blur). */
interface InkMap {
  data: Float32Array;
  w: number;
  h: number;
  k: number;
}

function inkMap(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
  /** For the picture that is saved; comparing faces needs less. */
  fine = true,
): InkMap {
  if (!scratch) {
    const canvas = document.createElement('canvas');
    scratch = { canvas, ctx: canvas.getContext('2d', { willReadFrequently: true })! };
  }
  const { canvas, ctx } = scratch;
  const most = fine ? 6_000_000 : 300_000;
  const k = w * h * 9 <= most ? 3 : w * h * 4 <= most * 1.5 ? 2 : 1;
  canvas.width = w * k;
  canvas.height = h * k;
  ctx.setTransform(k, 0, 0, k, 0, 0);
  ctx.fillStyle = '#000';
  draw(ctx);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const { data } = ctx.getImageData(0, 0, w * k, h * k);
  const ink = new Float32Array(w * k * h * k);
  for (let i = 0; i < ink.length; i++) ink[i] = data[4 * i + 3] / 255;
  return { data: ink, w, h, k };
}

/**
 * An ink map as a scan with edges blurred by `sigma` pixels would show it: brought to the scan's density first
 * (cheap, and the blur measured on a page is measured through this same path, so the two agree).
 */
const soften = (m: InkMap, sigma: number) =>
  gaussian(shrink(m.data, m.w * m.k, m.h * m.k, m.k), m.w, m.h, sigma);

/** A map without what stays under `floor` (the grain of the paper, on a scan). */
const clean = (map: Float32Array, floor: number) => map.map((v) => (v < floor ? 0 : v));

/** A map with its fullest ink at 1: scanned lines and drawn ones compare on the same scale. */
function full(map: Float32Array): { map: Float32Array; core: number } {
  const c = core(map);
  return { map: c ? map.map((v) => Math.min(1, v / c)) : map, core: c };
}

/** A line laid out in a face where the scan has it (no pixels yet). */
interface Fit {
  face: Face;
  /** Font size in pixels, and the baseline at the middle of the line (crop rows). */
  size: number;
  base: number;
  /** How much wider the scan's words are than the face's, and how far the face's words are from them (0 = same). */
  stretch: number;
  off: number;
  pieces: { text: string; sx: number; left: number; x: number; y: number }[];
}

/**
 * A line in a face where the scan has it: the size that gives its letters the height of the scan's ink, each word
 * stretched to the width of the scan's word (so the shapes compare; how far the widths are apart is `off`, which
 * alone tells most faces apart: a narrow serif, a wide monospace, a bold).
 */
function fit(line: ScanLine, face: Face): Fit | null {
  const m = measureCtx();
  m.font = fontOf(face, 100);
  // The size that gives the face's tallest letter of the line the height of the scan's ink above its baseline.
  const up = m.measureText(line.text).actualBoundingBoxAscent;
  if (!(up > 10)) return null;
  const size = ((line.base - line.top) * 100) / up;
  const base = line.base;
  const mid = (line.x0 + line.x1) / 2;
  if (!(size >= 4 && size <= 600)) return null;
  let [logs, squares, stretch, letters, all] = [0, 0, 0, 0, 0];
  const pieces = line.words.map((w) => {
    const box = m.measureText(w.text);
    const inkWidth = ((box.actualBoundingBoxLeft + box.actualBoundingBoxRight) * size) / 100;
    const sx = inkWidth > 0.5 ? (w.x1 - w.x0) / inkWidth : 1;
    const n = w.text.length;
    [logs, squares, all] = [logs + Math.log(sx) * n, squares + Math.log(sx) ** 2 * n, all + n];
    if (n >= 3) [stretch, letters] = [stretch + sx * n, letters + n];
    return {
      text: w.text,
      sx,
      left: (box.actualBoundingBoxLeft * size) / 100,
      x: w.x0 - line.cx,
      y: base + line.slope * ((w.x0 + w.x1) / 2 - mid),
    };
  });
  return {
    face,
    size,
    base,
    stretch: letters ? stretch / letters : 1,
    // The right face is wider or narrower than the scan by the same amount in every word (another cut of the
    // same design); a wrong one by a different amount in each, its letters being of other widths.
    off: Math.sqrt(Math.max(0, squares / all - (logs / all) ** 2)) + 0.25 * Math.abs(logs / all),
    pieces,
  };
}

/** The ink of a fit, before any blur. */
function inkOf(line: ScanLine, f: Fit): InkMap {
  return inkMap(
    line.cw,
    line.ch,
    (ctx) => {
      ctx.font = fontOf(f.face, f.size);
      for (const p of f.pieces) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.scale(p.sx, 1);
        ctx.fillText(p.text, p.left, 0);
        ctx.restore();
      }
    },
    false,
  );
}

const sum = (a: Float32Array) => a.reduce((s, v) => s + v, 0);

/** A fit drawn and blurred like the scan, against the scanned line. */
interface Tried {
  fit: Fit;
  /** How alike the shapes are (0–1), and how much more ink the scan holds than the fit (log ratio). */
  shape: number;
  mass: number;
  /** How full the fit's strokes still are after the blur (1 = the ink itself). */
  core: number;
}

function compare(line: ScanLine, f: Fit, blur: number): Tried {
  const drawn = full(soften(inkOf(line, f), blur));
  const map = clean(drawn.map, line.floor);
  const [had, has] = [sum(line.d), sum(map)];
  return {
    fit: f,
    shape: alike(map, line.d),
    mass: Math.log(had && has ? had / has : 1),
    core: drawn.core,
  };
}

const BLURS = [0, 0.35, 0.7, 1.1, 1.6, 2.2, 3];

/** The blur (sigma, pixels) at which a fit's edges are as soft as the scanned line's; null when it cannot tell. */
function blurOf(line: ScanLine, ink: InkMap): number | null {
  const target = sharpness(line.d, line.cw, line.ch);
  if (!target) return null;
  let before: [number, number] | null = null;
  // Grain roughens edges: the drawn line gets the scan's own before the two are compared.
  const random = randomSource(seedOf(line.text));
  const rough = (map: Float32Array) =>
    clean(
      map.map((v) => v + normal(random) * (line.floor / 3)),
      line.floor,
    );
  for (const sigma of BLURS) {
    const g = sharpness(rough(full(soften(ink, sigma)).map), line.cw, line.ch);
    if (!g) break;
    if (g <= target) {
      if (!before) return sigma;
      return before[0] + ((before[1] - target) / (before[1] - g || 1)) * (sigma - before[0]);
    }
    before = [sigma, g];
  }
  return before ? before[0] : null;
}

const median = (values: number[]) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];

/** Sizes within 5 % of each other are one size (the middle one): lines of a paragraph do not differ by a hair. */
function evenSizes(sizes: number[]): number[] {
  const order = sizes.map((_, i) => i).sort((a, b) => sizes[a] - sizes[b]);
  const out = [...sizes];
  for (let i = 0; i < order.length;) {
    let last = i;
    while (last + 1 < order.length && sizes[order[last + 1]] <= sizes[order[i]] * 1.05) last++;
    const middle = sizes[order[Math.floor((i + last) / 2)]];
    for (let k = i; k <= last; k++) out[order[k]] = middle;
    i = last + 1;
  }
  return out;
}

/** The faces of the families a line may be in: regular and bold, upright or italic. */
async function facesOf(families: string[], italic: boolean): Promise<Face[]> {
  const faces = await Promise.all(
    families.flatMap((family) =>
      [400, 700].map(
        async (weight) => (italic && (await faceOf(family, weight, true))) || faceOf(family, weight, false),
      ),
    ),
  );
  return faces.filter((f) => !!f);
}

/** The most faces a line is drawn in to be compared pixel by pixel: the closest by the widths of its words. */
const DRAWN = 4;

/** The fits of a line closest by the widths of its words. */
function closest(line: ScanLine, faces: Face[]): Fit[] {
  return faces
    .flatMap((face) => fit(line, face) ?? [])
    .sort((x, y) => x.off - y.off)
    .slice(0, DRAWN);
}

/** The runs Edit Text offers for the lines of a scanned page, each in the look measured on its pixels. */
async function styleRuns(raster: PageRaster, lines: ScanLine[]): Promise<TextRun[]> {
  if (!lines.length) return [];
  const familiesOf = (line: ScanLine) => (isRtlText(line.text) ? ARABIC : LATIN);
  const upright = { latin: await facesOf(LATIN, false), arabic: [] as Face[] };
  if (lines.some((l) => isRtlText(l.text))) upright.arabic = await facesOf(ARABIC, false);
  const uprightOf = (line: ScanLine) => (isRtlText(line.text) ? upright.arabic : upright.latin);
  if (lines.some((l) => !uprightOf(l).length)) throw new Error('No font to compare the scan with');

  // The page's own blur and grain: measured on its longest lines, the same for all of them.
  const sample = [...lines].sort((a, b) => b.text.length - a.text.length).slice(0, 6);
  const blurs: number[] = [];
  for (const line of sample) {
    const [best] = closest(line, uprightOf(line));
    const blur = best && blurOf(line, inkOf(line, best));
    if (typeof blur === 'number') blurs.push(blur);
  }
  const blur = blurs.length ? Math.round(median(blurs) * 100) / 100 : 0.6;
  const noise = Math.round(median(sample.map((l) => l.grain)) * 10) / 10;
  const bitonal = sample.every((l) => twoTone(raster, l));

  const tried = new Map<ScanLine, Tried[]>();
  for (const line of lines) {
    const slant = lean(line.d, line.cw, line.ch);
    const italic = slant.lean >= 0.2 && slant.gain > 1.05;
    const faces = italic ? await facesOf(familiesOf(line), true) : uprightOf(line);
    tried.set(
      line,
      closest(line, faces).map((f) => compare(line, f, blur)),
    );
  }
  // A page's ink runs a little fuller or thinner than the faces draw it (the printer, the scanner): by as much as
  // its best-shaped fits say in the middle. Against that, a line with clearly more ink is bold.
  const byShape = (t: Tried) => t.shape - 0.6 * t.fit.off;
  const fuller = median(
    [...tried.values()].flatMap((list) =>
      list.length ? [list.reduce((x, y) => (byShape(y) > byShape(x) ? y : x)).mass] : [],
    ),
  );
  const total = (t: Tried) => byShape(t) - 0.5 * Math.abs(t.mass - (fuller || 0));
  const pick = (list: Tried[], bonus: (t: Tried) => number = () => 0) =>
    list.reduce((x, y) => (total(y) + bonus(y) > total(x) + bonus(x) ? y : x));
  // A page is mostly set in one family: a short line (a few digits say little) leans to it.
  const letters = new Map<string, number>();
  for (const [line, list] of tried) {
    if (!list.length) continue;
    const { family } = pick(list).fit.face;
    letters.set(family, (letters.get(family) ?? 0) + line.text.length);
  }
  const usual = [...letters].sort((x, y) => y[1] - x[1])[0]?.[0];
  const styled: { line: ScanLine; fit: Fit; ink: string }[] = [];
  for (const line of lines) {
    const list = tried.get(line) ?? [];
    if (!list.length) continue;
    const pull = line.text.length < 20 ? 0.04 : 0.015;
    const best = pick(list, (t) => (t.fit.face.family === usual ? pull : 0));
    // Thin or blurred strokes never reach the real ink: the face blurred alike says by how much they fall short.
    const deeper = Math.max(0.6, Math.min(2.9, best.core ? line.depth / best.core : 1));
    const ink = line.lv.paper.map((p, c) => p - (p - line.lv.ink[c]) * deeper);
    styled.push({ line, fit: best.fit, ink: hexOf(ink) });
  }

  const sizes = evenSizes(styled.map((s) => s.fit.size));
  const { ppp } = raster;
  return styled.map(({ line, fit: f, ink }, i): TextRun => {
    const size = sizes[i] / ppp;
    const mid = (line.x0 + line.x1) / 2;
    const half = (Math.abs(line.slope) * (line.x1 - line.x0)) / 2;
    const baseline = (line.cy + f.base + line.slope * (line.x0 - mid)) / ppp;
    const [x, w] = [line.x0 / ppp, (line.x1 - line.x0) / ppp];
    const y = (line.cy + line.top - half) / ppp - size * 0.08;
    const h = (line.bottom - line.top + 1 + 2 * half) / ppp + size * 0.16;
    const bold = f.face.weight >= 600;
    // The scan's letters are this much wider than the face's: new words are drawn as wide.
    const hScale =
      Math.abs(f.stretch - 1) < 0.015
        ? 100
        : Math.round(Math.min(1.25, Math.max(0.8, f.stretch)) * 1000) / 10;
    const look: ScanLook = {
      ppp,
      paper: hexOf(line.lv.paper),
      ink,
      blur,
      noise,
      ...(bitonal ? { bitonal } : {}),
    };
    return {
      text: line.text,
      x,
      y,
      w,
      h,
      baseline,
      size,
      font: STANDARD[f.face.family] ?? 'Helvetica',
      bold,
      italic: f.face.italic,
      weight: bold ? 700 : 400,
      color: ink,
      sourceFont: f.face.family,
      fontLabel: f.face.family,
      letterSpacing: 0,
      hScale,
      align: 'left',
      lines: [{ text: line.text, x, baseline, w }],
      mixed: false,
      dir: isRtlText(line.text) ? 'rtl' : 'ltr',
      styleWarning: en.styleWarnings.scanned,
      removal: {
        method: 'cover',
        reason: KEPT.scan,
        target: { x, y, w, h, size, lines: [{ x, baseline, w }] },
      },
      scan: {
        ...look,
        x,
        y,
        w,
        h,
        baseline,
        slope: line.slope,
        words: line.words.map((word) => ({
          text: word.text,
          x: word.x0 / ppp,
          w: (word.x1 - word.x0) / ppp,
        })),
      },
    };
  });
}

/** Whether a line's picture holds only black and white (a 1-bit scan). */
function twoTone(raster: PageRaster, l: ScanLine): boolean {
  const { data } = raster.ctx.getImageData(l.cx, l.cy, l.cw, l.ch);
  let grey = 0;
  for (let i = 0; i < data.length; i += 4) if (data[i + 1] > 16 && data[i + 1] < 239) grey++;
  return grey < (data.length / 4) * 0.015;
}

const read = new WeakMap<Blob, Map<number, Promise<TextRun[]>>>();

/**
 * The lines of a scanned page as editable runs (read once per page). Rejects when the engine or the page's pixels
 * are not available.
 */
export function scanText(file: Blob, pageIndex: number, languages: OcrLanguage[]): Promise<TextRun[]> {
  let pages = read.get(file);
  if (!pages) read.set(file, (pages = new Map()));
  let runs = pages.get(pageIndex);
  if (!runs) {
    runs = readPage(file, pageIndex, languages);
    pages.set(pageIndex, runs);
    runs.catch(() => pages.delete(pageIndex));
  }
  return runs;
}

async function readPage(file: Blob, pageIndex: number, languages: OcrLanguage[]): Promise<TextRun[]> {
  const raster = await pageRaster(file, pageIndex);
  if (!raster) throw new Error('The page could not be rendered');
  // The engine reads best from about 250 dpi: a coarser picture is enlarged for it.
  const zoom = raster.ppp >= 3.2 ? 1 : Math.min(3, 3.47 / raster.ppp);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(raster.w * zoom);
  canvas.height = Math.round(raster.h * zoom);
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(raster.ctx.canvas, 0, 0, canvas.width, canvas.height);
  const image = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  const [seenW, seenH] = [canvas.width, canvas.height];
  canvas.width = canvas.height = 0;
  if (!image) throw new Error('The page could not be encoded');
  const engine = await ocrEngine(languages);
  const result = await engine.recognize(image, seenW, seenH, raster.ppp * zoom * 72, false);
  return styleRuns(
    raster,
    result.lines.flatMap((l) => lineOf(raster, l, zoom) ?? []),
  );
}

// ---------------------------------------------------------------------------
// The picture a change puts over the scan
// ---------------------------------------------------------------------------

interface ScanPatch extends Box {
  /** PNG with transparency, at the scan's own density. */
  bytes: Uint8Array;
}

function drawPiece(
  ctx: CanvasRenderingContext2D,
  o: TextObject,
  piece: ScanPlan['drawn'][number],
  slope: number,
) {
  const width = textMeasure(o)(piece.text, o.size);
  if (isRtlText(piece.text)) {
    // Joined letters are shaped as a whole and pinned to the measured width, like the preview's textLength.
    ctx.save();
    ctx.direction = 'rtl';
    ctx.textAlign = 'left';
    const natural = ctx.measureText(piece.text).width;
    ctx.translate(piece.x, piece.baseline);
    ctx.scale(natural ? width / natural : 1, 1);
    ctx.fillText(piece.text, 0, 0);
    ctx.restore();
  } else {
    // Letter by letter at the advances the export measures with (no kerning, Tc, Tw and Tz as styledMeasure).
    const advance = baseMeasure(o);
    const scale = (o.hScale ?? 100) / 100;
    let x = piece.x;
    for (const ch of piece.text) {
      ctx.save();
      ctx.translate(x, piece.baseline + slope * (x - piece.x));
      ctx.scale(scale, 1);
      ctx.fillText(ch, 0, 0);
      ctx.restore();
      const extra = (o.letterSpacing ?? 0) + (ch === ' ' ? (o.wordSpacing ?? 0) + (piece.gap ?? 0) : 0);
      x += (advance(ch, o.size) + extra) * scale;
    }
  }
  if (o.underline) {
    const thick = Math.max(0.5, o.size * 0.06);
    ctx.fillRect(piece.x, piece.baseline + o.size * 0.12 - thick / 2, width, thick);
  }
}

/**
 * The picture that shows a replaced scanned line (`text` with its `cover`), or clears a line whose text was
 * deleted (`cover` alone). Null when it changes nothing; undefined when the objects are not of a scan or the page's
 * pixels cannot be had (the caller then draws them as ordinary text and whiteout).
 */
async function scanPatch(
  file: Blob,
  text: TextObject | null,
  cover: WhiteoutObject | null,
): Promise<ScanPatch | null | undefined> {
  const look: ScanLook | undefined = text?.scan ?? cover?.scan;
  const page = text?.page ?? cover?.page;
  if (!look || page === undefined) return undefined;
  const raster = await pageRaster(file, page);
  if (!raster) return undefined;
  const { ppp } = raster;
  const o = text ? fittedText(text) : null;
  const measure = o && textMeasure(o);
  const css = o && textCss(o);
  const font = o && css ? `${css.fontStyle} ${css.fontWeight} ${o.size}px ${css.fontFamily}` : '';
  if (font) await document.fonts.load(font).catch(() => undefined);
  // The blank sides of a text in the face it is drawn in (the canvas's own outlines).
  const bearings = (words: string): [number, number] => {
    const m = measureCtx();
    m.font = font;
    const letters = [...words];
    const [first, last] = [m.measureText(letters[0]), m.measureText(letters[letters.length - 1])];
    const scale = (o?.hScale ?? 100) / 100;
    return [-first.actualBoundingBoxLeft * scale, (last.width - last.actualBoundingBoxRight) * scale];
  };
  const plan: ScanPlan =
    o && measure
      ? scanPlan(o, measure, cover ?? undefined, bearings)
      : { erase: cover ? [cover] : [], moved: [], drawn: [], slope: 0 };

  // Everything the patch touches, in page points.
  const boxes: Box[] = [
    ...plan.erase,
    ...plan.moved.map((m) => ({ x: m.x + m.dx, y: m.y + m.dy, w: m.w, h: m.h })),
  ];
  if (o && measure && plan.drawn.length) {
    if (o.rotation) {
      const reach = Math.hypot(o.w, o.h) / 2 + o.size;
      boxes.push({ x: o.x + o.w / 2 - reach, y: o.y + o.h / 2 - reach, w: 2 * reach, h: 2 * reach });
    } else
      for (const d of plan.drawn) {
        const w = measure(d.text, o.size) + (d.gap ?? 0) * (d.text.split(' ').length - 1);
        const drop = Math.abs(plan.slope) * w;
        boxes.push({
          x: d.x - o.size / 2,
          y: d.baseline - o.size * 1.3 - drop,
          w: w + o.size,
          h: o.size * 1.9 + 2 * drop,
        });
      }
  }
  if (!boxes.length) return null;
  const pad = Math.ceil(look.blur * 3) + 3;
  const rx = Math.max(0, Math.floor(Math.min(...boxes.map((b) => b.x)) * ppp) - pad);
  const ry = Math.max(0, Math.floor(Math.min(...boxes.map((b) => b.y)) * ppp) - pad);
  const rw = Math.min(raster.w, Math.ceil(Math.max(...boxes.map((b) => b.x + b.w)) * ppp) + pad) - rx;
  const rh = Math.min(raster.h, Math.ceil(Math.max(...boxes.map((b) => b.y + b.h)) * ppp) + pad) - ry;
  if (rw < 1 || rh < 1) return null;

  let synth: Float32Array | null = null;
  if (o && plan.drawn.length) {
    const ink = inkMap(rw, rh, (ctx) => {
      // Page points from here on.
      ctx.translate(-rx, -ry);
      ctx.scale(ppp, ppp);
      if (o.rotation) {
        const [cx, cy] = [o.x + o.w / 2, o.y + o.h / 2];
        ctx.translate(cx, cy);
        ctx.rotate((o.rotation * Math.PI) / 180);
        ctx.translate(-cx, -cy);
      }
      ctx.font = font;
      for (const piece of plan.drawn) drawPiece(ctx, o, piece, plan.slope);
    });
    synth = soften(ink, look.blur);
  }

  const px = (b: Box): PxRect => {
    const [x, y] = [Math.floor(b.x * ppp) - rx, Math.floor(b.y * ppp) - ry];
    return { x, y, w: Math.ceil((b.x + b.w) * ppp) - rx - x, h: Math.ceil((b.y + b.h) * ppp) - ry - y };
  };
  const rgba = composePatch({
    crop: raster.ctx.getImageData(rx, ry, rw, rh),
    erase: plan.erase.map(px),
    moved: plan.moved.map((m) => ({ ...px(m), dx: Math.round(m.dx * ppp), dy: Math.round(m.dy * ppp) })),
    synth,
    ink: rgbOf(o?.color ?? look.ink),
    opacity: o?.opacity,
    paper: rgbOf(look.paper),
    inkWas: rgbOf(look.ink),
    noise: look.noise,
    blur: look.blur,
    bitonal: look.bitonal,
    seed: seedOf((text ?? cover)!.id),
  });
  if (!rgba) return null;
  return { bytes: await encodePng(rgba, rw, rh), x: rx / ppp, y: ry / ppp, w: rw / ppp, h: rh / ppp };
}

/** A replaced scanned line (a text and the cover of its original), or the cover left when its text was deleted. */
interface ScanPair {
  /** The object the patch stands for: the text, or the cover alone. */
  id: string;
  text: TextObject | null;
  cover: WhiteoutObject | null;
  /** Everything the patch depends on. */
  key: string;
}

function scanPairs(objects: readonly EditorObject[]): ScanPair[] {
  const covers = new Map(
    objects.flatMap((o) => (o.type === 'whiteout' && o.scan ? [[o.id, o] as const] : [])),
  );
  const boxKey = (b: Box | null) => b && [b.x, b.y, b.w, b.h];
  const pairs: ScanPair[] = [];
  for (const o of objects) {
    if (o.type !== 'text' || !o.scan) continue;
    const cover = (o.coverId && covers.get(o.coverId)) || null;
    if (cover) covers.delete(cover.id);
    const look = [o.text, boxKey(o), o.rotation, o.overflow, o.lineHeight, scanStyle(o), o.scan.style];
    pairs.push({ id: o.id, text: o, cover, key: JSON.stringify([look, boxKey(cover)]) });
  }
  for (const cover of covers.values())
    pairs.push({ id: cover.id, text: null, cover, key: JSON.stringify([null, boxKey(cover)]) });
  return pairs;
}

/**
 * The objects as they are saved: each replaced scanned line becomes the picture laid over the scan (and a line
 * left unchanged nothing at all). Objects whose picture cannot be made stay as they are.
 */
export async function flattenScans(file: Blob, objects: readonly EditorObject[]): Promise<EditorObject[]> {
  const pairs = scanPairs(objects);
  if (!pairs.length) return [...objects];
  const made = new Map<string, ImageObject | null>();
  const dropped = new Set<string>();
  for (const pair of pairs) {
    const patch = await scanPatch(file, pair.text, pair.cover).catch(() => undefined);
    if (patch === undefined) continue;
    const { bytes, x, y, w, h } = patch ?? {};
    made.set(
      pair.id,
      patch
        ? {
            id: pair.id,
            type: 'image',
            page: (pair.text ?? pair.cover)!.page,
            x: x!,
            y: y!,
            w: w!,
            h: h!,
            bytes: bytes!,
            mime: 'image/png',
          }
        : null,
    );
    if (pair.text && pair.cover) dropped.add(pair.cover.id);
  }
  return objects.flatMap((o) => (dropped.has(o.id) ? [] : made.has(o.id) ? (made.get(o.id) ?? []) : [o]));
}

/** A patch as the page shows it: `url` is null when the change leaves the scan as it is. */
export interface ShownPatch extends Box {
  url: string | null;
}

const NO_PATCHES: ReadonlyMap<string, ShownPatch & { key: string }> = new Map();

/**
 * The pictures the page shows in place of replaced scanned lines, by object id: the text's entry is its picture,
 * its cover's entry draws nothing. An object without an entry (its picture is being made, it is being typed in,
 * the page's pixels are not available) is drawn as ordinary text and whiteout.
 */
export function useScanPatches(
  file: Blob,
  objects: readonly EditorObject[],
  typingId: string | null,
): ReadonlyMap<string, ShownPatch> {
  const [made, setMade] = useState(NO_PATCHES);
  const pairs = useMemo(() => scanPairs(objects).filter((p) => p.id !== typingId), [objects, typingId]);
  const asked = useRef(new Map<string, string>());
  useEffect(() => {
    const now = asked.current;
    for (const id of [...now.keys()]) if (!pairs.some((p) => p.id === id)) now.delete(id);
    for (const pair of pairs) {
      if (now.get(pair.id) === pair.key) continue;
      now.set(pair.id, pair.key);
      void scanPatch(file, pair.text, pair.cover)
        .catch(() => undefined)
        .then((patch) => {
          // Only the latest state of an object is shown.
          if (now.get(pair.id) !== pair.key) return;
          if (patch === undefined) return;
          const url = patch
            ? URL.createObjectURL(new Blob([patch.bytes as BlobPart], { type: 'image/png' }))
            : null;
          const box = patch ?? { x: 0, y: 0, w: 0, h: 0 };
          setMade((before) => {
            const next = new Map(before);
            const old = next.get(pair.id);
            if (old?.url) URL.revokeObjectURL(old.url);
            next.set(pair.id, { key: pair.key, url, x: box.x, y: box.y, w: box.w, h: box.h });
            return next;
          });
        });
    }
  }, [file, pairs]);
  // A new file starts with no pictures; leaving the page frees them.
  useEffect(() => {
    const now = asked.current;
    return () => {
      now.clear();
      setMade((before) => {
        for (const p of before.values()) if (p.url) URL.revokeObjectURL(p.url);
        return NO_PATCHES;
      });
    };
  }, [file]);
  return useMemo(() => {
    const shown = new Map<string, ShownPatch>();
    for (const pair of pairs) {
      const patch = made.get(pair.id);
      if (patch?.key !== pair.key) continue;
      shown.set(pair.id, patch);
      if (pair.text && pair.cover) shown.set(pair.cover.id, { url: null, x: 0, y: 0, w: 0, h: 0 });
    }
    return shown;
  }, [pairs, made]);
}
