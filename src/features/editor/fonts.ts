import fontkit, { type Font } from '@pdf-lib/fontkit';
import en from '@/i18n/messages/en/workspaces/editor';
import { CSS_FONT, fontCss, fontMetrics } from './font-library';
import {
  fitText,
  missingExactChars,
  mixesPdfFont,
  ownFonts,
  ownGlyphPieces,
  SPACE_GAP,
  styledMeasure,
  type EmbeddedFont,
  type FontFamily,
  type MeasureText,
  type TextObject,
  type TextPaint,
} from '@/lib/pdf/editor-model';
import { shapingFeatures } from '@/lib/pdf/bidi';
import { faceKern, localLayout, restyled, type LocalLine } from '@/lib/pdf/local-edit';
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

/** Whether a text object is written with the source PDF's own fonts only (fontStatus 'exact'). */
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

type FontsOf = Pick<TextObject, 'fontStatus' | 'pdfFont' | 'otherFonts'>;
/** A line split by the font each piece is written in: an index into ownFonts(o), or -1 for the stand-in face. */
const ownPieces = (o: FontsOf, text: string) =>
  ownGlyphPieces(
    text,
    ownFonts(o).map((f) => (ch: string) => Object.hasOwn(f.glyphs!, ch)),
    !usesPdfFont(o),
  );

/** Width of text in the object's font, without Tc, Tw or Tz (what fitText needs). */
export function baseMeasure(o: TextObject): MeasureText {
  const exact = usesPdfFont(o);
  if (!exact && !mixesPdfFont(o)) return measureFor(o.font, o.bold, o.italic, o.embeddedFont);
  const fonts = ownFonts(o).map((f) => pdfFontMeasure(f.glyphs!));
  const standIn = exact ? fonts[0] : measureFor(o.font, o.bold, o.italic, o.embeddedFont);
  return (text, size) => ownPieces(o, text).reduce((w, p) => w + (fonts[p.font] ?? standIn)(p.text, size), 0);
}

/** Characters a mixed text (mixesPdfFont) writes in its stand-in face, spaces aside; empty otherwise. */
export function standInChars(o: TextObject): string[] {
  if (!mixesPdfFont(o)) return [];
  const rest = ownPieces(o, o.text.replace(/\s/g, '')).filter((p) => p.font < 0);
  return [...new Set(rest.flatMap((p) => [...p.text]))];
}

/**
 * The pieces of a line written in more than one font, with the font each is previewed in: the PDF's own glyphs
 * (each font's face, see pdf-face.ts) and the stand-in face. Null when the line is drawn in the text's own font.
 */
export function textPieces(o: TextObject, line: string): { text: string; fontFamily: string }[] | null {
  if (!usesPdfFont(o) && !mixesPdfFont(o)) return null;
  const pieces = ownPieces(o, line);
  if (pieces.every((p) => p.font === 0)) return null;
  const fonts = ownFonts(o);
  const standIn = textCss({ ...o, fontStatus: undefined }).fontFamily;
  return pieces.map((p) => {
    const face = fonts[p.font]?.face;
    return { text: p.text, fontFamily: face ? `"${face}", ${standIn}` : standIn };
  });
}

/** The glyph-by-glyph layout of a text edited inside one original line (local-edit.ts), or null. */
export function localLayoutOf(o: TextObject) {
  if (!o.source) return null;
  const measure = baseMeasure(o);
  // A new character takes the size of the text it lands in, and the look-alike (or standard) face of its weight when
  // that is not the text's own (edit.ts).
  return localLayout(
    o,
    (ch, face) =>
      (restyled(o, face) ? measureFor(o.font, face.bold, face.italic, face.standIn) : measure)(
        ch,
        face?.size ?? o.size,
      ),
    (pair, face) => {
      const asset = face?.standIn ?? o.embeddedFont;
      return asset
        ? (faceKern(metricsOf(asset), pair) * (face?.size ?? o.size) * (face?.hScale ?? o.hScale ?? 100)) /
            100
        : 0;
    },
  );
}

/**
 * The font the preview draws character k of a locally edited line in: the one the export writes it in (edit.ts
 * writeLine). A kept or reused glyph is drawn in its own source font's face, size and weight (a bold 12 pt label
 * stays bold 12 pt next to a regular 11 pt value); a new character in the size of the text it lands in, in the
 * look-alike (or standard) face of that text's weight when it is not the text's own.
 */
