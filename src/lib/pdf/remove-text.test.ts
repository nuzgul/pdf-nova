import { PDFArray, PDFDocument, PDFName, PDFRawStream } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import { scanPageText, streamBytes } from './pdf-fonts';
import { KEPT, removeText } from './remove-text';

const glyphCodes = (doc: PDFDocument) =>
  scanPageText(doc.getPage(0))
    .shows.flatMap((s) => s.glyphs!.map((g) => String.fromCharCode(g.code)))
    .join('');

/** A Type0 font with the predefined CMap UniGB-UCS2-H (as iText writes STSong-Light): code = Unicode, not CID. */
async function ucs2Font(): Promise<PDFDocument> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([400, 200]);
  const ctx = doc.context;
  const cid = ctx.obj({
    Type: 'Font',
    Subtype: 'CIDFontType0',
    BaseFont: 'STSong-Light',
    CIDSystemInfo: { Registry: PDFName.of('Adobe'), Ordering: 'GB1', Supplement: 2 },
    DW: 1000,
    W: [34, 35, 500], // CIDs of A (34) and B (35) in Adobe-GB1 are half width
  });
  const font = ctx.obj({
    Type: 'Font',
    Subtype: 'Type0',
    BaseFont: 'STSong-Light-UniGB-UCS2-H',
    Encoding: 'UniGB-UCS2-H',
    DescendantFonts: [ctx.register(cid)],
  });
  page.node.set(PDFName.of('Resources'), ctx.obj({ Font: ctx.obj({ F1: ctx.register(font) }) }));
  // "AAAABBBB" in UCS-2 at 20 pt: viewers place the A's at x 100–140 and the B's at x 140–180.
  page.node.set(
    PDFName.of('Contents'),
    ctx.register(ctx.stream('BT /F1 20 Tf 100 100 Td <00410041004100410042004200420042> Tj ET')),
  );
  return doc;
}

describe('removeText', () => {
  it('does not rewrite text of a Type0 font with a non-Identity CMap (its glyph metrics are not modelled)', async () => {
    const doc = await ucs2Font();
    const reasons = removeText(doc, doc.getPage(0), [
      {
        x: 140,
        y: 80,
        w: 40,
        h: 25,
        size: 20,
        rotation: 0,
        lines: [{ x: 140, baseline: 100, w: 40, cut: true }],
      },
    ]);
    expect(reasons).toEqual([KEPT.font]); // covered, original kept: nothing claimed removed
    expect(glyphCodes(doc)).toBe('AAAABBBB');
  });

  it('keeps the cover when a content part cannot be decoded, instead of dropping that part', async () => {
    const doc = await PDFDocument.create();
    const page = doc.addPage([400, 200]);
    const ctx = doc.context;
    page.node.set(
      PDFName.of('Resources'),
      ctx.obj({ Font: ctx.obj({ F1: ctx.obj({ Type: 'Font', Subtype: 'Type1', BaseFont: 'Helvetica' }) }) }),
    );
    const broken = ctx.register(
      PDFRawStream.of(ctx.obj({ Filter: 'FlateDecode' }), new TextEncoder().encode('not zlib data at all')),
    );
    const text = ctx.register(ctx.stream('BT /F1 20 Tf 100 100 Td (Hello) Tj ET'));
    page.node.set(PDFName.of('Contents'), ctx.obj([text, broken]));
    expect(streamBytes(ctx.lookup(broken))).toBeNull();
    const target = {
      x: 100,
      y: 80,
      w: 50,
      h: 25,
      size: 20,
      rotation: 0,
      lines: [{ x: 100, baseline: 100, w: 50 }],
    };
    expect(removeText(doc, page, [target])).toEqual([KEPT.page]);
    expect((page.node.Contents() as PDFArray).asArray()).toEqual([text, broken]);
  });

  it('keeps the cover when the content parts together exceed the decoding budget', async () => {
    const doc = await PDFDocument.create();
    const page = doc.addPage([400, 200]);
    const ctx = doc.context;
    // Each part alone fits the 32 MB budget; together they do not, so the page could only be rewritten partly.
    page.node.set(
      PDFName.of('Resources'),
      ctx.obj({ Font: ctx.obj({ F1: ctx.obj({ Type: 'Font', Subtype: 'Type1', BaseFont: 'Helvetica' }) }) }),
    );
    const filler = () => ctx.register(PDFRawStream.of(ctx.obj({}), new Uint8Array(17 << 20).fill(0x20)));
    const text = ctx.register(ctx.stream('BT /F1 20 Tf 100 100 Td (Hello) Tj ET'));
    page.node.set(PDFName.of('Contents'), ctx.obj([filler(), filler(), text]));
    const target = {
      x: 100,
      y: 80,
      w: 50,
      h: 25,
      size: 20,
      rotation: 0,
      lines: [{ x: 100, baseline: 100, w: 50 }],
    };
    expect(removeText(doc, page, [target])).toEqual([KEPT.page]);
  });
});
