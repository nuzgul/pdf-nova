import type { PDFPageProxy } from 'pdfjs-dist/legacy/build/pdf.mjs';
import type { TextBox } from './pdf-tables';

type Matrix = number[];
const multiply = (m: Matrix, n: Matrix): Matrix => [
  m[0] * n[0] + m[2] * n[1],
  m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3],
  m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4],
  m[1] * n[4] + m[3] * n[5] + m[5],
];

/** Positioned text runs of a pdf.js page in visual points (top-left origin, y down). Shared by the table converters. */
export async function pageBoxes(page: PDFPageProxy): Promise<TextBox[]> {
  const viewport = page.getViewport({ scale: 1 });
  const content = await page.getTextContent();
  const boxes: TextBox[] = [];
  for (const it of content.items) {
    if (!('str' in it) || !it.str.trim()) continue;
    const m = multiply(viewport.transform, it.transform);
    boxes.push({ str: it.str, x: m[4], y: m[5], width: it.width, size: Math.hypot(m[2], m[3]) || 10 });
  }
  return boxes;
}
