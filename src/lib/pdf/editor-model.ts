/**
 * Edit PDF object model. Pure — shared by the editor UI (preview) and the
 * export task (pdf-lib), and unit tested.
 *
 * Coordinates are *visual page points* with a top-left origin (y grows down),
 * i.e. what the reader sees at 100% zoom, independent of the page's /Rotate.
 * The export maps them onto the page's user space (see edit.ts).
 */

import type { ErrorKey, ErrorParams } from '@/i18n/errors';
import type { ColorSpaceKind } from './content-stream';

export type FontFamily = 'Helvetica' | 'Times' | 'Courier';
export type TextAlign = 'left' | 'center' | 'right' | 'justify';
type TextDirection = 'ltr' | 'rtl' | 'auto';
/** How replacement text fits its box: shrink-to-fit, fixed size, grow, or wrap. */
export type TextOverflow = 'auto' | 'fit' | 'expand' | 'wrap';
/** exact: the PDF's own font; matched: a metric-compatible font; fallback: closest available. */
export type FontStatus = 'exact' | 'matched' | 'fallback';

/** A colour as written in the PDF, kept so an unchanged colour exports exactly. */
export interface TextFill {
  space: ColorSpaceKind;
  /** Components as written (0–1 for gray/rgb/cmyk). */
  comps: number[];
  /** Colour-space resource name for non-device spaces ("CS0"). */
  name?: string;
}

/**
 * Outlined text (render mode 1: stroke only, 2: fill and stroke): the stroke colour as the page renders it and as
 * written, and the line width in page points. Fake bold is often fill and stroke in the fill colour.
 */
export interface TextOutline {
  mode: 1 | 2;
  color: string;
  stroke?: TextFill;
  width: number;
}

/** How one piece of the original text is painted (TextSource fonts): its fill, and its outline if any. */
export interface TextPaint {
  color: string;
  fill?: TextFill;
  outline?: TextOutline;
}

/**
 * A lifted paragraph as it was on the page: its text (lines joined with spaces), each line's baseline, where each
 * character starts and where the line's last glyph ends (visual page points), and the style it was lifted with
 * (local-edit.ts styleKey). Present only when every line's glyphs were matched to its text.
 */
export interface TextSource {
  text: string;
  /** Per line, per character: where it starts and the original glyph ([font index, code], null for a gap). */
  lines: {
    text: string;
    baseline: number;
    xs: number[];
    end: number;
    glyphs: SourceGlyph[];
    /**
     * A line with right-to-left text: its characters as seen, left to right (bidi.ts visualLine). `xs` and `glyphs`
     * then go by this order, and an edit is worked out on it (local-edit.ts).
     */
    visual?: string;
  }[];
  /**
   * The fonts of those glyphs, as drawn (effective size, horizontal scaling, weight), with the PDF's name for each
   * and, for a font in another style than the text's, the look-alike face (Carlito Bold for Calibri Bold) that
   * letters its subset lacks are written in (local-edit.ts).
   */
  fonts: {
    ref: PdfFontRef;
    size: number;
    hScale: number;
    bold?: boolean;
    italic?: boolean;
    name?: string;
    standIn?: EmbeddedFont;
    /** How the glyphs in this font were painted (a blue word next to a red one keeps its colour). */
    paint?: TextPaint;
    /** Text rise (Ts) in page points, up: a superscript or subscript inside the line. */
    rise?: number;
    /** Character and word spacing (Tc, Tw) of those glyphs in page points, before horizontal scaling. */
    tc?: number;
    tw?: number;
    /**
     * Other fonts of the page in the same typeface and style (another subset of it), as entries of this list:
     * a letter this font lacks is written with the first of them that has it, before any look-alike face.
     */
    siblings?: number[];
  }[];
  style: string;
  /** How far right an edited line may grow (the next text on its rows, or the page margin), visual x. */
  limit: number;
  /** How far left a line that keeps its right edge or its centre may grow, visual x. */
  limitLeft?: number;
  /**
   * The edge a line keeps when an edit changes its width (local-edit.ts): its start (left, the default), its end
   * (right-aligned text, amounts in a column) or its centre (centred titles).
   */
  anchor?: LineAnchor;
  /**
   * A cell of a row whose cells nearly touch: the free space to the nearest text on its left and on its right
   * (points). A longer line then grows where that room is, as near to `anchor` as it allows (local-edit.ts).
   */
  room?: [number, number];
}

