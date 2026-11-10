/**
 * Replacing existing text: a cover hiding the original, and a text object in its place with the original's
 * style and font (font-resolver.ts). Pure (ids are passed in) — tested end to end with the fixtures.
 */
import {
  BASELINE,
  TEXT_PADDING,
  textHeight,
  wrapText,
  type EditorObject,
  type EmbeddedFont,
  type TextObject,
  type WhiteoutObject,
} from '@/lib/pdf/editor-model';
import en from '@/i18n/messages/en/workspaces/editor';
import { fontState, resolveFont, type FontChoice } from './font-resolver';
import { textMeasure } from './fonts';
import { styleKey } from '@/lib/pdf/local-edit';
import type { TextRun } from './text-runs';

/**
 * Recompute what derives from an object: a text's font status for its current text, then its box. Wrap grows
 * the box downward; Expand widens it to the longest line (keeping the aligned edge); Fit and Auto keep the
 * box and fit the text into it when drawn (fitText).
 */
export function normalizeObject(o: EditorObject): EditorObject {
  if (o.type !== 'text') return o;
  const state = fontState(o);
  let t = state.fontStatus === o.fontStatus && state.fontLabel === o.fontLabel ? o : { ...o, ...state };
  const measure = textMeasure(t);
  if ((t.overflow === 'fit' || t.overflow === 'auto') && t.h > 0) return t;
  if (t.overflow === 'expand') {
    const widest = Math.max(...(t.text || ' ').split('\n').map((line) => measure(line, t.size)));
    // A little over the measured width, so wrapping (which compares widths) never breaks the line.
    const w = Math.max(t.size, widest + 0.5) + TEXT_PADDING * 2;
    const x = t.align === 'right' ? t.x + t.w - w : t.align === 'center' ? t.x + (t.w - w) / 2 : t.x;
    if (w !== t.w || x !== t.x) t = { ...t, x, w };
  }
  const lines = wrapText(t.text || ' ', t.w, t.size, measure);
  const h = textHeight(lines.length, t.size, t.lineHeight);
  return h === t.h ? t : { ...t, h };
}

/**
 * A new size for a text object. A box that Fit or Auto keep scales with the type, so a larger size is not
 * shrunk straight back into the old box (only longer text is).
 */
export function sizePatch(o: TextObject, size: number): Partial<TextObject> {
  if ((o.overflow !== 'fit' && o.overflow !== 'auto') || !(o.size > 0)) return { size };
  return { size, h: ((o.h - TEXT_PADDING * 2) * size) / o.size + TEXT_PADDING * 2 };
}

/**
 * `patch` merged onto the object with this id as it is NOW. Changes prepared asynchronously (a font that had to
 * load) go through here instead of replacing the object with a copy taken earlier, which would undo whatever
 * was edited in between.
 */
export function patchObject(
  list: readonly EditorObject[],
  id: string,
  patch: Partial<EditorObject>,
): EditorObject[] {
  return list.map((o) => (o.id === id ? normalizeObject({ ...o, ...patch } as EditorObject) : o));
}

export interface LiftOptions {
  ids: { cover: string; text: string };
  page: number;
  /** Page colour around the text (the cover's colour). */
  background: string;
  /** The face for text the PDF's own font cannot show, and that face once loaded. */
  choice: FontChoice;
  face?: EmbeddedFont;
  /** Other text on the page and the page width: a single left-aligned line may grow up to them. */
  pageRuns?: readonly TextRun[];
  pageWidth?: number;
  /** Per font of the run's glyph lines: its look-alike face once loaded (sourceChoices). */
  sourceFaces?: readonly (EmbeddedFont | undefined)[];
}

/**
 * The look-alike face of each of a paragraph's fonts in another style than its own (Carlito Bold for the bold
 * Calibri label of a regular value), null for the others: letters that font's subset lacks are written in it
 * (local-edit.ts).
 */
export function sourceChoices(run: TextRun, uploads?: readonly EmbeddedFont[]): (FontChoice | null)[] {
  return (run.glyphLines?.fonts ?? []).map((f) =>
    !!f.bold === !!run.bold && !!f.italic === !!run.italic
      ? null
      : resolveFont({
          sourceFont: f.name ?? run.sourceFont,
          weight: f.bold ? 700 : 400,
          italic: !!f.italic,
          font: run.font,
          text: run.text,
          uploads,
        }),
  );
}

/**
 * Cover the original with the page colour and put an editable text box on top in the same style. Paragraph
 * boxes are just wide enough for the original lines in the replacement font, so the line breaks stay where
 * they were until the text is edited, and the first baseline stays where it was.
 */
