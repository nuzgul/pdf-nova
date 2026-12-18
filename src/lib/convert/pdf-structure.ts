/**
 * Reconstruct document structure (lines → paragraphs, headings, list items,
 * alignment) from positioned text runs. Pure — unit tested. Used by the local
 * PDF → Word converter. Coordinates: visual page points, top-left origin.
 */
import { logicalOrder, mostlyRtl } from '@/lib/pdf/text';

export interface TextPiece {
  str: string;
  /** Left edge of the run. */
  x: number;
  /** Baseline. */
  y: number;
  width: number;
  size: number;
  bold: boolean;
  italic: boolean;
  font: string;
  /** RRGGBB, when known. */
  color?: string;
}

interface Run {
  text: string;
  bold: boolean;
  italic: boolean;
  size: number;
  font: string;
  color?: string;
}

export interface Line {
  x0: number;
  x1: number;
  y: number;
  size: number;
  /** Mostly right-to-left letters (Arabic, Hebrew): the runs are in reading order, which runs right to left. */
  rtl: boolean;
  runs: Run[];
}

export type BlockKind = 'paragraph' | 'heading1' | 'heading2' | 'bullet';
type Align = 'left' | 'center' | 'right';

export interface Block {
  kind: BlockKind;
  align: Align;
  /** Top of the block (for ordering images between paragraphs). */
  top: number;
  x0: number;
  /** Right-to-left paragraph (see Line.rtl). */
  rtl: boolean;
  runs: Run[];
  /** Gap before the block, in points (paragraph spacing). */
  spaceBefore: number;
}

const BULLET = /^\s*[•●▪◦‣■□–-]\s+/;

function mergeRun(runs: Run[], next: Run) {
  const last = runs.at(-1);
  if (
    last &&
    last.bold === next.bold &&
    last.italic === next.italic &&
    Math.abs(last.size - next.size) < 0.5 &&
    last.font === next.font &&
    last.color === next.color
  ) {
    last.text += next.text;
  } else runs.push({ ...next });
}

const style = (p: TextPiece): Omit<Run, 'text'> => ({
  bold: p.bold,
  italic: p.italic,
  size: p.size,
  font: p.font,
  ...(p.color ? { color: p.color } : {}),
});

/**
 * Group runs into lines by baseline. A large horizontal gap (columns, table
 * cells) starts a separate line segment so unrelated text isn't glued together.
 * `splitGap` is that gap in ems.
 */
export function buildLines(pieces: TextPiece[], splitGap = 3): Line[] {
  // Whitespace-only runs are dropped: pdf.js emits them for wide gaps, and as text they would
  // bridge columns. Spaces between words come back from the gap test below.
  const sorted = pieces.filter((p) => p.str.trim().length > 0).sort((a, b) => a.y - b.y || a.x - b.x);
  const rows: TextPiece[][] = [];
  for (const p of sorted) {
    const row = rows.at(-1);
    if (row && Math.abs(row[0].y - p.y) < Math.max(row[0].size, p.size) * 0.35) row.push(p);
    else rows.push([p]);
  }
  const lines: Line[] = [];
  const visual: TextPiece[][] = []; // each line's pieces, left to right
  for (const row of rows) {
    row.sort((a, b) => a.x - b.x);
    let line: Line | null = null;
    let end = -Infinity;
    for (const p of row) {
      const gap = p.x - end;
      if (!line || gap > Math.max(p.size, line.size) * splitGap) {
        line = { x0: p.x, x1: p.x + p.width, y: p.y, size: p.size, rtl: false, runs: [] };
        lines.push(line);
        visual.push([]);
      } else if (gap > p.size * 0.18 && !visual.at(-1)!.at(-1)!.str.endsWith(' ') && !p.str.startsWith(' ')) {
        visual.at(-1)!.push({ ...p, str: ' ' });
      }
      visual.at(-1)!.push(p);
      line.x1 = Math.max(line.x1, p.x + p.width);
      line.size = Math.max(line.size, p.size);
      end = p.x + p.width;
    }
  }
  lines.forEach((l, i) => {
    l.rtl = mostlyRtl(visual[i].map((p) => p.str));
    for (const p of logicalOrder(visual[i], l.rtl)) mergeRun(l.runs, { ...style(p), text: p.str });
  });
  for (const l of lines) {
    for (const r of l.runs) r.text = r.text.replace(/\s+/g, ' ');
    if (l.runs[0]) l.runs[0].text = l.runs[0].text.trimStart();
    const last = l.runs.at(-1);
    if (last) last.text = last.text.trimEnd();
  }
  return lines.filter((l) => l.runs.some((r) => r.text.trim()));
}

const lineText = (l: Line) => l.runs.map((r) => r.text).join('');

/** Median font size weighted by characters — the body text size. */
export function bodySize(lines: Line[]): number {
  const sizes: number[] = [];
  for (const l of lines)
    for (const r of l.runs) for (let i = 0; i < Math.min(r.text.length, 200); i++) sizes.push(r.size);
  if (!sizes.length) return 11;
  sizes.sort((a, b) => a - b);
  return sizes[Math.floor(sizes.length / 2)];
}

function alignmentOf(line: Line, pageWidth: number): Align {
  const width = line.x1 - line.x0;
  const center = (line.x0 + line.x1) / 2;
  if (
    width < pageWidth * 0.75 &&
    Math.abs(center - pageWidth / 2) < pageWidth * 0.04 &&
    line.x0 > pageWidth * 0.15
  )
    return 'center';
  // Right-to-left text starts at the right edge: ragged or justified, its lines are right-aligned.
  if (line.rtl) return 'right';
  if (width < pageWidth * 0.6 && pageWidth - line.x1 < pageWidth * 0.12 && line.x0 > pageWidth * 0.45)
    return 'right';
  return 'left';
}

