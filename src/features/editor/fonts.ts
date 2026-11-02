import fontkit, { type Font } from '@pdf-lib/fontkit';
import en from '@/i18n/messages/en/workspaces/editor';
import { CSS_FONT, fontCss, fontMetrics } from './font-library';
import {
  fitText,
  missingExactChars,
  mixesPdfFont,
  ownGlyphPieces,
  SPACE_GAP,
  styledMeasure,
  type EmbeddedFont,
  type FontFamily,
  type MeasureText,
  type TextObject,
} from '@/lib/pdf/editor-model';
import { shapingFeatures } from '@/lib/pdf/bidi';
import { standardFontName, standardTextWidth } from '@/lib/pdf/edit';

/** Faces measured before the editor loaded them (font-library parses every face it loads). */
const parsed = new Map<string, Font>();
function metricsOf(asset: EmbeddedFont): Font {
  const loaded = fontMetrics(asset.id);
  if (loaded) return loaded;
  let font = parsed.get(asset.id);
  if (!font) {
    const created = fontkit.create(asset.bytes);
    if (!('layout' in created)) throw new Error(en.fontErrors.collections);
    parsed.set(asset.id, (font = created));
  }
  return font;
}

/**
 * The same font metrics the export uses (pdf-lib's, without kerning: a Tj shows no kerning), so the
 * editor wraps lines exactly where the saved PDF will.
 */
function measureFor(font: FontFamily, bold: boolean, italic: boolean, asset?: EmbeddedFont): MeasureText {
  if (asset) {
    const f = metricsOf(asset);
    return (text, size) =>
      (f.layout(text, shapingFeatures(f)).glyphs.reduce((width, glyph) => width + glyph.advanceWidth, 0) *
        size) /
      f.unitsPerEm;
  }
  const name = standardFontName(font, bold, italic);
  return (text, size) => {
    try {
      return standardTextWidth(name, text, size);
    } catch {
      // Unsupported character: approximate so layout still works; export will report it.
      return text.length * size * 0.55;
    }
  };
}

/** Whether a text object is written with the source PDF's own font (fontStatus 'exact'). */
function usesPdfFont(o: Pick<TextObject, 'fontStatus' | 'pdfFont'>): boolean {
  return o.fontStatus === 'exact' && !!o.pdfFont?.glyphs;
}

/** Width of text in the PDF's own font: its widths, a missing space counting SPACE_GAP. */
function pdfFontMeasure(glyphs: NonNullable<NonNullable<TextObject['pdfFont']>['glyphs']>): MeasureText {
  return (text, size) => {
    let width = 0;
    for (const ch of text) width += glyphs[ch]?.[1] ?? (ch === ' ' ? SPACE_GAP : 0);
    return width * size;
  };
}

type Glyphs = NonNullable<NonNullable<TextObject['pdfFont']>['glyphs']>;
const ownPieces = (glyphs: Glyphs, text: string) => ownGlyphPieces(text, (ch) => Object.hasOwn(glyphs, ch));

/** Width of text in the object's font, without Tc, Tw or Tz (what fitText needs). */
export function baseMeasure(o: TextObject): MeasureText {
  if (usesPdfFont(o)) return pdfFontMeasure(o.pdfFont!.glyphs!);
  const standIn = measureFor(o.font, o.bold, o.italic, o.embeddedFont);
  if (!mixesPdfFont(o)) return standIn;
  const glyphs = o.pdfFont!.glyphs!;
  const own = pdfFontMeasure(glyphs);
  return (text, size) =>
    ownPieces(glyphs, text).reduce((w, p) => w + (p.own ? own : standIn)(p.text, size), 0);
}

/** Characters a mixed text (mixesPdfFont) writes in its stand-in face, spaces aside; empty otherwise. */
export function standInChars(o: TextObject): string[] {
  if (!mixesPdfFont(o)) return [];
  const rest = ownPieces(o.pdfFont!.glyphs!, o.text.replace(/\s/g, '')).filter((p) => !p.own);
  return [...new Set(rest.flatMap((p) => [...p.text]))];
}

/**
 * The pieces of a line in a mixed text (mixesPdfFont) with the font each is previewed in: the PDF's own glyphs
 * (pdf.js's face) and the stand-in face. Null when the line is drawn in one font.
 */
export function textPieces(o: TextObject, line: string): { text: string; fontFamily: string }[] | null {
  if (!mixesPdfFont(o) || !o.pdfFont?.pdfjsFont) return null;
  const standIn = textCss({ ...o, fontStatus: undefined }).fontFamily;
  const own = `"${o.pdfFont.pdfjsFont}", ${standIn}`;
  return ownPieces(o.pdfFont.glyphs!, line).map((p) => ({ text: p.text, fontFamily: p.own ? own : standIn }));
}

/** The measure the preview, line wrapping and export all share for a text object (Tc, Tw and Tz included). */
export function textMeasure(o: TextObject): MeasureText {
  return styledMeasure(baseMeasure(o), o);
}

/** The object as drawn: at the size and scale its overflow mode fits it to (see fitText). */
export const fittedText = (o: TextObject) => fitText(o, baseMeasure(o));

/** Characters the object's font can't show (WinAnsi for built-in fonts), for an inline warning. */
export function unsupportedChars(
  o: Pick<TextObject, 'text' | 'font' | 'embeddedFont' | 'fontStatus' | 'pdfFont'>,
): string[] {
  const text = o.text.replace(/\n/g, '');
  if (usesPdfFont(o)) {
    const glyphs = o.pdfFont!.glyphs!;
    return missingExactChars(text, (ch) => Object.hasOwn(glyphs, ch));
  }
  // A mixed text writes only what its own font lacks in the stand-in face.
  if (mixesPdfFont(o)) {
    const rest = ownPieces(o.pdfFont!.glyphs!, text).filter((p) => !p.own);
    return unsupportedChars({ ...o, text: rest.map((p) => p.text).join(''), fontStatus: undefined });
  }
  if (o.embeddedFont) {
    const f = metricsOf(o.embeddedFont);
    return [...new Set([...text].filter((ch) => !f.hasGlyphForCodePoint(ch.codePointAt(0)!)))];
  }
  const name = standardFontName(o.font, false, false);
  const bad = new Set<string>();
  for (const ch of text) {
    try {
      standardTextWidth(name, ch, 1);
    } catch {
      bad.add(ch);
    }
  }
  return [...bad];
}

/**
 * Font CSS for previewing a text object. The PDF's own font is the face pdf.js loaded for the page (its
 * family is pdf.js's font id, with Unicode in its cmap), followed by the face the object falls back to.
 * Real faces are never synthesised bold or italic.
 */
export function textCss(o: TextObject) {
  // The category's system fonts close the list, so a face still loading never shows as the browser's default serif.
  const face = fontCss(o.embeddedFont);
  const fallback = face ? `${face}, ${CSS_FONT[o.font]}` : CSS_FONT[o.font];
  const own = usesPdfFont(o) || mixesPdfFont(o) ? o.pdfFont!.pdfjsFont : undefined;
  return {
    fontFamily: own ? `"${own}", ${fallback}` : fallback,
    fontWeight: o.bold ? 700 : 400,
    fontStyle: o.italic ? 'italic' : 'normal',
    fontSynthesis: own || o.embeddedFont ? 'none' : undefined,
  } as const;
}
