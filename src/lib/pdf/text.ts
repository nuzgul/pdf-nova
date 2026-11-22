/**
 * Turn pdf.js text content into readable text or Markdown. Pure — unit tested.
 */
import { isRtlText } from './editor-model';

export interface TextItemLike {
  str: string;
  /** pdf.js transform: [a, b, c, d, e, f]; e/f = position, |d| ≈ font size. */
  transform: number[];
  /** Advance along the baseline (pdf.js item width); used to put spaces into gaps between items. */
  width?: number;
  hasEOL?: boolean;
}

export interface PageText {
  page: number;
  lines: { text: string; size: number }[];
}

const multiply = (m: number[], n: number[]) => [
  m[0] * n[0] + m[2] * n[1],
  m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3],
  m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4],
  m[1] * n[4] + m[3] * n[5] + m[5],
];

/** Whether most letters of a line are right-to-left (Arabic, Hebrew…): its pieces then read from right to left. */
export function mostlyRtl(texts: string[]): boolean {
  let rtl = 0;
  let ltr = 0;
  for (const letter of texts.join('').match(/\p{L}/gu) ?? []) {
    if (isRtlText(letter)) rtl++;
    else ltr++;
  }
  return rtl > ltr;
}

/**
 * Pieces of one line, given left to right as they lie on the page, in reading order. pdf.js gives each piece's
 * text in logical order, so a right-to-left line reads its pieces from right to left — except runs of
 * left-to-right pieces inside it (Latin words, numbers), which keep their order; the reverse holds for runs of
 * right-to-left pieces inside a left-to-right line.
 */
export function logicalOrder<T extends { str: string }>(visual: T[], rtl: boolean): T[] {
  const out = rtl ? [...visual].reverse() : [...visual];
  const other = (s: string) => (rtl ? !isRtlText(s) && /[\p{L}\p{N}]/u.test(s) : isRtlText(s));
  const base = (s: string) => !other(s) && (rtl ? isRtlText(s) : /\p{L}/u.test(s));
  for (let i = 0; i < out.length; i++) {
    if (!other(out[i].str)) continue;
    let end = i;
    for (let j = i + 1; j < out.length && !base(out[j].str); j++) if (other(out[j].str)) end = j;
    out.splice(i, end - i + 1, ...out.slice(i, end + 1).reverse());
    i = end;
  }
  return out;
}

/**
 * Group items into lines (by baseline) in reading order. `viewport` is the page's viewport transform
 * (`page.getViewport({ scale: 1 }).transform`), so a rotated page (/Rotate) is read as it is seen; without it,
 * items are taken as they lie in PDF space.
 */
export function itemsToLines(
  items: TextItemLike[],
  viewport: number[] = [1, 0, 0, -1, 0, 0],
): { text: string; size: number }[] {
  type Part = { x: number; end: number; str: string };
  const lines: { y: number; x: number; parts: Part[]; size: number }[] = [];
  for (const item of items) {
    if (!item.str && !item.hasEOL) continue;
    // Visual position (y grows downwards) and size, whatever the page rotation or text matrix.
    const m = multiply(viewport, item.transform);
    const [x, y] = [m[4], m[5]];
    const size = Math.hypot(m[2], m[3]) || 10;
    const part = { x, end: item.width === undefined ? NaN : x + item.width, str: item.str };
    const line = lines.find((l) => Math.abs(l.y - y) <= Math.max(2, size * 0.4));
    if (line) {
      line.parts.push(part);
      line.size = Math.max(line.size, size);
    } else lines.push({ y, x, parts: [part], size });
  }
  lines.sort((a, b) => a.y - b.y || a.x - b.x);
  return lines
    .map((l) => {
      const parts: Part[] = [];
      for (const p of l.parts.sort((a, b) => a.x - b.x)) {
        // A gap with no space item between two pieces (pdf.js does not add one between right-to-left runs).
        const prev = parts.at(-1);
        if (prev && p.x - prev.end > l.size * 0.18 && !/\s$/.test(prev.str) && !/^\s/.test(p.str))
          parts.push({ x: prev.end, end: p.x, str: ' ' });
        parts.push(p);
      }
      return {
        text: logicalOrder(parts, mostlyRtl(parts.map((p) => p.str)))
          .map((p) => p.str)
          .join('')
          .replace(/\s+/g, ' ')
          .trim(),
        size: l.size,
      };
    })
    .filter((l) => l.text.length > 0);
}

export function toPlainText(pages: PageText[], separators: boolean): string {
  return pages
    .map((p) => (separators ? `--- Page ${p.page} ---\n` : '') + p.lines.map((l) => l.text).join('\n'))
    .join('\n\n')
    .trim();
}

/** Markdown with headings inferred from font size relative to the body text. */
export function toMarkdown(pages: PageText[], separators: boolean): string {
  const sizes = pages.flatMap((p) => p.lines.map((l) => l.size)).sort((a, b) => a - b);
  const body = sizes.length ? sizes[Math.floor(sizes.length / 2)] : 10;
  return pages
    .map((p) => {
      const lines = p.lines.map((l) => {
        if (l.text.length < 120 && l.size >= body * 1.6) return `# ${l.text}`;
        if (l.text.length < 120 && l.size >= body * 1.25) return `## ${l.text}`;
        if (/^[•●▪◦‣-]\s*/.test(l.text)) return `- ${l.text.replace(/^[•●▪◦‣-]\s*/, '')}`;
        return l.text;
      });
      return (separators ? `<!-- Page ${p.page} -->\n` : '') + lines.join('\n\n');
    })
    .join(separators ? '\n\n---\n\n' : '\n\n')
    .trim();
}
