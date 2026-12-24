import { PDFDocument, PDFName, PDFRawStream } from 'pdf-lib';
import { zlibSync } from 'fflate';
import { describe, expect, it } from 'vitest';
import { fileContains } from '../../../tests/support/pdf-leaks';
import { analyzePdf, compressPdf, unpredictPng, type ImageCodec } from './compress';

/** Minimal valid baseline JPEG header bytes are not needed: the fake codec never decodes. */
const fakeJpeg = (size: number) => {
  const b = new Uint8Array(size);
  b[0] = 0xff;
  b[1] = 0xd8;
  return b;
};

const codec: ImageCodec = {
  async recompressJpeg(_jpeg, maxDimension) {
    return { bytes: fakeJpeg(500), width: Math.min(100, maxDimension), height: 50 };
  },
  async encodeRaw(_pixels, width, height) {
    return { bytes: fakeJpeg(400), width: width / 2, height: height / 2 };
  },
};

async function pdfWithImages() {
  const doc = await PDFDocument.create();
  const page = doc.addPage([300, 300]);
  const ctx = doc.context;
  // A "JPEG" image stream (content is opaque to the compressor thanks to the fake codec).
  const jpegRef = ctx.register(
    PDFRawStream.of(
      ctx.obj({
        Type: 'XObject',
        Subtype: 'Image',
        Width: 400,
        Height: 200,
        BitsPerComponent: 8,
        ColorSpace: 'DeviceRGB',
        Filter: 'DCTDecode',
      }),
      fakeJpeg(20_000),
    ),
  );
  // A large Flate RGB image with PNG predictor rows (filter type 0).
  const w = 200;
  const h = 200;
  const rows = new Uint8Array(h * (w * 3 + 1));
  for (let i = 0; i < rows.length; i++) rows[i] = (i * 7919) % 251;
  for (let r = 0; r < h; r++) rows[r * (w * 3 + 1)] = 0;
  const flateRef = ctx.register(
    PDFRawStream.of(
      ctx.obj({
        Type: 'XObject',
        Subtype: 'Image',
        Width: w,
        Height: h,
        BitsPerComponent: 8,
        ColorSpace: 'DeviceRGB',
        Filter: 'FlateDecode',
        DecodeParms: { Predictor: 15, Colors: 3, Columns: w },
      }),
      zlibSync(rows, { level: 0 }),
    ),
  );
  page.node.setXObject(PDFName.of('Im1'), jpegRef);
  page.node.setXObject(PDFName.of('Im2'), flateRef);
  page.node.set(PDFName.of('Thumb'), jpegRef);
  return { bytes: await doc.save(), jpegRef, flateRef };
}

