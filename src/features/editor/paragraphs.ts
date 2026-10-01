/**
 * Group existing page text into editable paragraphs. Pure — unit tested.
 * Coordinates are visual page points (top-left origin, y down).
 *
 * 1. Pieces on the same baseline that sit close together form a line, even
 *    when their styles differ (a bold word inside a sentence).
 * 2. Consecutive lines with the same font, size, weight and colour that share
 *    a left edge, centre or right edge and follow each other at an even pitch
 *    form a paragraph. A list marker, or a short line ending a sentence,
 *    starts a new paragraph.
 */

import type { FontFamily, TextAlign } from '@/lib/pdf/editor-model';

/** A piece of text in one style (from pdf.js text items). */
export interface TextSegment {
  text: string;
  /** Left edge. */
  x: number;
  baseline: number;
  /** Width in points. */
  w: number;
  size: number;
  font: FontFamily;
  bold: boolean;
  italic: boolean;
  color: string;
  sourceFont: string;
  letterSpacing: number;
  styleWarning?: string;
}

export interface ParagraphLine {
  text: string;
  x: number;
  baseline: number;
  w: number;
}

/** An editable block of existing text. */
export interface TextParagraph extends Omit<TextSegment, 'w'> {
  /** Lines joined with spaces (hyphenated line breaks re-joined). */
  text: string;
  /** Box covering every line. */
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
}

interface Line extends ParagraphLine {
  size: number;
  style: Omit<TextSegment, 'text' | 'x' | 'baseline' | 'w' | 'size'>;
  mixed: boolean;
}

const LIST_MARKER = /^\s*([•●▪◦‣■□–-]|\(?\d{1,3}[.)]|\(?[a-z][.)])\s/i;

function sameStyle(a: Line['style'], b: Line['style']) {
  return (
    a.font === b.font &&
    a.bold === b.bold &&
    a.italic === b.italic &&
    a.color.toLowerCase() === b.color.toLowerCase()
  );
}

/** Same-baseline pieces → lines (main style by character count). */
export function buildEditorLines(segments: TextSegment[]): Line[] {
  const sorted = [...segments]
    .filter((s) => s.text.trim())
    .sort((a, b) => a.baseline - b.baseline || a.x - b.x);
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
      s.x - (last.x + last.w) >= -size
    )
      group.push(s);
    else groups.push([s]);
  }
  return groups.map((group) => {
    let text = '';
    let end = -Infinity;
    const weight = new Map<TextSegment, number>();
    for (const s of group) {
      if (text && s.x - end > s.size * 0.2 && !text.endsWith(' ') && !s.text.startsWith(' ')) text += ' ';
      text += s.text;
      end = s.x + s.w;
      weight.set(s, s.text.trim().length);
    }
    const main = [...weight.entries()].sort((a, b) => b[1] - a[1])[0][0];
    const x = Math.min(...group.map((s) => s.x));
    return {
      text: text.replace(/\s+/g, ' ').trim(),
      x,
      baseline: main.baseline,
      w: Math.max(...group.map((s) => s.x + s.w)) - x,
      size: main.size,
      style: {
        font: main.font,
        bold: main.bold,
        italic: main.italic,
        color: main.color,
        sourceFont: main.sourceFont,
        letterSpacing: main.letterSpacing,
        styleWarning: main.styleWarning,
      },
      mixed: group.some(
        (s) =>
          s.bold !== main.bold ||
          s.italic !== main.italic ||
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

function alignment(a: Line, b: Line, tol: number): TextAlign | null {
  if (Math.abs(a.x - b.x) <= tol) return 'left';
  if (Math.abs(center(a) - center(b)) <= tol) return 'center';
  if (Math.abs(a.x + a.w - (b.x + b.w)) <= tol) return 'right';
  return null;
}

function accepts(block: Block, line: Line): boolean {
  if (block.closed || LIST_MARKER.test(line.text)) return false;
  const last = block.lines.at(-1)!;
  const first = block.lines[0];
  if (!sameStyle(last.style, line.style) || Math.abs(last.size - line.size) > 0.5) return false;
  const gap = line.baseline - last.baseline;
  if (gap < line.size * 0.95 || gap > line.size * 1.8) return false;
  if (block.pitch !== null && Math.abs(gap - block.pitch) > line.size * 0.15) return false;
  const tol = line.size * 0.6;
  if (block.align === null) return alignment(first, line, tol) !== null;
  if (block.align === 'left') return Math.abs(first.x - line.x) <= tol;
  if (block.align === 'center') return Math.abs(center(first) - center(line)) <= tol;
  return Math.abs(first.x + first.w - (line.x + line.w)) <= tol;
}

/** Lines → paragraphs (see the module comment). */
export function toParagraphs(segments: TextSegment[]): TextParagraph[] {
  const blocks: Block[] = [];
  for (const line of buildEditorLines(segments)) {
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
    if (target.lines.length === 1) {
      target.align = alignment(target.lines[0], line, line.size * 0.6) ?? 'left';
      target.pitch = line.baseline - prev.baseline;
    }
    target.lines.push(line);
    // A clearly short line that ends a sentence closes the paragraph.
    const widest = Math.max(...target.lines.map((l) => l.w));
    if (target.align === 'left' && /[.!?:]$/.test(line.text) && line.w < widest * 0.8) target.closed = true;
  }
  return blocks.map(paragraphOf);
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
  const y = first.baseline - first.size * 0.92;
  return {
    ...first.style,
    text,
    x,
    y,
    w: right - x,
    h: last.baseline - first.baseline + first.size * 1.18,
    baseline: first.baseline,
    size: first.size,
    align: block.align ?? 'left',
    lineHeight: lines.length > 1 ? (block.pitch ?? first.size * 1.25) / first.size : undefined,
    lines: lines.map(({ text, x, baseline, w }) => ({ text, x, baseline, w })),
    mixed: lines.some((l) => l.mixed),
  };
}