export type LineAnchor = 'start' | 'end' | 'center';

/**
 * How an edit of existing text is laid out. lock (the default): inside the original lines, nothing else moves, and
 * text too wide for its line is reported, never re-wrapped. reflow: the paragraph is laid out again (line breaks may
 * move), which the preview shows before saving.
 */
export type LayoutMode = 'lock' | 'reflow';

/**
 * An original glyph: [index into TextSource.fonts, character code, advance in visual points (Tc and Tz included)];
 * null for a space that is only a gap.
 */
export type SourceGlyph = readonly [number, number, number] | null;

export interface PdfFontRef {
  /** Key of the descriptor in the document's font registry. */
  descriptorId: string;
  /** Resource name ("F1") in the page or form resources given by path. */
  resourceName: string;
  /** Indirect reference of the font dictionary ("12 0 R"), null when direct. */
  objectRef: string | null;
  /** Form XObject names from the page down; [] = page resources. */
  path: string[];
  /** The original font's name for people ("Arial Bold"). */
  label?: string;
  /**
   * Characters new text can be written with in this font → [character code, advance at size 1].
   * Absent when the font cannot be reused (see pdf-fonts.ts reusableGlyphs).
   */
  glyphs?: Record<string, readonly [number, number]>;
  /**
   * CSS family of the face that draws this font's own glyphs for Unicode text (features/editor/pdf-face.ts), for
   * the preview and the typing box. Absent when there is none (the stand-in face is shown).
   */
  face?: string;
  /**
   * The name pdf.js reports for this font. It can differ from /BaseFont (a Type0 font is reported under its
   * descendant's name), so the saved PDF is checked against this one.
   */
  pdfjsName?: string;
}

/** Advance of a space, as a multiple of the size, in fonts that have no space glyph (it is written as a TJ gap). */
export const SPACE_GAP = 0.25;
const NOT_EXACT = /[֐-ࣿיִ-﷿ﹰ-﻿\p{M}]/u;

/**
 * Characters of `text` that cannot be written with a font's own codes: those it lacks, and right-to-left
 * or combining characters, which need shaping and reordering the original codes cannot express.
 * A missing space is fine for left-to-right text (it becomes a gap of SPACE_GAP).
 */
export function missingExactChars(text: string, has: (ch: string) => boolean): string[] {
  const rtl = NOT_EXACT.test(text);
  const missing = new Set<string>();
  for (const ch of text.replace(/\n/g, ''))
    if (NOT_EXACT.test(ch) || (!has(ch) && (ch !== ' ' || rtl))) missing.add(ch);
  return [...missing];
}

/**
 * Whether a replaced text keeps the PDF's own glyphs for the characters its font has, writing only the others
 * in its stand-in face: while its font status is tracked (not a font the user picked), the own font lacks some
 * characters, and no character needs shaping (right-to-left or combining text uses the stand-in throughout).
 */
export function mixesPdfFont(o: Pick<TextObject, 'fontStatus' | 'pdfFont' | 'text'>): boolean {
  return (
    (o.fontStatus === 'matched' || o.fontStatus === 'fallback') &&
    !!o.pdfFont?.glyphs &&
    !NOT_EXACT.test(o.text)
  );
}

/** The PDF's own fonts a replaced text can be written with: its font first, then the others of its style. */
export function ownFonts(o: Pick<TextObject, 'pdfFont' | 'otherFonts'>): PdfFontRef[] {
  return [o.pdfFont, ...(o.otherFonts ?? [])].filter((f): f is PdfFontRef => !!f?.glyphs);
}

