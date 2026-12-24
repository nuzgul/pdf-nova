import { describe, expect, it } from 'vitest';
import type { EmbeddedFont, FontFamily, TextObject } from '@/lib/pdf/editor-model';
import { coversText, fontState, resolveFont, standardFamily, type FontChoice } from './font-resolver';

const choice = (
  sourceFont: string,
  {
    weight = 400,
    italic = false,
    font = 'Helvetica' as FontFamily,
    text = 'Invoice 1042',
    uploads = [] as EmbeddedFont[],
  } = {},
) => resolveFont({ sourceFont, weight, italic, font, text, uploads });

const brief = (c: FontChoice) => `${c.status} ${c.source} ${c.label}`;

describe('resolveFont', () => {
  // [BaseFont, request, expected "status source label"]
  const cases: [string, Parameters<typeof choice>[1], string][] = [
    // Metric-compatible library families, at the original weight and slant.
    ['ABCDEF+ArialMT', {}, 'matched library Arimo'],
    ['ABCDEE+Arial-BoldMT', { weight: 700 }, 'matched library Arimo Bold'],
    ['Arial-ItalicMT', { italic: true }, 'matched library Arimo Italic'],
    ['Arial-BoldItalicMT', { weight: 700, italic: true }, 'matched library Arimo Bold Italic'],
    ['EFGHIJ+TimesNewRomanPSMT', { font: 'Times' }, 'matched library Tinos'],
    ['TimesNewRomanPS-BoldMT', { weight: 700, font: 'Times' }, 'matched library Tinos Bold'],
    ['CourierNewPSMT', { font: 'Courier' }, 'matched library Cousine'],
    ['FGHIJK+Calibri', {}, 'matched library Carlito'],
    // Carlito has no Light face: the closest real weight (400) is still Calibri-compatible.
    ['BCDFEE+Calibri-Light', { weight: 300 }, 'matched library Carlito'],
    ['GHIJKL+Calibri-Bold', { weight: 700 }, 'matched library Carlito Bold'],
    ['Cambria', { font: 'Times' }, 'matched library Caladea'],
    ['Georgia-Bold', { weight: 700, font: 'Times' }, 'matched library Gelasio Bold'],
    // The same family from the library.
    ['HIJKLM+Montserrat-Bold', { weight: 700 }, 'matched library Montserrat Bold'],
    ['Roboto-Light', { weight: 300 }, 'matched library Roboto Light'],
    ['Lato-Light', { weight: 300 }, 'matched library Lato'],
    ['NotoNaskhArabic-Regular', { text: 'مرحبا بالعالم' }, 'matched library Noto Naskh Arabic'],
    // The standard 14 fonts are the same design written by pdf-lib.
    ['Helvetica', {}, 'matched standard Helvetica'],
    ['Times-BoldItalic', { weight: 700, italic: true, font: 'Times' }, 'matched standard Times Bold Italic'],
    ['Courier', { font: 'Courier' }, 'matched standard Courier'],
    // …except for characters the standard fonts lack: Helvetica's metric-compatible family has them.
    ['Helvetica', { text: 'Łódź' }, 'matched library Arimo'],
    // No OFL metric-compatible family: the closest design, disclosed as a fallback.
    ['Verdana', {}, 'fallback library Noto Sans'],
    ['Verdana-Bold', { weight: 700 }, 'fallback library Noto Sans Bold'],
    ['Tahoma', {}, 'fallback library Noto Sans'],
    ['TrebuchetMS', {}, 'fallback library Source Sans 3'],
    ['IJKLMN+MyriadPro-Regular', {}, 'fallback library Source Sans 3'],
    ['Consolas', { font: 'Courier' }, 'fallback library Source Code Pro'],
    ['SegoeUI', {}, 'fallback library Open Sans'],
    ['HelveticaNeue', {}, 'fallback library Arimo'],
    // Arial Black and Arial Narrow are other designs: never "Arial-compatible".
    ['Arial-Black', { weight: 900 }, 'fallback library Noto Sans ExtraBold'],
    ['ArialNarrow-Bold', { weight: 700 }, 'fallback library Noto Sans Bold'],
    // Opaque names: by category.
    ['F1', { font: 'Times' }, 'fallback library Noto Serif'],
    ['g_d0_f3', { font: 'Courier', italic: true }, 'fallback library Cousine Italic'],
    // Arabic text: only families with Arabic glyphs.
    ['ArialMT', { text: 'المجموع: Total' }, 'fallback library Noto Sans Arabic'],
    ['TimesNewRomanPSMT', { text: 'مرحبا', font: 'Times' }, 'fallback library Noto Naskh Arabic'],
    // A family without italics never passes for an italic original.
    ['Caveat-Regular', { italic: true }, 'fallback library Noto Sans Italic'],
  ];
  it.each(cases)('%s %o → %s', (name, request, expected) => {
    expect(brief(choice(name, request))).toBe(expected);
  });

  it('prefers an uploaded font of the same family and weight', () => {
    const upload = (name: string, bold = false): EmbeddedFont => ({
      id: name,
      name,
      bytes: new Uint8Array(),
      subset: true,
      bold,
      italic: false,
    });
    const calibri = upload('Calibri');
    expect(choice('ABCDEF+Calibri', { uploads: [calibri] })).toMatchObject({
      source: 'upload',
      status: 'matched',
      upload: calibri,
    });
    // A bold upload is not the regular face.
    expect(choice('ABCDEF+Calibri', { uploads: [upload('Calibri Bold', true)] }).source).toBe('library');
    expect(choice('ABCDEF+Verdana', { uploads: [calibri] }).source).toBe('library');
  });

  describe('fonts installed on this device (device-fonts.ts)', () => {
    const device = (name: string, weight = 400, italic = false): EmbeddedFont => ({
      id: name,
      name,
      bytes: new Uint8Array(),
      subset: true,
      bold: weight >= 600,
      italic,
      weight,
      device: true,
    });
    const arial = device('Arial');
    const set = [device('Arial Narrow'), device('Arial Black', 900), device('Arial Bold', 700), arial];

    it('the real family of this device comes before its look-alike', () => {
      expect(choice('ABCDEF+ArialMT', { uploads: set })).toMatchObject({
        source: 'upload',
        status: 'matched',
        upload: arial,
        label: 'Arial',
      });
      expect(choice('ABCDEF+Arial-BoldMT', { weight: 700, uploads: set }).label).toBe('Arial Bold');
    });

    it('takes the nearest weight, the same slant and the same width', () => {
      const calibri = [device('Calibri Light', 300), device('Calibri')];
      expect(choice('Calibri', { uploads: calibri }).label).toBe('Calibri');
      expect(choice('Calibri-Light', { weight: 300, uploads: calibri }).label).toBe('Calibri Light');
      // No italic face installed, no condensed original matched by a normal-width face, and the reverse.
      expect(brief(choice('Arial-ItalicMT', { italic: true, uploads: set }))).toBe(
        'matched library Arimo Italic',
      );
      expect(choice('ArialNarrow', { uploads: [arial] }).source).not.toBe('upload');
      expect(choice('ArialNarrow', { uploads: set }).label).toBe('Arial Narrow');
      expect(choice('ArialMT', { uploads: [device('Arial Narrow')] }).family).toBe('Arimo');
    });

    it('the look-alike when the family is not installed', () => {
      expect(brief(choice('ABCDEF+ArialMT', { uploads: [device('Calibri')] }))).toBe('matched library Arimo');
      expect(brief(choice('ABCDEF+ArialMT', { uploads: [] }))).toBe('matched library Arimo');
    });
  });
});

