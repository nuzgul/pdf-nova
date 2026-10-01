/**
 * Lay out PDF text as PowerPoint text boxes. Pure — unit tested. Used by
 * PDF → PowerPoint. Coordinates are visual page points (top-left origin, y down).
 *
 * Lines that share a left edge, centre or right edge and follow each other at
 * an even line pitch become one text box (one paragraph per line, so the
 * original line breaks are kept). Everything else is its own box.
 */

import type { Line } from './pdf-structure';
import type { TextBoxSpec } from './pptx';

export type Align = 'left' | 'center' | 'right';

export interface TextBlock {
  lines: Line[];
  align: Align;
  /** Baseline-to-baseline distance of a multi-line block. */
  pitch?: number;
}

/** Where a page sits on its slide: slide = offset + page × scale. */
export interface Placement {
  scale: number;
  dx: number;
  dy: number;
}

/** Typical descent in ems. With exact line spacing the first baseline sits about one pitch minus this below the box top. */
const DESCENT = 0.21;
const SINGLE_PITCH = 1.2;

/** PDF base-14 and common PostScript names → fonts Office installs. */
export function officeFont(name: string): string {
  const n = name.toLowerCase().replace(/\s+/g, '');
  if (/^(helvetica|arial|liberationsans|nimbussans)/.test(n)) return 'Arial';
  if (/^(times|liberationserif|nimbusroman)/.test(n)) return 'Times New Roman';
  if (/^(courier|liberationmono|nimbusmono)/.test(n)) return 'Courier New';
  // Metric-compatible stand-ins that LibreOffice embeds for Office fonts.
  if (/^carlito/.test(n)) return 'Calibri';
  if (/^caladea/.test(n)) return 'Cambria';
  // Bitstream Vera / DejaVu Sans are closest in width to Verdana.
  if (/^(dejavusans|bitstreamverasans)$/.test(n)) return 'Verdana';
  return name;
}

const center = (l: Line) => (l.x0 + l.x1) / 2;

function alignmentBetween(a: Line, b: Line, tol: number): Align | null {
  if (Math.abs(a.x0 - b.x0) <= tol) return 'left';
  if (Math.abs(center(a) - center(b)) <= tol) return 'center';
  if (Math.abs(a.x1 - b.x1) <= tol) return 'right';
  return null;
}

function fits(block: TextBlock, line: Line): boolean {
  const last = block.lines.at(-1)!;
  const size = Math.max(line.size, last.size);
  if (Math.abs(line.size - last.size) > size * 0.12) return false;
  const gap = line.y - last.y;
  if (gap < size * 1.0 || gap > size * 1.75) return false;
  if (block.pitch !== undefined && Math.abs(gap - block.pitch) > size * 0.12) return false;
  const tol = size * 0.5;
  const first = block.lines[0];
  if (block.lines.length === 1) return alignmentBetween(first, line, tol) !== null;
  if (block.align === 'left') return Math.abs(first.x0 - line.x0) <= tol;
  if (block.align === 'center') return Math.abs(center(first) - center(line)) <= tol;
  return Math.abs(first.x1 - line.x1) <= tol;
}

/** Group lines into text blocks (see the module comment). */
export function groupLines(lines: Line[]): TextBlock[] {
  const blocks: TextBlock[] = [];
  const sorted = [...lines].sort((a, b) => a.y - b.y || a.x0 - b.x0);
  for (const line of sorted) {
    // Columns interleave in y order, so look at every block that ended just above.
    let target: TextBlock | undefined;
    for (let i = blocks.length - 1; i >= 0; i--) {
      if (fits(blocks[i], line)) {
        target = blocks[i];
        break;
      }
    }
    if (!target) {
      blocks.push({ lines: [line], align: 'left' });
      continue;
    }
    if (target.lines.length === 1) {
      const size = Math.max(line.size, target.lines[0].size);
      target.align = alignmentBetween(target.lines[0], line, size * 0.5) ?? 'left';
      target.pitch = line.y - target.lines[0].y;
    }
    target.lines.push(line);
  }
  return blocks;
}

/** A text box for a block, positioned on the slide. */
export function textBoxFor(block: TextBlock, at: Placement): TextBoxSpec {
  const { lines, align } = block;
  const first = lines[0];
  const size = Math.max(...lines.map((l) => l.size));
  const pitch = block.pitch ?? first.size * SINGLE_PITCH;
  const x0 = Math.min(...lines.map((l) => l.x0));
  const x1 = Math.max(...lines.map((l) => l.x1));
  // Room for a substitute font that runs slightly wider.
  const slack = (x1 - x0) * 0.04 + size * 0.5;
  const left = align === 'center' ? x0 - slack / 2 : align === 'right' ? x0 - slack : x0;
  const top = first.y - (pitch - DESCENT * first.size);
  return {
    x: at.dx + left * at.scale,
    y: at.dy + top * at.scale,
    width: (x1 - x0 + slack) * at.scale,
    height: pitch * lines.length * at.scale,
    align,
    lineSpacing: pitch * at.scale,
    lines: lines.map((l) =>
      l.runs.map((r) => ({
        text: r.text,
        size: r.size * at.scale,
        bold: r.bold,
        italic: r.italic,
        font: officeFont(r.font),
        color: r.color,
      })),
    ),
  };
}