/**
 * A line split where it changes font: each character goes to the first of the PDF's own fonts that has it
 * (`font`, an index into `has`), else to the stand-in face (-1). Without a stand-in (EXACT text), a space no font
 * has stays in the current piece, where it is written as a gap. Preview, measuring and export split alike.
 */
export function ownGlyphPieces(
  text: string,
  has: ((ch: string) => boolean)[],
  standIn = true,
): { font: number; text: string }[] {
  const pieces: { font: number; text: string }[] = [];
  for (const ch of text) {
    const last = pieces.at(-1);
    let font = has.findIndex((h) => h(ch));
    if (font < 0 && !standIn) font = last?.font ?? 0;
    if (last?.font === font) last.text += ch;
    else pieces.push({ font, text: ch });
  }
  return pieces;
}

/**
 * Where the original glyphs of a lifted paragraph are: its box and lines in visual page points (top-left
 * origin). A rotated paragraph's lines are upright in a frame turned by `rotation` (clockwise degrees) about
 * the box centre, the editor's object convention. See remove-text.ts.
 */
export interface RemovalTarget extends Box {
  rotation?: number;
  size: number;
  /** `cut`: exactly the glyphs whose centre is in [x, x + w] (a local edit keeps the glyphs around them). */
  lines: { x: number; baseline: number; w: number; cut?: boolean }[];
}

/** What happens to the original text a replacement stands for when the PDF is saved. */
export interface TextRemoval {
  /** content: the original glyphs are removed from the page content; cover: hidden under coverId only. */
  method: 'content' | 'cover';
  /** Why the original stays in the file under a cover, for the UI. */
  reason?: string;
  target?: RemovalTarget;
}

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

/** How a scanned page looks around a line, measured on its pixels (features/editor/scan-text.ts). */
export interface ScanLook {
  /** Pixels of the picture per page point. */
  ppp: number;
  /** Paper and ink of the line as "#rrggbb" (the ink as it is where the scan's blur does not thin it). */
  paper: string;
  ink: string;
  /** Blur of the picture's edges (Gaussian sigma, in its pixels) and the grain of its paper (sigma, 0–255). */
  blur: number;
  noise: number;
  /** How far the page's ink runs beyond the outlines of clean letters (printing, scanning), in its pixels. */
  spread?: number;
  /** How rough the edges of the line's letters are: the ink a pixel of an edge gains or loses at random (0–1). */
  rough?: number;
  /** A black-and-white picture (no greys). */
  bitonal?: boolean;
}

/** The scanned line a text replaces, word by word, in page points (see scan-look.ts scanPlan). */
export interface ScanSource extends ScanLook, Box {
  /** Baseline at `x`, and how much it drops per point to the right (a page scanned slightly turned). */
  baseline: number;
  slope: number;
  /**
   * `other`: the word is in the other weight than the text (a bold label in a regular line, or the reverse);
   * `tilt`: in the other slant (an italic term in an upright line, or the reverse).
   * `spread` and `wide`: the word's own ink where it differs from its line's (ScanLook.spread, and how much wider
   * its letters are than the line's): a page is not printed or scanned evenly, and a new word takes the look of
   * the word it replaces.
   */
  words: {
    text: string;
    x: number;
    w: number;
    other?: boolean;
    tilt?: boolean;
    spread?: number;
    wide?: number;
  }[];
  /** How much further the italic words of an upright line (`tilt`) lean than their look-alike face. */
  tiltSkew?: number;
  /** scanStyle() and the place of the text when it was opened: words left alone keep their own pixels while both hold. */
  style: string;
  at: { x: number; y: number };
}

