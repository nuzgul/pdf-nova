'use client';

import type { PDFPageProxy } from 'pdfjs-dist';
import { loadPdfJs, openPdf } from '@/lib/pdf/render';
import { buildLines, cleanFontName, fontClass, runGeometry, type TextPiece } from './pdf-structure';
import { slideSizeFor, writePptx, type SlideBackground, type SlideSpec, type TextBoxSpec } from './pptx';
import {
  groupLines,
  inkColor,
  rotatedTextBox,
  textBoxFor,
  uniformColor,
  type Placement,
  type RotatedText,
} from './slide-layout';

/** `editable`: text boxes over a picture of everything else. `image`: each page as one picture. */
export type SlideMode = 'editable' | 'image';

export interface PptxOptions {
  /** 0-based page indices; all pages when omitted. */
  pages?: number[];
  mode: SlideMode;
  onProgress?: (done: number, total: number) => void;
  signal?: AbortSignal;
}

export interface PptxResult {
  bytes: Uint8Array;
  slides: number;
  textBoxes: number;
  /** Slide size in points. */
  width: number;
  height: number;
  /** Pages converted in editable mode that had no visible text (scans, outlined text). */
  imageOnlyPages: number[];
  /** Text of the first slides, for an on-screen check. */
  outline: { slide: number; texts: string[] }[];
}

/** Thrown for problems the user can act on (message is safe to show). */
export class PptxConversionError extends Error {
  constructor(
    readonly code: 'UNREADABLE' | 'OUTPUT_INVALID',
    message: string,
  ) {
    super(message);
    this.name = 'PptxConversionError';
  }
}

type Matrix = [number, number, number, number, number, number];
const multiply = (m: Matrix, n: Matrix): Matrix => [
  m[0] * n[0] + m[2] * n[1],
  m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3],
  m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4],
  m[1] * n[4] + m[3] * n[5] + m[5],
];

/** Pixels per slide point for backgrounds: sharp on screen, capped for file size. */
const density = (width: number, height: number) => Math.min(2, 2400 / Math.max(width, height));
const OUTLINE_SLIDES = 12;
const OUTLINE_TEXTS = 12;

interface Rendered {
  canvas: HTMLCanvasElement;
  pixels: Uint8ClampedArray;
}

async function render(
  page: PDFPageProxy,
  scale: number,
  filter?: (index: number) => boolean,
): Promise<Rendered> {
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.ceil(viewport.width));
  canvas.height = Math.max(1, Math.ceil(viewport.height));
  await page.render({ canvas, viewport, operationsFilter: filter }).promise;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  return { canvas, pixels: ctx.getImageData(0, 0, canvas.width, canvas.height).data };
}

interface IntentState {
  operatorList?: { fnArray?: number[]; lastChunk?: boolean };
}

/**
 * Operator indices that drew page text in the last display render (not form
 * fields or other annotation appearances). `operationsFilter` indexes the
 * optimised list that render() caches, which differs from getOperatorList(),
 * so the cached list is read from the page (internal, stable since pdf.js 2).
 * Null when it is not available — the caller then keeps the page as a picture.
 */
async function textOperators(page: PDFPageProxy): Promise<Set<number> | null> {
  const { OPS, AnnotationMode } = await loadPdfJs();
  const internals = page as unknown as {
    _intentStates?: Map<string, IntentState>;
    _transport?: { getRenderingIntent?: (intent: string, mode: number) => { cacheKey?: string } };
  };
  const key = internals._transport?.getRenderingIntent?.('display', AnnotationMode.ENABLE)?.cacheKey;
  const list = key ? internals._intentStates?.get(key)?.operatorList : undefined;
  if (!list?.lastChunk || !Array.isArray(list.fnArray)) return null;
  const text = new Set<number>([
    OPS.showText,
    OPS.showSpacedText,
    OPS.nextLineShowText,
    OPS.nextLineSetSpacingShowText,
  ]);
  const found = new Set<number>();
  let annotation = 0;
  list.fnArray.forEach((fn, i) => {
    if (fn === OPS.beginAnnotation) annotation++;
    else if (fn === OPS.endAnnotation) annotation = Math.max(0, annotation - 1);
    else if (!annotation && text.has(fn)) found.add(i);
  });
  return found;
}

