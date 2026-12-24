'use client';

import type { PDFDocumentProxy } from 'pdfjs-dist/legacy/build/pdf.mjs';
import type { FlattenedPage } from '@/lib/pdf/redact';
import type { Measure, PositionedText, Rect } from '@/lib/redact/find';

type Matrix = number[];
const multiply = (m: Matrix, n: Matrix): Matrix => [
  m[0] * n[0] + m[2] * n[1],
  m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3],
  m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4],
  m[1] * n[4] + m[3] * n[5] + m[5],
];

/** Text runs of a page with their placement in visual page points. */
export async function positionedText(doc: PDFDocumentProxy, index: number): Promise<PositionedText[]> {
  const page = await doc.getPage(index + 1);
  const viewport = page.getViewport({ scale: 1 });
  const content = await page.getTextContent();
  const items: PositionedText[] = [];
  for (const it of content.items) {
    if (!('str' in it) || (!it.str && !it.hasEOL)) continue;
    const family = content.styles[it.fontName]?.fontFamily ?? '';
    items.push({
      str: it.str,
      m: multiply(viewport.transform, it.transform),
      width: it.width,
      eol: it.hasEOL,
      dir: it.dir,
      bold: /bold|black|heavy/i.test(`${family} ${it.fontName}`),
    });
  }
  page.cleanup();
  return items;
}

let measureContext: CanvasRenderingContext2D | null = null;

/** Relative text widths with a common sans font (only ratios within a run matter). */
export const measureText: Measure = (text, bold) => {
  measureContext ??= document.createElement('canvas').getContext('2d');
  if (!measureContext) return text.length;
  measureContext.font = `${bold ? 'bold ' : ''}100px Helvetica, Arial, sans-serif`;
  return measureContext.measureText(text).width;
};

/** Browsers cap canvas area; stay well inside the common limits. */
const MAX_PIXELS = 40_000_000;

/**
 * Render a page exactly as seen (including annotation and form appearances)
 * and paint the marked areas solid black into the pixels. The result replaces
 * the page, so nothing under the marks survives.
 */
export async function flattenPage(
  doc: PDFDocumentProxy,
  index: number,
  marks: Rect[],
  dpi: number,
): Promise<FlattenedPage> {
  const page = await doc.getPage(index + 1);
  const base = page.getViewport({ scale: 1 });
  let scale = dpi / 72;
  if (base.width * base.height * scale * scale > MAX_PIXELS)
    scale = Math.sqrt(MAX_PIXELS / (base.width * base.height));
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(viewport.width);
  canvas.height = Math.ceil(viewport.height);
  await page.render({ canvas, viewport }).promise;
  page.cleanup();
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');
  ctx.fillStyle = '#000';
  for (const r of marks) {
    // Round outwards so anti-aliased edges of covered glyphs are painted too.
    const x = Math.floor(r.x * scale) - 1;
    const y = Math.floor(r.y * scale) - 1;
    ctx.fillRect(x, y, Math.ceil((r.x + r.w) * scale) + 1 - x, Math.ceil((r.y + r.h) * scale) + 1 - y);
  }
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.9));
  canvas.width = canvas.height = 0;
  if (!blob) throw new Error('Could not encode the page image');
  return { index, jpg: new Uint8Array(await blob.arrayBuffer()), width: base.width, height: base.height };
}

/** Non-whitespace characters of text left on each requested page of a PDF. */
export async function remainingText(doc: PDFDocumentProxy, indices: number[]): Promise<Map<number, number>> {
  const out = new Map<number, number>();
  for (const i of indices) {
    const content = await (await doc.getPage(i + 1)).getTextContent();
    out.set(
      i,
      content.items.reduce((n, it) => n + ('str' in it ? it.str.replace(/\s/g, '').length : 0), 0),
    );
  }
  return out;
}