describe('fontState', () => {
  const glyphs = Object.fromEntries([...'Invoice 1042'].map((ch, i) => [ch, [i + 3, 0.5] as const]));
  const arimo: EmbeddedFont = {
    id: 'arimo-400-normal',
    name: 'Arimo',
    bytes: new Uint8Array(),
    subset: true,
    bold: false,
    italic: false,
    library: true,
    weight: 400,
  };
  const base: TextObject = {
    id: 't',
    type: 'text',
    page: 0,
    x: 0,
    y: 0,
    w: 100,
    h: 20,
    text: 'Invoice 1042',
    font: 'Helvetica',
    size: 11,
    color: '#000000',
    bold: false,
    italic: false,
    underline: false,
    align: 'left',
    sourceFont: 'ABCDEF+ArialMT',
    pdfFont: {
      descriptorId: '5 0 R',
      resourceName: 'F1',
      objectRef: '5 0 R',
      path: [],
      label: 'Arial',
      glyphs,
    },
    embeddedFont: arimo,
    fontStatus: 'matched',
  };

  it('is EXACT while the PDF font has every character, and follows the text both ways', () => {
    expect(fontState(base)).toEqual({ fontStatus: 'exact', fontLabel: 'Arial' });
    expect(fontState({ ...base, text: 'Invoice 1024' })).toEqual({ fontStatus: 'exact', fontLabel: 'Arial' });
    // 'Z' is not in the subset: the Arial-compatible face takes over…
    expect(fontState({ ...base, fontStatus: 'exact', text: 'Invoice Z' })).toEqual({
      fontStatus: 'matched',
      fontLabel: 'Arimo',
    });
    // …and the original returns once the text fits it again.
    expect(fontState({ ...base, fontStatus: 'matched', text: 'voice 01' })).toMatchObject({
      fontStatus: 'exact',
    });
  });

  it('reports the face actually used when the original cannot show the text', () => {
    const z = { ...base, text: 'Zebra' };
    // Not loaded: a standard font that is not the original's design is a fallback.
    expect(fontState({ ...z, embeddedFont: undefined })).toEqual({
      fontStatus: 'fallback',
      fontLabel: 'Helvetica',
    });
    expect(fontState({ ...z, sourceFont: 'Verdana', embeddedFont: { ...arimo, name: 'Noto Sans' } })).toEqual(
      {
        fontStatus: 'fallback',
        fontLabel: 'Noto Sans',
      },
    );
    // A Light original with Carlito's regular face is still matched; a Black one with Arimo Bold is not.
    expect(
      fontState({
        ...z,
        sourceFont: 'Calibri-Light',
        weight: 300,
        embeddedFont: { ...arimo, name: 'Carlito' },
      }).fontStatus,
    ).toBe('matched');
    expect(
      fontState({
        ...z,
        sourceFont: 'Arial-Black',
        weight: 900,
        bold: true,
        embeddedFont: { ...arimo, bold: true, weight: 700 },
      }).fontStatus,
    ).toBe('fallback');
  });

  it('names the installed face of this device as matched, never as the original', () => {
    const arial = { ...arimo, id: 'd1', name: 'Arial', library: undefined, device: true };
    expect(fontState({ ...base, embeddedFont: arial, text: 'Invoice w' })).toEqual({
      fontStatus: 'matched',
      fontLabel: 'Arial',
    });
    // While the PDF's own subset has every letter, the text is still its own (EXACT).
    expect(fontState({ ...base, embeddedFont: arial }).fontStatus).toBe('exact');
  });

  it('keeps no status for new text or a font the user picked', () => {
    expect(fontState({ ...base, fontStatus: undefined })).toEqual({
      fontStatus: undefined,
      fontLabel: undefined,
    });
  });
});

