'use client';

import type { PDFPageProxy } from 'pdfjs-dist';
import { openPdf } from '@/lib/pdf/render';
import {
  bodySize,
  buildBlocks,
  buildLines,
  cleanFontName,
  fontClass,
  runGeometry,
  type Block,
  type TextPiece,
} from './pdf-structure';

type Matrix = [number, number, number, number, number, number];
const multiply = (m: Matrix, n: Matrix): Matrix => [
  m[0] * n[0] + m[2] * n[1],
  m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3],
  m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4],
  m[1] * n[4] + m[3] * n[5] + m[5],
];

/** Positioned text runs of a page with size, weight, slant and font (visual coordinates). */
export async function pageTextPieces(page: PDFPageProxy): Promise<TextPiece[]> {
  const viewport = page.getViewport({ scale: 1 });
  const content = await page.getTextContent();
  // Real font names (for bold/italic and family) come from the loaded fonts.
  const pieces: TextPiece[] = [];
  for (const it of content.items) {
    if (!('str' in it) || !it.str) continue;
    const m = multiply(viewport.transform as Matrix, it.transform as Matrix);
    // Only horizontal text is flowed; rotated text is kept in reading order as a paragraph.
    const { size, oblique } = runGeometry(m);
    const style = content.styles[it.fontName];
    let realName = it.fontName;
    try {
      const font = page.commonObjs.has(it.fontName) ? page.commonObjs.get(it.fontName) : null;
      if (font?.name) realName = font.name;
    } catch {
      // font object not resolved — fall back to the style name
    }
    const cls = fontClass(style?.fontFamily, realName);
    pieces.push({
      str: it.str,
      x: m[4],
      y: m[5],
      width: it.width * viewport.scale,
      size: Math.round(size * 10) / 10,
      bold: /bold|black|heavy|semibold|demi/i.test(realName),
      italic: oblique || /italic|oblique/i.test(realName),
      font: cleanFontName(realName, cls),
    });
  }
  return pieces;
}

/** Paragraphs, headings and list items of a page, in reading order. */
export async function pageBlocks(page: PDFPageProxy): Promise<Block[]> {
  const lines = buildLines(await pageTextPieces(page));
  return buildBlocks(lines, page.getViewport({ scale: 1 }).width, bodySize(lines));
}

/** The text structure of every page (1-based page numbers), read on this device. */
export async function documentBlocks(
  file: Blob,
  options: { onProgress?: (done: number, total: number) => void; signal?: AbortSignal } = {},
): Promise<{ page: number; blocks: Block[] }[]> {
  const opened = await openPdf(file);
  if (!opened.ok) throw new Error(opened.reason);
  const pages = [];
  for (let n = 1; n <= opened.doc.numPages; n++) {
    options.signal?.throwIfAborted();
    const page = await opened.doc.getPage(n);
    pages.push({ page: n, blocks: await pageBlocks(page) });
    page.cleanup();
    options.onProgress?.(n, opened.doc.numPages);
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
  return pages;
}