export interface EmbeddedFont {
  id: string;
  name: string;
  bytes: Uint8Array;
  subset: boolean;
  bold: boolean;
  italic: boolean;
  library?: boolean;
  /** CSS weight of the face, when known (library faces). */
  weight?: number;
  /** A font installed on this device (device-fonts.ts), read locally for this session like an upload. */
  device?: boolean;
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
  /** CSS weight 100–900; `bold` stays in sync as weight >= 600 (see textWeight). */
  weight?: number;
  /** Tw in points. */
  wordSpacing?: number;
  /** Horizontal scaling in percent (Tz; 100 = normal). */
  hScale?: number;
  /** The original colour as written, when it was not changed. */
  fill?: TextFill;
  /** Outlined text (render modes 1 and 2), kept as it was. */
  outline?: TextOutline;
  /** Slanted glyphs (synthetic italic, a sheared text matrix): horizontal lean per unit of height, right positive. */
  skew?: number;
  /** The source PDF's font resource, when the text reuses it. */
  pdfFont?: PdfFontRef;
  /**
   * Other fonts of the original text in the same style (a first letter in another subset): characters pdfFont
   * lacks are written with these before any stand-in face (see ownFonts).
   */
  otherFonts?: PdfFontRef[];
  /** The original paragraph glyph by glyph, for edits that keep untouched glyphs in place (local-edit.ts). */
  source?: TextSource;
  /** Layout Lock (default) or Controlled Reflow, for a text with a `source`. */
  layoutMode?: LayoutMode;
  /**
   * A text typed in its original lines: each line's text as typed (joined by one space they are `text`). It says
   * which line a character typed where two lines meet belongs to; ignored once `text` is changed any other way
   * (local-edit.ts editedLines).
   */
  lineTexts?: string[];
  fontStatus?: FontStatus;
  /** Font name shown to the user ("Arial Bold", or the closest available font). */
  fontLabel?: string;
  overflow?: TextOverflow;
  dir?: TextDirection;
  /** The WhiteoutObject hiding the original text this object replaces. */
  coverId?: string;
  removal?: TextRemoval;
  /** The scanned line this text replaces: it is saved as pixels that look like the scan, not as text. */
  scan?: ScanSource;
}

/** Effective weight of a text object; objects without `weight` derive it from `bold`. */
export function textWeight(o: Pick<TextObject, 'weight' | 'bold'>): number {
  return o.weight ?? (o.bold ? 700 : 400);
}

/** One of the page's own image draws that an object stands for (page-images.ts PageImage.index). */
interface PdfImageRef {
  index: number;
  /** Where the file draws it: its box before the turn, and the turn. A picture still there is not written again. */
  frame: Box;
  rotation: number;
  /** Other pixels were put in its place: saved as that picture, where the old one was in the drawing order. */
  replaced?: boolean;
}

export interface ImageObject extends Base, Box {
  type: 'image';
  bytes: Uint8Array;
  mime: 'image/png' | 'image/jpeg';
  /** Signatures are images too; the flag only changes labels in the UI. */
  role?: 'image' | 'signature';
  /**
   * The cover of the picture this one was taken from: an area of a scanned page (WhiteoutObject.area), or an image
   * of the page (WhiteoutObject.pdfImage).
   */
  coverId?: string;
  /**
   * This object is an image of the page itself, taken off it: `bytes` only show it in the editor. Saving draws the
   * page's own image again at the object's box (page-images.ts changeImages), without re-compressing it.
   */
  pdfImage?: PdfImageRef;
}

/** One of the page's own shapes that an object stands for (page-shapes.ts PageShape), as the file draws it. */
export interface PdfShapeRef {
  index: number;
  box: Box;
  fill: string | null;
  stroke: string | null;
  strokeWidth: number;
  kind: 'rect' | 'line' | 'path';
  /** Its outline (SVG path data, visual points): drawn while the page is made again with the change. */
  d: string;
  /** What the object's box adds on each side (x, y) of a thin outline, so a rule can be grabbed. */
  pad: [number, number];
}

