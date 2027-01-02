import { readFileSync } from 'node:fs';
import fontkit from '@pdf-lib/fontkit';
import {
  cmyk,
  degrees,
  grayscale,
  PDFDict,
  PDFDocument,
  PDFName,
  PDFString,
  rgb,
  StandardFontEmbedder,
  StandardFonts,
  type PDFContext,
  type PDFFont,
  type PDFRef,
} from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import { mul, type TextShow } from './content-stream';
import {
  decodeText,
  encodeText,
  glyphNameToUnicode,
  glyphWidth,
  pageContentBytes,
  parseCMap,
  pathKey,
  readFontDescriptor,
  readResourceFonts,
  scanPageText,
  sfntStyle,
  streamBytes,
} from './pdf-fonts';

const LIBERATION = 'node_modules/pdfjs-dist/standard_fonts/LiberationSans-';
const sansRegular = new Uint8Array(readFileSync(`${LIBERATION}Regular.ttf`));
const sansBold = new Uint8Array(readFileSync(`${LIBERATION}Bold.ttf`));
const sansItalic = new Uint8Array(readFileSync(`${LIBERATION}Italic.ttf`));
const latoBold = new Uint8Array(readFileSync('public/fonts/library/lato/lato-latin-700-normal.woff'));

const enc = (s: string) => Uint8Array.from(s, (c) => c.charCodeAt(0) & 0xff);

/** A ToUnicode CMap covering only some codes, as a subset font would have. */
const SUBSET_CMAP = `/CIDInit /ProcSet findresource begin 12 dict begin begincmap
/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def
/CMapName /Adobe-Identity-UCS def /CMapType 2 def
1 begincodespacerange <00> <FF> endcodespacerange
7 beginbfchar
<20> <0020> <49> <0049> <6E> <006E> <76> <0076> <6F> <006F> <69> <0069> <65> <0065>
endbfchar
2 beginbfrange
<30> <39> <0030>
<61> <63> [<0061> <0062> <0063>]
endbfrange
endcmap CMapName currentdict /CMap defineresource pop end end`;
const SUBSET_COVERAGE = ' 0123456789Iabceinov';

/** Helvetica-Bold AFM widths for codes 32–126 (Arial Bold is metric-compatible). */
const boldWidths = () => {
  const afm = StandardFontEmbedder.for('Helvetica-Bold' as Parameters<typeof StandardFontEmbedder.for>[0]);
  return Array.from({ length: 95 }, (_, i) => afm.widthOfTextAtSize(String.fromCharCode(32 + i), 1000));
};

/** Simple TrueType font, WinAnsi, subset-tagged, with a partial ToUnicode map (like Word output). */
function subsetTrueType(ctx: PDFContext): PDFRef {
  const file = ctx.register(ctx.flateStream(sansBold, { Length1: sansBold.length }));
  const descriptor = ctx.register(
    ctx.obj({
      Type: 'FontDescriptor',
      FontName: 'ABCDEE+Arial-BoldMT',
      FontFamily: PDFString.of('Arial'),
      Flags: 32,
      FontBBox: [-628, -376, 2000, 1010],
      ItalicAngle: 0,
      Ascent: 905,
      Descent: -212,
      CapHeight: 716,
      StemV: 80,
      FontFile2: file,
    }),
  );
  return ctx.register(
    ctx.obj({
      Type: 'Font',
      Subtype: 'TrueType',
      BaseFont: 'ABCDEE+Arial-BoldMT',
      FirstChar: 32,
      LastChar: 126,
      Widths: boldWidths(),
      Encoding: 'WinAnsiEncoding',
      FontDescriptor: descriptor,
      ToUnicode: ctx.register(ctx.flateStream(SUBSET_CMAP)),
    }),
  );
}

interface Fixture {
  bytes: Uint8Array;
  lato: PDFFont;
}

/**
 * One page exercising every text-state feature: a subset TrueType font (F1), a standard font
 * (F2), a pdf-lib Type0 Identity-H font (F3), Tc/Tw/Tz/Ts, TJ kerning, ' and ", gray/CMYK/RGB
 * and ICC colour, ExtGState alpha, a rotated Tm, cm and a form XObject with its own resources.
 */
