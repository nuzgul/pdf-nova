import fontkit from '@pdf-lib/fontkit';
import { beforeAll, describe, expect, it } from 'vitest';
import { loadFixture } from '../../../tests/fixtures/edit-text/make-fixtures';
import { systemFace, unicodeFontBytes, type PdfJsFont } from './pdf-face';

type PdfJs = typeof import('pdfjs-dist/legacy/build/pdf.mjs');
let pdfjs: PdfJs;
beforeAll(async () => {
  pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
});

/** pdf.js's fonts of a page, as the editor opens documents (fontExtraProperties), by their PostScript name. */
async function pageFonts(bytes: Uint8Array) {
  const doc = await pdfjs.getDocument({ data: new Uint8Array(bytes), fontExtraProperties: true }).promise;
  const page = await doc.getPage(1);
  await page.getOperatorList();
  const items = (await page.getTextContent()).items.filter((it) => 'fontName' in it);
  const fonts = new Map<
    string,
    PdfJsFont & { name: string; toUnicode?: { _map?: (string | undefined)[] } }
  >();
  for (const id of new Set(items.map((it) => it.fontName))) {
    const font = page.commonObjs.get(id);
    fonts.set(String(font.name).replace(/^[A-Z]{6}\+/, ''), font);
  }
  return fonts;
}

describe('unicodeFontBytes', () => {
  it("draws each character with the glyph pdf.js draws for its code, where pdf.js's own face does not", async () => {
    const fonts = await pageFonts((await loadFixture('custom-subset')).bytes);
    let checked = 0;
    for (const [name, font] of fonts) {
      const glyphs: Record<string, [number, number]> = {};
      (font.toUnicode?._map ?? []).forEach((u, code) => {
        if (u && [...u].length === 1 && !(u in glyphs)) glyphs[u] = [code, 1];
      });
      const pdfjsFace = fontkit.create(font.data!);
      // pdf.js draws some codes (often the space) as an advance only: no glyph.
      const drawn = (ch: string) => {
        const fontChar = font.toFontChar![glyphs[ch][0]];
        return fontChar === undefined ? 0 : pdfjsFace.glyphForCodePoint(fontChar).id;
      };
      if (name === 'Calibri-Light')
        // The bug: pdf.js's face maps Unicode "t" to another glyph than the one it draws for the text.
        expect(pdfjsFace.glyphForCodePoint(0x74).id).not.toBe(drawn('t'));
      const face = fontkit.create(unicodeFontBytes(font, glyphs)!);
      for (const ch of Object.keys(glyphs)) {
        if (!drawn(ch)) continue;
        expect(face.glyphForCodePoint(ch.codePointAt(0)!).id, `${name} ${ch}`).toBe(drawn(ch));
        checked++;
      }
    }
    expect(checked).toBeGreaterThan(200);
  });

  it('gives up on a font without a program', () => {
    expect(unicodeFontBytes({ data: null, toFontChar: [] }, { a: [97, 0.5] })).toBeNull();
  });
});

describe('systemFace', () => {
  // A font the file names without embedding it (Verdana-Bold in an invoice from a print driver): pdf.js draws the
  // page with a face of the device registered under `loadedName`. An edited line drawn in any other face has other
  // shapes and widths than the page around it (owner report, 2026-12-31: "AVI S D'OPERE" in a lighter face).
  it('is the face pdf.js loaded for a font the file does not embed', () => {
    expect(systemFace({ systemFontInfo: { loadedName: 'g_d0_sf1' } } as PdfJsFont)).toBe('g_d0_sf1');
    expect(
      systemFace({ data: new Uint8Array(0), systemFontInfo: { loadedName: 'g_d0_sf1' } } as PdfJsFont),
    ).toBe('g_d0_sf1');
  });

  it('is nothing for an embedded font, which has a face of its own, and for a font pdf.js knows no face for', () => {
    expect(
      systemFace({ data: new Uint8Array(8), systemFontInfo: { loadedName: 'x' } } as PdfJsFont),
    ).toBeUndefined();
    expect(systemFace({ systemFontInfo: null } as PdfJsFont)).toBeUndefined();
    expect(systemFace({} as PdfJsFont)).toBeUndefined();
    expect(systemFace(null)).toBeUndefined();
  });
});