export function localCharCss(o: TextObject, line: LocalLine, k: number) {
  const glyph = line.glyphs[k];
  const font = glyph ? o.source!.fonts[glyph[0]] : undefined;
  if (font)
    return {
      fontFamily: font.ref.face ? `"${font.ref.face}", ${CSS_FONT[o.font]}` : CSS_FONT[o.font],
      fontSize: font.size,
      fontWeight: font.bold ? 700 : 400,
      fontStyle: font.italic ? 'italic' : 'normal',
    };
  const face = line.styles?.[k];
  const fontSize = face?.size;
  if (restyled(o, face))
    return {
      fontFamily: face.standIn ? `${fontCss(face.standIn)}, ${CSS_FONT[o.font]}` : CSS_FONT[o.font],
      fontSize: face.size,
      fontWeight: face.bold ? 700 : 400,
      fontStyle: face.italic ? 'italic' : 'normal',
    };
  return { fontFamily: textPieces(o, line.text[k])?.[0].fontFamily, fontSize };
}

/**
 * How the preview paints character k of a locally edited line, as the export does (edit.ts writeLine): the paint and
 * rise of the source text it belongs to or lands in, else the text's own.
 */
export function localCharPaint(
  o: TextObject,
  line: LocalLine,
  k: number,
): { paint: TextPaint; rise: number } {
  const index = line.glyphs[k]?.[0] ?? line.paints?.[k];
  const font = index !== undefined ? o.source!.fonts[index] : undefined;
  return { paint: font?.paint ?? textPaint(o), rise: font?.rise ?? 0 };
}

/** A text object's own paint. */
export const textPaint = (o: TextObject): TextPaint => ({
  color: o.color,
  fill: o.fill,
  ...(o.outline ? { outline: o.outline } : {}),
});

/** SVG transform slanting a line's glyphs about its baseline y, like the export's text matrix (synthetic italic). */
export const slantAt = (o: Pick<TextObject, 'skew'>, baseline: number) =>
  o.skew ? `matrix(1 0 ${-o.skew} 1 ${o.skew * baseline} 0)` : undefined;

/** SVG presentation attributes for a paint: fill, and the stroke of outlined text (none when only stroked). */
export function paintAttrs(p: TextPaint) {
  const outline = p.outline;
  return outline
    ? {
        fill: outline.mode === 1 ? 'none' : p.color,
        stroke: outline.color,
        strokeWidth: outline.width,
        strokeLinejoin: 'miter' as const,
      }
    : { fill: p.color };
}

/** The measure the preview, line wrapping and export all share for a text object (Tc, Tw and Tz included). */
export function textMeasure(o: TextObject): MeasureText {
  return styledMeasure(baseMeasure(o), o);
}

/** The object as drawn: at the size and scale its overflow mode fits it to (see fitText). */
export const fittedText = (o: TextObject) => fitText(o, baseMeasure(o));

/** Characters the object's font can't show (WinAnsi for built-in fonts), for an inline warning. */
export function unsupportedChars(
  o: Pick<TextObject, 'text' | 'font' | 'embeddedFont' | 'fontStatus' | 'pdfFont' | 'otherFonts'>,
): string[] {
  const text = o.text.replace(/\n/g, '');
  if (usesPdfFont(o)) {
    const fonts = ownFonts(o);
    return missingExactChars(text, (ch) => fonts.some((f) => Object.hasOwn(f.glyphs!, ch)));
  }
  // A mixed text writes only what its own fonts lack in the stand-in face.
  if (mixesPdfFont(o)) {
    const rest = ownPieces(o, text).filter((p) => p.font < 0);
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
 * Font CSS for previewing a text object. The PDF's own font is the face built from pdf.js's font program with a
 * Unicode cmap (pdf-face.ts), followed by the face the object falls back to.
 * Real faces are never synthesised bold or italic.
 */
export function textCss(o: TextObject) {
  // The category's system fonts close the list, so a face still loading never shows as the browser's default serif.
  const face = fontCss(o.embeddedFont);
  const fallback = face ? `${face}, ${CSS_FONT[o.font]}` : CSS_FONT[o.font];
  const own = usesPdfFont(o) || mixesPdfFont(o) ? o.pdfFont!.face : undefined;
  return {
    fontFamily: own ? `"${own}", ${fallback}` : fallback,
    fontWeight: o.bold ? 700 : 400,
    fontStyle: o.italic ? 'italic' : 'normal',
    fontSynthesis: own || o.embeddedFont ? 'none' : undefined,
  } as const;
}