/** Group lines into paragraphs, headings and list items. */
export function buildBlocks(lines: Line[], pageWidth: number, body = bodySize(lines)): Block[] {
  const blocks: Block[] = [];
  let current:
    (Block & { lastY: number; lastX0: number; lastX1: number; lineCount: number; size: number }) | null =
    null;
  let prevBottom = 0;

  const kindOf = (l: Line): BlockKind => {
    if (BULLET.test(lineText(l))) return 'bullet';
    if (l.size >= body * 1.35 && lineText(l).length < 140) return 'heading1';
    if (
      l.size >= body * 1.12 &&
      lineText(l).length < 140 &&
      l.runs.every((r) => r.bold || r.size >= body * 1.12)
    )
      return 'heading2';
    return 'paragraph';
  };

  for (const l of lines) {
    const kind = kindOf(l);
    const align = alignmentOf(l, pageWidth);
    const gap = current ? l.y - current.lastY : Infinity;
    const text = lineText(l);
    const continues =
      current !== null &&
      kind === 'paragraph' &&
      (current.kind === 'paragraph' || current.kind === 'bullet') &&
      Math.abs(l.size - current.size) < body * 0.12 &&
      gap > 0 &&
      gap <= Math.max(l.size, current.size) * 1.65 &&
      l.rtl === current.rtl &&
      // Lines of a paragraph share their starting edge: the left one, or the right one for right-to-left text.
      (l.rtl ? Math.abs(l.x1 - current.lastX1) : Math.abs(l.x0 - current.x0)) < l.size * 2.5 &&
      align === current.align &&
      // A short previous line ending a sentence closes the paragraph.
      !(
        (current.rtl
          ? pageWidth - current.lastX0 < pageWidth * 0.55 + (pageWidth - current.lastX1) * 0.3
          : current.lastX1 < pageWidth * 0.55 + current.x0 * 0.3) &&
        /[.!?:؟]$/.test(current.runs.at(-1)?.text ?? '')
      );

    if (continues && current) {
      const last = current.runs.at(-1)!;
      if (/[A-Za-zÀ-ÿ]-$/.test(last.text) && /^[a-zà-ÿ]/.test(text)) last.text = last.text.slice(0, -1);
      else mergeRun(current.runs, { ...l.runs[0], text: ' ' });
      for (const r of l.runs) mergeRun(current.runs, r);
      current.lastY = l.y;
      current.lastX0 = l.x0;
      current.lastX1 = l.x1;
      current.lineCount++;
      continue;
    }
    if (current) blocks.push(strip(current));
    const top = l.y - l.size;
    const runs = l.runs.map((r) => ({ ...r }));
    if (kind === 'bullet' && runs[0]) runs[0].text = runs[0].text.replace(BULLET, '');
    current = {
      kind,
      align,
      top,
      x0: l.x0,
      rtl: l.rtl,
      runs,
      spaceBefore: Math.max(0, top - prevBottom),
      lastY: l.y,
      lastX0: l.x0,
      lastX1: l.x1,
      lineCount: 1,
      size: l.size,
    };
    prevBottom = l.y + l.size * 0.25;
  }
  if (current) blocks.push(strip(current));
  return blocks;
}

function strip(b: Block): Block {
  const { kind, align, top, x0, rtl, runs, spaceBefore } = b;
  return { kind, align, top, x0, rtl, runs, spaceBefore };
}

/**
 * Size, direction and slant of a text run from its transform (pdf.js text
 * item matrix combined with the viewport). The size is the height
 * perpendicular to the baseline, so slanted (synthetic italic) and
 * horizontally scaled text keeps its real size.
 */
export function runGeometry(m: readonly number[]): { size: number; angle: number; oblique: boolean } {
  const along = Math.hypot(m[0], m[1]);
  const up = Math.hypot(m[2], m[3]);
  if (!along || !up) return { size: up || along, angle: 0, oblique: false };
  const size = Math.abs(m[0] * m[3] - m[1] * m[2]) / along;
  const shear = Math.abs(m[0] * m[2] + m[1] * m[3]) / (along * up);
  return { size, angle: (Math.atan2(m[1], m[0]) * 180) / Math.PI, oblique: shear > 0.1 };
}

/** Generic family of a PDF font from pdf.js's style family and its real name. */
export function fontClass(family: string | undefined, name: string): 'serif' | 'sans' | 'mono' {
  const s = `${family ?? ''} ${name}`.toLowerCase();
  if (/mono|courier/.test(s)) return 'mono';
  if (/serif|times|georgia|garamond|roman|cambria/.test(s) && !/sans/.test(s)) return 'serif';
  return 'sans';
}

/** "ABCDEF+Arial-BoldMT" → "Arial". Empty/opaque names fall back by class. */
export function cleanFontName(name: string, fallback: 'serif' | 'sans' | 'mono'): string {
  const base = name
    .replace(/^[A-Z]{6}\+/, '')
    .split(/[-,]/)[0]
    .replace(/(PSMT|MT|PS|Std|Pro)$/, '');
  if (/^[A-Za-z][A-Za-z ]{2,}$/.test(base) && !/^g_d\d|^f\d+$/i.test(base))
    return base.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^Deja Vu\b/, 'DejaVu');
  return fallback === 'serif' ? 'Times New Roman' : fallback === 'mono' ? 'Courier New' : 'Arial';
}
