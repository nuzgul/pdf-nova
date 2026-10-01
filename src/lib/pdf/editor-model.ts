/**
 * Edit PDF object model. Pure — shared by the editor UI (preview) and the
 * export task (pdf-lib), and unit tested.
 *
 * Coordinates are *visual page points* with a top-left origin (y grows down),
 * i.e. what the reader sees at 100% zoom, independent of the page's /Rotate.
 * The export maps them onto the page's user space (see edit.ts).
 */

export type FontFamily = 'Helvetica' | 'Times' | 'Courier';
export type TextAlign = 'left' | 'center' | 'right';

interface Base {
  id: string;
  /** 0-based page index. */
  page: number;
  /** Clockwise rotation in degrees around the object's centre (text, image, shapes). */
  rotation?: number;
  opacity?: number;
}

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface EmbeddedFont {
  id: string;
  name: string;
  bytes: Uint8Array;
  subset: boolean;
  bold: boolean;
  italic: boolean;
  library?: boolean;
}

export interface TextObject extends Base, Box {
  type: 'text';
  text: string;
  font: FontFamily;
  size: number;
  color: string;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  align: TextAlign;
  letterSpacing?: number;
  lineHeight?: number;
  embeddedFont?: EmbeddedFont;
  sourceFont?: string;
  styleWarning?: string;
}

export interface ImageObject extends Base, Box {
  type: 'image';
  bytes: Uint8Array;
  mime: 'image/png' | 'image/jpeg';
  /** Signatures are images too; the flag only changes labels in the UI. */
  role?: 'image' | 'signature';
}

export interface ShapeObject extends Base, Box {
  type: 'rect' | 'ellipse';
  stroke: string | null;
  fill: string | null;
  strokeWidth: number;
  opacity: number;
}

export interface LineObject extends Base {
  type: 'line';
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  stroke: string;
  strokeWidth: number;
  arrow: boolean;
}

export interface InkObject extends Base, Box {
  type: 'ink';
  /** Strokes in page points (absolute). */
  strokes: { x: number; y: number }[][];
  stroke: string;
  strokeWidth: number;
}

/** Visual cover only — the content underneath stays in the file (not a redaction). */
export interface WhiteoutObject extends Base, Box {
  type: 'whiteout';
  color: string;
}

export interface HighlightObject extends Base, Box {
  type: 'highlight';
  color: string;
}

export type LinkTarget =
  | { kind: 'url'; url: string }
  | { kind: 'email'; email: string }
  | { kind: 'phone'; phone: string }
  | { kind: 'page'; page: number };

export interface LinkObject extends Base, Box {
  type: 'link';
  target: LinkTarget;
}

export interface NoteObject extends Base {
  type: 'note';
  x: number;
  y: number;
  text: string;
  color: string;
}

export type EditorObject =
  | TextObject
  | ImageObject
  | ShapeObject
  | LineObject
  | InkObject
  | WhiteoutObject
  | HighlightObject
  | LinkObject
  | NoteObject;

export type EditorObjectType = EditorObject['type'];

// ---------------------------------------------------------------------------
// Text layout — identical line breaks in preview and export
// ---------------------------------------------------------------------------

/** Line height as a multiple of the font size. */
export const LINE_HEIGHT = 1.25;
/** Baseline position within a line, from the line's top, as a multiple of font size. */
export const BASELINE = 1.0;
/** Inner padding of a text box, in points. */
export const TEXT_PADDING = 2;

export type MeasureText = (text: string, size: number) => number;

/**
 * Greedy word wrap using the given measure (pdf-lib font metrics), so the
 * editor preview and the exported PDF break lines at the same places.
 * Explicit newlines are kept; words longer than the width are split.
 */
