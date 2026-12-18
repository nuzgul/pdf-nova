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
  evenLight,
  gaussian,
  grain,
  grow,
  hexOf,
  inkEdges,
  inkColumns,
  inkRows,
  lean,
  levels,
  normal,
  outlineColumns,
  pageSlope,
  paperLight,
  profileScale,
  randomSource,
  rules,
  rgbOf,
  roughness,
  scanPlan,
  scanStyle,
  seedOf,
  sharpness,
  slant,
  shrink,
  type Levels,
  type PxRect,
  walls,
  type ScanPlan,
  type WordLook,
} from '@/lib/pdf/scan-look';
import { areaAt, areaLook, eraseArea } from '@/lib/pdf/scan-erase';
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
  /** The places of the words in `words`, in the order they are read. */
  reading: number[];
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
  /**
   * What the ink weighs, column by column: the greys its pixels lie under the paper (light evened, paper at
   * `white`), within two pixels of ink that counts (`around`). New words are drawn to weigh as much.
   */
  heft: Float32Array;
  around: Uint8Array;
  white: number;
  /** First and last inked row of the crop, on the line's own slope about its middle; the ink of every row and column. */
  top: number;
  bottom: number;
  rows: Float32Array;
  columns: Float32Array;
}

/** Lines the engine is less sure of than this are not offered (noise, drawings, handwriting). */
const MIN_CONFIDENCE = 55;
/** A baseline steeper than this (about 6°) is not edited in place. ponytail: straighten the scan first. */
const MAX_SLOPE = 0.11;

/**
 * The lines a line of the engine stands for: one, or one for each cell of a table and each column of a list (the
 * engine reads across them). Words then slide within their own cell only, and a cell's sides are no letters.
 */
function linesOf(raster: PageRaster, l: OcrLine, zoom: number, turn: number): ScanLine[] {
  // The side of a cell read as a letter is no word.
  const words = l.words.filter((w) => w.text.trim() && !/^[|\[\]]+$/.test(w.text.trim()));
  const sorted = [...words].sort((a, z) => a.x0 - z.x0);
  const b = l.baseline;
  const slope = b.x1 - b.x0 > 20 ? (b.y1 - b.y0) / (b.x1 - b.x0) : 0;
  const part = (keep: typeof words): OcrLine => {
    const [x0, x1] = [Math.min(...keep.map((w) => w.x0)), Math.max(...keep.map((w) => w.x1))];
    // Of a turned line, a part holds only its own share of the drop.
    const [before, after] = [Math.abs(slope) * (x0 - l.x0), Math.abs(slope) * (l.x1 - x1)];
    return {
      ...l,
      words: words.filter((w) => keep.includes(w)),
      x0,
      x1,
      y0: l.y0 + Math.max(0, slope > 0 ? before : after),
      y1: l.y1 - Math.max(0, slope > 0 ? after : before),
    };
  };
  // Columns: a blank wider than two and a half lines is no space between words.
  const wide = (l.y1 - l.y0) * 2.5;
  const cut = sorted.findIndex((w, i) => i > 0 && w.x0 - sorted[i - 1].x1 > wide);
  if (cut > 0)
    return [sorted.slice(0, cut), sorted.slice(cut)].flatMap((keep) =>
      linesOf(raster, part(keep), zoom, turn),
    );
  if (!words.length) return [];
  const read = lineOf(raster, part(words), zoom, turn);
  if (!read) return [];
  if (!('wall' in read)) return [read];
  // The side of a cell stands between two of its words: each side of it is a line of its own.
  const [left, right] = [
    sorted.filter((w) => (w.x0 + w.x1) / 2 / zoom < read.wall),
    sorted.filter((w) => (w.x0 + w.x1) / 2 / zoom >= read.wall),
  ];
  if (!left.length || !right.length) return [];
  return [left, right].flatMap((keep) => linesOf(raster, part(keep), zoom, turn));
}