describe('compressPdf', () => {
  it('recompresses JPEG and large Flate images and strips thumbnails', async () => {
    const { bytes, jpegRef, flateRef } = await pdfWithImages();
    const result = await compressPdf(bytes, { level: 'balanced' }, codec);
    expect(result.imagesFound).toBe(2);
    expect(result.imagesRecompressed).toBe(2);
    expect(result.thumbnailsRemoved).toBe(1);
    expect(result.bytes.byteLength).toBeLessThan(bytes.byteLength);

    const out = await PDFDocument.load(result.bytes);
    const jpeg = out.context.lookup(jpegRef) as PDFRawStream;
    const flate = out.context.lookup(flateRef) as PDFRawStream;
    expect(jpeg.dict.lookup(PDFName.of('Width'))?.toString()).toBe('100');
    expect(flate.dict.lookup(PDFName.of('Filter'))?.toString()).toBe('/DCTDecode');
    expect(flate.dict.has(PDFName.of('DecodeParms'))).toBe(false);
    expect(out.getPage(0).node.has(PDFName.of('Thumb'))).toBe(false);
  });

  it('keeps lossless images in high-quality mode', async () => {
    const { bytes } = await pdfWithImages();
    const result = await compressPdf(bytes, { level: 'high' }, codec);
    expect(result.imagesRecompressed).toBe(1);
  });

  it('never swaps in an image that is not smaller', async () => {
    const { bytes } = await pdfWithImages();
    const bigCodec: ImageCodec = {
      recompressJpeg: async () => ({ bytes: fakeJpeg(50_000), width: 400, height: 200 }),
      encodeRaw: async () => null,
    };
    const result = await compressPdf(bytes, { level: 'balanced' }, bigCodec);
    expect(result.imagesRecompressed).toBe(0);
  });

  it('leaves soft masks (alpha channels) as they are', async () => {
    const doc = await PDFDocument.create();
    const page = doc.addPage([300, 300]);
    const ctx = doc.context;
    const [w, h] = [400, 400];
    const noise = (n: number) => Uint8Array.from({ length: n }, (_, i) => (i * 7919 + (i >> 3) * 31) % 251);
    const image = (dict: Record<string, unknown>, pixels: Uint8Array) =>
      ctx.register(
        PDFRawStream.of(
          ctx.obj({
            Type: 'XObject',
            Subtype: 'Image',
            Width: w,
            Height: h,
            BitsPerComponent: 8,
            Filter: 'FlateDecode',
            ...dict,
          }),
          zlibSync(pixels, { level: 0 }),
        ),
      );
    const smask = image({ ColorSpace: 'DeviceGray' }, noise(w * h));
    const photo = image({ ColorSpace: 'DeviceRGB', SMask: smask }, noise(w * h * 3));
    page.node.setXObject(PDFName.of('Im1'), photo);
    const result = await compressPdf(await doc.save(), { level: 'balanced' }, codec);
    expect(result.imagesRecompressed).toBe(1);
    const out = await PDFDocument.load(result.bytes);
    const mask = out.context.lookup(smask) as PDFRawStream;
    expect(mask.dict.lookup(PDFName.of('ColorSpace'))?.toString()).toBe('/DeviceGray');
    expect(mask.dict.lookup(PDFName.of('Filter'))?.toString()).toBe('/FlateDecode');
  });

  it('takes removed thumbnails and metadata out of the file', async () => {
    const doc = await PDFDocument.create();
    const page = doc.addPage([300, 300]);
    const ctx = doc.context;
    const thumb = ctx.stream('THUMBNAIL-PIXELS'.repeat(500), {
      Type: 'XObject',
      Subtype: 'Image',
      Width: 50,
      Height: 160,
      BitsPerComponent: 8,
      ColorSpace: 'DeviceGray',
    });
    page.node.set(PDFName.of('Thumb'), ctx.register(thumb));
    const xmp = ctx.stream('<x:xmpmeta>XMP-AUTHOR-Jane</x:xmpmeta>', { Type: 'Metadata', Subtype: 'XML' });
    doc.catalog.set(PDFName.of('Metadata'), ctx.register(xmp));
    const bytes = await doc.save();
    const result = await compressPdf(bytes, { level: 'balanced', removeMetadata: true }, codec);
    expect(result.thumbnailsRemoved).toBe(1);
    expect(result.bytes.byteLength).toBeLessThan(bytes.byteLength - 7000);
    expect(await fileContains(result.bytes, 'THUMBNAIL-PIXELS')).toBe(false);
    expect(await fileContains(result.bytes, 'XMP-AUTHOR')).toBe(false);
  });

  it('analyzes composition', async () => {
    const { bytes } = await pdfWithImages();
    const info = await analyzePdf(bytes);
    expect(info.imageCount).toBe(2);
    expect(info.images).toBeGreaterThan(20_000);
    expect(info.total).toBe(bytes.byteLength);
  });
});

describe('unpredictPng', () => {
  it('reverses Sub and Up filters', () => {
    // width 2, 1 channel: row0 Sub [5, 3] -> [5, 8]; row1 Up [1, 1] -> [6, 9]
    const data = Uint8Array.from([1, 5, 3, 2, 1, 1]);
    expect(Array.from(unpredictPng(data, 2, 1)!)).toEqual([5, 8, 6, 9]);
  });

  it('rejects unknown filter types', () => {
    expect(unpredictPng(Uint8Array.from([9, 0, 0]), 2, 1)).toBeNull();
  });
});