export function wrapText(text: string, width: number, size: number, measure: MeasureText): string[] {
  const max = Math.max(width - TEXT_PADDING * 2, size);
  const lines: string[] = [];
  for (const paragraph of text.split('\n')) {
    const words = paragraph.split(/(\s+)/).filter((w) => w.length > 0);
    let line = '';
    for (const word of words) {
      const candidate = line + word;
      if (measure(candidate.trimEnd(), size) <= max || line === '') {
        if (line === '' && measure(word, size) > max && !/^\s+$/.test(word)) {
          // Split an over-long word character by character.
          let chunk = '';
          for (const ch of word) {
            if (chunk && measure(chunk + ch, size) > max) {
              lines.push(chunk);
              chunk = ch;
            } else chunk += ch;
          }
          line = chunk;
        } else line = candidate;
      } else {
        lines.push(line.trimEnd());
        line = /^\s+$/.test(word) ? '' : word;
      }
    }
    lines.push(line.trimEnd());
  }
  return lines;
}

/** Height a text box needs for its wrapped lines. */
export function textHeight(lineCount: number, size: number, lineHeight = LINE_HEIGHT): number {
  return Math.max(1, lineCount) * size * lineHeight + TEXT_PADDING * 2;
}

// ---------------------------------------------------------------------------
// Colours and links
// ---------------------------------------------------------------------------

/** "#rrggbb" → 0–1 components. Invalid input falls back to black. */
export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return { r: 0, g: 0, b: 0 };
  const n = parseInt(m[1], 16);
  return { r: ((n >> 16) & 255) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255 };
}

/** Validates a link target; returns an error message or null. */
export function linkError(target: LinkTarget, pageCount: number): string | null {
  switch (target.kind) {
    case 'url': {
      try {
        const u = new URL(target.url);
        return u.protocol === 'https:' || u.protocol === 'http:'
          ? null
          : 'Use a web address starting with https://';
      } catch {
        return 'Enter a full web address, e.g. https://example.com';
      }
    }
    case 'email':
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(target.email) ? null : 'Enter a valid email address.';
    case 'phone':
      return /^\+?[0-9 ()-]{5,20}$/.test(target.phone) ? null : 'Enter a phone number (digits, spaces, +).';
    case 'page':
      return Number.isInteger(target.page) && target.page >= 1 && target.page <= pageCount
        ? null
        : `Choose a page between 1 and ${pageCount}.`;
  }
}

/** The URI written into the PDF for external links. */
export function linkUri(target: LinkTarget): string | null {
  switch (target.kind) {
    case 'url':
      return target.url;
    case 'email':
      return `mailto:${target.email}`;
    case 'phone':
      return `tel:${target.phone.replace(/[^\d+]/g, '')}`;
    default:
      return null;
  }
}

/** Bounding box of any object (visual, top-left origin), ignoring rotation. */
export function objectBox(o: EditorObject): Box {
  switch (o.type) {
    case 'line':
      return {
        x: Math.min(o.x1, o.x2),
        y: Math.min(o.y1, o.y2),
        w: Math.abs(o.x2 - o.x1),
        h: Math.abs(o.y2 - o.y1),
      };
    case 'note':
      return { x: o.x, y: o.y, w: 20, h: 20 };
    default:
      return { x: o.x, y: o.y, w: o.w, h: o.h };
  }
}

/** Bounding box of ink strokes. */
export function inkBounds(strokes: { x: number; y: number }[][], pad = 0): Box {
  const pts = strokes.flat();
  if (!pts.length) return { x: 0, y: 0, w: 0, h: 0 };
  const xs = pts.map((p) => p.x);
  const ys = pts.map((p) => p.y);
  const x = Math.min(...xs) - pad;
  const y = Math.min(...ys) - pad;
  return { x, y, w: Math.max(...xs) + pad - x, h: Math.max(...ys) + pad - y };
}

/** SVG path data for ink strokes (absolute page points). */
export function inkPath(strokes: { x: number; y: number }[][]): string {
  return strokes
    .filter((s) => s.length > 0)
    .map((s) =>
      s.length === 1
        ? `M${s[0].x} ${s[0].y} l0.01 0`
        : s.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(' '),
    )
    .join(' ');
}

/** Shared text metrics for SVG wrapping and PDF output. */
export function spacedMeasure(measure: MeasureText, spacing = 0): MeasureText {
  return (text, size) => measure(text, size) + Math.max(0, Array.from(text).length - 1) * spacing;
}