export interface RotatedText {
  text: string;
  /** Baseline start. */
  x: number;
  y: number;
  /** Advance along the baseline. */
  width: number;
  size: number;
  /** Degrees, clockwise on the page. */
  angle: number;
  bold: boolean;
  italic: boolean;
  font: string;
  color?: string;
}

/** A single rotated run (axis labels, side notes) as a rotated text box. */
export function rotatedTextBox(t: RotatedText, at: Placement): TextBoxSpec {
  const pitch = t.size * SINGLE_PITCH;
  const w = t.width + t.size * 0.5;
  const h = pitch;
  // Baseline start relative to the box centre, before rotation.
  const vx = -w / 2;
  const vy = pitch - DESCENT * t.size - h / 2;
  const rad = (t.angle * Math.PI) / 180;
  const cx = t.x - (vx * Math.cos(rad) - vy * Math.sin(rad));
  const cy = t.y - (vx * Math.sin(rad) + vy * Math.cos(rad));
  return {
    x: at.dx + (cx - w / 2) * at.scale,
    y: at.dy + (cy - h / 2) * at.scale,
    width: w * at.scale,
    height: h * at.scale,
    rotation: t.angle,
    lineSpacing: pitch * at.scale,
    lines: [
      [
        {
          text: t.text,
          size: t.size * at.scale,
          bold: t.bold,
          italic: t.italic,
          font: officeFont(t.font),
          color: t.color,
        },
      ],
    ],
  };
}

const hex2 = (n: number) => Math.round(n).toString(16).padStart(2, '0').toUpperCase();
export const toHex = (r: number, g: number, b: number) => hex2(r) + hex2(g) + hex2(b);

export interface PixelBox {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/**
 * Colour of the text inside `box`: compares the page drawn with text (`full`)
 * and without it (`bare`) and averages the most-changed pixels (glyph cores,
 * not anti-aliased edges). Null when the text left no mark — invisible OCR
 * layers, or text hidden under a picture.
 */
export function inkColor(
  full: Uint8ClampedArray,
  bare: Uint8ClampedArray,
  width: number,
  height: number,
  box: PixelBox,
): string | null {
  const x0 = Math.max(0, Math.floor(box.x0));
  const y0 = Math.max(0, Math.floor(box.y0));
  const x1 = Math.min(width, Math.ceil(box.x1));
  const y1 = Math.min(height, Math.ceil(box.y1));
  let max = 0;
  const marked: [number, number][] = [];
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const i = (y * width + x) * 4;
      const d =
        Math.abs(full[i] - bare[i]) +
        Math.abs(full[i + 1] - bare[i + 1]) +
        Math.abs(full[i + 2] - bare[i + 2]);
      if (d > 40) {
        marked.push([i, d]);
        if (d > max) max = d;
      }
    }
  }
  if (marked.length < 2) return null;
  let r = 0;
  let g = 0;
  let b = 0;
  let n = 0;
  for (const [i, d] of marked) {
    if (d < max * 0.9) continue;
    r += full[i];
    g += full[i + 1];
    b += full[i + 2];
    n++;
  }
  return neutral(r / n, g / n, b / n);
}

/**
 * Anti-aliasing tints and lightens glyph pixels slightly; text is usually
 * pure black or a neutral grey, so near-neutral colours snap to grey and
 * near-black to black.
 */
function neutral(r: number, g: number, b: number): string {
  if (Math.max(r, g, b) - Math.min(r, g, b) > 16) return toHex(r, g, b);
  const v = (r + g + b) / 3;
  const grey = v <= 40 ? 0 : v >= 235 ? 255 : v;
  return toHex(grey, grey, grey);
}

/** The colour of an image that is a single flat colour (within a small tolerance), else null. */
export function uniformColor(data: Uint8ClampedArray, tolerance = 4): string | null {
  if (data.length < 4) return null;
  const [r, g, b] = [data[0], data[1], data[2]];
  for (let i = 4; i < data.length; i += 4) {
    if (
      Math.abs(data[i] - r) > tolerance ||
      Math.abs(data[i + 1] - g) > tolerance ||
      Math.abs(data[i + 2] - b) > tolerance
    )
      return null;
  }
  return toHex(r, g, b);
}
