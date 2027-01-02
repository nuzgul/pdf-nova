import { readFileSync } from 'node:fs';
import {
  decodePDFRawStream,
  degrees,
  PDFArray,
  PDFDict,
  PDFDocument,
  PDFName,
  PDFRawStream,
  StandardFonts,
} from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import {
  addPageNumbers,
  addWatermark,
  assemblePages,
  cropPdf,
  imagesToPdf,
  mergePdfs,
  organizePages,
  PdfOpError,
  readMetadata,
  resizePdf,
  splitPdf,
  updateMetadata,
} from './ops';
import { inspectPdf } from '../../../tests/support/pdf-inspect';
import { fileContains } from '../../../tests/support/pdf-leaks';
import { isSignedPdf } from './client';

/** Build a test PDF whose pages are labelled "<label>-<n>" (visible via widths). */
async function makePdf(
  pages: number,
  opts: { size?: [number, number]; label?: string; rotate?: number } = {},
) {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 0; i < pages; i++) {
    const page = doc.addPage(opts.size ?? [300 + i, 400]);
    page.drawText(`${opts.label ?? 'p'}-${i + 1}`, { x: 20, y: 20, size: 12, font });
    if (opts.rotate) page.setRotation(degrees(opts.rotate));
  }
  doc.setTitle('Secret title');
  doc.setAuthor('Jane Doe');
  return doc.save();
}

const widths = async (bytes: Uint8Array) =>
  (await PDFDocument.load(bytes)).getPages().map((p) => Math.round(p.getWidth()));

describe('mergePdfs', () => {
  it('concatenates documents in order', async () => {
    const a = await makePdf(2); // widths 300, 301
    const b = await makePdf(3, { size: [500, 500] });
    const out = await mergePdfs([{ bytes: a }, { bytes: b }]);
    expect(await widths(out)).toEqual([300, 301, 500, 500, 500]);
  });

  it('respects per-file page selections and order', async () => {
    const a = await makePdf(4); // 300..303
    const out = await mergePdfs([{ bytes: a, pages: [3, 0] }]);
    expect(await widths(out)).toEqual([303, 300]);
  });

  it('applies per-page rotation', async () => {
    const out = await mergePdfs([{ bytes: await makePdf(2), pages: [0, 1], rotations: [90, 0] }]);
    expect((await PDFDocument.load(out)).getPages().map((p) => p.getRotation().angle)).toEqual([90, 0]);
  });

  it('adds one bookmark per file', async () => {
    const out = await mergePdfs(
      [
        { bytes: await makePdf(1), title: 'First' },
        { bytes: await makePdf(1), title: 'Second' },
      ],
      { bookmarks: true },
    );
    const doc = await PDFDocument.load(out);
    expect(doc.catalog.has(PDFName.of('Outlines'))).toBe(true);
  });

  it('rejects empty input and invalid pages', async () => {
    await expect(mergePdfs([])).rejects.toBeInstanceOf(PdfOpError);
    await expect(mergePdfs([{ bytes: await makePdf(1), pages: [5] }])).rejects.toThrow(/does not exist/);
  });

  it('reports non-PDF input clearly', async () => {
    await expect(mergePdfs([{ bytes: new TextEncoder().encode('hello') }])).rejects.toMatchObject({
      code: 'INVALID_PDF',
    });
  });

  it('sets the producer and does not claim pdf-lib', async () => {
    const out = await mergePdfs([{ bytes: await makePdf(1) }]);
    expect((await PDFDocument.load(out, { updateMetadata: false })).getProducer()).toBe('PDF NOVA');
  });
});