interface PageText {
  pieces: TextPiece[];
  rotated: RotatedText[];
}

/** Visible text runs with their font, style, colour and (for rotated runs) angle. */
async function pageText(page: PDFPageProxy, full: Rendered, bare: Rendered, px: number): Promise<PageText> {
  const viewport = page.getViewport({ scale: 1 });
  const content = await page.getTextContent();
  const pieces: TextPiece[] = [];
  const rotated: RotatedText[] = [];
  for (const it of content.items) {
    if (!('str' in it) || !it.str) continue;
    const m = multiply(viewport.transform as Matrix, it.transform as Matrix);
    const { size, angle, oblique } = runGeometry(m);
    if (size < 0.5) continue;
    const width = it.width * viewport.scale;
    let realName = it.fontName;
    try {
      const font = page.commonObjs.has(it.fontName) ? page.commonObjs.get(it.fontName) : null;
      if (font?.name) realName = font.name;
    } catch {
      // font object not resolved — fall back to the style name
    }
    const style = {
      bold: /bold|black|heavy|semibold|demi/i.test(realName),
      italic: oblique || /italic|oblique/i.test(realName),
      font: cleanFontName(realName, fontClass(content.styles[it.fontName]?.fontFamily, realName)),
    };
    if (!it.str.trim()) continue; // gaps are rebuilt from positions
    // Pixel box around the run: from baseline start along the baseline, one em up.
    const rad = (angle * Math.PI) / 180;
    const ux = Math.cos(rad);
    const uy = Math.sin(rad);
    const corners = [
      [m[4] - uy * size * 0.25, m[5] + ux * size * 0.25],
      [m[4] + uy * size, m[5] - ux * size],
      [m[4] + ux * width - uy * size * 0.25, m[5] + uy * width + ux * size * 0.25],
      [m[4] + ux * width + uy * size, m[5] + uy * width - ux * size],
    ];
    const xs = corners.map((c) => c[0] * px);
    const ys = corners.map((c) => c[1] * px);
    const color = inkColor(full.pixels, bare.pixels, full.canvas.width, full.canvas.height, {
      x0: Math.min(...xs),
      y0: Math.min(...ys),
      x1: Math.max(...xs),
      y1: Math.max(...ys),
    });
    if (!color) continue; // invisible (OCR layer) or hidden under a picture: the background already shows it
    const normalized = ((angle % 360) + 360) % 360;
    if (normalized > 1 && normalized < 359) {
      rotated.push({ text: it.str, x: m[4], y: m[5], width, size, angle, ...style, color });
    } else {
      pieces.push({
        str: it.str,
        x: m[4],
        y: m[5],
        width,
        size: Math.round(size * 10) / 10,
        ...style,
        color,
      });
    }
  }
  return { pieces, rotated };
}

async function encode(canvas: HTMLCanvasElement): Promise<SlideBackground> {
  const blob = (type: string, quality?: number) =>
    new Promise<Blob | null>((r) => canvas.toBlob(r, type, quality));
  const [png, jpeg] = await Promise.all([blob('image/png'), blob('image/jpeg', 0.88)]);
  // PNG keeps flat graphics crisp; fall back to JPEG when it is much larger (photos).
  const pick = png && (!jpeg || png.size <= jpeg.size * 1.25) ? png : jpeg;
  if (!pick) throw new Error('Could not encode the slide background');
  return { image: new Uint8Array(await pick.arrayBuffer()), type: pick === png ? 'png' : 'jpeg' };
}

/** Draw a page picture onto a slide-sized canvas (letterboxed when the page shape differs). */
async function slideBackground(
  page: Rendered,
  slide: { width: number; height: number },
  at: Placement,
  s: number,
): Promise<SlideBackground> {
  const flat = uniformColor(page.pixels);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(slide.width * s);
  canvas.height = Math.round(slide.height * s);
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const fills =
    Math.abs(page.canvas.width - canvas.width) <= 2 && Math.abs(page.canvas.height - canvas.height) <= 2;
  if (flat && (fills || flat === 'FFFFFF')) return { color: flat };
  ctx.drawImage(page.canvas, Math.round(at.dx * s), Math.round(at.dy * s));
  try {
    return await encode(canvas);
  } finally {
    canvas.width = canvas.height = 0;
  }
}

