import type { FontFamily } from '@/lib/pdf/editor-model';
import { openPdf } from '@/lib/pdf/render';

/** A line of existing page text, in visual page points (top-left origin). */
export interface TextRun {
  text: string;
  x: number;
  y: number;
  w: number;
  h: number;
  /** Approximate font size in points. */
  size: number;
  font: FontFamily;
  bold: boolean;
  italic: boolean;
}

interface Item {
  str: string;
  x: number;
  baseline: number;
  width: number;
  size: number;
  family: FontFamily;
  bold: boolean;
  italic: boolean;
}

function familyOf(fontFamily: string | undefined, fontName: string): FontFamily {
  const s = `${fontFamily ?? ''} ${fontName}`.toLowerCase();
  if (/courier|mono/.test(s)) return 'Courier';
  if (/times|serif|georgia|garamond|roman/.test(s) && !/sans/.test(s)) return 'Times';
  return 'Helvetica';
}

/**
 * Horizontal text lines on a page (as the reader sees it). Runs from pdf.js
 * are merged into lines so "Edit text" replaces a whole line at once.
 * Rotated/vertical text is skipped — it can't be replaced reliably.
 */
export async function pageTextRuns(file: Blob, pageIndex: number): Promise<TextRun[]> {
  const r = await openPdf(file);
  if (!r.ok) return [];
  const page = await r.doc.getPage(pageIndex + 1);
  const viewport = page.getViewport({ scale: 1 });
  const content = await page.getTextContent();
  const items: Item[] = [];
  for (const it of content.items) {
    if (!('str' in it) || !it.str.trim()) continue;
    // Text matrix in viewport space: [a b c d e f].
    const [a, b, c, d, e, f] = pdfjsTransform(viewport.transform, it.transform);
    const horizontal = Math.abs(b) < 0.01 * Math.abs(a) && Math.abs(c) < 0.01 * Math.abs(d) && a > 0;
    if (!horizontal) continue;
    const size = Math.abs(d);
    const style = content.styles[it.fontName];
    const name = `${style?.fontFamily ?? ''} ${it.fontName}`;
    items.push({
      str: it.str,
      x: e,
      baseline: f,
      width: it.width * viewport.scale,
      size,
      family: familyOf(style?.fontFamily, it.fontName),
      bold: /bold|black|heavy|semibold/i.test(name),
      italic: /italic|oblique/i.test(name),
    });
  }
  page.cleanup();

  items.sort((p, q) => p.baseline - q.baseline || p.x - q.x);
  const runs: TextRun[] = [];
  let line: Item[] = [];
  const flush = () => {
    if (!line.length) return;
    const size = Math.max(...line.map((i) => i.size));
    const x = Math.min(...line.map((i) => i.x));
    const right = Math.max(...line.map((i) => i.x + i.width));
    const baseline = line[0].baseline;
    let text = '';
    let end = -Infinity;
    for (const it of line) {
      if (text && it.x - end > size * 0.2 && !text.endsWith(' ') && !it.str.startsWith(' ')) text += ' ';
      text += it.str;
      end = it.x + it.width;
    }
    const first = line[0];
    runs.push({
      text: text.replace(/\s+/g, ' ').trim(),
      x,
      y: baseline - size * 0.92,
      w: right - x,
      h: size * 1.18,
      size,
      font: first.family,
      bold: first.bold,
      italic: first.italic,
    });
    line = [];
  };
  for (const it of items) {
    const prev = line.at(-1);
    const sameLine =
      prev &&
      Math.abs(it.baseline - prev.baseline) < prev.size * 0.3 &&
      it.x - (prev.x + prev.width) < prev.size * 1.5;
    if (!sameLine) flush();
    line.push(it);
  }
  flush();
  return runs.filter((r) => r.text && r.w > 0);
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
