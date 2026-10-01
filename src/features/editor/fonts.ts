import { fontMetrics } from './font-library';
import { StandardFontEmbedder } from 'pdf-lib';
import type { FontFamily, MeasureText, EmbeddedFont } from '@/lib/pdf/editor-model';
import { standardFontName } from '@/lib/pdf/edit';

/**
 * The same font metrics the export uses (pdf-lib standard fonts), so the
 * editor wraps lines exactly where the saved PDF will.
 */
const cache = new Map<string, StandardFontEmbedder>();

function embedder(font: FontFamily, bold: boolean, italic: boolean): StandardFontEmbedder {
  const name = standardFontName(font, bold, italic);
  let e = cache.get(name);
  if (!e) {
    e = StandardFontEmbedder.for(name as unknown as Parameters<typeof StandardFontEmbedder.for>[0]);
    cache.set(name, e);
  }
  return e;
}

export function measureFor(
  font: FontFamily,
  bold: boolean,
  italic: boolean,
  asset?: EmbeddedFont,
): MeasureText {
  if (asset) {
    const f = fontMetrics(asset.id);
    if (!f) throw new Error('The selected font is not loaded.');
    return (text, size) =>
      (f.layout(text).glyphs.reduce((width, glyph) => width + glyph.advanceWidth, 0) * size) / f.unitsPerEm;
  }
  const e = embedder(font, bold, italic);
  return (text, size) => {
    try {
      return e.widthOfTextAtSize(text, size);
    } catch {
      // Unsupported character: approximate so layout still works; export will report it.
      return text.length * size * 0.55;
    }
  };
}

/** Characters the built-in PDF fonts can't encode (WinAnsi), for an inline warning. */
export function unsupportedChars(text: string, font: FontFamily, asset?: EmbeddedFont): string[] {
  if (asset) {
    const f = fontMetrics(asset.id);
    return [
      ...new Set([...text.replace(/\n/g, '')].filter((ch) => !f?.hasGlyphForCodePoint(ch.codePointAt(0)!))),
    ];
  }
  const e = embedder(font, false, false);
  const bad = new Set<string>();
  for (const ch of text.replace(/\n/g, '')) {
    try {
      e.encodeText(ch);
    } catch {
      bad.add(ch);
    }
  }
  return [...bad];
}

/** CSS font stacks whose metrics match the PDF standard fonts. */
export const CSS_FONT: Record<FontFamily, string> = {
  Helvetica: 'Helvetica, Arial, "Liberation Sans", sans-serif',
  Times: '"Times New Roman", Times, "Liberation Serif", serif',
  Courier: '"Courier New", Courier, "Liberation Mono", monospace',
};
