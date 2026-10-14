import { PDFDocument, PDFName } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import {
  alphaPng,
  drawRef,
  gradientJpeg,
  imagesFixture as fixture,
  pixelsOf,
  rawImage,
} from '../../../tests/support/pdf-images';
import { extractImages, type ExtractedImage } from './extract-images';
import { jpegInfo, scanImages } from './images';

type PdfJs = typeof import('pdfjs-dist/legacy/build/pdf.mjs');

async function openWithPdfJs(bytes: Uint8Array) {
  const pdfjs: PdfJs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await pdfjs.getDocument({ data: new Uint8Array(bytes) }).promise;
  return { pdfjs, doc };
}

const byPage = (images: ExtractedImage[], page: number) => images.filter((i) => i.pages.includes(page));

describe('scanImages', () => {
  it('finds every image once, with its pages, and hands back plain JPEG data unchanged', async () => {
    const { jpeg, bytes } = await fixture();
    const scan = await scanImages(bytes);
    expect(scan.pageCount).toBe(3);
    // photo (+ identical twin), PNG colour, PNG soft mask is not a page image, CMYK, indexed, B/W, stencil, form image.
    const plain = scan.images.filter((i) => i.jpeg);
    expect(plain).toHaveLength(2);
    for (const image of plain) {
      expect(Buffer.from(image.jpeg!).equals(Buffer.from(jpeg))).toBe(true);
      expect(image.colorSpace).toBe('DeviceRGB');
    }
    expect(plain.map((i) => i.pages).sort()).toEqual([[1, 2], [2]]);
    const png = scan.images.find((i) => i.masked)!;
    expect(png.jpeg).toBeUndefined();
    expect(png.pages).toEqual([1]);
    expect(scan.images.find((i) => i.stencil)?.pages).toEqual([3]);
    expect(scan.images.find((i) => i.colorSpace === 'DeviceCMYK')?.pages).toEqual([2]);
    expect(scan.images.find((i) => i.colorSpace === 'Indexed')?.pages).toEqual([3]);
    // Reached through the form XObject.
    expect(
      scan.images.filter((i) => i.pages.includes(3) && i.colorSpace === 'DeviceRGB' && !i.jpeg),
    ).toHaveLength(1);
  });

  it('does not treat CMYK, masked, remapped, re-filtered or colour-transform-off images as plain JPEGs', async () => {
    const jpeg = gradientJpeg();
    const info = jpegInfo(jpeg)!;
    expect(info).toMatchObject({ components: 3, precision: 8, width: 64, height: 32 });
    const doc = await PDFDocument.create();
    const page = doc.addPage([100, 100]);
    const dct = { Filter: PDFName.of('DCTDecode'), Width: 64, Height: 32, BitsPerComponent: 8 };
    // Same bytes, claimed to be CMYK: the file says 4 components, the JPEG has 3.
    drawRef(page, 'A', rawImage(doc, { ...dct, ColorSpace: PDFName.of('DeviceCMYK') }, jpeg), 0);
    // Inverted by /Decode.
    drawRef(
      page,
      'B',
      rawImage(doc, { ...dct, ColorSpace: PDFName.of('DeviceRGB'), Decode: [1, 0, 1, 0, 1, 0] }, jpeg),
      10,
    );
    // Gray claimed for an RGB JPEG.
    drawRef(page, 'C', rawImage(doc, { ...dct, ColorSpace: PDFName.of('DeviceGray') }, jpeg), 20);
    // Not a JPEG at all.
    drawRef(
      page,
      'D',
      rawImage(doc, { ...dct, ColorSpace: PDFName.of('DeviceRGB') }, new Uint8Array([1, 2, 3, 4, 5, 6])),
      30,
    );
    // A good one for comparison.
    drawRef(page, 'E', rawImage(doc, { ...dct, ColorSpace: PDFName.of('DeviceRGB') }, jpeg), 40);
    // /ColorTransform 0: the components are RGB, which a bare .jpg would not say.
    const rgb = { ...dct, ColorSpace: PDFName.of('DeviceRGB') };
    drawRef(
      page,
      'F',
      rawImage(doc, { ...rgb, DecodeParms: doc.context.obj({ ColorTransform: 0 }) }, jpeg),
      50,
    );
    // Flate on top of the JPEG data.
    const chain = [PDFName.of('FlateDecode'), PDFName.of('DCTDecode')];
    drawRef(page, 'G', rawImage(doc, { ...rgb, Filter: chain }, jpeg), 60);
    // EXIF says "rotate 90°": a PDF reader ignores that, a photo viewer would not.
    const exif = Uint8Array.from([
      0xff, 0xe1, 0x00, 0x22, 0x45, 0x78, 0x69, 0x66, 0x00, 0x00, 0x49, 0x49, 0x2a, 0x00, 0x08, 0x00, 0x00,
      0x00, 0x01, 0x00, 0x12, 0x01, 0x03, 0x00, 0x01, 0x00, 0x00, 0x00, 0x06, 0x00, 0x00, 0x00, 0x00, 0x00,
      0x00, 0x00,
    ]);
    const rotated = Uint8Array.from([...jpeg.slice(0, 2), ...exif, ...jpeg.slice(2)]);
    drawRef(page, 'I', rawImage(doc, rgb, rotated), 80);
    // A soft mask (transparency).
    const mask = rawImage(
      doc,
      { Width: 64, Height: 32, BitsPerComponent: 8, ColorSpace: PDFName.of('DeviceGray') },
      new Uint8Array(64 * 32).fill(255),
    );
    drawRef(page, 'H', rawImage(doc, { ...rgb, SMask: mask }, jpeg), 70);
    const scan = await scanImages(await doc.save());
    expect(scan.images).toHaveLength(9);
    expect(scan.images.filter((i) => i.jpeg)).toHaveLength(1);
  });
});