export function liftRun(
  run: TextRun,
  { ids, page, background, choice, face, pageRuns = [], pageWidth, sourceFaces = [] }: LiftOptions,
): { cover: WhiteoutObject; text: TextObject } {
  const loaded = choice.source !== 'standard' ? face : undefined;
  const rotation = run.rotation ?? 0;
  const draft = normalizeObject({
    id: ids.text,
    type: 'text',
    page,
    x: run.x - TEXT_PADDING,
    y: run.baseline - run.size * BASELINE - TEXT_PADDING,
    w: run.w + TEXT_PADDING * 2,
    h: 0,
    text: run.text,
    font: run.font,
    size: run.size,
    color: run.color,
    bold: run.bold,
    italic: run.italic,
    underline: false,
    align: run.align,
    // The original's own tracking (kerning, words placed one by one) keeps the edited line as long as it was.
    letterSpacing: run.letterSpacing + (run.tracking ?? 0),
    lineHeight: run.lineHeight,
    sourceFont: run.sourceFont,
    styleWarning:
      [run.styleWarning, run.mixed ? en.styleWarnings.mixed : ''].filter(Boolean).join(' ') || undefined,
    embeddedFont: loaded,
    // The detected original style, carried with the replacement (see TextObject).
    weight: run.weight ?? (run.bold ? 700 : 400),
    fill: run.fill,
    ...(run.outline ? { outline: run.outline } : {}),
    ...(run.skew ? { skew: run.skew } : {}),
    wordSpacing: run.wordSpacing,
    // Tz outside what the Inspector offers (0 Tz, a huge squeeze ratio) would divide by zero or distort the layout.
    hScale: Number.isFinite(run.hScale) ? Math.min(400, Math.max(10, run.hScale!)) : undefined,
    dir: run.dir,
    pdfFont: run.pdfFont,
    otherFonts: run.otherFonts,
    // Tracked from here on; normalizeObject sets EXACT while the PDF's own font covers the text.
    fontStatus: choice.status,
    coverId: ids.cover,
    removal: run.removal,
    ...(rotation ? { rotation } : {}),
    ...(run.alpha !== undefined && run.alpha < 1 ? { opacity: run.alpha } : {}),
  }) as TextObject;

  const measure = textMeasure(draft);
  const widest = Math.max(...run.lines.map((l) => measure(l.text, run.size)));
  // Justified lines are stretched to the box, so the box keeps the original column width.
  const inner =
    run.align === 'justify'
      ? Math.max(widest, run.w)
      : (run.lines.length > 1 ? widest : Math.max(widest, run.w)) + 1;
  let w = inner + TEXT_PADDING * 2;
  const x =
    run.align === 'center'
      ? run.x + run.w / 2 - w / 2
      : run.align === 'right'
        ? run.x + run.w + TEXT_PADDING - w
        : run.x - TEXT_PADDING;
  // How far right the text may grow: the page margin or the next text on the same rows.
  const limit =
    pageWidth && !rotation
      ? Math.min(
          pageWidth - 18,
          ...pageRuns
            .filter((r) => r !== run && r.x >= run.x + run.w && r.y < run.y + run.h && r.y + r.h > run.y)
            .map((r) => r.x - 6),
        )
      : run.x + run.w;
  // A single left-aligned line grows along its line as you type (like a heading); paragraphs keep their width
  // and re-wrap (a change inside one line grows along it up to the limit: local-edit.ts).
  if (run.lines.length === 1 && run.align === 'left' && pageWidth && !rotation) w = Math.max(w, limit - x);
  // Wrap keeps the original size: longer text grows the box downward, never silently shrinks (owner, 2026-11-03).
  // Auto and Fit stay one click away in the Inspector.
  const text = normalizeObject({ ...draft, x, w, overflow: 'wrap' }) as TextObject;
  // Glyph by glyph as it was: a change inside one line keeps every other original glyph (local-edit.ts).
  if (run.glyphLines && run.text === run.lines.map((l) => l.text).join(' '))
    text.source = {
      text: run.text,
      lines: run.lines.map((l, i) => ({ text: l.text, baseline: l.baseline, ...run.glyphLines!.lines[i] })),
      fonts: run.glyphLines.fonts.map((f, i) => (sourceFaces[i] ? { ...f, standIn: sourceFaces[i] } : f)),
      style: styleKey(text),
      limit: Math.max(limit, run.x + run.w),
    };
  if (rotation) {
    // Objects turn about their own centre; the paragraph's frame turns about the paragraph's. Shift the box by
    // (I − R)(paragraph centre − box centre) so both put every point of the text in the same place.
    const t = (rotation * Math.PI) / 180;
    const [dx, dy] = [run.x + run.w / 2 - (text.x + text.w / 2), run.y + run.h / 2 - (text.y + text.h / 2)];
    const [sx, sy] = [dx - (dx * Math.cos(t) - dy * Math.sin(t)), dy - (dx * Math.sin(t) + dy * Math.cos(t))];
    text.x += sx;
    text.y += sy;
    // The original glyphs, in the object's frame (it moved with the box), keyed to its new place.
    if (text.source)
      text.source = {
        ...text.source,
        lines: text.source.lines.map((l) => ({
          ...l,
          baseline: l.baseline + sy,
          xs: l.xs.map((x) => x + sx),
          end: l.end + sx,
        })),
        limit: text.source.limit + sx,
        style: styleKey(text),
      };
  }
  const cover: WhiteoutObject = {
    id: ids.cover,
    type: 'whiteout',
    page,
    x: run.x - 1,
    y: run.y - 1,
    w: run.w + 2,
    h: run.h + 2,
    color: background,
    ...(rotation ? { rotation } : {}),
  };
  return { cover, text };
}
