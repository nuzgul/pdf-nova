import type { PDFDocument, PDFRef } from 'pdf-lib';

/**
 * A Type 3 font as Chromium (Skia) writes a variable web font: two thousand units to the em with y down, glyphs
 * named by number that only fill outlines, and a ToUnicode map. It holds a, b, c, d and the space (codes as in
 * ASCII): a square, a bar on a base, a bracket and a round shape.
 */
export function chromiumType3(doc: PDFDocument): PDFRef {
  const glyph = (w: number, body: string) =>
    doc.context.register(doc.context.flateStream(`${w} 0 0 -1400 ${w} 0 d1 ${body}`));
  const procs = {
    g1: glyph(1200, '100 0 m 1100 0 l 1100 -1000 l 100 -1000 l h f'),
    g2: glyph(
      1200,
      '100 0 m 300 0 l 300 -1400 l 100 -1400 l h f 100 0 m 1100 0 l 1100 -600 l 100 -600 l h f',
    ),
    g3: glyph(
      1100,
      '100 0 m 1000 0 l 1000 -200 l 300 -200 l 300 -800 l 1000 -800 l 1000 -1000 l 100 -1000 l h f',
    ),
    g4: glyph(1400, '700 -1000 m 1500 -1000 1500 0 700 0 c -100 0 -100 -1000 700 -1000 c h f'),
    g5: glyph(600, ''),
  };
  const cmap = [
    '/CIDInit /ProcSet findresource begin 12 dict begin begincmap',
    '/CMapName /Adobe-Identity-UCS def /CMapType 2 def',
    '1 begincodespacerange <00> <FF> endcodespacerange',
    '5 beginbfchar <20> <0020> <61> <0061> <62> <0062> <63> <0063> <64> <0064> endbfchar',
    'endcmap CMapName currentdict /CMap defineresource pop end end',
  ].join('\n');
  const dict = doc.context.obj({
    Type: 'Font',
    Subtype: 'Type3',
    FontBBox: [0, -1400, 1500, 0],
    FontMatrix: [0.0005, 0, 0, -0.0005, 0, 0],
    CharProcs: procs,
    Encoding: { Type: 'Encoding', Differences: [32, 'g5', 97, 'g1', 'g2', 'g3', 'g4'] },
    FirstChar: 32,
    LastChar: 100,
    Widths: [600, ...Array(64).fill(0), 1200, 1200, 1100, 1400],
    Resources: {},
    ToUnicode: doc.context.register(doc.context.flateStream(cmap)),
  });
  return doc.context.register(dict);
}
