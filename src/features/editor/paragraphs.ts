/**
 * Group existing page text into editable paragraphs. Pure — unit tested.
 * Coordinates are visual page points (top-left origin, y down).
 *
 * 1. Pieces on the same baseline that sit close together form a line, even
 *    when their styles differ (a bold word inside a sentence). Right-to-left
 *    lines join their pieces right to left, so the text is in reading order.
 *    Neighbouring table cells stay apart (separateCells), however narrow the gap.
 * 2. Consecutive lines with the same font, size, weight and colour that share
 *    a left edge, centre or right edge and follow each other at an even pitch
 *    form a paragraph. A list marker, or a short line ending a sentence,
 *    starts a new paragraph. Lines whose edges all line up are justified.
 * 3. Rotated text is grouped per angle in its own upright frame.
 */

import type { FontFamily, PdfFontRef, TextAlign, TextFill, TextOutline } from '@/lib/pdf/editor-model';

/** A piece of text in one style (from pdf.js text items, joined with the page's own text shows). */
export interface TextSegment {
  text: string;
  /** Left edge. */
  x: number;
  baseline: number;
  /** Width in points. */
  w: number;
  size: number;
  /** Standard PDF family used when no better font is available. */
  font: FontFamily;
  bold: boolean;
  italic: boolean;
  /** "#rrggbb" as the page renders it. */
  color: string;
  /** /BaseFont as written ("ABCDEE+Arial-BoldMT"). */
  sourceFont: string;
  /** Tc in points as the reader sees it (before Tz). */
  letterSpacing: number;
  styleWarning?: string;
  /** CSS weight 100–900; `bold` is weight >= 600. */
  weight?: number;
  /** Font name for people: "Arial Bold", "Calibri Light". */
  fontLabel?: string;
  /** The colour as written in the PDF (space and components). */
  fill?: TextFill;
  /** Fill alpha (ca). */
  alpha?: number;
  /** Outlined text (render modes 1 and 2). */
  outline?: TextOutline;
  /** Tw in points as the reader sees it (before Tz). */
  wordSpacing?: number;
  /** Horizontal scaling (Tz), percent. */
  hScale?: number;
  renderMode?: number;
  /** The PDF's own font resource for this text. */
  pdfFont?: PdfFontRef;
  /** Extra advance per character beyond Tc the original was laid out with (see text-runs.ts trackingOf). */
  tracking?: number;
  /** Reading direction of the piece (pdf.js item.dir). */
  dir?: 'ltr' | 'rtl';
  /** Clockwise baseline angle in degrees; 0 or absent = upright. x/baseline are page coordinates. */
  rotation?: number;
  /** Slant of the glyphs (synthetic italic): horizontal lean per unit of height, right positive. */
  skew?: number;
  /** Font ascent and descent as multiples of the size (descent negative), for the box. */
  ascent?: number;
  descent?: number;
}

interface ParagraphLine {
  text: string;
  x: number;
  baseline: number;
  w: number;
}

/** An editable block of existing text. */
export interface TextParagraph extends Omit<TextSegment, 'w'> {
  /** Lines joined with spaces (hyphenated line breaks re-joined). */
  text: string;
  /**
   * Box covering every line. Rotated paragraphs give the upright box whose rotation by `rotation`
   * about its centre covers the text (the editor's object convention), with lines in that frame.
   */
  y: number;
  w: number;
  h: number;
  /** First line's baseline (`baseline` from TextSegment). */
  align: TextAlign;
  /** Baseline-to-baseline distance ÷ size, for multi-line paragraphs. */
  lineHeight?: number;
  lines: ParagraphLine[];
  /** The block mixed styles; it is edited in its main style. */
  mixed: boolean;
  dir: 'ltr' | 'rtl';
  /** The PDF's other fonts in the paragraph's style (see TextObject.otherFonts). */
  otherFonts?: PdfFontRef[];
}

type Style = Omit<TextSegment, 'text' | 'x' | 'baseline' | 'w' | 'size'>;

interface Line extends ParagraphLine {
  size: number;
  style: Style;
  mixed: boolean;
  dir: 'ltr' | 'rtl';
  otherFonts: PdfFontRef[];
}