async function featurePdf(): Promise<Fixture> {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const ctx = doc.context;
  const page = doc.addPage([595, 842]);
  const f1 = subsetTrueType(ctx);
  const helvetica = await doc.embedFont(StandardFonts.Helvetica);
  const lato = await doc.embedFont(latoBold, { subset: true });
  const hex = (text: string) => lato.encodeText(text).toString();
  page.node.setFontDictionary(PDFName.of('F1'), f1);
  page.node.setFontDictionary(PDFName.of('F2'), helvetica.ref);
  page.node.setFontDictionary(PDFName.of('F3'), lato.ref);
  page.node.setExtGState(PDFName.of('GS1'), ctx.obj({ Type: 'ExtGState', ca: 0.5 }));
  const icc = ctx.register(ctx.stream(new Uint8Array(128), { N: 3, Alternate: 'DeviceRGB' }));
  page.node.Resources()!.set(PDFName.of('ColorSpace'), ctx.obj({ CS0: ['ICCBased', icc] }));
  const form = ctx.register(
    ctx.flateStream('BT /F1 8 Tf 5 5 Td (nice) Tj ET', {
      Type: 'XObject',
      Subtype: 'Form',
      BBox: [0, 0, 300, 300],
      Matrix: [1, 0, 0, 1, 10, 20],
      Resources: { Font: { F1: f1 } },
    }),
  );
  page.node.setXObject(PDFName.of('Fm0'), form);
  const content = [
    'q 0.25 g',
    'BT /F1 11 Tf 72 760 Td (Invoice 2026) Tj ET',
    // Text state (Tc, Tw, Tz, Ts) persists across BT/ET until Q.
    'q BT /F1 10.5 Tf 1.2 Tc 3 Tw 90 Tz 72 730 Td [(Invoice) -250 (2026)] TJ ET Q',
    'q BT /F1 14 Tf 2 Ts 0 1 1 0 k 72 700 Td (abc) Tj ET Q',
    'BT /F1 12 Tf 16 TL 72 670 Td (one) Tj (once) \' 4 0.5 (vice) " ET',
    '/GS1 gs BT /F1 9 Tf 0.866 0.5 -0.5 0.866 300 500 Tm (bevan) Tj ET',
    '/CS0 cs 0.2 0.4 0.6 sc BT /F1 9 Tf 72 560 Td (ice) Tj ET',
    '2 0 0 2 0 0 cm /Fm0 Do',
    'Q',
    `BT /F2 12 Tf 0 0 1 rg 300 760 Td (${'Helvetica Invoice'}) Tj ET`,
    `BT /F3 13 Tf 300 730 Td ${hex('Invoice 4026')} Tj ET`,
    `BT /F3 13 Tf 300 700 Td [${hex('In')} -500 ${hex('voice')}] TJ ET`,
  ].join('\n');
  page.node.set(PDFName.of('Contents'), ctx.register(ctx.flateStream(content)));
  return { bytes: await doc.save(), lato };
}

interface Item {
  str: string;
  transform: number[];
  width: number;
}
async function pdfjsItems(bytes: Uint8Array): Promise<Item[]> {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await pdfjs.getDocument({ data: bytes.slice(), verbosity: 0 }).promise;
  const page = await doc.getPage(1);
  const content = await page.getTextContent();
  await doc.loadingTask.destroy();
  return content.items.filter((i): i is typeof i & Item => 'str' in i && !!i.str.trim()) as Item[];
}

async function scanFirstPage(bytes: Uint8Array) {
  const doc = await PDFDocument.load(bytes);
  return { doc, scan: scanPageText(doc.getPage(0)) };
}

/**
 * Advance from the first glyph origin to the end of the last glyph. endPoint is the pen
 * position, which also includes the Tc (and Tw) after the last glyph; pdf.js widths do not.
 */
function visibleAdvance(show: TextShow): number {
  const last = show.glyphs!.at(-1)!;
  const unit = Math.hypot(...mul(show.textMatrix, show.ctm).slice(0, 2));
  const trailing =
    (show.charSpacing + (last.length === 1 && last.code === 32 ? show.wordSpacing : 0)) *
    (show.hScale / 100) *
    unit;
  return Math.hypot(show.endPoint![0] - show.origin[0], show.endPoint![1] - show.origin[1]) - trailing;
}

const fontOf = (scan: ReturnType<typeof scanPageText>, show: TextShow) =>
  scan.fonts.get(pathKey(show.path))!.get(show.font!)!;

