import type { FontFamily } from '@/lib/pdf/editor-model';
import { loadPdfJs, openPdf } from '@/lib/pdf/render';
import { toParagraphs, type TextParagraph } from './paragraphs';

/** An editable paragraph of existing page text, in visual page points (top-left origin). */
export type TextRun = TextParagraph;

interface Item {
  str: string;
  x: number;
  baseline: number;
  width: number;
  size: number;
  family: FontFamily;
  bold: boolean;
  italic: boolean;
  color: string;
  sourceFont: string;
  letterSpacing: number;
  styleWarning?: string;
}

function familyOf(fontFamily: string | undefined, fontName: string): FontFamily {
  const s = `${fontFamily ?? ''} ${fontName}`.toLowerCase();
  if (/courier|mono/.test(s)) return 'Courier';
  if (/times|serif|georgia|garamond|roman/.test(s) && !/sans/.test(s)) return 'Times';
  return 'Helvetica';
}

/**
 * Horizontal text on a page (as the reader sees it), grouped into paragraphs
 * so "Edit text" replaces a whole paragraph at once (see paragraphs.ts).
 * Rotated/vertical text is skipped — it can't be replaced reliably.
 */
export async function pageTextRuns(file: Blob, pageIndex: number): Promise<TextRun[]> {
  const r = await openPdf(file);
  if (!r.ok) return [];
  const page = await r.doc.getPage(pageIndex + 1);
  const viewport = page.getViewport({ scale: 1 });
  const content = await page.getTextContent();
  const { OPS } = await loadPdfJs();
  const operators = await page.getOperatorList();
  type Paint = { text: string; font: string; color: string; spacing: number };
  const paints: Paint[] = [];
  let state = { font: '', color: '#000000', spacing: 0 };
  const stack: (typeof state)[] = [];
  for (let i = 0; i < operators.fnArray.length; i++) {
    const fn = operators.fnArray[i];
    const args = operators.argsArray[i];
    if (fn === OPS.save) stack.push({ ...state });
    else if (fn === OPS.restore) state = stack.pop() ?? state;
    else if (fn === OPS.setFont) state.font = args[0];
    else if (fn === OPS.setCharSpacing) state.spacing = args[0];
    else if (fn === OPS.setFillRGBColor) state.color = typeof args[0] === 'string' ? args[0] : '#000000';
    else if (fn === OPS.showText) {
      const glyphs = args[0] as ({ unicode: string } | number)[];
      paints.push({ ...state, text: glyphs.map((g) => (typeof g === 'number' ? '' : g.unicode)).join('') });
    }
  }
  let paintIndex = 0;
  const items: Item[] = [];
  for (const it of content.items) {
    if (!('str' in it) || !it.str.trim()) continue;
    // Text matrix in viewport space: [a b c d e f].
    const [a, b, c, d, e, f] = pdfjsTransform(viewport.transform, it.transform);
    const horizontal = Math.abs(b) < 0.01 * Math.abs(a) && Math.abs(c) < 0.01 * Math.abs(d) && a > 0;
    if (!horizontal) continue;
    const size = Math.abs(d);
    const style = content.styles[it.fontName];
    const fontData = page.commonObjs.has(it.fontName) ? page.commonObjs.get(it.fontName) : null;
    const sourceFont = String(fontData?.name ?? style?.fontFamily ?? 'Unknown font');
    const name = `${sourceFont} ${style?.fontFamily ?? ''}`;
    const match = paints.findIndex(
      (p, index) =>
        index >= paintIndex &&
        p.font === it.fontName &&
        p.text.replace(/\s/g, '').includes(it.str.replace(/\s/g, '')),
    );
    const paint = match >= 0 ? paints[match] : undefined;
    if (match >= 0) {
      const normalized = paints[match].text.replace(/\s/g, '');
      const found = it.str.replace(/\s/g, '');
      const remainder = normalized.slice(normalized.indexOf(found) + found.length);
      paints[match].text = remainder;
      paintIndex = remainder ? match : match + 1;
    }
    const standard = /^(Helvetica|Times|Courier)(-|$)/i.test(sourceFont);
    const family = familyOf(style?.fontFamily, sourceFont);
    items.push({
      str: it.str,
      x: e,
      baseline: f,
      width: it.width * viewport.scale,
      size,
      family,
      sourceFont,
      color: paint?.color ?? '#000000',
      letterSpacing: paint?.spacing ?? 0,
      styleWarning: !standard
        ? `Original font: ${sourceFont}. Using ${family} with matching weight and slant; embedded font reuse is not supported.`
        : !paint
          ? 'Text color could not be matched reliably; check the replacement before saving.'
          : undefined,
      bold: !!fontData?.bold || /bold|black|heavy|semibold/i.test(name),
      italic: !!fontData?.italic || /italic|oblique/i.test(name),
    });
  }
  // Do not clean up a page concurrently used by the editor canvas.

  return toParagraphs(
    items.map((it) => ({
      text: it.str,
      x: it.x,
      baseline: it.baseline,
      w: it.width,
      size: it.size,
      font: it.family,
      bold: it.bold,
      italic: it.italic,
      color: it.color,
      sourceFont: it.sourceFont,
      letterSpacing: it.letterSpacing,
      styleWarning: it.styleWarning,
    })),
  ).filter((p) => p.text && p.w > 0);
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