const LIST_MARKER = /^\s*([•●▪◦‣■□–-]|\(?\d{1,3}[.)]|\(?[a-z][.)])\s/i;
/** Default box when the font gives no usable ascent/descent. */
const ASCENT = 0.92;
const DESCENT = -0.26;

/** An amount, a date, a number with its unit or currency: what a column sets flush right. */
export const NUMERIC = /^[\s\d.,'’€$£¥%+\-−()/:]*\d[\s\d.,'’€$£¥%+\-−()/:]*[A-Za-z]{0,3}$/;
/** Text ending with a number that has its decimals: nothing more of that number can follow. */
const ENDS_DECIMAL = /\d[.,]\d+\)?\s?[%€$£¥]?$/;
/** Text starting with a number that has decimals ("5 017 300,000"). */
const STARTS_DECIMAL = /^[(+\-−€$£¥]*\s?\d[\d\s.'’,]*[.,]\d/;
/** Two numbers further apart than this (em) are two cells: a thousands separator is an ordinary space (0.25 em). */
const CELL_GAP = 0.3;

/** Whether `left` and `right`, `gap` em apart on one baseline, are two numbers of a table row and not one text. */
export const separateNumbers = (left: string, right: string, gap: number) =>
  gap > CELL_GAP && ENDS_DECIMAL.test(left.trim()) && STARTS_DECIMAL.test(right.trim());

/**
 * Neighbours on a row that are separate fields, so an edit of one must not move the other: two decimal numbers, or
 * pieces of one size set on baselines of their own (a report's cells sit a point apart) that a gap separates or that
 * are both decimal numbers ("7,250" touching "5 017 300,000"). A superscript is smaller, or touches its word.
 */
function separateCells(left: TextSegment, right: TextSegment): boolean {
  const size = Math.max(left.size, right.size);
  const gap = (right.x - (left.x + left.w)) / size;
  if (separateNumbers(left.text, right.text, gap)) return true;
  if (Math.abs(left.size - right.size) > 0.5 || Math.abs(left.baseline - right.baseline) <= size * 0.05)
    return false;
  return gap > 0.5 || separateNumbers(left.text, right.text, Infinity);
}

const fontKey = (name: string) => name.replace(/^[A-Z]{6}\+/, '').toLowerCase();
const weightOf = (s: Style) => s.weight ?? (s.bold ? 700 : 400);

function styleOf(s: TextSegment): Style {
  const style: Partial<TextSegment> = { ...s };
  delete style.text;
  delete style.x;
  delete style.baseline;
  delete style.w;
  delete style.size;
  return style as Style;
}

function sameStyle(a: Style, b: Style) {
  return (
    a.font === b.font &&
    fontKey(a.sourceFont) === fontKey(b.sourceFont) &&
    weightOf(a) === weightOf(b) &&
    a.bold === b.bold &&
    a.italic === b.italic &&
    a.color.toLowerCase() === b.color.toLowerCase() &&
    a.outline?.mode === b.outline?.mode &&
    (a.skew ?? 0) === (b.skew ?? 0) &&
    // Tc and Tz are type styles; Tw is not (justified lines stretch it line by line).
    Math.abs(a.letterSpacing - b.letterSpacing) <= 0.05 &&
    (a.hScale ?? 100) === (b.hScale ?? 100)
  );
}

/** Same-baseline pieces → lines (main style by character count). */
/** A space pdf.js reports as an item of its own (visual page points): a real space between its neighbours. */
export interface Blank {
  x: number;
  baseline: number;
  w: number;
}

const RTL_CHAR = /[֐-ࣿיִ-﷿ﹰ-﻿]/;

/** The pieces of a right-to-left line (left to right on the page) in reading order. */
function readingOrder(group: readonly TextSegment[]): TextSegment[] {
  const runs: TextSegment[][] = [];
  for (const s of group) {
    const ltr = (s.dir ?? 'ltr') === 'ltr' && !RTL_CHAR.test(s.text);
    const last = runs.at(-1);
    if (ltr && last && (last[0].dir ?? 'ltr') === 'ltr' && !RTL_CHAR.test(last[0].text)) last.push(s);
    else runs.push([s]);
  }
  return runs.reverse().flat();
}

function buildEditorLines(segments: TextSegment[], blanks: readonly Blank[] = []): Line[] {
  // Rows of pieces on one baseline (within the line tolerance below), each left to right: a letter in another
  // font or a superscript sits a little off the baseline, and sorting by baseline alone put it after the line.
  const rows: TextSegment[][] = [];
  for (const s of [...segments].filter((s) => s.text.trim()).sort((a, b) => a.baseline - b.baseline)) {
    const row = rows.at(-1);
    if (row && Math.abs(s.baseline - row[0].baseline) <= Math.max(s.size, row[0].size) * 0.3) row.push(s);
    else rows.push([s]);
  }
  const sorted = rows.flatMap((row) => row.sort((a, b) => a.x - b.x));
  const groups: TextSegment[][] = [];
  for (const s of sorted) {
    const group = groups.at(-1);
    const last = group?.at(-1);
    const size = Math.max(s.size, last?.size ?? 0);
    if (
      group &&
      last &&
      Math.abs(s.baseline - last.baseline) <= size * 0.3 &&
      s.x - (last.x + last.w) <= size * 1.5 &&
      s.x - (last.x + last.w) >= -size &&
      !separateCells(last, s)
    )
      group.push(s);
    else groups.push([s]);
  }
  return groups.map((group) => {
    const chars = (dir: 'ltr' | 'rtl') =>
      group.filter((s) => (s.dir ?? 'ltr') === dir).reduce((n, s) => n + s.text.trim().length, 0);
    const dir = chars('rtl') > chars('ltr') ? 'rtl' : 'ltr';
    // Reading order: right to left for RTL lines (pdf.js already orders the text inside each piece), except that
    // neighbouring left-to-right pieces (a number written in two fonts, "Nova" "Systems") read left to right.
    const order = dir === 'rtl' ? readingOrder(group) : group;
    let text = '';
    order.forEach((s, i) => {
      if (i) {
        const prev = order[i - 1];
        const [left, right] = s.x < prev.x ? [s, prev] : [prev, s];
        // A space glyph of its own between them counts even when it is narrow (Calibri's is 0.2 em).
        const spaced = blanks.some(
          (b) =>
            Math.abs(b.baseline - s.baseline) <= s.size * 0.3 &&
            b.x >= left.x + left.w - 0.5 &&
            b.x + b.w <= right.x + 0.5,
        );
        if (
          spaced ||
          right.x - (left.x + left.w) > s.size * 0.2 ||
          /\s$/.test(left.text) ||
          /^\s/.test(right.text)
        )
          text += ' ';
      }
      text += s.text.trim();
    });
    const main = [...group].sort((a, b) => b.text.trim().length - a.text.trim().length)[0];
    const x = Math.min(...group.map((s) => s.x));
    // Pieces in the main style but another font resource (a first letter in another subset).
    const otherFonts = group
      .filter(
        (s) =>
          s.pdfFont?.glyphs &&
          s.font === main.font &&
          s.bold === main.bold &&
          s.italic === main.italic &&
          weightOf(s) === weightOf(main),
      )
      .map((s) => s.pdfFont!);
    return {
      text: text.replace(/\s+/g, ' ').trim(),
      x,
      baseline: main.baseline,
      w: Math.max(...group.map((s) => s.x + s.w)) - x,
      size: main.size,
      style: styleOf(main),
      dir,
      otherFonts,
      mixed: group.some(
        (s) =>
          s.bold !== main.bold ||
          s.italic !== main.italic ||
          weightOf(s) !== weightOf(main) ||
          fontKey(s.sourceFont) !== fontKey(main.sourceFont) ||
          s.color.toLowerCase() !== main.color.toLowerCase() ||
          Math.abs(s.size - main.size) > 0.5,
      ),
    };
  });
}

interface Block {
  lines: Line[];
  align: TextAlign | null;
  pitch: number | null;
  closed: boolean;
}

const center = (l: ParagraphLine) => l.x + l.w / 2;

/**
 * The edge (or the centre) every one of `lines` shares with the first within `tol`. The side the text starts on
 * (left; right for right-to-left text) wins unless another fits clearly better: two centred lines of nearly the
 * same width also start nearly at the same place, and the lines after them tell which it is.
 */
function alignment(lines: readonly Line[], tol: number): TextAlign | null {
  const [first, ...rest] = lines;
  const off = {
    left: Math.max(...rest.map((l) => Math.abs(first.x - l.x))),
    center: Math.max(...rest.map((l) => Math.abs(center(first) - center(l)))),
    right: Math.max(...rest.map((l) => Math.abs(first.x + first.w - (l.x + l.w)))),
  };
  const fit = (['left', 'center', 'right'] as const).filter((k) => off[k] <= tol);
  if (!fit.length) return null;
  const start = first.dir === 'rtl' ? 'right' : 'left';
  const best = Math.min(...fit.map((k) => off[k]));
  if (fit.includes(start) && off[start] <= best + tol / 6) return start;
  return fit.reduce((a, b) => (off[b] < off[a] ? b : a));
}

function accepts(block: Block, line: Line): boolean {
  if (block.closed || LIST_MARKER.test(line.text)) return false;
  const last = block.lines.at(-1)!;
  const first = block.lines[0];
  if (!sameStyle(last.style, line.style) || Math.abs(last.size - line.size) > 0.5) return false;
  const gap = line.baseline - last.baseline;
  if (gap < line.size * 0.95 || gap > line.size * 1.8) return false;
  if (block.pitch !== null && Math.abs(gap - block.pitch) > line.size * 0.15) return false;
  // One edge or centre must hold for every line so far and this one: not the one the first two lines happened to
  // share (a centred heading whose first lines are about as wide was cut in two at its third line).
  const align = alignment([...block.lines, line], line.size * 0.6);
  // A name and the number under it that only happen to end at the same place are two cells.
  if (
    block.lines.length === 1 &&
    align === 'right' &&
    line.dir === 'ltr' &&
    NUMERIC.test(first.text) !== NUMERIC.test(line.text)
  )
    return false;
  return align !== null;
}

/** Upright lines → paragraphs (see the module comment). */
function uprightParagraphs(segments: TextSegment[], blanks: readonly Blank[] = []): TextParagraph[] {
  const blocks: Block[] = [];
  for (const line of buildEditorLines(segments, blanks)) {
    let target: Block | undefined;
    // Columns interleave in y order: look at every open block, nearest first.
    for (let i = blocks.length - 1; i >= 0; i--) {
      if (accepts(blocks[i], line)) {
        target = blocks[i];
        break;
      }
    }
    if (!target) {
      blocks.push({ lines: [line], align: null, pitch: null, closed: false });
      continue;
    }
    const prev = target.lines.at(-1)!;
    if (target.lines.length === 1) target.pitch = line.baseline - prev.baseline;
    target.lines.push(line);
    target.align = alignment(target.lines, line.size * 0.6) ?? 'left';
    // A clearly short line that ends a sentence closes the paragraph (on its starting side).
    const widest = Math.max(...target.lines.map((l) => l.w));
    const start = target.lines[0].dir === 'rtl' ? 'right' : 'left';
    if (target.align === start && /[.!?:؟]$/.test(line.text) && line.w < widest * 0.8) target.closed = true;
  }
  return blocks.map(paragraphOf);
}

/**
 * Justified: every line but the last reaches both edges. Word spacing (Tw) on those lines is
 * strong evidence; without it, at least two such lines must agree closely so a ragged
 * paragraph is not mistaken for a justified one.
 */
function isJustified(block: Block): boolean {
  const { lines } = block;
  if (lines.length < 2 || (block.align !== 'left' && block.align !== 'right')) return false;
  const body = lines.slice(0, -1);
  const size = lines[0].size;
  const stretched = body.some((l) => (l.style.wordSpacing ?? 0) > 0.01);
  if (!stretched && body.length < 2) return false;
  const tol = size * (stretched ? 0.6 : 0.15);
  const left = Math.min(...lines.map((l) => l.x));
  const right = Math.max(...lines.map((l) => l.x + l.w));
  return body.every((l) => Math.abs(l.x - left) <= tol && Math.abs(l.x + l.w - right) <= tol);
}

/** Whether a font's ascent/descent (multiples of size, descent negative) are plausible for a text box. */
export function saneMetrics(ascent?: number, descent?: number): boolean {
  return (
    ascent !== undefined &&
    descent !== undefined &&
    ascent >= 0.5 &&
    ascent <= 1.5 &&
    descent <= -0.05 &&
    descent >= -0.8
  );
}

/**
 * Usable font ascent/descent, else the defaults. Very tall line metrics (Arabic Naskh fonts reserve room
 * for stacked marks) are capped so the box, and the cover drawn from it, does not reach into the
 * neighbouring lines.
 */
function verticalMetrics({ ascent, descent }: Style): [number, number] {
  return saneMetrics(ascent, descent)
    ? [Math.min(ascent!, 1.1), Math.max(descent!, -0.45)]
    : [ASCENT, DESCENT];
}

function paragraphOf(block: Block): TextParagraph {
  const { lines } = block;
  const first = lines[0];
  const last = lines.at(-1)!;
  let text = '';
  for (const line of lines) {
    if (!text) text = line.text;
    else if (/\p{L}-$/u.test(text) && /^\p{Ll}/u.test(line.text)) text = text.slice(0, -1) + line.text;
    else text += ` ${line.text}`;
  }
  const x = Math.min(...lines.map((l) => l.x));
  const right = Math.max(...lines.map((l) => l.x + l.w));
  const [ascent, descent] = verticalMetrics(first.style);
  const justified = isJustified(block);
  return {
    ...first.style,
    // Justification stretches word spacing per line: it is layout, not the paragraph's style.
    ...(justified ? { wordSpacing: 0 } : {}),
    text,
    x,
    y: first.baseline - first.size * ascent,
    w: right - x,
    h: last.baseline - first.baseline + first.size * (ascent - descent),
    baseline: first.baseline,
    size: first.size,
    align: justified ? 'justify' : (block.align ?? (first.dir === 'rtl' ? 'right' : 'left')),
    dir: first.dir,
    lineHeight: lines.length > 1 ? (block.pitch ?? first.size * 1.25) / first.size : undefined,
    lines: lines.map(({ text, x, baseline, w }) => ({ text, x, baseline, w })),
    mixed: lines.some((l) => l.mixed),
    ...otherFontsOf(first.style.pdfFont, lines),
  };
}

/** The paragraph's fonts in its style other than its own font, each once. */
function otherFontsOf(own: PdfFontRef | undefined, lines: Line[]): Pick<TextParagraph, 'otherFonts'> {
  const seen = new Set([own?.descriptorId]);
  const otherFonts = lines
    .flatMap((l) => l.otherFonts)
    .filter((f) => !seen.has(f.descriptorId) && !!seen.add(f.descriptorId));
  return otherFonts.length ? { otherFonts } : {};
}

/** Rotate a point clockwise (y down) by `deg` about the page origin. */
function rotate(x: number, y: number, deg: number): [number, number] {
  const t = (deg * Math.PI) / 180;
  const [c, s] = [Math.cos(t), Math.sin(t)];
  return [x * c - y * s, x * s + y * c];
}

/** Paragraphs of text rotated by `deg`: laid out upright in a rotated frame, then mapped back. */
function rotatedParagraphs(segments: TextSegment[], deg: number): TextParagraph[] {
  const upright = segments.map((s) => {
    const [x, baseline] = rotate(s.x, s.baseline, -deg);
    return { ...s, x, baseline };
  });
  return uprightParagraphs(upright).map((p) => {
    // The upright box's centre, mapped back to the page, is the centre the editor rotates about.
    const [cx, cy] = [p.x + p.w / 2, p.y + p.h / 2];
    const [px, py] = rotate(cx, cy, deg);
    const [dx, dy] = [px - cx, py - cy];
    return {
      ...p,
      rotation: deg,
      x: p.x + dx,
      y: p.y + dy,
      baseline: p.baseline + dy,
      lines: p.lines.map((l) => ({ ...l, x: l.x + dx, baseline: l.baseline + dy })),
    };
  });
}

/** Segments → paragraphs, upright text first, then each rotation (rounded to whole degrees). */
export function toParagraphs(segments: TextSegment[], blanks: readonly Blank[] = []): TextParagraph[] {
  const buckets = new Map<number, TextSegment[]>();
  for (const s of segments) {
    const deg = (((Math.round(s.rotation ?? 0) % 360) + 360) % 360) % 360;
    if (!buckets.has(deg)) buckets.set(deg, []);
    buckets.get(deg)!.push(s);
  }
  return [...buckets]
    .sort((a, b) => a[0] - b[0])
    .flatMap(([deg, group]) =>
      deg === 0 ? uprightParagraphs(group, blanks) : rotatedParagraphs(group, deg),
    );
}