describe('scanPageText against pdf.js', () => {
  it('finds every pdf.js text item at a glyph origin, with the same matrix', async () => {
    const { bytes } = await featurePdf();
    const [{ scan }, items] = await Promise.all([scanFirstPage(bytes), pdfjsItems(bytes)]);
    expect(scan.shows).toHaveLength(12);
    expect(items.length).toBeGreaterThanOrEqual(12);
    for (const item of items) {
      const [, , , , e, f] = item.transform;
      const hit = scan.shows.find((s) =>
        s.glyphs!.some((g) => Math.abs(g.x - e) < 0.01 && Math.abs(g.y - f) < 0.01),
      );
      expect(hit, `"${item.str}" at ${e},${f}`).toBeDefined();
      // Same text space → user space matrix (scale, rotation, Tz) as pdf.js.
      for (let i = 0; i < 4; i++) expect(hit!.matrix[i]).toBeCloseTo(item.transform[i], 2);
    }
    // Shows that start an item: decoded text matches, and the advance matches pdf.js' width.
    let compared = 0;
    for (const show of scan.shows) {
      const item = items.find(
        (i) =>
          Math.abs(i.transform[4] - show.origin[0]) < 0.01 &&
          Math.abs(i.transform[5] - show.origin[1]) < 0.01,
      );
      expect(item, decodeText(fontOf(scan, show), show.bytes)).toBeDefined();
      const text = decodeText(fontOf(scan, show), show.bytes);
      if (item!.str !== text) continue; // pdf.js inserted a space for a TJ gap
      expect(visibleAdvance(show)).toBeCloseTo(item!.width, 1);
      compared++;
    }
    expect(compared).toBeGreaterThanOrEqual(10);
  });

  it('reports font, size, spacing, colour, alpha and form paths', async () => {
    const { bytes } = await featurePdf();
    const { scan } = await scanFirstPage(bytes);
    const byText = new Map(scan.shows.map((s) => [decodeText(fontOf(scan, s), s.bytes), s]));
    expect(byText.get('Invoice 2026')).toMatchObject({
      font: 'F1',
      size: 11,
      fill: { space: 'gray', hex: '#404040' },
    });
    expect(byText.get('Invoice2026')).toMatchObject({
      size: 10.5,
      charSpacing: 1.2,
      wordSpacing: 3,
      hScale: 90,
    });
    expect(byText.get('Invoice2026')!.parts.map((p) => p.kind)).toEqual(['string', 'adjust', 'string']);
    expect(byText.get('abc')).toMatchObject({
      rise: 2,
      fill: { space: 'cmyk', comps: [0, 1, 1, 0], hex: '#ff2e17' },
    });
    expect(byText.get('once')).toMatchObject({ op: "'", origin: [72, 654] });
    expect(byText.get('vice')).toMatchObject({
      op: '"',
      wordSpacing: 4,
      charSpacing: 0.5,
      origin: [72, 638],
    });
    expect(byText.get('bevan')!.alpha).toBe(0.5);
    byText
      .get('bevan')!
      .matrix.forEach((v, i) => expect(v).toBeCloseTo([9 * 0.866, 4.5, -4.5, 9 * 0.866, 300, 500][i], 9));
    expect(byText.get('ice')!.fill).toEqual({
      space: 'rgb',
      comps: [0.2, 0.4, 0.6],
      hex: '#336699',
      name: 'CS0',
    });
    expect(byText.get('nice')).toMatchObject({ path: ['Fm0'], origin: [30, 50], size: 8 });
    expect(byText.get('Helvetica Invoice')).toMatchObject({ font: 'F2', fill: { hex: '#0000ff' }, alpha: 1 });
    expect(byText.get('Invoice 2026 ')).toBeUndefined();
    expect(scan.xobjects).toMatchObject([{ name: 'Fm0', kind: 'form', expanded: true }]);
    // Byte ranges point into the decoded page content.
    const tj = byText.get('Invoice2026')!;
    expect(new TextDecoder('latin1').decode(scan.content.slice(tj.start, tj.end))).toBe(
      '[(Invoice) -250 (2026)] TJ',
    );
  });
});