const free = (...items: Rendered[]) => items.forEach((r) => (r.canvas.width = r.canvas.height = 0));

/**
 * Convert a PDF to a PowerPoint deck on this device, one slide per page.
 * Editable mode removes the text from a picture of each page and puts it back
 * as real text boxes with the original size, weight, colour and position;
 * image mode keeps each page as an exact picture.
 */
export async function pdfToPptx(file: Blob, options: PptxOptions): Promise<PptxResult> {
  const opened = await openPdf(file);
  if (!opened.ok) throw new PptxConversionError('UNREADABLE', 'This PDF could not be opened.');
  const doc = opened.doc;
  const indices = options.pages?.length ? options.pages : Array.from({ length: doc.numPages }, (_, i) => i);

  const firstPage = await doc.getPage(indices[0] + 1);
  const firstView = firstPage.getViewport({ scale: 1 });
  const slide = slideSizeFor(firstView.width, firstView.height);
  const s = density(slide.width, slide.height);

  const slides: SlideSpec[] = [];
  const imageOnlyPages: number[] = [];
  const outline: PptxResult['outline'] = [];
  let textBoxes = 0;
  for (const [n, index] of indices.entries()) {
    if (options.signal?.aborted) throw new DOMException('Cancelled', 'AbortError');
    const page = await doc.getPage(index + 1);
    const view = page.getViewport({ scale: 1 });
    const scale = Math.min(slide.width / view.width, slide.height / view.height);
    const at: Placement = {
      scale,
      dx: (slide.width - view.width * scale) / 2,
      dy: (slide.height - view.height * scale) / 2,
    };
    const px = scale * s; // canvas pixels per page point
    let spec: SlideSpec;
    try {
      const full = await render(page, px);
      if (options.mode === 'image') {
        spec = { background: await slideBackground(full, slide, at, s), texts: [] };
        free(full);
      } else {
        // The full render above cached the operator list the filter refers to.
        const textOps = await textOperators(page);
        const bare = textOps?.size ? await render(page, px, (i) => !textOps.has(i)) : full;
        const { pieces, rotated } = textOps?.size
          ? await pageText(page, full, bare, px)
          : { pieces: [], rotated: [] };
        const boxes: TextBoxSpec[] = [
          ...groupLines(buildLines(pieces, 1.5)).map((block) => textBoxFor(block, at)),
          ...rotated.map((t) => rotatedTextBox(t, at)),
        ];
        // No visible text to lift out: keep the page exactly as drawn.
        const background = await slideBackground(boxes.length ? bare : full, slide, at, s);
        free(full, bare);
        if (!boxes.length) imageOnlyPages.push(index);
        spec = { background, texts: boxes };
      }
    } finally {
      page.cleanup();
    }
    textBoxes += spec.texts.length;
    if (outline.length < OUTLINE_SLIDES) {
      outline.push({
        slide: n + 1,
        texts: spec.texts
          .slice(0, OUTLINE_TEXTS)
          .map((t) => t.lines.map((l) => l.map((r) => r.text).join('')).join(' ')),
      });
    }
    slides.push(spec);
    options.onProgress?.(n + 1, indices.length);
  }

  const bytes = writePptx({ width: slide.width, height: slide.height, slides });
  await verify(bytes, slides.length);
  return {
    bytes,
    slides: slides.length,
    textBoxes,
    width: slide.width,
    height: slide.height,
    imageOnlyPages,
    outline,
  };
}

/** Re-open the package: every slide must be listed and present. */
async function verify(bytes: Uint8Array, count: number): Promise<void> {
  const { unzipSync, strFromU8 } = await import('fflate');
  try {
    const files = unzipSync(bytes);
    const presentation = strFromU8(files['ppt/presentation.xml'] ?? new Uint8Array());
    const ok =
      (presentation.match(/<p:sldId /g) ?? []).length === count &&
      Array.from({ length: count }, (_, i) => files[`ppt/slides/slide${i + 1}.xml`]).every(
        (f) => f && strFromU8(f).endsWith('</p:sld>'),
      );
    if (ok) return;
  } catch {
    // fall through
  }
  throw new PptxConversionError(
    'OUTPUT_INVALID',
    'The presentation could not be verified, so it was not saved.',
  );
}