describe('splitPdf / organizePages', () => {
  it('splits into groups', async () => {
    const parts = await splitPdf(await makePdf(5), [[0, 1], [4]]);
    expect(parts).toHaveLength(2);
    expect(await widths(parts[0])).toEqual([300, 301]);
    expect(await widths(parts[1])).toEqual([304]);
  });

  it('reorders, deletes and rotates pages', async () => {
    const out = await organizePages(await makePdf(3), [
      { index: 2, rotate: 90 },
      { index: 0, rotate: -90 },
    ]);
    const doc = await PDFDocument.load(out);
    expect(doc.getPages().map((p) => Math.round(p.getWidth()))).toEqual([302, 300]);
    expect(doc.getPages().map((p) => p.getRotation().angle)).toEqual([90, 270]);
  });

  it('combines existing rotation with the requested rotation', async () => {
    const out = await organizePages(await makePdf(1, { rotate: 270 }), [{ index: 0, rotate: 180 }]);
    expect((await PDFDocument.load(out)).getPage(0).getRotation().angle).toBe(90);
  });

  /** Three pages; page 1 links to pages 2 and 3, and every page lists the same resources (page 3's form too). */
  async function linkedPdf() {
    const doc = await PDFDocument.create();
    const ctx = doc.context;
    const font = await doc.embedFont(StandardFonts.Helvetica);
    const pages = [0, 1, 2].map(() => doc.addPage([595, 842]));
    const salary = ctx.register(
      ctx.stream('BT /F 12 Tf 50 650 Td (CONFIDENTIAL-SALARY-FORM) Tj ET', {
        Type: 'XObject',
        Subtype: 'Form',
        BBox: [0, 0, 595, 842],
        Resources: ctx.obj({ Font: ctx.obj({ F: font.ref }) }),
      }),
    );
    const shared = ctx.register(
      ctx.obj({ Font: ctx.obj({ F: font.ref }), XObject: ctx.obj({ Salary: salary }) }),
    );
    const texts = ['TOC-PAGE', 'Chapter one', 'CONFIDENTIAL-SALARY-TABLE'];
    pages.forEach((page, i) => {
      page.node.set(PDFName.of('Resources'), shared);
      const draw = `BT /F 12 Tf 50 700 Td (${texts[i]}) Tj ET${i === 2 ? ' /Salary Do' : ''}`;
      page.node.set(PDFName.of('Contents'), ctx.register(ctx.stream(draw)));
    });
    const link = (target: number) =>
      ctx.register(
        ctx.obj({
          Type: 'Annot',
          Subtype: 'Link',
          Rect: [50, 690, 200, 715],
          Dest: [pages[target].ref, 'Fit'],
        }),
      );
    pages[0].node.set(PDFName.of('Annots'), ctx.obj([link(1), link(2)]));
    return doc.save();
  }

  const linkTargets = (doc: PDFDocument) =>
    (doc.getPage(0).node.Annots()?.asArray() ?? []).map((a) =>
      doc
        .getPages()
        .findIndex(
          (p) => p.ref === doc.context.lookup(a, PDFDict).lookup(PDFName.of('Dest'), PDFArray).get(0),
        ),
    );

  it('does not carry other pages into an extract through links or shared resources', async () => {
    const [part] = await splitPdf(await linkedPdf(), [[0]]);
    expect(await fileContains(part, 'CONFIDENTIAL')).toBe(false);
    expect(await fileContains(part, 'Chapter one')).toBe(false);
    const doc = await PDFDocument.load(part);
    expect(doc.getPageCount()).toBe(1);
    expect(linkTargets(doc)).toEqual([]); // links to pages that are not in the part are dropped
  });

  it('keeps links between the pages that are kept', async () => {
    const [part] = await splitPdf(await linkedPdf(), [[0, 1]]);
    expect(await fileContains(part, 'CONFIDENTIAL')).toBe(false);
    expect(linkTargets(await PDFDocument.load(part))).toEqual([1]);
    const organized = await organizePages(await linkedPdf(), [{ index: 2 }, { index: 0 }]);
    expect(linkTargets(await PDFDocument.load(organized)).length).toBe(0); // page 0 of the result is page 3
    const doc = await PDFDocument.load(organized);
    const first = doc
      .getPage(1)
      .node.Annots()!
      .asArray()
      .map((a) => doc.context.lookup(a, PDFDict));
    expect(
      first.map((a) =>
        doc.getPages().findIndex((p) => p.ref === a.lookup(PDFName.of('Dest'), PDFArray).get(0)),
      ),
    ).toEqual([0]);
  });

  it('merges and organizes without the pages that were left out', async () => {
    const merged = await mergePdfs([{ bytes: await linkedPdf(), pages: [0, 1] }]);
    expect(await fileContains(merged, 'CONFIDENTIAL')).toBe(false);
    const assembled = await assemblePages(
      [await linkedPdf()],
      [
        { source: 0, index: 1 },
        { source: 0, index: 1 },
      ],
    );
    expect(await fileContains(assembled, 'CONFIDENTIAL')).toBe(false);
    expect(await fileContains(assembled, 'TOC-PAGE')).toBe(false);
  });
});