describe('readFontDescriptor', () => {
  it('reads a subset simple TrueType font (Word-like)', async () => {
    const { bytes } = await featurePdf();
    const { doc } = await scanFirstPage(bytes);
    const fonts = readResourceFonts(doc.getPage(0).node.Resources());
    const d = fonts.get('F1')!;
    expect(d).toMatchObject({
      resourceName: 'F1',
      subtype: 'TrueType',
      encoding: 'winansi',
      bytesPerCode: 1,
      isSubset: true,
      embedded: { kind: 'FontFile2', subtype: null },
      fontFamily: 'Arial',
      flags: 32,
      ascent: 905,
      descent: -212,
      capHeight: 716,
      fontBBox: [-628, -376, 2000, 1010],
      weight: 700,
      italic: false,
      reusable: true,
      reuseIssue: null,
      coverage: SUBSET_COVERAGE,
    });
    expect(d.ref).toMatch(/^\d+ 0 R$/);
    expect(d.baseFont).toMatchObject({ subsetTag: 'ABCDEE', family: 'Arial', display: 'Arial Bold' });
    // Widths match /Widths; ToUnicode round trip; glyphs outside the subset are missing.
    expect(glyphWidth(d, 0x49) * 1000).toBe(boldWidths()[0x49 - 32]);
    const { bytes: codes, missing } = encodeText(d, 'Invoice 2026');
    expect([...codes]).toEqual([...enc('Invoice 2026')]);
    expect(missing).toEqual([]);
    expect(decodeText(d, codes)).toBe('Invoice 2026');
    expect(encodeText(d, 'Invoiced Zone').missing).toEqual(['d', 'Z']);
    // The encoding still decodes codes the ToUnicode map omits.
    expect(decodeText(d, enc('dZ'))).toBe('dZ');
  });

  it('reads a non-embedded standard font with AFM widths', async () => {
    const { bytes } = await featurePdf();
    const { doc } = await scanFirstPage(bytes);
    const d = readResourceFonts(doc.getPage(0).node.Resources()).get('F2')!;
    expect(d).toMatchObject({
      subtype: 'Type1',
      encoding: 'winansi',
      embedded: null,
      isSubset: false,
      reusable: true,
    });
    expect(d.baseFont.display).toBe('Helvetica');
    expect(glyphWidth(d, 0x49) * 1000).toBe(278);
    expect(glyphWidth(d, 0x80) * 1000).toBe(556); // Euro
    expect(decodeText(d, encodeText(d, 'Café € — Invoice').bytes)).toBe('Café € — Invoice');
    expect(d.coverage).toContain('€');
    expect(encodeText(d, 'ق').missing).toEqual(['ق']);
  });

  it('reads a pdf-lib Type0 Identity-H font with W widths and ToUnicode', async () => {
    const { bytes, lato } = await featurePdf();
    const { doc } = await scanFirstPage(bytes);
    const d = readResourceFonts(doc.getPage(0).node.Resources()).get('F3')!;
    expect(d).toMatchObject({
      subtype: 'Type0',
      cidSubtype: 'CIDFontType2',
      encoding: 'identity-h',
      bytesPerCode: 2,
      vertical: false,
      embedded: { kind: 'FontFile2' },
      weight: 700,
      reusable: true,
    });
    expect(d.baseFont.family).toBe('Lato');
    expect(d.coverage).toBe(' 0246Icenoiv'.split('').sort().join(''));
    const encoded = encodeText(d, 'Invoice');
    expect(encoded.missing).toEqual([]);
    expect(decodeText(d, encoded.bytes)).toBe('Invoice');
    expect(Buffer.from(encoded.bytes).toString('hex').toUpperCase()).toBe(
      lato.encodeText('Invoice').asString(),
    );
    // Widths match the font program's advance widths.
    const program = fontkit.create(Buffer.from(latoBold));
    const glyph = program.glyphForCodePoint(0x49);
    const code = (encoded.bytes[0] << 8) | encoded.bytes[1];
    expect(glyphWidth(d, code) * 1000).toBeCloseTo((glyph.advanceWidth * 1000) / program.unitsPerEm, 0);
    expect(encodeText(d, 'Z').missing).toEqual(['Z']);
  });
});