export interface ShapeObject extends Base, Box {
  type: 'rect' | 'ellipse';
  stroke: string | null;
  fill: string | null;
  strokeWidth: number;
  opacity: number;
  /** The cover of the page shape this object stands for (WhiteoutObject.pdfShape). */
  coverId?: string;
  /**
   * This object is a shape of the page itself: nothing is drawn for it. Saving moves, resizes or recolours the
   * page's own path where it is in the page content (page-shapes.ts changeShapes), so it stays under the text
   * drawn over it.
   */
  pdfShape?: PdfShapeRef;
}

interface LineObject extends Base {
  type: 'line';
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  stroke: string;
  strokeWidth: number;
  arrow: boolean;
}

interface InkObject extends Base, Box {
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
  /**
   * The cover of a text of the page: how that text leaves the page content. Used when the cover is left alone
   * (its text was deleted): the glyphs are then taken out of the content on save, and the cover is drawn only
   * where they cannot be.
   */
  removal?: TextRemoval;
  /** The cover of a scanned line: its ink is cleared to the paper around it instead of a flat colour. */
  scan?: ScanLook;
  /**
   * An area of a scanned page (a picture, a stamp, a block): all of it is cleared and its paper rebuilt from
   * around it (scan-erase.ts), where the cover of a line clears only that line's ink.
   */
  area?: boolean;
  /**
   * Stands for an image of the page taken off it: nothing is drawn; saving removes that draw from the page content
   * (or moves it, see ImageObject.pdfImage). Deleting this cover leaves the page's image where it was.
   */
  pdfImage?: { index: number };
  /**
   * Stands for a shape of the page taken up for a change: nothing is drawn; saving changes that path in the page
   * content (ShapeObject.pdfShape), or removes it when its object was deleted.
   */
  pdfShape?: { index: number };
}

interface HighlightObject extends Base, Box {
  type: 'highlight';
  color: string;
}

export type LinkTarget =
  | { kind: 'url'; url: string }
  | { kind: 'email'; email: string }
  | { kind: 'phone'; phone: string }
  | { kind: 'page'; page: number };

interface LinkObject extends Base, Box {
  type: 'link';
  target: LinkTarget;
}

interface NoteObject extends Base {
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

/** For each wrapped line (as wrapText returns them), whether it ends a paragraph of the text. */
export function paragraphEnds(text: string, width: number, size: number, measure: MeasureText): boolean[] {
  return text.split('\n').flatMap((paragraph) => {
    const n = wrapText(paragraph, width, size, measure).length;
    return Array.from({ length: n }, (_, i) => i === n - 1);
  });
}

const RTL_TEXT = /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufeff]/;
/** Whether text contains right-to-left (Hebrew, Arabic) characters. */
export const isRtlText = (text: string) => RTL_TEXT.test(text);

/**
 * Where a wrapped line starts inside the text box (dx) and the space added to each space character
 * (gap, justify only). The last line of a justified paragraph is not stretched. Right-to-left lines
 * keep their start (right) edge instead: their words cannot be placed one by one yet.
 * Shared by the preview and the export so both lay a line out identically.
 */
export function lineLayout(
  align: TextAlign,
  inner: number,
  width: number,
  line: string,
  paragraphEnd: boolean,
): { dx: number; gap: number } {
  if (align === 'center') return { dx: (inner - width) / 2, gap: 0 };
  if (align === 'right') return { dx: inner - width, gap: 0 };
  if (align === 'justify') {
    if (RTL_TEXT.test(line)) return { dx: inner - width, gap: 0 };
    const spaces = line.split(' ').length - 1;
    if (!paragraphEnd && spaces > 0 && inner > width) return { dx: 0, gap: (inner - width) / spaces };
  }
  return { dx: 0, gap: 0 };
}

/** Height a text box needs for its wrapped lines. */
export function textHeight(lineCount: number, size: number, lineHeight = LINE_HEIGHT): number {
  return Math.max(1, lineCount) * size * lineHeight + TEXT_PADDING * 2;
}

