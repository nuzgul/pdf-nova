/**
 * Find text on a page and turn matches into boxes for redaction. Pure (no
 * pdf.js / DOM): the caller supplies text items with their viewport matrices
 * and a width-measuring function. Coordinates are visual page points
 * (top-left origin, y down), the same space the redaction marks use.
 */

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface PositionedText {
  str: string;
  /** pdf.js viewport transform × item transform: [a b c d e f] in visual points. */
  m: number[];
  /** Advance width of the run along its baseline, in points. */
  width: number;
  /** pdf.js end-of-line flag. */
  eol?: boolean;
  bold?: boolean;
  /** pdf.js text direction: an 'rtl' run holds its text in logical order but is placed at its left edge. */
  dir?: string;
}

export interface PageText {
  text: string;
  /** Character range of `text` covered by each item (same order as items). */
  spans: { start: number; end: number }[];
}

export interface TextMatch {
  start: number;
  end: number;
  value: string;
}

/** Width of `text` in any unit (only ratios are used). */
export type Measure = (text: string, bold: boolean) => number;

/** Concatenate items into one searchable string, keeping a map back to each item. */
export function buildPageText(items: PositionedText[]): PageText {
  let text = '';
  const spans: PageText['spans'] = [];
  items.forEach((item, i) => {
    const prev = items[i - 1];
    if (prev) {
      if (prev.eol) text += '\n';
      else if (needsSpace(prev, item)) text += ' ';
    }
    spans.push({ start: text.length, end: text.length + item.str.length });
    text += item.str;
  });
  return { text, spans };
}

/** A gap between two runs on the same line that reads as a word break. */
function needsSpace(prev: PositionedText, next: PositionedText): boolean {
  if (/\s$/.test(prev.str) || /^\s/.test(next.str)) return false;
  const size = Math.hypot(prev.m[2], prev.m[3]) || 1;
  const endX = prev.m[4] + (prev.m[0] / (Math.hypot(prev.m[0], prev.m[1]) || 1)) * prev.width;
  const endY = prev.m[5] + (prev.m[1] / (Math.hypot(prev.m[0], prev.m[1]) || 1)) * prev.width;
  return Math.hypot(next.m[4] - endX, next.m[5] - endY) > size * 0.15;
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Luhn checksum, to keep "card number" matches to plausible card numbers. */
export function luhn(digits: string): boolean {
  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = digits.charCodeAt(i) - 48;
    if (double) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    double = !double;
  }
  return digits.length >= 12 && sum % 10 === 0;
}

export type Preset = 'email' | 'phone' | 'card';

export const PRESETS: Record<Preset, { label: string; find: (text: string) => TextMatch[] }> = {
  email: {
    label: 'Email addresses',
    find: (text) => all(text, /[A-Z0-9._%+-]+@[A-Z0-9-]+(?:\.[A-Z0-9-]+)*\.[A-Z]{2,}/gi),
  },
  phone: {
    label: 'Phone numbers',
    find: (text) =>
      all(
        text,
        /(?:\+\d{1,3}[\s.-]?)?(?:\(\d{1,4}\)[\s.-]?)?\d{2,4}(?:[\s.-]\d{2,4}){1,4}|\+\d{7,15}/g,
      ).filter((m) => {
        const digits = m.value.replace(/\D/g, '');
        return (
          digits.length >= 7 &&
          digits.length <= 15 &&
          !/^\d{4}[-./]\d{1,2}[-./]\d{1,2}$/.test(m.value) && // ISO dates
          !/^\d{1,2}[-./]\d{1,2}[-./]\d{2,4}$/.test(m.value) // other dates
        );
      }),
  },
  card: {
    label: 'Card numbers',
    find: (text) => all(text, /\b\d(?:[ -]?\d){12,18}\b/g).filter((m) => luhn(m.value.replace(/\D/g, ''))),
  },
};

function all(text: string, re: RegExp): TextMatch[] {
  const out: TextMatch[] = [];
  for (const m of text.matchAll(re)) {
    if (m.index === undefined || !m[0]) continue;
    out.push({ start: m.index, end: m.index + m[0].length, value: m[0] });
  }
  return out;
}

/** Case-insensitive search for a phrase; whitespace in the phrase matches any whitespace/line break. */
export function findPhrase(text: string, phrase: string): TextMatch[] {
  const words = phrase.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return all(text, new RegExp(words.map(escapeRegExp).join('\\s+'), 'giu'));
}

/**
 * Boxes covering a match: one per text item it touches. Each box spans the
 * matched characters along the baseline (split by measured width) and the
 * full glyph height (descender to ascender), plus `pad` points all round.
 * Rotated text gets the axis-aligned box around the rotated glyphs.
 */
export function matchBoxes(
  match: TextMatch,
  items: PositionedText[],
  page: PageText,
  measure: Measure,
  pad = 1.5,
): Rect[] {
  const boxes: Rect[] = [];
  page.spans.forEach((span, i) => {
    const from = Math.max(match.start, span.start);
    const to = Math.min(match.end, span.end);
    if (from >= to) return;
    const item = items[i];
    const total = measure(item.str, Boolean(item.bold)) || item.str.length || 1;
    let t0 = (measure(item.str.slice(0, from - span.start), Boolean(item.bold)) / total) * item.width;
    let t1 = (measure(item.str.slice(0, to - span.start), Boolean(item.bold)) / total) * item.width;
    // Right-to-left: the logical start is at the run's right end.
    if (item.dir === 'rtl') [t0, t1] = [item.width - t1, item.width - t0];
    const [a, b, c, d, e, f] = item.m;
    const len = Math.hypot(a, b) || 1;
    const ux = a / len;
    const uy = b / len;
    // (c, d) is the text-space "up" vector in visual space; its length is the font size.
    const corners: [number, number][] = [];
    for (const t of [t0, t1]) {
      for (const s of [-0.28, 1.0]) corners.push([e + ux * t + c * s, f + uy * t + d * s]);
    }
    const xs = corners.map((p) => p[0]);
    const ys = corners.map((p) => p[1]);
    const x = Math.min(...xs) - pad;
    const y = Math.min(...ys) - pad;
    boxes.push({ x, y, w: Math.max(...xs) + pad - x, h: Math.max(...ys) + pad - y });
  });
  return boxes;
}

/** Short excerpt around a match for the review list. */
export function snippet(text: string, match: TextMatch, context = 24): string {
  const before = text.slice(Math.max(0, match.start - context), match.start).replace(/\s+/g, ' ');
  const after = text.slice(match.end, match.end + context).replace(/\s+/g, ' ');
  return `${match.start > context ? '…' : ''}${before}[${match.value}]${after}${match.end + context < text.length ? '…' : ''}`;
}