describe('assemblePages', () => {
  it('interleaves, repeats and rotates pages from several sources', async () => {
    const a = await makePdf(2); // 300, 301
    const b = await makePdf(2, { size: [500, 500] });
    const out = await assemblePages(
      [a, b],
      [
        { source: 1, index: 0 },
        { source: 0, index: 1, rotate: 90 },
        { source: 0, index: 1 },
      ],
    );
    const doc = await PDFDocument.load(out);
    expect(doc.getPages().map((p) => Math.round(p.getWidth()))).toEqual([500, 301, 301]);
    expect(doc.getPages().map((p) => p.getRotation().angle)).toEqual([0, 90, 0]);
  });

  it('rejects unknown sources and pages', async () => {
    await expect(assemblePages([await makePdf(1)], [{ source: 0, index: 3 }])).rejects.toThrow(
      /does not exist/,
    );
    await expect(assemblePages([await makePdf(1)], [{ source: 2, index: 0 }])).rejects.toThrow(
      /Unknown source/,
    );
  });
});

describe('cropPdf / resizePdf', () => {
  it('sets a crop box from visual margins', async () => {
    const out = await cropPdf(await makePdf(1, { size: [600, 800] }), {
      margins: { top: 10, right: 20, bottom: 30, left: 40 },
    });
    const box = (await PDFDocument.load(out)).getPage(0).getCropBox();
    expect(box).toEqual({ x: 40, y: 30, width: 540, height: 760 });
  });

  it('maps visual margins through page rotation', async () => {
    const out = await cropPdf(await makePdf(1, { size: [600, 800], rotate: 90 }), {
      margins: { top: 10, right: 0, bottom: 0, left: 0 },
    });
    // Visual top of a 90° page is the user-space left edge.
    const box = (await PDFDocument.load(out)).getPage(0).getCropBox();
    expect(box.x).toBe(10);
    expect(box.width).toBe(590);
  });

  it('rejects margins larger than the page', async () => {
    await expect(
      cropPdf(await makePdf(1), { margins: { top: 300, right: 0, bottom: 300, left: 0 } }),
    ).rejects.toThrow(/larger than page/);
  });

  it('resizes pages to A4', async () => {
    const out = await resizePdf(await makePdf(1, { size: [612, 792] }), { size: 'a4' });
    const page = (await PDFDocument.load(out)).getPage(0);
    expect(Math.round(page.getWidth())).toBe(595);
    expect(Math.round(page.getHeight())).toBe(842);
  });
});