/** Fit and Auto shrink text to no less than this share of its size; Fit then narrows it (Tz) to this share. */
export const FIT_MIN_SIZE = 0.6;
export const FIT_MIN_SCALE = 0.5;

/**
 * The text object as it is drawn (S21 overflow modes). 'fit' keeps the text inside its box: the size shrinks
 * (to 60 % at most), then the glyphs narrow (Tz, to 50 %). 'auto' shrinks the size the same way but never
 * narrows the glyphs; text still too long at 60 % runs below the box. 'wrap', 'expand' and unset are drawn
 * as set (normalizeObject sizes their box). `base` measures text in the object's font without Tc, Tw or Tz.
 * Pure: the preview, the export and the saved-PDF check all draw what this returns.
 */
export function fitText(o: TextObject, base: MeasureText): TextObject {
  if ((o.overflow !== 'fit' && o.overflow !== 'auto') || !o.text.trim()) return o;
  const scale = o.hScale ?? 100;
  const fits = (size: number, hScale: number) =>
    textHeight(
      wrapText(o.text, o.w, size, styledMeasure(base, { ...o, hScale })).length,
      size,
      o.lineHeight,
    ) <=
    o.h + 0.01;
  if (fits(o.size, scale)) return o;
  // ponytail: bisection assumes greedy wrapping fits monotonically (true in practice), to 0.01 resolution.
  const largest = (lo: number, hi: number, ok: (v: number) => boolean) => {
    if (!ok(lo)) return null;
    while (hi - lo > 0.01) {
      const mid = (lo + hi) / 2;
      if (ok(mid)) lo = mid;
      else hi = mid;
    }
    return Math.floor(lo * 100) / 100;
  };
  const min = Math.ceil(o.size * FIT_MIN_SIZE * 100) / 100;
  const size = largest(min, o.size, (s) => fits(s, scale));
  if (size !== null) return { ...o, size };
  if (o.overflow === 'auto') return { ...o, size: min };
  const narrowest = Math.ceil(scale * FIT_MIN_SCALE * 100) / 100;
  return { ...o, size: min, hScale: largest(narrowest, scale, (h) => fits(min, h)) ?? narrowest };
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

/**
 * Validates a link target; returns null or the problem as a message key of the errors namespace
 * (show it with `errorText(problem, useWorkspaceMessages('errors', en), locale)`).
 */
export function linkError(
  target: LinkTarget,
  pageCount: number,
): { key: ErrorKey; params?: ErrorParams } | null {
  switch (target.kind) {
    case 'url': {
      try {
        const u = new URL(target.url);
        return u.protocol === 'https:' || u.protocol === 'http:' ? null : { key: 'links.httpsOnly' };
      } catch {
        return { key: 'links.fullUrl' };
      }
    }
    case 'email':
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(target.email) ? null : { key: 'links.email' };
    case 'phone':
      return /^\+?[0-9 ()-]{5,20}$/.test(target.phone) ? null : { key: 'links.phone' };
    case 'page':
      return Number.isInteger(target.page) && target.page >= 1 && target.page <= pageCount
        ? null
        : { key: 'links.page', params: { count: pageCount } };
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

/**
 * Width of text as the PDF writer shows it: glyph advances, Tc between characters and Tw per space
 * (right-to-left text is written as one show, so it gets no Tw), all scaled by Tz. Preview, wrapping
 * and export all measure through this.
 */
export function styledMeasure(
  measure: MeasureText,
  o: Pick<TextObject, 'letterSpacing' | 'wordSpacing' | 'hScale'>,
): MeasureText {
  const tc = o.letterSpacing ?? 0;
  const tw = o.wordSpacing ?? 0;
  const scale = (o.hScale ?? 100) / 100;
  return (text, size) => {
    const spaces = tw && !RTL_TEXT.test(text) ? text.split(' ').length - 1 : 0;
    return (measure(text, size) + Math.max(0, Array.from(text).length - 1) * tc + spaces * tw) * scale;
  };
}