describe('hand-made font dictionaries', () => {
  const make = async () => {
    const doc = await PDFDocument.create();
    return doc.context;
  };
  const read = (ctx: PDFContext, literal: Record<string, unknown>, name = 'F1') =>
    readFontDescriptor(ctx.obj(literal as never) as unknown as PDFDict, name);

  it('resolves /Differences glyph names over a base encoding, with AFM widths', async () => {
    const ctx = await make();
    const d = read(ctx, {
      Type: 'Font',
      Subtype: 'Type1',
      BaseFont: 'Helvetica',
      Encoding: {
        Type: 'Encoding',
        BaseEncoding: 'WinAnsiEncoding',
        Differences: [65, 'B', 'A', 'uni00E9', 128, 'Euro', 'f_i', 'a.sc', 'u1F600'],
      },
    });
    expect(d).toMatchObject({ encoding: 'differences', baseEncoding: 'winansi', reusable: true });
    expect(decodeText(d, Uint8Array.of(65, 66, 67, 128, 129, 130, 131))).toBe('BAé€fia😀');
    expect([...encodeText(d, 'BA').bytes]).toEqual([65, 66]);
    expect(encodeText(d, 'C').missing).toEqual(['C']);
    expect(glyphWidth(d, 65) * 1000).toBe(667); // the B glyph
    expect(glyphWidth(d, 66) * 1000).toBe(667); // the A glyph
  });

  it('maps MacRoman and Standard encodings', async () => {
    const ctx = await make();
    const mac = read(ctx, {
      Type: 'Font',
      Subtype: 'TrueType',
      BaseFont: 'Times-Roman',
      Encoding: 'MacRomanEncoding',
    });
    expect(decodeText(mac, Uint8Array.of(0x8e, 0xa5, 0xd2, 0xdb, 0xff))).toBe('é•“¤ˇ');
    const std = read(ctx, { Type: 'Font', Subtype: 'Type1', BaseFont: 'Times-Bold' });
    expect(std).toMatchObject({ encoding: 'builtin', reusable: true });
    expect(decodeText(std, enc("'`A"))).toBe('’‘A');
    expect(glyphWidth(std, 0x41) * 1000).toBe(722);
    const symbol = read(ctx, { Type: 'Font', Subtype: 'Type1', BaseFont: 'Symbol' });
    expect(decodeText(symbol, Uint8Array.of(0x61))).toBe('α');
  });

  it('reads Type3 widths through the font matrix and refuses to reuse it', async () => {
    const ctx = await make();
    const d = read(ctx, {
      Type: 'Font',
      Subtype: 'Type3',
      FontMatrix: [0.01, 0, 0, 0.01, 0, 0],
      FirstChar: 97,
      Widths: [50, 70],
      Encoding: { Differences: [97, 'a', 'b'] },
      CharProcs: {},
    });
    expect(d).toMatchObject({ subtype: 'Type3', reusable: false, fontMatrix: [0.01, 0, 0, 0.01, 0, 0] });
    expect(d.reuseIssue).toMatch(/Type 3/);
    expect(glyphWidth(d, 98)).toBeCloseTo(0.7);
  });

  it('refuses Type0 fonts without ToUnicode, vertical or with other CMaps', async () => {
    const ctx = await make();
    const cid = (extra: Record<string, unknown> = {}) => ({
      Type: 'Font',
      Subtype: 'Type0',
      BaseFont: 'ABCDEF+MSGothic',
      DescendantFonts: [
        {
          Type: 'Font',
          Subtype: 'CIDFontType2',
          BaseFont: 'ABCDEF+MSGothic',
          DW: 500,
          W: [1, [600, 700], 10, 20, 250],
        },
      ],
      ...extra,
    });
    const noMap = read(ctx, cid({ Encoding: 'Identity-H' }));
    expect(noMap).toMatchObject({ reusable: false, reuseIssue: 'The font has no ToUnicode map.' });
    expect([1, 2, 3, 10, 20, 21].map((c) => glyphWidth(noMap, c) * 1000)).toEqual([
      600, 700, 500, 250, 250, 500,
    ]);
    expect(read(ctx, cid({ Encoding: 'Identity-V' }))).toMatchObject({ vertical: true, reusable: false });
    expect(read(ctx, cid({ Encoding: 'UniJIS-UCS2-H' }))).toMatchObject({
      encoding: 'cmap',
      reusable: false,
    });
  });

  it('refuses a subset without ToUnicode and an embedded font with unknown encoding', async () => {
    const ctx = await make();
    const file = ctx.register(ctx.stream(sansRegular));
    const fd = { Type: 'FontDescriptor', Flags: 4, FontFile2: file };
    expect(
      read(ctx, {
        Type: 'Font',
        Subtype: 'TrueType',
        BaseFont: 'ABCDEF+Foo',
        Encoding: 'WinAnsiEncoding',
        FontDescriptor: fd,
      }),
    ).toMatchObject({ reusable: false, isSubset: true });
    expect(
      read(ctx, { Type: 'Font', Subtype: 'TrueType', BaseFont: 'Foo', FontDescriptor: fd }),
    ).toMatchObject({
      encoding: 'builtin',
      reusable: false,
      symbolic: true,
    });
  });

  it('takes the weight from the OS/2 table when the name is opaque', async () => {
    const ctx = await make();
    const type0 = (bytes: Uint8Array, extra: Record<string, unknown> = {}) =>
      read(ctx, {
        Type: 'Font',
        Subtype: 'Type0',
        BaseFont: 'CIDFont+F1',
        Encoding: 'Identity-H',
        DescendantFonts: [
          {
            Type: 'Font',
            Subtype: 'CIDFontType2',
            BaseFont: 'CIDFont+F1',
            FontDescriptor: {
              Type: 'FontDescriptor',
              Flags: 32,
              FontFile2: ctx.register(ctx.flateStream(bytes)),
              ...extra,
            },
          },
        ],
      });
    expect(type0(sansBold)).toMatchObject({ weight: 700, italic: false });
    expect(type0(sansItalic)).toMatchObject({ weight: 400, italic: true });
    expect(type0(sansRegular, { FontWeight: 300 }).weight).toBe(300);
    expect(type0(new Uint8Array(64)).weight).toBe(400);
    expect(type0(sansRegular).baseFont.opaque).toBe(true);
  });

  it('uses ForceBold, Italic flags and ItalicAngle', async () => {
    const ctx = await make();
    const d = read(ctx, {
      Type: 'Font',
      Subtype: 'TrueType',
      BaseFont: 'F7',
      FontDescriptor: { Type: 'FontDescriptor', Flags: (1 << 18) | 2, ItalicAngle: -12 },
    });
    expect(d).toMatchObject({ weight: 700, italic: true, serif: true });
  });

  it('never throws on malformed or hostile dictionaries', async () => {
    const ctx = await make();
    const garbage = ctx.register(ctx.stream(Uint8Array.from({ length: 5000 }, (_, i) => (i * 7919) % 256)));
    const cases: Record<string, unknown>[] = [
      {},
      { Subtype: 'Type0' },
      { Subtype: 'Type0', DescendantFonts: 5, Encoding: garbage, ToUnicode: garbage },
      {
        Subtype: 'Type0',
        Encoding: 'Identity-H',
        DescendantFonts: [{ W: [0, 4294967295, 500, 'x', [1, 2], 3] }],
      },
      {
        Subtype: 'TrueType',
        Widths: Array(5000).fill(1),
        FirstChar: -50,
        Encoding: { Differences: Array(3000).fill('A') },
      },
      { Subtype: 'Type1', BaseFont: 7, FontDescriptor: { Flags: 'x', FontFile: garbage, FontBBox: [1] } },
      { Subtype: 'Type3', FontMatrix: [0, 0], Widths: ['a'] },
    ];
    for (const literal of cases) expect(() => read(ctx, literal)).not.toThrow();
    const big = read(ctx, cases[3]);
    expect(big.cidWidths.size).toBeLessThanOrEqual(65_536);
  });
});