describe('stamping', () => {
  it('adds page numbers without changing page count', async () => {
    const out = await addPageNumbers(await makePdf(3), {
      position: 'bottom-center',
      format: 'Page {n} of {total}',
    });
    expect((await PDFDocument.load(out)).getPageCount()).toBe(3);
    expect(out.byteLength).toBeGreaterThan(0);
  });

  it('requires {n} in the format', async () => {
    await expect(
      addPageNumbers(await makePdf(1), { position: 'bottom-center', format: 'Page' }),
    ).rejects.toThrow(/\{n\}/);
  });

  it('supports header texts and tokens', async () => {
    const out = await addPageNumbers(await makePdf(2), {
      position: 'bottom-right',
      format: '{n}/{total}',
      extraTexts: [{ text: 'Report {date}', position: 'top-left' }],
      date: '2026-01-01',
    });
    expect((await PDFDocument.load(out)).getPageCount()).toBe(2);
  });

  it('tiles a watermark across the page', async () => {
    const plain = await addWatermark(await makePdf(1), { text: 'DRAFT', position: 'center' });
    const tiled = await addWatermark(await makePdf(1), { text: 'DRAFT', position: 'tile' });
    expect(tiled.byteLength).toBeGreaterThan(plain.byteLength);
  });

  it('adds a watermark and rejects empty text', async () => {
    const out = await addWatermark(await makePdf(2, { rotate: 90 }), { text: 'CONFIDENTIAL' });
    expect((await PDFDocument.load(out)).getPageCount()).toBe(2);
    await expect(addWatermark(await makePdf(1), { text: '  ' })).rejects.toThrow(/watermark text/);
  });

  it('explains non-Latin text instead of failing generically', async () => {
    await expect(addWatermark(await makePdf(1), { text: 'سري' })).rejects.toThrow(/Latin alphabets/);
    await expect(
      addPageNumbers(await makePdf(1), { position: 'bottom-center', format: 'صفحة {n}' }),
    ).rejects.toThrow(/Latin alphabets/);
    await expect(addWatermark(await makePdf(1), { text: 'Été — ÇA' })).resolves.toBeInstanceOf(Uint8Array);
  });

  it('writes Arabic and Latin-extended text with a library font', async () => {
    const face = (dir: string, file: string) => ({
      id: file,
      name: dir,
      bytes: new Uint8Array(readFileSync(`public/fonts/library/${dir}/${file}`)),
      subset: true,
      bold: false,
      italic: false,
      library: true,
    });
    const arabic = face('noto-sans-arabic', 'noto-sans-arabic-400-normal.woff');
    const latin = face('noto-sans', 'noto-sans-400-normal.woff');
    const text = async (bytes: Uint8Array, page = 1) =>
      (await inspectPdf(bytes, page))
        .map((i) => i.str)
        .join(' ')
        .replace(/\s+/g, '');
    // Digits inside Arabic stay left to right: without the bidi runs "12" would come out as "21".
    const rtl = await addPageNumbers(await makePdf(12), {
      position: 'bottom-center',
      format: 'صفحة {n} من {total}',
      font: arabic,
    });
    expect(await text(rtl, 12)).toContain('صفحة12من12');
    const mark = await addWatermark(await makePdf(1), { text: 'سري للغاية', font: arabic });
    expect(await text(mark)).toContain('سريللغاية');
    const polish = await addWatermark(await makePdf(1), { text: 'Łódź — źródło', font: latin });
    expect(await text(polish)).toContain('Łódź—źródło');
    await expect(addWatermark(await makePdf(1), { text: 'ł', font: arabic })).rejects.toThrow(
      /does not contain all characters/,
    );
  });
});

describe('imagesToPdf', () => {
  // 1×1 transparent PNG
  const png = Uint8Array.from(
    atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII='),
    (c) => c.charCodeAt(0),
  );

  it('creates one page per image', async () => {
    const out = await imagesToPdf(
      [
        { bytes: png, type: 'image/png' },
        { bytes: png, type: 'image/png' },
      ],
      { pageSize: 'a4', marginMm: 10 },
    );
    const doc = await PDFDocument.load(out);
    expect(doc.getPageCount()).toBe(2);
    expect(Math.round(doc.getPage(0).getWidth())).toBe(595);
  });

  it('fits pages to image size', async () => {
    const out = await imagesToPdf([{ bytes: png, type: 'image/png' }], { pageSize: 'fit' });
    expect((await PDFDocument.load(out)).getPage(0).getWidth()).toBeCloseTo(0.75);
  });

  it('rejects unreadable images', async () => {
    await expect(
      imagesToPdf([{ bytes: new Uint8Array([1, 2, 3]), type: 'image/jpeg' }], { pageSize: 'fit' }),
    ).rejects.toMatchObject({ code: 'UNSUPPORTED' });
  });

  // 2×1 red PNG (landscape)
  const wide = Uint8Array.from(
    atob(
      'iVBORw0KGgoAAAANSUhEUgAAAAIAAAABCAYAAAD0In+KAAAAEUlEQVR42mP8z8Dwn4GBgQEAFpgC/q5ZF4oAAAAASUVORK5CYII=',
    ),
    (c) => c.charCodeAt(0),
  );
  const contentOf = async (bytes: Uint8Array) => {
    const doc = await PDFDocument.load(bytes);
    const page = doc.getPage(0);
    const contents = page.node.Contents();
    const streams = contents instanceof PDFArray ? contents.asArray() : [contents];
    return streams
      .map((ref) => doc.context.lookup(ref!) as PDFRawStream)
      .map((st) => new TextDecoder().decode(decodePDFRawStream(st).decode()))
      .join('\n');
  };

  it('rotates images and swaps the page shape for sideways rotations', async () => {
    const fit = await PDFDocument.load(
      await imagesToPdf([{ bytes: wide, type: 'image/png', rotation: 90 }], { pageSize: 'fit' }),
    );
    expect(fit.getPage(0).getWidth()).toBeCloseTo(0.75);
    expect(fit.getPage(0).getHeight()).toBeCloseTo(1.5);
    // Auto orientation follows the rotated image: a wide image turned 90° gets a portrait page.
    const a4 = await PDFDocument.load(
      await imagesToPdf([{ bytes: wide, type: 'image/png', rotation: 90 }], { pageSize: 'a4' }),
    );
    expect(Math.round(a4.getPage(0).getWidth())).toBe(595);
    const unrotated = await PDFDocument.load(
      await imagesToPdf([{ bytes: wide, type: 'image/png' }], { pageSize: 'a4' }),
    );
    expect(Math.round(unrotated.getPage(0).getWidth())).toBe(842);
  });

  it('clips the image to the margins in fill mode', async () => {
    const contain = await contentOf(
      await imagesToPdf([{ bytes: wide, type: 'image/png' }], { pageSize: 'a4', marginMm: 10 }),
    );
    const cover = await contentOf(
      await imagesToPdf([{ bytes: wide, type: 'image/png' }], { pageSize: 'a4', marginMm: 10, fit: 'cover' }),
    );
    expect(contain).not.toMatch(/\bW\b/);
    expect(cover).toMatch(/re\s+W\s+n/);
  });
});