function lineOf(
  raster: PageRaster,
  l: OcrLine,
  zoom: number,
  turn: number,
): ScanLine | { wall: number } | null {
  // (The side of a cell read as a stroke at the end of a word is no letter of it.)
  const words = l.words
    .map((w) => ({ text: w.text.trim().replace(/^\|+|\|+$/g, ''), x0: w.x0 / zoom, x1: w.x1 / zoom }))
    .filter((w) => w.text);
  if (!words.length) return null;
  // The text in reading order; the boxes from left to right (a right-to-left line is read from its right end).
  const text = words.map((w) => w.text).join(' ');
  const read = [...words];
  words.sort((a, z) => a.x0 - z.x0);
  if (l.confidence < MIN_CONFIDENCE || !/[\p{L}\p{N}]/u.test(text)) return null;
  const [x0, x1] = [Math.min(...words.map((w) => w.x0)), Math.max(...words.map((w) => w.x1))];
  const [y0, y1] = [l.y0 / zoom, l.y1 / zoom];
  const b = l.baseline;
  // The engine's baseline of joined letters (Arabic) is not to be trusted: such a line slopes as the page does.
  const slope = isRtlText(text) ? turn : b.x1 - b.x0 > 20 ? (b.y1 - b.y0) / (b.x1 - b.x0) : 0;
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
  // Ink is measured against the paper around it: under uneven light (a photo) a line's paper is not one grey.
  const flat = { data: new Uint8ClampedArray(img.data), width: cw, height: ch };
  evenLight(flat);
  const lf = levels(flat) ?? lv;
  // And its colour is that of its fullest pixels, each brought to the light of the line's paper (lv.paper): new
  // ink is drawn in the light of its own place (composePatch).
  const light = paperLight(img);
  const sum = [0, 0, 0, 0];
  for (let y = 0; y < ch; y++)
    for (let x = 0; x < cw; x++) {
      const i = 4 * (y * cw + x);
      if (lf.paperL > lf.inkL ? flat.data[i] > lf.inkL + 3 : flat.data[i] < lf.inkL - 3) continue;
      const gain = lv.paperL / light(x, y);
      for (let c = 0; c < 3; c++) sum[c] += img.data[i + c] * gain;
      sum[3]++;
    }
  if (sum[3] >= 8) lv.ink = [sum[0] / sum[3], sum[1] / sum[3], sum[2] / sum[3]];
  const { map: inked, core: depth } = full(darkness(flat, lf.paperL, lf.inkL));
  // The grain of the paper is not ink: what stays under three of its deviations counts for nothing.
  const speck = grain(img, lv.paperL);
  const floor = Math.max(0.05, (3 * grain(flat, lf.paperL)) / Math.abs(lf.paperL - lf.inkL) / (depth || 1));
  const d = clean(inked, floor);
  // An underline or the border of a table is not part of the letters: it would pass for their baseline.
  const ruled = rules(d, cw, ch, 0.5, (y1 - y0) * 2.5);
  // Nor is the side of a table's cell, which runs through the margins of the picture above and below the line.
  const faint = Math.max(floor, 0.12);
  const thin = Math.max(4, Math.round((y1 - y0) * 0.1));
  const sides = walls(inked, cw, ch, faint, (y) => y < Math.round(y0 - cy) || y >= Math.round(y1 - cy), thin);
  for (const x of sides) {
    const at = x + cx;
    // A word the engine boxed with the side of its cell ends at that side (a side stands at the end of a word's
    // box, not in its middle: what does is a stroke of the word).
    const inside = words.find((w) => at > w.x0 && at < w.x1);
    if (inside) {
      const share = (at - inside.x0) / (inside.x1 - inside.x0);
      if (share > 0.25 && share < 0.75) continue;
      Object.assign(inside, share <= 0.25 ? { x0: at + 2 } : { x1: at - 1 });
    }
    // Between two words, it parts the line (linesOf).
    if (words.some((w) => w.x1 <= at) && words.some((w) => w.x0 > at)) return { wall: at };
  }
  for (let i = 0; i < d.length; i++) if (ruled[i]) d[i] = 0;
  // Nor its top and bottom, which run through the blanks between the words of the line and beside it.
  const blank = (x: number) => !words.some((w) => x + cx >= w.x0 - 1 && x + cx <= w.x1 + 1);
  for (const y of walls(inked, cw, ch, faint, blank, thin, true))
    for (let row = Math.max(0, y - 1); row <= Math.min(ch - 1, y + 1); row++)
      d.fill(0, row * cw, (row + 1) * cw);
  for (const x of sides)
    for (let y = 0; y < ch; y++)
      for (let q = Math.max(0, x - 1); q <= Math.min(cw - 1, x + 1); q++) d[y * cw + q] = 0;
  // Nor are the tails of the lines above and below, which the margin of the picture holds where lines are close:
  // only the rows the engine gives the line count (on its slope, a little more for soft edges).
  const half = (Math.abs(slope) * (x1 - x0)) / 2;
  const margin = Math.max(2, (y1 - y0) * 0.1);
  const [first, last] = [y0 - cy + half - margin, y1 - cy - half + margin];
  const middle = (x0 + x1) / 2 - cx;
  for (let y = 0; y < ch; y++)
    for (let x = 0; x < cw; x++) {
      const row = y - slope * (x - middle);
      if (row < first || row > last) d[y * cw + x] = 0;
    }
  const rows = inkRows(d, cw, ch, Math.floor(x0) - cx, Math.ceil(x1) - cx, slope);
  if (!rows || rows.bottom - rows.top < 4) return null;
  // What the line's ink weighs (see ScanLine.heft): with the soft edges under what counts as ink, as they are.
  const around = grow(
    Uint8Array.from(d, (v) => (v > 0 ? 1 : 0)),
    cw,
    ch,
    2,
  );
  const heft = new Float32Array(cw);
  const sign = lf.paperL >= lf.inkL ? 1 : -1;
  // Each pixel against the paper's light there, on a scale of 255; the paper itself, grained, lies a little under
  // or over that light: by the middle of what the pixels clear of ink say, which is taken off.
  const under = new Float32Array(cw * ch);
  const paper: number[] = [];
  for (let y = 0; y < ch; y++)
    for (let x = 0; x < cw; x++) {
      const i = y * cw + x;
      const lum = 0.299 * img.data[4 * i] + 0.587 * img.data[4 * i + 1] + 0.114 * img.data[4 * i + 2];
      under[i] = sign * 255 * (1 - lum / light(x, y));
      // (Paper: clear of the ink that counts, and of the tails of other lines.)
      if (!around[i] && inked[i] < floor && (x + y) % 3 === 0) paper.push(under[i]);
    }
  const lies = paper.length ? median(paper) : 0;
  for (let i = 0; i < under.length; i++) if (around[i]) heft[i % cw] += under[i] - lies;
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
  // Joined letters (Arabic) stand on the stroke that joins them, the fullest rows of the line, whatever tails hang
  // under it: the lower edge of that stroke.
  const fullest = rows.rows.reduce((best, v, row) => (v > rows.rows[best] ? row : best), 0);
  const stands = isRtlText(text)
    ? baselineRow(rows.rows, fullest + 1, Math.max(2, (rows.bottom - rows.top) * 0.1))
    : baselineRow(rows.rows, engine, Math.max(2, (rows.bottom - rows.top) * 0.2));
  const base = stands - rows.top >= 4 ? stands : rows.bottom + 1;
  return {
    text,
    words,
    reading: read.map((w) => words.indexOf(w)),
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
    heft,
    around,
    white: 255,
    top: rows.top,
    bottom: rows.bottom,
    rows: rows.rows,
    columns: inkColumns(d, cw, ch),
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

/**
 * The faces a scanned line is compared with: the look-alikes of the fonts most documents are set in (Arial, Times
 * New Roman, Courier New, Calibri, Cambria, Georgia, Verdana or Tahoma, Segoe UI). ponytail: any other design
 * gets the closest of these.
 */
const LATIN = ['Arimo', 'Tinos', 'Cousine', 'Carlito', 'Caladea', 'Gelasio', 'Noto Sans', 'Open Sans'];
const ARABIC = ['Noto Naskh Arabic', 'Noto Sans Arabic'];
const STANDARD: Record<string, FontFamily> = {
  Tinos: 'Times',
  'Noto Naskh Arabic': 'Times',
  Cousine: 'Courier',
};

/** The size (pixels) letters are measured at: a canvas rounds their outlines to whole pixels. */
const MEASURED = 1000;

let scratch: { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } | undefined;
let measurer: CanvasRenderingContext2D | undefined;
function measureCtx(): CanvasRenderingContext2D {
  measurer ??= document.createElement('canvas').getContext('2d')!;
  // New words are set letter by letter at the advances the export measures with: no pair is drawn closer here.
  measurer.fontKerning = 'none';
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
  ctx.fontKerning = 'none';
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
  m.font = fontOf(face, MEASURED);
  // The size that gives the face's tallest letter of the line the height of the scan's ink above its baseline.
  const up = m.measureText(line.text).actualBoundingBoxAscent;
  if (!(up > MEASURED / 10)) return null;
  const size = ((line.base - line.top) * MEASURED) / up;
  const base = line.base;
  const mid = (line.x0 + line.x1) / 2;
  if (!(size >= 4 && size <= 600)) return null;
  let [logs, squares, stretch, letters, all] = [0, 0, 0, 0, 0];
  const pieces = line.words.map((w) => {
    const box = m.measureText(w.text);
    const inkWidth = ((box.actualBoundingBoxLeft + box.actualBoundingBoxRight) * size) / MEASURED;
    const sx = inkWidth > 0.5 ? (w.x1 - w.x0) / inkWidth : 1;
    const n = w.text.length;
    [logs, squares, all] = [logs + Math.log(sx) * n, squares + Math.log(sx) ** 2 * n, all + n];
    if (n >= 3) [stretch, letters] = [stretch + sx * n, letters + n];
    return {
      text: w.text,
      sx,
      left: (box.actualBoundingBoxLeft * size) / MEASURED,
      // Where the word starts, on the baseline there (it is drawn turned like the line).
      x: w.x0 - line.cx,
      y: base + line.slope * (w.x0 - mid),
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

/**
 * Letters as fat as a page's ink runs: `spread` (in the context's units) beyond their clean outlines all round, or
 * short of them when it is negative (a faint print).
 */
function inked(ctx: CanvasRenderingContext2D, text: string, x: number, spread: number) {
  ctx.fillText(text, x, 0);
  if (!spread) return;
  ctx.lineJoin = 'round';
  ctx.lineWidth = 2 * Math.abs(spread);
  if (spread < 0) ctx.globalCompositeOperation = 'destination-out';
  ctx.strokeText(text, x, 0);
  ctx.globalCompositeOperation = 'source-over';
}

/** The ink of a fit, before any blur; `spread` pixels fatter all round when the page's ink runs so. */
function inkOf(line: ScanLine, f: Fit, spread = 0): InkMap {
  return inkMap(
    line.cw,
    line.ch,
    (ctx) => {
      ctx.font = fontOf(f.face, f.size);
      for (const p of f.pieces) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(Math.atan(line.slope));
        ctx.scale(p.sx, 1);
        inked(ctx, p.text, p.left, spread / p.sx);
        ctx.restore();
      }
    },
    false,
  );
}

/** Ink of the scan and of a fit, and the length of the fit's edges: of a whole line, or of one of its words. */
interface Inked {
  had: number;
  has: number;
  edges: number;
}

/**
 * How far (pixels) a fit's ink would have to spread beyond its outlines to hold as much ink as the scan: printed
 * and scanned ink always runs a little beyond clean letters; a bold word read as regular needs far more.
 */
const spreadOf = (i: Inked) => (i.edges ? (i.had - i.has) / i.edges : 0);

/** A fit drawn and blurred like the scan, against the scanned line. */
interface Tried {
  fit: Fit;
  /** How alike the shapes are (0–1). */
  shape: number;
  /** spreadOf the line, and the same word by word. */
  spread: number;
  words: Inked[];
  /** How full the fit's strokes still are after the blur (1 = the ink itself). */
  core: number;
}

/** The fit as the scan would show it: blurred alike, its fullest ink at 1, nothing under the grain. */
function shown(line: ScanLine, f: Fit, blur: number, spread = 0) {
  const drawn = full(soften(inkOf(line, f, spread), blur));
  // The grain of a scan lifts some of the faint ink around its letters over what counts (`floor`) and drops less
  // of it under: the drawn line gets the same grain there, or the scan would always seem the fatter of the two.
  const random = randomSource(seedOf(line.text));
  const [low, high, grainy] = [0.2 * line.floor, 2.5 * line.floor, line.floor / 3];
  const map = drawn.map.map((v) => (v > low && v < high ? v + normal(random) * grainy : v));
  return { map: clean(map, line.floor), core: drawn.core };
}

function compare(line: ScanLine, f: Fit, blur: number, spread = 0): Tried {
  const { map, core: fullest } = shown(line, f, blur, spread);
  const [ink, edge] = [inkColumns(map, line.cw, line.ch), outlineColumns(map, line.cw, line.ch)];
  const between = (columns: Float32Array, from: number, to: number) => {
    let total = 0;
    for (let x = Math.max(0, Math.floor(from)); x < Math.min(line.cw, Math.ceil(to)); x++)
      total += columns[x];
    return total;
  };
  const inked = (from: number, to: number): Inked => ({
    had: between(line.columns, from, to),
    has: between(ink, from, to),
    edges: between(edge, from, to),
  });
  return {
    fit: f,
    shape: alike(map, line.d),
    spread: spreadOf(inked(0, line.cw)),
    words: line.words.map((w) => inked(w.x0 - line.cx, w.x1 - line.cx)),
    core: fullest,
  };
}

/**
 * A fit at the size at which its rows of ink lie like the scan's (profileScale): the body of the letters decides,
 * so a tall accent or bracket, or one the engine misread, no longer makes a line a size larger than its neighbours.
 */
function tuned(line: ScanLine, f: Fit, blur: number): Fit {
  const { map } = shown(line, f, blur);
  const rows = inkRows(
    map,
    line.cw,
    line.ch,
    Math.floor(line.x0) - line.cx,
    Math.ceil(line.x1) - line.cx,
    line.slope,
  );
  // Joined letters (Arabic) show no row where they all end: their baseline is found with their size, anywhere in
  // the middle third of the line, and their size further from the first guess.
  const joined = isRtlText(line.text);
  const [least, most]: [number, number] = joined ? [0.6, 1.6] : [0.8, 1.25];
  const reach = joined ? Math.round((line.bottom - line.top) * 0.35) : 0;
  const { scale, shift } = rows
    ? profileScale(line.rows, rows.rows, line.base, reach, [least, most])
    : { scale: 1, shift: 0 };
  // At the end of what profileScale tries, it found nothing to hold on to.
  if ((scale === 1 && !shift) || scale <= least + 0.01 || scale >= most - 0.01) return f;
  return {
    ...f,
    size: f.size * scale,
    base: f.base + shift,
    stretch: f.stretch / scale,
    pieces: f.pieces.map((p) => ({ ...p, sx: p.sx / scale, left: p.left * scale, y: p.y + shift })),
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

/** How much better another family has to fit a line than the page's usual one to be taken for it. */
const USUAL = 0.05;
/** A word is clearly regular or bold when one fits it closer than the other by this share of what parts the two. */
const CLEAR = 0.4;
/** The spread (pixels) a line is drawn with once more, to learn what a pixel of it adds to each of its words. */
const PROBE = 0.3;
/** A word's letters are its own width up to this far from its line's; further, its box was misread. */
const WIDER = 0.08;
/** The lean (to the right per unit of height) from which a word is italic, and up to which it stands upright. */
const LEANING = 0.09;
const UPRIGHT = 0.07;

/** The lean of each word of a line that has letters enough to say (slant); null for the others. */
function wordSlants(line: ScanLine): (number | null)[] {
  return line.words.map((w) => {
    const [from, to] = [
      Math.max(0, Math.floor(w.x0 - line.cx)),
      Math.min(line.cw, Math.ceil(w.x1 - line.cx)),
    ];
    // Small letters say (their stems); capitals alone do not (the strokes of A, V and W lean both ways).
    if ((w.text.match(/\p{Ll}/gu)?.length ?? 0) < 4 || to - from < 8) return null;
    const own = new Float32Array((to - from) * line.ch);
    for (let y = 0; y < line.ch; y++)
      own.set(line.d.subarray(y * line.cw + from, y * line.cw + to), y * (to - from));
    // On a turned page upright strokes lean by the slope of the lines.
    return slant(own, to - from, line.ch) - line.slope;
  });
}

/** A map of a line with only the ink between pairs of columns (some of its words). */
function columnsOf(line: ScanLine, map: Float32Array, spans: [number, number][]): Float32Array {
  const out = new Float32Array(map.length);
  for (const [from, to] of spans)
    for (let y = 0; y < line.ch; y++)
      out.set(map.subarray(y * line.cw + from, y * line.cw + to), y * line.cw + from);
  return out;
}

/** The fits of a line, the closest by the widths of its words first. */
function closest(line: ScanLine, faces: Face[]): Fit[] {
  return faces.flatMap((face) => fit(line, face) ?? []).sort((x, y) => x.off - y.off);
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

  // 1. The family of each line: the face whose word widths and shapes fit best (the amount of ink says nothing
  //    here: it tells weights apart, below). A page is set in a few families: its longest lines, drawn in every
  //    family, say which two; each line is then drawn in those, and in the two faces closest to it by the widths
  //    of its words whatever their family (a heading in a font of its own).
  const byShape = (t: Tried) => t.shape - 0.6 * t.fit.off;
  const drawnIn = (line: ScanLine, faces: Face[]) =>
    faces.flatMap((face) => {
      const f = fit(line, face);
      return f ? compare(line, f, blur) : [];
    });
  const fits = new Map<string, number>();
  for (const line of sample) {
    const best = new Map<string, number>();
    // (In regular faces: a bold line fits the bold of a family best where it fits its regular best.)
    for (const t of drawnIn(
      line,
      uprightOf(line).filter((face) => face.weight < 600),
    ))
      best.set(t.fit.face.family, Math.max(best.get(t.fit.face.family) ?? -1, byShape(t)));
    for (const [family, score] of best) fits.set(family, (fits.get(family) ?? 0) + score * line.text.length);
  }
  const ranked = [...fits].sort((x, y) => y[1] - x[1]).map(([family]) => family);
  const pageFamilies = (line: ScanLine) => {
    const own = ranked.filter((family) => familiesOf(line).includes(family)).slice(0, 2);
    return own.length ? own : familiesOf(line);
  };
  const tried = new Map<ScanLine, { italic: boolean; list: Tried[] }>();
  for (const line of lines) {
    const slant = lean(line.d, line.cw, line.ch, line.slope);
    const families = pageFamilies(line);
    // Leaning strokes are not always italics (the slashes and figures of a date): the line has to fit the italic
    // of the page's family better than its upright.
    let italic = slant.lean >= 0.2 && slant.gain > 1.05;
    if (italic) {
      const best = (faces: Face[]) => Math.max(-1, ...drawnIn(line, faces).map(byShape));
      const leaning = (await facesOf(families.slice(0, 1), true)).filter((face) => face.italic);
      italic =
        leaning.length > 0 &&
        best(leaning) > best(uprightOf(line).filter((face) => face.family === families[0]));
    }
    // (In regular faces, as for the page: the weights of the family that fits are compared after.)
    const regular = (face: Face) => face.weight < 600;
    const faces = italic
      ? (await facesOf(families, true)).filter(regular)
      : [
          ...new Set([
            ...uprightOf(line).filter((face) => regular(face) && families.includes(face.family)),
            ...closest(line, uprightOf(line))
              .slice(0, 2)
              .flatMap(
                (f) => uprightOf(line).find((face) => regular(face) && face.family === f.face.family) ?? [],
              ),
          ]),
        ];
    tried.set(line, { italic, list: drawnIn(line, faces) });
  }
  const familyOf = (list: Tried[], usual?: string) => {
    const score = (t: Tried) => byShape(t) + (t.fit.face.family === usual ? USUAL : 0);
    return list.reduce((x, y) => (score(y) > score(x) ? y : x)).fit.face.family;
  };
  // A page is mostly set in one family: where another fits no better than by a hair, the page's own it is.
  const letters = new Map<string, number>();
  for (const [line, { list }] of tried) {
    if (!list.length) continue;
    const family = familyOf(list);
    letters.set(family, (letters.get(family) ?? 0) + line.text.length);
  }
  const usual = [...letters].sort((x, y) => y[1] - x[1])[0]?.[0];

  // 2. Regular or bold. Printed and scanned ink runs a little beyond the outlines of clean letters, by about the
  //    same everywhere on a page: the middle of what its lines need as regular text. A line is bold when only
  //    its bold face comes close to that; and so is a word of it (a bold label in a regular line).
  /** A line in faces of its family: laid out, sized by its rows of ink, and compared with the scan. */
  const triedIn = (line: ScanLine, faces: Face[]): Tried[] => {
    const fits = faces.flatMap((face) => {
      const f = fit(line, face);
      return f ? tuned(line, f, blur) : [];
    });
    return fits.map((f) => compare(line, f, blur));
  };
  const weights = new Map<ScanLine, { family: string; list: Tried[] }>();
  for (const [line, { italic, list }] of tried) {
    if (!list.length) continue;
    const family = familyOf(list, usual);
    const faces = italic
      ? await facesOf([family], true)
      : uprightOf(line).filter((face) => face.family === family);
    weights.set(line, { family, list: triedIn(line, faces) });
  }
  // The page's own spread: the middle of what its words need as regular text, each counting for its letters
  // (headings and labels in bold need more, and are the fewer).
  const regular = [...weights].flatMap(([line, { list }]) => {
    const thin = list.find((t) => t.fit.face.weight < 600);
    return thin
      ? line.words.flatMap((w, i) =>
          w.text.length >= 3 ? [{ spread: spreadOf(thin.words[i]), letters: w.text.length }] : [],
        )
      : [];
  });
  regular.sort((x, y) => x.spread - y.spread);
  let half = regular.reduce((sum, r) => sum + r.letters, 0) / 2;
  const middle = regular.find((r) => (half -= r.letters) <= 0)?.spread ?? 0;
  const spread = Math.round(Math.max(0, Math.min(2, middle)) * 100) / 100;

  const styled: {
    line: ScanLine;
    fit: Fit;
    ink: string;
    others: boolean[];
    tilted: boolean[];
    fat: number;
    skew: number;
    tiltSkew: number;
    rough: number;
    /** Each word's own ink spread and letter width against the line's (null: as the line). */
    own: ({ spread: number; sx: number } | null)[];
  }[] = [];
  const grey = (c: readonly number[]) => 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2];
  const deepest = Math.min(...lines.map((l) => grey(l.lv.ink)));
  const pair = (pool: Tried[]) =>
    [pool.find((t) => t.fit.face.weight < 600), pool.find((t) => t.fit.face.weight >= 600)] as const;
  /**
   * A word that does not say goes with its neighbours where they agree; between two that differ, with what it
   * faintly says itself (`leaning`), else with the line.
   */
  const settled = (said: (boolean | null)[], line: boolean, leaning: (boolean | null)[] = []) =>
    said.map((flag, i) => {
      if (flag !== null) return flag;
      const [before, after] = [said.slice(0, i).reverse(), said.slice(i + 1)].map((list) =>
        list.find((other) => other !== null),
      );
      if (before !== undefined && before === after) return before;
      return before !== undefined && after !== undefined ? (leaning[i] ?? line) : line;
    });
  for (const [line, { family, list }] of weights) {
    if (!list.length) continue;
    const [thin, bold] = pair(list);
    const italic = list[0].fit.face.italic;
    // Words in the other slant than their line: an italic term in upright text, an upright name in italics.
    const tilted = settled(
      wordSlants(line).map((lean) =>
        lean === null
          ? null
          : italic
            ? lean <= UPRIGHT
              ? true
              : lean >= LEANING
                ? false
                : null
            : lean >= LEANING
              ? true
              : lean <= UPRIGHT
                ? false
                : null,
      ),
      false,
    );
    let tilts: Tried[] = [];
    if (tilted.some(Boolean)) {
      const faces = (await facesOf([family], !italic)).filter((face) => face.italic === !italic);
      tilts = triedIn(line, faces);
      if (!tilts.length) tilted.fill(false);
    }
    const [tiltThin, tiltBold] = pair(tilts);
    // Each word is regular or bold by which face needs the page's own spread of ink; a word that says too little
    // (a comma, a letter the two fit alike) goes with its neighbours. The line is what most of its letters are.
    const nearer: (boolean | null)[] = [];
    const said: (boolean | null)[] = line.words.map((w, i) => {
      const [light, dark] = tilted[i] ? [tiltThin, tiltBold] : [thin, bold];
      // A single sign (":", "à", "/") says nothing of its own; two letters have to say it twice as clearly.
      if (!light || !dark || w.text.length < 2) return (nearer[i] = null);
      const [asThin, asBold] = [spreadOf(light.words[i]) - spread, spreadOf(dark.words[i]) - spread];
      nearer[i] = Math.abs(asBold) < Math.abs(asThin);
      const clear = CLEAR * (w.text.length < 3 ? 2 : 1) * Math.abs(asThin - asBold);
      if (Math.abs(asBold) + clear < Math.abs(asThin)) return true;
      return Math.abs(asThin) + clear < Math.abs(asBold) ? false : null;
    });
    const count = (flag: boolean) =>
      line.words.reduce((n, w, i) => n + (said[i] === flag ? w.text.length : 0), 0);
    const mostly = thin && bold ? count(true) > count(false) : !thin;
    const best = (mostly ? (bold ?? thin) : (thin ?? bold))!;
    const heavy = settled(said, mostly, nearer);
    const others = heavy.map(
      (flag, i) => (tilted[i] ? !!tiltThin && !!tiltBold : !!thin && !!bold) && flag !== (best === bold),
    );
    /** The line in the face of one of its words. */
    const lookOf = (i: number): Tried => {
      const dark = others[i] ? best !== bold : best === bold;
      return (tilted[i] ? tilts : list).find((t) => t.fit.face.weight >= 600 === dark) ?? best;
    };
    // How fat this line's own ink runs (its words in the line's weight say), and how its italics lean: one face
    // is thinner or more upright than another of the same name, and new words are drawn as the line is.
    const fatOf = (v: number) => Math.round(Math.max(-0.8, Math.min(1.5, v)) * 100) / 100;
    const mine = best.words
      .filter((_, i) => !others[i] && !tilted[i] && line.words[i].text.length >= 3)
      .map(spreadOf);
    const guess = fatOf(mine.length ? median(mine) : best.spread);
    const drawn = shown(line, best.fit, blur, guess);
    const skewOf = (lean: number) =>
      Math.abs(lean) >= 0.04 ? Math.round(Math.max(-0.2, Math.min(0.3, lean)) * 100) / 100 : 0;
    const skew = italic ? skewOf(slant(line.d, line.cw, line.ch) - slant(drawn.map, line.cw, line.ch)) : 0;
    // The same for the italic words of an upright line, on their own columns.
    let tiltSkew = 0;
    const leaning = tilts.find((t) => t.fit.face.weight >= 600 === (best === bold)) ?? tilts[0];
    if (leaning && !italic) {
      const spans = line.words.flatMap((w, i): [number, number][] =>
        tilted[i]
          ? [[Math.max(0, Math.floor(w.x0 - line.cx)), Math.min(line.cw, Math.ceil(w.x1 - line.cx))]]
          : [],
      );
      const like = shown(line, leaning.fit, blur, guess).map;
      tiltSkew = skewOf(
        slant(columnsOf(line, line.d, spans), line.cw, line.ch) -
          slant(columnsOf(line, like, spans), line.cw, line.ch),
      );
    }
    // Letters leaned further reach further right, by the lean times the height of the last one: that much of a
    // scanned word's width is not its letters' (1 for upright text).
    const upright = (as: Tried, i: number) => {
      const lean = tilted[i] ? tiltSkew : skew;
      if (!lean) return 1;
      const m = measureCtx();
      m.font = fontOf(as.fit.face, MEASURED);
      const last = [...line.words[i].text].pop() ?? '';
      const reach = (lean * m.measureText(last).actualBoundingBoxAscent * as.fit.size) / MEASURED;
      return Math.max(0.5, 1 - reach / Math.max(1, line.words[i].x1 - line.words[i].x0));
    };
    // Thin or blurred strokes never reach the real ink: the face drawn alike says by how much they fall short.
    // But no line's ink is much deeper than the deepest any line of the page shows (its headings, its bold).
    const most = Math.max(
      1,
      (line.lv.paperL - (deepest - 12)) / Math.max(1, line.lv.paperL - grey(line.lv.ink)),
    );
    const deeper = Math.max(0.6, Math.min(2.9, most, drawn.core ? line.depth / drawn.core : 1));
    const ink = line.lv.paper.map((p, c) => p - (p - line.lv.ink[c]) * deeper);
    // In that ink, each word is drawn as fat as it takes to weigh what the scan's word weighs: drawn at the guess
    // and once more a little fatter, the ink the second gained says how much a pixel of spread adds.
    const contrast = Math.abs(1 - grey(ink) / Math.max(1, line.lv.paperL)) * line.white;
    const weighed = new Map<Tried, number[][]>();
    const heftOf = (t: Tried, spread: number) => {
      const ink = soften(inkOf(line, t.fit, spread), blur);
      const columns = new Float32Array(line.cw);
      for (let y = 0; y < line.ch; y++)
        for (let x = 0; x < line.cw; x++)
          if (line.around[y * line.cw + x]) columns[x] += ink[y * line.cw + x];
      return line.words.map((w) => {
        let sum = 0;
        for (
          let x = Math.max(0, Math.floor(w.x0 - line.cx));
          x < Math.min(line.cw, Math.ceil(w.x1 - line.cx));
          x++
        )
          sum += columns[x];
        return sum;
      });
    };
    const scanned = line.words.map((w) => {
      let sum = 0;
      for (
        let x = Math.max(0, Math.floor(w.x0 - line.cx));
        x < Math.min(line.cw, Math.ceil(w.x1 - line.cx));
        x++
      )
        sum += line.heft[x];
      return sum;
    });
    const spreadIn = (t: Tried, i: number) => {
      if (!weighed.has(t)) weighed.set(t, [heftOf(t, guess), heftOf(t, guess + PROBE)]);
      const [at, fatter] = weighed.get(t)!;
      const gain = (fatter[i] - at[i]) / PROBE;
      return gain > 0 && contrast > 1 ? guess + (scanned[i] / contrast - at[i]) / gain : guess;
    };
    const exact = line.words.flatMap((w, i) =>
      !others[i] && !tilted[i] && w.text.length >= 3 ? [spreadIn(best, i)] : [],
    );
    const fat = fatOf(exact.length ? median(exact) : guess);
    // And each word its own: a page is not printed evenly, and a new word is drawn as the word it replaces.
    const own = line.words.map((w, i) => {
      const as = lookOf(i);
      return w.text.length >= 3
        ? {
            spread: fatOf(spreadIn(as, i)),
            // On the scale of the line's own fit (another face was fitted at a size of its own).
            sx: ((as.fit.pieces[i]?.sx ?? as.fit.stretch) * upright(as, i) * as.fit.size) / best.fit.size,
          }
        : null;
    });
    const long = line.words.flatMap((w, i) =>
      w.text.length >= 3 && !tilted[i] ? [[upright(best, i), w.text.length]] : [],
    );
    const stretch =
      best.fit.stretch *
      (long.length ? long.reduce((s, [u, n]) => s + u * n, 0) / long.reduce((s, [, n]) => s + n, 0) : 1);
    // The edges of the scan's letters are rougher than those of letters drawn clean and blurred alike.
    const rough =
      Math.round(
        Math.min(
          0.35,
          Math.sqrt(
            Math.max(
              0,
              roughness(line.d, line.cw, line.ch) ** 2 - roughness(drawn.map, line.cw, line.ch) ** 2,
            ),
          ),
        ) * 100,
      ) / 100;
    styled.push({
      line,
      fit: { ...best.fit, stretch },
      ink: hexOf(ink),
      others,
      tilted,
      fat,
      skew,
      tiltSkew,
      rough,
      own,
    });
  }

  const sizes = evenSizes(styled.map((s) => s.fit.size));
  const { ppp } = raster;
  return styled.map(({ line, fit: f, ink, others, tilted, fat, skew, tiltSkew, rough, own }, i): TextRun => {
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
      ...(fat ? { spread: fat } : {}),
      ...(bitonal ? { bitonal } : {}),
      ...(rough >= 0.02 && !bitonal ? { rough } : {}),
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
      ...(skew ? { skew } : {}),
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
        ...(tiltSkew ? { tiltSkew } : {}),
        words: line.reading.map((at) => {
          const word = line.words[at];
          // How much wider the word's letters are than the line's (the size and stretch new text is drawn at).
          const wide = own[at] ? (own[at].sx * f.size) / sizes[i] / (hScale / 100) : 1;
          return {
            text: word.text,
            x: word.x0 / ppp,
            w: (word.x1 - word.x0) / ppp,
            ...(others[at] ? { other: true } : {}),
            ...(tilted[at] ? { tilt: true } : {}),
            ...(own[at] && Math.abs(own[at].spread - fat) >= 0.03 ? { spread: own[at].spread } : {}),
            // (Against what the line itself is wider by than its letters are drawn: more than hScale may say.)
            ...(Math.abs(wide - 1) >= 0.004 && Math.abs(wide / (f.stretch / (hScale / 100)) - 1) <= WIDER
              ? { wide: Math.round(wide * 1000) / 1000 }
              : {}),
          };
        }),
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
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(raster.ctx.canvas, 0, 0, canvas.width, canvas.height);
  // A photo in uneven light, a tinted or greyed paper: the engine reads dark on white (only its copy is changed).
  const seen = ctx.getImageData(0, 0, canvas.width, canvas.height);
  evenLight(seen);
  ctx.putImageData(seen, 0, 0);
  const [seenW, seenH] = [canvas.width, canvas.height];
  // A page turned on the glass or photographed askew is set straight for the engine, which reads level lines.
  const turn = pageSlope(seen);
  if (turn) {
    const copy = document.createElement('canvas');
    copy.width = seenW;
    copy.height = seenH;
    copy.getContext('2d')!.drawImage(canvas, 0, 0);
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, seenW, seenH);
    ctx.translate(seenW / 2, seenH / 2);
    ctx.rotate(-Math.atan(turn));
    ctx.translate(-seenW / 2, -seenH / 2);
    ctx.drawImage(copy, 0, 0);
    copy.width = copy.height = 0;
  }
  const image = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  canvas.width = canvas.height = 0;
  if (!image) throw new Error('The page could not be encoded');
  const engine = await ocrEngine(languages);
  const result = await engine.recognize(image, seenW, seenH, raster.ppp * zoom * 72, false);
  // What it read on the straightened picture, back where it is on the page.
  const read = turn ? result.lines.map((l) => turned(l, turn, seenW / 2, seenH / 2)) : result.lines;
  return styleRuns(
    raster,
    read.flatMap((l) => linesOf(raster, l, zoom, turn)),
  );
}

/** A line read on a picture turned back by `slope` about (cx, cy), where it is on the picture as it was. */
function turned(l: OcrLine, slope: number, cx: number, cy: number): OcrLine {
  const [cos, sin] = [1 / Math.hypot(1, slope), slope / Math.hypot(1, slope)];
  const at = (x: number, y: number): [number, number] => [
    cx + (x - cx) * cos - (y - cy) * sin,
    cy + (x - cx) * sin + (y - cy) * cos,
  ];
  const box = (b: { x0: number; y0: number; x1: number; y1: number }) => {
    const corners = [at(b.x0, b.y0), at(b.x1, b.y0), at(b.x0, b.y1), at(b.x1, b.y1)];
    const [xs, ys] = [corners.map((c) => c[0]), corners.map((c) => c[1])];
    return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
  };
  const [from, to] = [at(l.baseline.x0, l.baseline.y0), at(l.baseline.x1, l.baseline.y1)];
  // A word runs along the line from its left edge to its right, at the middle of its height.
  const along = (w: { x0: number; y0: number; x1: number; y1: number }) => {
    const middle = (w.y0 + w.y1) / 2;
    return { ...box(w), x0: at(w.x0, middle)[0], x1: at(w.x1, middle)[0] };
  };
  return {
    ...l,
    ...box(l),
    baseline: { x0: from[0], y0: from[1], x1: to[0], y1: to[1] },
    words: l.words.map((w) => ({ ...w, ...along(w) })),
  };
}

// ---------------------------------------------------------------------------
// The picture a change puts over the scan
// ---------------------------------------------------------------------------

interface ScanPatch extends Box {
  /** PNG with transparency, at the scan's own density. */
  bytes: Uint8Array;
  /** The rebuilt paper of an area is a guess: little plain paper lies around it (scan-erase.ts paperShare). */
  doubt?: boolean;
}

// ---------------------------------------------------------------------------
// Areas of a scan: a picture, a stamp or a block cleared, or taken off the page as a picture
// ---------------------------------------------------------------------------

/** How much of the scan around an area its paper is rebuilt from, in the picture's pixels (about 10 points). */
const bandOf = (ppp: number) => Math.min(64, Math.max(24, Math.round(10 * ppp)));
/** Under this share of plain paper around an area, its fill is said to be a guess. */
const SURE_PAPER = 0.5;

/** A box of the page on the picture's pixel grid, inside the picture. */
function pixelsOf(raster: PageRaster, b: Box): PxRect {
  const at = (v: number, most: number) => Math.min(most, Math.max(0, Math.round(v * raster.ppp)));
  const [x0, y0] = [at(b.x, raster.w), at(b.y, raster.h)];
  return { x: x0, y: y0, w: at(b.x + b.w, raster.w) - x0, h: at(b.y + b.h, raster.h) - y0 };
}

/** An area with the band of scan around it, and where the area lies in that crop. */
function areaCrop(raster: PageRaster, area: PxRect): { crop: ImageData; rect: PxRect; x: number; y: number } {
  const band = bandOf(raster.ppp);
  const [x, y] = [Math.max(0, area.x - band), Math.max(0, area.y - band)];
  const w = Math.min(raster.w, area.x + area.w + band) - x;
  const h = Math.min(raster.h, area.y + area.h + band) - y;
  return {
    crop: raster.ctx.getImageData(x, y, w, h),
    rect: { x: area.x - x, y: area.y - y, w: area.w, h: area.h },
    x,
    y,
  };
}

const pointsOf = (raster: PageRaster, r: PxRect): Box => ({
  x: r.x / raster.ppp,
  y: r.y / raster.ppp,
  w: r.w / raster.ppp,
  h: r.h / raster.ppp,
});

function lookAround(raster: PageRaster, area: PxRect): ScanLook {
  const { crop, rect } = areaCrop(raster, area);
  const { paper, ink, noise, bitonal } = areaLook(crop, rect);
  return { ppp: raster.ppp, paper: hexOf(paper), ink: hexOf(ink), blur: 0, noise, bitonal };
}

/** The picture that clears an area of a scan: its paper rebuilt from the scan around it. */
async function areaPatch(file: Blob, cover: WhiteoutObject): Promise<ScanPatch | null | undefined> {
  const raster = await pageRaster(file, cover.page);
  if (!raster) return undefined;
  const area = pixelsOf(raster, cover);
  if (area.w < 1 || area.h < 1) return null;
  const { crop, rect } = areaCrop(raster, area);
  // Seeded by the area's place: the same area is rebuilt with the same pixels, in the editor and in the file.
  const made = eraseArea({
    crop,
    rect,
    seed: seedOf(`${cover.page}:${area.x}:${area.y}:${area.w}:${area.h}`),
  });
  if (!made) return null;
  // Only the area is saved: the band around it is the scan's own.
  const cut = new Uint8ClampedArray(rect.w * rect.h * 4);
  for (let y = 0; y < rect.h; y++) {
    const from = ((rect.y + y) * crop.width + rect.x) * 4;
    cut.set(made.rgba.subarray(from, from + rect.w * 4), y * rect.w * 4);
  }
  return {
    bytes: await encodePng(cut, rect.w, rect.h),
    ...pointsOf(raster, area),
    doubt: made.paperShare < SURE_PAPER,
  };
}

/**
 * The look of a scanned page around a box, for a cover drawn there (WhiteoutObject.area), and the box on the
 * picture's pixel grid. Null when the page's pixels cannot be had.
 */
export async function scanArea(
  file: Blob,
  pageIndex: number,
  box: Box,
): Promise<{ box: Box; look: ScanLook } | null> {
  const raster = await pageRaster(file, pageIndex);
  if (!raster) return null;
  const area = pixelsOf(raster, box);
  if (area.w < 1 || area.h < 1) return null;
  return { box: pointsOf(raster, area), look: lookAround(raster, area) };
}

/** A picture found on a scanned page: its place, the scan's look around it, and (`cut`) its own pixels as a PNG. */
export interface ScanPicture {
  box: Box;
  look: ScanLook;
  bytes: Uint8Array | null;
}

/** The longest side of the copy a picture is looked for on. */
const FIND_SIDE = 1200;
const smallCopies = new WeakMap<PageRaster, ImageData>();

/**
 * The picture, stamp or block under a point of a scanned page (scan-erase.ts areaAt), with its pixels when `cut`.
 * Null on plain paper, when the whole page is one picture, or when the page's pixels cannot be had.
 */
export async function scanPictureAt(
  file: Blob,
  pageIndex: number,
  at: { x: number; y: number },
  cut: boolean,
): Promise<ScanPicture | null> {
  const raster = await pageRaster(file, pageIndex);
  if (!raster) return null;
  const k = Math.min(1, FIND_SIDE / Math.max(raster.w, raster.h));
  let small = smallCopies.get(raster);
  if (!small) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(raster.w * k));
    canvas.height = Math.max(1, Math.round(raster.h * k));
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(raster.ctx.canvas, 0, 0, canvas.width, canvas.height);
    small = ctx.getImageData(0, 0, canvas.width, canvas.height);
    canvas.width = canvas.height = 0;
    smallCopies.set(raster, small);
  }
  const [sx, sy] = [small.width / raster.w, small.height / raster.h];
  const found = areaAt(small, Math.floor(at.x * raster.ppp * sx), Math.floor(at.y * raster.ppp * sy));
  if (!found) return null;
  // On the full picture, one pixel of the small copy wider on every side.
  const x0 = Math.max(0, Math.floor((found.x - 1) / sx));
  const y0 = Math.max(0, Math.floor((found.y - 1) / sy));
  const area: PxRect = {
    x: x0,
    y: y0,
    w: Math.min(raster.w, Math.ceil((found.x + found.w + 1) / sx)) - x0,
    h: Math.min(raster.h, Math.ceil((found.y + found.h + 1) / sy)) - y0,
  };
  if (area.w < 2 || area.h < 2) return null;
  // The picture itself: the paper around it is not part of it (cutOut), so the cleared area is no larger than the
  // picture and a picture moved elsewhere brings no rectangle of its old paper along.
  const look = lookAround(raster, area);
  const pixels = raster.ctx.getImageData(area.x, area.y, area.w, area.h);
  const kept = cutOut(pixels, rgbOf(look.paper), look.noise);
  if (!kept) return null;
  const tight: PxRect = { x: area.x + kept.x, y: area.y + kept.y, w: kept.w, h: kept.h };
  let bytes: Uint8Array | null = null;
  if (cut) {
    const own = new Uint8ClampedArray(kept.w * kept.h * 4);
    for (let y = 0; y < kept.h; y++) {
      const from = ((kept.y + y) * pixels.width + kept.x) * 4;
      own.set(pixels.data.subarray(from, from + kept.w * 4), y * kept.w * 4);
    }
    bytes = await encodePng(own, kept.w, kept.h);
  }
  return { box: pointsOf(raster, tight), look: lookAround(raster, tight), bytes };
}

/**
 * A picture cut from a scan without the paper around it: paper that reaches an edge of the cut is made transparent
 * (in place), whatever its shape, so a logo, a stamp or a signature keeps only its own ink and the paper it
 * encloses. Returns the box holding what is left, or null when the cut is all paper.
 */
function cutOut(cut: ImageData, paper: readonly number[], noise: number): PxRect | null {
  const { width: w, height: h, data } = cut;
  const light = paperLight(cut);
  const paperL = 0.299 * paper[0] + 0.587 * paper[1] + 0.114 * paper[2] || 1;
  // Paper: each channel within the grain (and a little) of the paper's colour in the light of its place.
  const near = Math.max(12, 4 * noise);
  const isPaper = (x: number, y: number) => {
    const i = 4 * (y * w + x);
    const k = light(x, y) / paperL;
    // Brighter than the paper counts as paper too (the estimate of the light is low beside a dark picture).
    return (
      data[i] >= paper[0] * k - near &&
      data[i + 1] >= paper[1] * k - near &&
      data[i + 2] >= paper[2] * k - near
    );
  };
  // The paper that reaches the edges of the cut, through paper.
  const around = new Uint8Array(w * h);
  const queue: number[] = [];
  const visit = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= w || y >= h || around[y * w + x] || !isPaper(x, y)) return;
    around[y * w + x] = 1;
    queue.push(x, y);
  };
  for (let x = 0; x < w; x++) {
    visit(x, 0);
    visit(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    visit(0, y);
    visit(w - 1, y);
  }
  while (queue.length) {
    const y = queue.pop()!;
    const x = queue.pop()!;
    visit(x - 1, y);
    visit(x + 1, y);
    visit(x, y - 1);
    visit(x, y + 1);
  }
  // What stays: everything else, and one pixel around it (the soft edge of its ink).
  const own = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) own[i] = around[i] ? 0 : 1;
  const kept = grow(own, w, h, 1);
  let [x0, y0, x1, y1] = [w, h, -1, -1];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (!kept[i]) {
        data[4 * i + 3] = 0;
        continue;
      }
      [x0, y0, x1, y1] = [Math.min(x0, x), Math.min(y0, y), Math.max(x1, x), Math.max(y1, y)];
    }
  return x1 < x0 ? null : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}

function drawPiece(
  ctx: CanvasRenderingContext2D,
  o: TextObject,
  piece: ScanPlan['drawn'][number],
  slope: number,
  /** How far the page's ink runs beyond clean outlines, in points: the letters are drawn that much fatter. */
  spread: number,
) {
  const wide = piece.wide ?? 1;
  const width = textMeasure(o)(piece.text, o.size) * wide;
  if (isRtlText(piece.text)) {
    // Joined letters are shaped as a whole and pinned to the measured width, like the preview's textLength.
    ctx.save();
    ctx.direction = 'rtl';
    ctx.textAlign = 'left';
    const natural = ctx.measureText(piece.text).width;
    ctx.translate(piece.x, piece.baseline);
    ctx.rotate(Math.atan(slope));
    ctx.transform(1, 0, -(o.skew ?? 0), 1, 0, 0);
    const sx = natural ? width / natural : 1;
    ctx.scale(sx, 1);
    inked(ctx, piece.text, 0, spread / sx);
    ctx.restore();
  } else {
    // Letter by letter at the advances the export measures with (no kerning, Tc, Tw and Tz as styledMeasure).
    const advance = baseMeasure(o);
    const scale = ((o.hScale ?? 100) / 100) * wide;
    let x = piece.x;
    for (const ch of piece.text) {
      ctx.save();
      ctx.translate(x, piece.baseline + slope * (x - piece.x));
      ctx.rotate(Math.atan(slope));
      ctx.transform(1, 0, -(o.skew ?? 0), 1, 0, 0);
      ctx.scale(scale, 1);
      inked(ctx, ch, 0, spread / scale);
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
  if (!text && cover?.area) return areaPatch(file, cover);
  const look: ScanLook | undefined = text?.scan ?? cover?.scan;
  const page = text?.page ?? cover?.page;
  if (!look || page === undefined) return undefined;
  const raster = await pageRaster(file, page);
  if (!raster) return undefined;
  const { ppp } = raster;
  const o = text ? fittedText(text) : null;
  // Words in another weight or slant of the face (a bold label, an italic term) are measured and drawn in it.
  const face = o?.embeddedFont;
  const looks = new Map<string, TextObject>();
  const lookKey = (like?: WordLook) => `${like?.other ? 'w' : ''}${like?.tilt ? 's' : ''}`;
  if (o && face?.library)
    for (const w of o.scan?.words ?? []) {
      const key = lookKey(w);
      if (!key || looks.has(key)) continue;
      const [bold, italic] = [w.other ? !o.bold : o.bold, w.tilt ? !o.italic : o.italic];
      const font = await libraryFont(face.name, bold ? 700 : 400, italic).catch(() => null);
      if (font && font.italic === italic)
        looks.set(key, {
          ...o,
          bold,
          italic,
          weight: font.weight,
          embeddedFont: font,
          ...(w.tilt ? { skew: italic ? o.scan?.tiltSkew : undefined } : {}),
        });
    }
  const as = (like?: WordLook) => looks.get(lookKey(like)) ?? o!;
  const fontFor = (t: TextObject, size = t.size) => {
    const css = textCss(t);
    return `${css.fontStyle} ${css.fontWeight} ${size}px ${css.fontFamily}`;
  };
  for (const t of [o, ...looks.values()]) if (t) await document.fonts.load(fontFor(t)).catch(() => undefined);
  const measure = o && ((words: string, size: number, like?: WordLook) => textMeasure(as(like))(words, size));
  // The blank sides of a text in the face it is drawn in (the canvas's own outlines).
  const bearings = (words: string, like?: WordLook): [number, number] => {
    const m = measureCtx();
    const t = as(like);
    // A canvas gives the outlines of letters in whole pixels: measured large, then brought to the text's size.
    m.font = fontFor(t, MEASURED);
    if (isRtlText(words)) {
      // Joined letters are shaped as a whole (drawPiece pins that whole to the measured width).
      m.direction = 'rtl';
      m.textAlign = 'left';
      const box = m.measureText(words);
      m.direction = 'ltr';
      m.textAlign = 'start';
      const k = box.width ? textMeasure(t)(words, t.size) / box.width : t.size / MEASURED;
      return [-box.actualBoundingBoxLeft * k, (box.width - box.actualBoundingBoxRight) * k];
    }
    const letters = [...words];
    const [first, last] = [m.measureText(letters[0]), m.measureText(letters[letters.length - 1])];
    const size = t.size / MEASURED;
    const scale = ((t.hScale ?? 100) / 100) * size;
    // Leaned letters reach further right, by the lean times the height of the last one.
    const reach = (t.skew ?? 0) * last.actualBoundingBoxAscent * size;
    return [-first.actualBoundingBoxLeft * scale, (last.width - last.actualBoundingBoxRight) * scale - reach];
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
        const w = measure(d.text, o.size, d) * (d.wide ?? 1) + (d.gap ?? 0) * (d.text.split(' ').length - 1);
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
      for (const piece of plan.drawn) {
        ctx.font = fontFor(as(piece));
        drawPiece(ctx, as(piece), piece, plan.slope, (piece.spread ?? look.spread ?? 0) / ppp);
      }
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
    tint: plan.tint,
    paper: rgbOf(look.paper),
    inkWas: rgbOf(look.ink),
    noise: look.noise,
    blur: look.blur,
    rough: look.rough,
    bitonal: look.bitonal,
    // Seeded by the patch's place (object ids are new on every load): the same edit draws the same pixels.
    seed: seedOf(`${page}:${rx}:${ry}`),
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
  /** The same without the places of the text and its cover: what changes when they are only moved. */
  still: string;
}

export function scanPairs(objects: readonly EditorObject[]): ScanPair[] {
  const covers = new Map(
    objects.flatMap((o) => (o.type === 'whiteout' && o.scan ? [[o.id, o] as const] : [])),
  );
  const size = (b: Box | null) => b && [b.w, b.h];
  const places = (...boxes: (Box | null)[]) => JSON.stringify(boxes.map((b) => b && [b.x, b.y]));
  const pairs: ScanPair[] = [];
  for (const o of objects) {
    if (o.type !== 'text' || !o.scan) continue;
    const cover = (o.coverId && covers.get(o.coverId)) || null;
    if (cover) covers.delete(cover.id);
    const look = [o.text, size(o), o.rotation, o.overflow, o.lineHeight, scanStyle(o), o.scan.style];
    const still = JSON.stringify([look, size(cover)]);
    pairs.push({ id: o.id, text: o, cover, still, key: still + places(o, cover) });
  }
  for (const cover of covers.values()) {
    const still = JSON.stringify([null, size(cover)]);
    pairs.push({ id: cover.id, text: null, cover, still, key: still + places(cover) });
  }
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
  /** The rebuilt paper of an area is a guess (little plain paper around it): said beside it on the page. */
  doubt?: boolean;
}

type MadePatch = ShownPatch & Pick<ScanPair, 'key' | 'still'>;
const NO_PATCHES: ReadonlyMap<string, MadePatch> = new Map();

/**
 * What the page shows of the pictures made so far (useScanPatches). A line that was only moved keeps its last
 * picture where it was until the new one is made: the picture holds the scan behind the line, so it is made
 * again at the new place (once, when a drag ends), never moved along as it is.
 */
export function shownPatches(
  pairs: readonly ScanPair[],
  made: ReadonlyMap<string, MadePatch>,
): Map<string, ShownPatch> {
  const shown = new Map<string, ShownPatch>();
  for (const pair of pairs) {
    const patch = made.get(pair.id);
    if (!patch || (patch.key !== pair.key && patch.still !== pair.still)) continue;
    shown.set(pair.id, patch);
    if (pair.text && pair.cover) shown.set(pair.cover.id, { url: null, x: 0, y: 0, w: 0, h: 0 });
  }
  return shown;
}

/**
 * The pictures the page shows in place of replaced scanned lines, by object id: the text's entry is its picture,
 * its cover's entry draws nothing. An object without an entry (its picture is being made, it is being typed in,
 * the page's pixels are not available) is drawn as ordinary text and whiteout. While `holding` (a drag or a resize
 * in progress) no picture is made: each object's is made once, where the gesture leaves it (ED-11).
 */
export function useScanPatches(
  file: Blob,
  objects: readonly EditorObject[],
  typingId: string | null,
  holding = false,
): ReadonlyMap<string, ShownPatch> {
  const [made, setMade] = useState(NO_PATCHES);
  const pairs = useMemo(() => scanPairs(objects).filter((p) => p.id !== typingId), [objects, typingId]);
  const asked = useRef(new Map<string, string>());
  useEffect(() => {
    if (holding) return;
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
          const url = patch
            ? URL.createObjectURL(new Blob([patch.bytes as BlobPart], { type: 'image/png' }))
            : null;
          const box = patch ?? { x: 0, y: 0, w: 0, h: 0 };
          setMade((before) => {
            const next = new Map(before);
            const old = next.get(pair.id);
            if (old?.url) URL.revokeObjectURL(old.url);
            // No picture (the page's pixels cannot be had): the object is drawn as it is, not as an older picture.
            if (patch === undefined) next.delete(pair.id);
            else
              next.set(pair.id, {
                key: pair.key,
                still: pair.still,
                url,
                x: box.x,
                y: box.y,
                w: box.w,
                h: box.h,
                doubt: patch?.doubt,
              });
            return next;
          });
        });
    }
  }, [file, pairs, holding]);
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
  return useMemo(() => shownPatches(pairs, made), [pairs, made]);
}