describe('coversText', () => {
  const glyphs = { a: [1, 0.5], b: [2, 0.5], ' ': [3, 0.25] } as const;
  it('needs every character, never writes right-to-left text, and accepts a missing space', () => {
    expect(
      coversText(
        { pdfFont: { descriptorId: '', resourceName: '', objectRef: null, path: [], glyphs } },
        'ab ba',
      ),
    ).toBe(true);
    expect(
      coversText(
        { pdfFont: { descriptorId: '', resourceName: '', objectRef: null, path: [], glyphs } },
        'abc',
      ),
    ).toBe(false);
    expect(
      coversText({ pdfFont: { descriptorId: '', resourceName: '', objectRef: null, path: [] } }, 'ab'),
    ).toBe(false);
    const { a, b } = glyphs;
    const noSpace = { descriptorId: '', resourceName: '', objectRef: null, path: [], glyphs: { a, b } };
    expect(coversText({ pdfFont: noSpace }, 'ab ba')).toBe(true);
    expect(coversText({ pdfFont: { ...noSpace, glyphs: { ...noSpace.glyphs, م: [4, 0.5] } } }, 'ab م')).toBe(
      false,
    );
    expect(coversText({ pdfFont: { ...noSpace, glyphs: { ...noSpace.glyphs, م: [4, 0.5] } } }, 'م')).toBe(
      false,
    );
  });

  it("counts the paragraph's other fonts in the same style", () => {
    const pdfFont = { descriptorId: 'F2', resourceName: 'F2', objectRef: '2 0 R', path: [], glyphs };
    const other = { ...pdfFont, descriptorId: 'F4', glyphs: { M: [5, 0.8] } as const };
    expect(coversText({ pdfFont }, 'Mab')).toBe(false);
    expect(coversText({ pdfFont, otherFonts: [other] }, 'Mab')).toBe(true);
    expect(coversText({ pdfFont, otherFonts: [other] }, 'Mabc')).toBe(false);
  });
});

describe('standardFamily', () => {
  it('trusts the name and the font program over a Serif flag generators often set on sans fonts', () => {
    const serifFlag = { serif: true };
    for (const name of [
      'Helvetica',
      'Arial',
      'Proxima Nova',
      'Gilroy',
      'Avenir LT Std Roman',
      'DIN Pro',
      'Inter',
    ])
      expect(standardFamily(name, serifFlag), name).toBe('Helvetica');
    for (const name of ['Times New Roman', 'Georgia', 'Roboto Serif', 'Noto Serif'])
      expect(standardFamily(name), name).toBe('Times');
    expect(standardFamily('Source Sans 3', serifFlag)).toBe('Helvetica');
    expect(standardFamily('Consolas')).toBe('Courier');
    // An opaque name: the embedded program's own class, then the flag.
    expect(standardFamily('', { serif: true, programSerif: false })).toBe('Helvetica');
    expect(standardFamily('', { serif: false, programSerif: true })).toBe('Times');
    expect(standardFamily('', serifFlag)).toBe('Times');
    expect(standardFamily('', {}, 'serif')).toBe('Times');
    expect(standardFamily('', {}, 'sans-serif')).toBe('Helvetica');
  });
});