describe('metadata', () => {
  it('reads and removes metadata', async () => {
    const src = await makePdf(1);
    const before = await readMetadata(src);
    expect(before.title).toBe('Secret title');
    expect(before.author).toBe('Jane Doe');
    const cleaned = await updateMetadata(src, { removeAll: true });
    const after = await readMetadata(cleaned);
    expect(after.title).toBeUndefined();
    expect(after.author).toBeUndefined();
    expect(after.producer).toBeUndefined();
  });

  it('sets individual fields', async () => {
    const out = await updateMetadata(await makePdf(1), { set: { title: 'New', author: '' } });
    const meta = await readMetadata(out);
    expect(meta.title).toBe('New');
    expect(meta.author).toBeUndefined();
  });

  it('removes the XMP packet from the file, not only its link', async () => {
    const doc = await PDFDocument.create();
    doc.addPage([200, 200]);
    const xmp = doc.context.stream('<x:xmpmeta><dc:creator>XMPAUTHOR-Jane</dc:creator></x:xmpmeta>', {
      Type: 'Metadata',
      Subtype: 'XML',
    });
    doc.catalog.set(PDFName.of('Metadata'), doc.context.register(xmp));
    const input = await doc.save();
    expect(await fileContains(input, 'XMPAUTHOR')).toBe(true);
    const out = await updateMetadata(input, { removeAll: true });
    expect((await readMetadata(out)).hasXmp).toBe(false);
    expect(await fileContains(out, 'XMPAUTHOR')).toBe(false);
  });

  it.each([
    'Smiley :) done',
    'Rapport € 日本語 مرحبا',
    String.raw`C:\new\table (draft`,
    'tab\there\nnewline',
  ])('round-trips the title %j', async (title) => {
    const out = await updateMetadata(await makePdf(1), { set: { title, author: 'Ana (QA)' } });
    const meta = await readMetadata(out);
    expect(meta.title).toBe(title);
    expect(meta.author).toBe('Ana (QA)');
  });
});

describe('isSignedPdf', () => {
  it('finds a signature dictionary and nothing in an unsigned file', async () => {
    const doc = await PDFDocument.create();
    doc.addPage();
    const plain = await doc.save({ useObjectStreams: false });
    expect(isSignedPdf(plain)).toBe(false);
    doc.context.register(
      doc.context.obj({ Type: 'Sig', Filter: 'Adobe.PPKLite', ByteRange: [0, 10, 20, 30] }),
    );
    expect(isSignedPdf(await doc.save({ useObjectStreams: false }))).toBe(true);
  });
});