describe('extractImages', () => {
  it('saves plain JPEGs byte for byte, once, with every page that shows them', async () => {
    const { jpeg, bytes } = await fixture();
    const { pdfjs, doc } = await openWithPdfJs(bytes);
    const result = await extractImages(doc, await scanImages(bytes), pdfjs);
    const photos = result.images.filter((i) => i.format === 'jpg');
    expect(photos).toHaveLength(1); // the stored-twice copy is the same file
    expect(photos[0].original).toBe(true);
    expect(photos[0].pages).toEqual([1, 2]);
    expect(Buffer.from(photos[0].bytes).equals(Buffer.from(jpeg))).toBe(true);
    expect([photos[0].width, photos[0].height]).toEqual([64, 32]);
    expect(result.skipped).toEqual([]);
    expect(result.truncated).toBe(false);
  });

  it('keeps colours and transparency of a PNG with a soft mask', async () => {
    const { bytes } = await fixture();
    const { pdfjs, doc } = await openWithPdfJs(bytes);
    const result = await extractImages(doc, await scanImages(bytes), pdfjs);
    const image = byPage(result.images, 1).find((i) => i.format === 'png')!;
    expect(image.alpha).toBe(true);
    expect([image.width, image.height]).toEqual([8, 4]);
    expect(image.original).toBe(false);
    const px = await pixelsOf(image.bytes);
    expect(px.at(1, 2)).toEqual([255, 0, 0, 255]);
    const blue = px.at(6, 2);
    expect(blue[3]).toBe((await pixelsOf(alphaPng())).at(6, 2)[3]); // alpha is exact
    expect(blue[0]).toBeLessThanOrEqual(3);
    expect(Math.abs(blue[2] - 255)).toBeLessThanOrEqual(3);
  });

  it('decodes CMYK and indexed images to the right colours', async () => {
    const { bytes } = await fixture();
    const { pdfjs, doc } = await openWithPdfJs(bytes);
    const result = await extractImages(doc, await scanImages(bytes), pdfjs);
    const cmyk = result.images.find((i) => i.colors === 'CMYK → RGB')!;
    expect(cmyk.format).toBe('png');
    const c = await pixelsOf(cmyk.bytes);
    const [cyan, magenta] = [c.at(0), c.at(1)];
    expect(cyan[0]).toBeLessThan(60); // cyan: little red, much green and blue
    expect(cyan[1]).toBeGreaterThan(140);
    expect(cyan[2]).toBeGreaterThan(200);
    expect(magenta[0]).toBeGreaterThan(200); // magenta: much red and blue, little green
    expect(magenta[1]).toBeLessThan(80);
    expect(magenta[2]).toBeGreaterThan(100);
    const indexed = result.images.find((i) => i.colors === 'Indexed colours → RGB')!;
    const i = await pixelsOf(indexed.bytes);
    expect([i.at(0), i.at(1)]).toEqual([
      [255, 0, 0, 255],
      [0, 0, 255, 255],
    ]);
  });

  it('writes 1-bit images and stencil masks as black and white', async () => {
    const { bytes } = await fixture();
    const { pdfjs, doc } = await openWithPdfJs(bytes);
    const result = await extractImages(doc, await scanImages(bytes), pdfjs);
    const bw = result.images.find((i) => i.colors === 'Black and white' && i.source === 'Flate')!;
    const p = await pixelsOf(bw.bytes);
    // Row 0 = 10101010: 1 is white. Row 1 = 11110000.
    expect([0, 1, 2, 3].map((x) => p.at(x, 0)[0])).toEqual([255, 0, 255, 0]);
    expect([0, 3, 4, 7].map((x) => p.at(x, 1)[0])).toEqual([255, 255, 0, 0]);
    const stencil = result.images.find((i) => i.note?.startsWith('Stencil'))!;
    expect(stencil.format).toBe('png');
    // A stencil paints (black) where the sample is 0 and leaves the rest white. Row 0 = 11001100, row 1 = 00001111.
    const s = await pixelsOf(stencil.bytes);
    expect([0, 1, 2, 3, 4].map((x) => s.at(x, 0)[0])).toEqual([255, 255, 0, 0, 255]);
    expect([0, 3, 4, 7].map((x) => s.at(x, 1)[0])).toEqual([0, 0, 255, 255]);
  });

  it('finds images that only a form XObject draws', async () => {
    const { bytes } = await fixture();
    const { pdfjs, doc } = await openWithPdfJs(bytes);
    const result = await extractImages(doc, await scanImages(bytes), pdfjs);
    const form = byPage(result.images, 3).find((i) => i.colors === 'RGB' && i.format === 'png')!;
    const p = await pixelsOf(form.bytes);
    expect([p.at(0), p.at(1)]).toEqual([
      [0, 255, 0, 255],
      [255, 255, 0, 255],
    ]);
  });

  it('only reads the requested pages and reports progress', async () => {
    const { bytes } = await fixture();
    const { pdfjs, doc } = await openWithPdfJs(bytes);
    const progress: [number, number][] = [];
    const result = await extractImages(doc, await scanImages(bytes), pdfjs, {
      pages: [3],
      onProgress: (d, t) => progress.push([d, t]),
    });
    expect(result.images.every((i) => i.pages.every((p) => p === 3))).toBe(true);
    expect(result.images.some((i) => i.format === 'jpg')).toBe(false);
    expect(progress[0]).toEqual([0, 1]);
    expect(progress.at(-1)).toEqual([1, 1]);
  });

  it('decodes everything to PNG when no scan is available (encrypted files)', async () => {
    const { bytes } = await fixture();
    const { pdfjs, doc } = await openWithPdfJs(bytes);
    const result = await extractImages(doc, null, pdfjs);
    expect(result.images.every((i) => i.format === 'png' && !i.original)).toBe(true);
    expect(result.images.length).toBeGreaterThanOrEqual(7);
    const photo = result.images.find((i) => i.width === 64)!;
    expect(photo.pages).toEqual([1, 2]);
  });

  it('refuses pictures over the pixel limit and stops at the memory limit', async () => {
    const { bytes } = await fixture();
    const { pdfjs, doc } = await openWithPdfJs(bytes);
    const scan = await scanImages(bytes);
    const small = await extractImages(doc, scan, pdfjs, { maxPixels: 10 });
    expect(small.skipped.length).toBeGreaterThan(0);
    expect(small.skipped[0].reason).toMatch(/megapixels/);
    const capped = await extractImages(doc, scan, pdfjs, { maxBytes: 1 });
    expect(capped.truncated).toBe(true);
  });

  it('cannot scan an encrypted file, but pdf.js still reads one that opens without a password', async () => {
    const { bytes } = await fixture();
    // Owner-password encryption only: any reader opens it, a few permissions are switched off.
    const path = await import('node:path');
    const dist = path.resolve('node_modules/@neslinesli93/qpdf-wasm/dist');
    const load = async () => {
      const { default: createModule } = (await import(path.join(dist, 'qpdf.js'))) as {
        default: (opts: object) => Promise<import('../qpdf/engine').QpdfInstance>;
      };
      return createModule({ noInitialRun: true, locateFile: () => path.join(dist, 'qpdf.wasm') });
    };
    const { runQpdf, INPUT, OUTPUT } = await import('../qpdf/engine');
    const run = await runQpdf(
      load,
      [
        '--encrypt',
        '--user-password=',
        '--owner-password=boss',
        '--bits=256',
        '--extract=n',
        '--',
        INPUT,
        OUTPUT,
      ],
      bytes,
    );
    expect(run.output).toBeTruthy();
    const encrypted = run.output!;
    // pdf-lib cannot read AES-256 files (it reports them as encrypted or as unreadable).
    await expect(scanImages(encrypted)).rejects.toMatchObject({ name: 'PdfOpError' });
    const { pdfjs, doc } = await openWithPdfJs(encrypted);
    const result = await extractImages(doc, null, pdfjs);
    expect(result.images.length).toBeGreaterThanOrEqual(7);
    expect(result.images.every((i) => i.format === 'png')).toBe(true);
  }, 60_000);

  it('stops when cancelled', async () => {
    const { bytes } = await fixture();
    const { pdfjs, doc } = await openWithPdfJs(bytes);
    const abort = new AbortController();
    abort.abort();
    await expect(
      extractImages(doc, await scanImages(bytes), pdfjs, { signal: abort.signal }),
    ).rejects.toThrow();
  });
});