describe('parseCMap', () => {
  it('reads codespace, bfchar and bfrange (string and array forms)', () => {
    const { map, codeLength } = parseCMap(enc(SUBSET_CMAP));
    expect(codeLength).toBe(1);
    expect(map.get(0x49)).toBe('I');
    expect(map.get(0x35)).toBe('5');
    expect(map.get(0x62)).toBe('b');
    expect(map.size).toBe(20);
  });

  it('handles 2-byte codes, ligatures and surrogate pairs', () => {
    const { map, codeLength } = parseCMap(
      enc(
        '1 begincodespacerange <0000> <FFFF> endcodespacerange 3 beginbfchar <0003> <00660069> <0004> <D83DDE00> <0005> <41> endbfchar 1 beginbfrange <0010> <0012> <0627> endbfrange',
      ),
    );
    expect(codeLength).toBe(2);
    expect([3, 4, 5, 0x10, 0x11, 0x12].map((c) => map.get(c))).toEqual(['fi', '😀', 'A', 'ا', 'ب', 'ة']);
  });

  it('bounds huge ranges and survives garbage', () => {
    const { map } = parseCMap(
      enc(
        '1 beginbfrange <00000000> <FFFFFFFF> <0041> endbfrange 9 beginbfrange <00> <FF> <0041> endbfrange',
      ),
    );
    expect(map.size).toBeLessThanOrEqual(131_072);
    let seed = 99;
    const rand = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
    for (let i = 0; i < 100; i++) {
      const junk = Uint8Array.from({ length: 2000 }, () => Math.floor(rand() * 256));
      expect(() => parseCMap(junk)).not.toThrow();
    }
  });
});

