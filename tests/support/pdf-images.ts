/**
 * Test fixtures for the picture tools: real PDFs that embed a JPEG, a PNG with a soft mask, CMYK, indexed and
 * 1-bit pictures and a picture reached only through a form XObject, plus a PNG reader. Shared by the vitest
 * suites and the Playwright specs; nothing here runs in the app.
 */
import { createCanvas, loadImage } from '@napi-rs/canvas';
import { zlibSync } from 'fflate';
import {
  concatTransformationMatrix,
  drawObject,
  PDFDocument,
  PDFHexString,
  PDFName,
  popGraphicsState,
  pushGraphicsState,
  type PDFPage,
  type PDFRef,
} from 'pdf-lib';

/** A photo-like 64×32 JPEG with a horizontal red-to-blue gradient. */
export function gradientJpeg(): Uint8Array {
  const canvas = createCanvas(64, 32);
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createLinearGradient(0, 0, 64, 0);
  gradient.addColorStop(0, '#ff0000');
  gradient.addColorStop(1, '#0000ff');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 32);
  return new Uint8Array(canvas.toBuffer('image/jpeg', 90));
}

/** 8×4 PNG: left half opaque red, right half 50% transparent blue. */
export function alphaPng(): Uint8Array {
  const canvas = createCanvas(8, 4);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'rgb(255,0,0)';
  ctx.fillRect(0, 0, 4, 4);
  ctx.fillStyle = 'rgba(0,0,255,0.5)';
  ctx.fillRect(4, 0, 4, 4);
  return new Uint8Array(canvas.toBuffer('image/png'));
}

/** Decode a PNG with a real decoder; `at(x, y)` returns [r, g, b, a]. */
export async function pixelsOf(png: Uint8Array) {
  const image = await loadImage(Buffer.from(png));
  const canvas = createCanvas(image.width, image.height);
  const ctx = canvas.getContext('2d');
  ctx.drawImage(image, 0, 0);
  const data = ctx.getImageData(0, 0, image.width, image.height).data;
  return {
    width: image.width,
    height: image.height,
    at: (x: number, y = 0) =>
      Array.from(data.slice((y * image.width + x) * 4, (y * image.width + x) * 4 + 4)),
  };
}

export function drawRef(page: PDFPage, name: string, ref: PDFRef, x: number) {
  const key = page.node.newXObject(name, ref);
  page.pushOperators(
    pushGraphicsState(),
    concatTransformationMatrix(40, 0, 0, 20, x, 10),
    drawObject(key),
    popGraphicsState(),
  );
}

export function rawImage(doc: PDFDocument, dict: Record<string, unknown>, bytes: Uint8Array): PDFRef {
  return doc.context.register(doc.context.stream(bytes, { Type: 'XObject', Subtype: 'Image', ...dict }));
}

/**
 * Three pages:
 *  1. the JPEG, and a PNG with a soft mask (alpha)
 *  2. the same JPEG object again, the same JPEG bytes stored a second time, and a CMYK picture
 *  3. an indexed picture, a 1-bit grey picture, a stencil mask and an RGB picture drawn by a form XObject
 */
export async function imagesFixture() {
  const jpeg = gradientJpeg();
  const doc = await PDFDocument.create();
  const page1 = doc.addPage([300, 100]);
  const page2 = doc.addPage([300, 100]);
  const page3 = doc.addPage([300, 100]);

  const photo = await doc.embedJpg(jpeg);
  page1.drawImage(photo, { x: 10, y: 10, width: 64, height: 32 });
  page2.drawImage(photo, { x: 10, y: 10, width: 64, height: 32 });
  const twin = await doc.embedJpg(jpeg);
  page2.drawImage(twin, { x: 100, y: 10, width: 64, height: 32 });

  const alpha = await doc.embedPng(alphaPng());
  page1.drawImage(alpha, { x: 100, y: 10, width: 80, height: 40 });

  const flate = { Filter: PDFName.of('FlateDecode'), BitsPerComponent: 8, Width: 2, Height: 1 };
  // CMYK: 100% cyan, 100% magenta.
  drawRef(
    page2,
    'Cmyk',
    rawImage(
      doc,
      { ...flate, ColorSpace: PDFName.of('DeviceCMYK') },
      zlibSync(new Uint8Array([255, 0, 0, 0, 0, 255, 0, 0])),
    ),
    200,
  );
  // Indexed: palette red, blue.
  const palette = doc.context.obj([
    PDFName.of('Indexed'),
    PDFName.of('DeviceRGB'),
    1,
    PDFHexString.of('FF00000000FF'),
  ]);
  drawRef(
    page3,
    'Idx',
    rawImage(doc, { ...flate, ColorSpace: palette }, zlibSync(new Uint8Array([0, 1]))),
    10,
  );
  // 1-bit grey and a 1-bit stencil mask (8 × 2).
  const bits = zlibSync(new Uint8Array([0b10101010, 0b11110000]));
  const oneBit = { Filter: PDFName.of('FlateDecode'), Width: 8, Height: 2, BitsPerComponent: 1 };
  drawRef(page3, 'Bw', rawImage(doc, { ...oneBit, ColorSpace: PDFName.of('DeviceGray') }, bits), 60);
  const maskBits = zlibSync(new Uint8Array([0b11001100, 0b00001111]));
  drawRef(page3, 'Mask', rawImage(doc, { ...oneBit, ImageMask: true }, maskBits), 110);
  // A picture that only a form XObject draws.
  const inner = rawImage(
    doc,
    { ...flate, ColorSpace: PDFName.of('DeviceRGB') },
    zlibSync(new Uint8Array([0, 255, 0, 255, 255, 0])),
  );
  const form = doc.context.register(
    doc.context.stream('q 40 0 0 20 0 0 cm /Inner Do Q', {
      Type: 'XObject',
      Subtype: 'Form',
      BBox: [0, 0, 40, 20],
      Resources: { XObject: { Inner: inner } },
    }),
  );
  drawRef(page3, 'Form', form, 160);
  return { jpeg, bytes: await doc.save() };
}