describe('helpers', () => {
  it('maps glyph names to Unicode', () => {
    expect(
      [
        'A',
        'eacute',
        'Euro',
        'uni0627',
        'uni00660069',
        'u1F600',
        'f_f_i',
        'one.oldstyle',
        'alpha',
        'g123',
      ].map((n) => glyphNameToUnicode(n)),
    ).toEqual(['A', 'é', '€', 'ا', 'fi', '😀', 'ffi', '1', 'α', undefined]);
  });

  it('reads OS/2 weight, italic and serif style, rejecting non-fonts', () => {
    expect(sfntStyle(sansBold)).toEqual({ weight: 700, italic: false, serif: false });
    expect(sfntStyle(sansItalic)).toEqual({ weight: 400, italic: true, serif: false });
    expect(sfntStyle(new Uint8Array(100))).toBeNull();
    expect(sfntStyle(sansBold.slice(0, 200))).toBeNull();
  });

  it('caps inflated stream size and joins content streams', async () => {
    const doc = await PDFDocument.create();
    const ctx = doc.context;
    const bomb = ctx.flateStream(new Uint8Array(4 << 20));
    expect(streamBytes(bomb, 1 << 20)).toBeNull();
    expect(streamBytes(bomb)?.length).toBe(4 << 20);
    expect(streamBytes(ctx.obj(5))).toBeNull();
    const page = doc.addPage();
    page.drawText('First', { x: 10, y: 10, size: 12, color: grayscale(0.2) });
    page.node.addContentStream(ctx.register(ctx.flateStream('BT /F1 9 Tf (Second) Tj ET')));
    const text = new TextDecoder('latin1').decode(pageContentBytes(page));
    expect(text).toMatch(/Tj[\s\S]*\(Second\) Tj/);
  });

  it('scans pdf-lib drawText output with colours, rotation and decimal sizes', async () => {
    const doc = await PDFDocument.create();
    const page = doc.addPage([595, 842]);
    const bold = await doc.embedFont(StandardFonts.HelveticaBold);
    const times = await doc.embedFont(StandardFonts.TimesRomanItalic);
    page.drawText('Invoice 2026', { x: 72, y: 760, size: 10.5, font: bold, color: rgb(0.1, 0.1, 0.1) });
    page.drawText('Total due', {
      x: 72,
      y: 700,
      size: 12,
      font: times,
      color: cmyk(0, 0, 0, 1),
      rotate: degrees(30),
    });
    const bytes = await doc.save();
    const [{ scan }, items] = await Promise.all([scanFirstPage(bytes), pdfjsItems(bytes)]);
    expect(scan.shows).toHaveLength(2);
    const [first, second] = scan.shows;
    const f1 = fontOf(scan, first);
    expect(f1.baseFont.display).toBe('Helvetica Bold');
    expect(decodeText(f1, first.bytes)).toBe('Invoice 2026');
    expect(first).toMatchObject({ size: 10.5, fill: { space: 'rgb', hex: '#1a1a1a' } });
    expect(fontOf(scan, second)).toMatchObject({ weight: 400, italic: true });
    expect(second.fill).toMatchObject({ space: 'cmyk', comps: [0, 0, 0, 1] });
    for (const [show, item] of [
      [first, items[0]],
      [second, items[1]],
    ] as const) {
      show.matrix.forEach((v, i) => expect(v).toBeCloseTo(item.transform[i], 2));
      expect(visibleAdvance(show)).toBeCloseTo(item.width, 1);
    }
  });
});
