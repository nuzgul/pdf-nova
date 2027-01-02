import { createCanvas } from '@napi-rs/canvas';
import { degrees, PDFDocument } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import { renderPage, type Raster } from '../../../tests/support/pdf-inspect';
import { addWatermark, PdfOpError } from './ops';

/** 100×50 picture: left half opaque red, right half fully transparent. */
function halfRedPng(): Uint8Array {
  const canvas = createCanvas(100, 50);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ff0000';
  ctx.fillRect(0, 0, 50, 50);
  return new Uint8Array(canvas.toBuffer('image/png'));
}

function solidJpeg(color: string): Uint8Array {
  const canvas = createCanvas(80, 40);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 80, 40);
  return new Uint8Array(canvas.toBuffer('image/jpeg', 95));
}

async function blankPdf(size: [number, number] = [400, 400], rotate = 0): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const page = doc.addPage(size);
  if (rotate) page.setRotation(degrees(rotate));
  return doc.save();
}

/** RGBA at a visual pixel (top-left origin). */
const px = (r: Raster, x: number, y: number) => {
  const i = (Math.round(y) * r.width + Math.round(x)) * 4;
  return [r.data[i], r.data[i + 1], r.data[i + 2], r.data[i + 3]];
};
const isRed = (p: number[], tol = 12) => p[0] > 255 - tol && p[1] < tol && p[2] < tol;
const isWhite = (p: number[], tol = 6) => p[0] > 255 - tol && p[1] > 255 - tol && p[2] > 255 - tol;

const png = { bytes: halfRedPng(), type: 'image/png' as const };

describe('image watermark', () => {
  it('centres a PNG at the requested width and keeps its transparent half transparent', async () => {
    const out = await addWatermark(await blankPdf(), {
      image: png,
      imageScale: 0.5,
      opacity: 1,
      angle: 0,
      position: 'center',
    });
    const r = await renderPage(out);
    // Picture is 200×100 pt centred on (200, 200): x 100–300, y 150–250; the left half is red.
    expect(isRed(px(r, 150, 200))).toBe(true);
    expect(isRed(px(r, 105, 155))).toBe(true);
    expect(isWhite(px(r, 250, 200))).toBe(true); // transparent half shows the page
    expect(isWhite(px(r, 150, 140))).toBe(true); // above the picture
    expect(isWhite(px(r, 90, 200))).toBe(true); // left of the picture
    expect(isWhite(px(r, 20, 20))).toBe(true);
  });

  it('applies the opacity to the picture', async () => {
    const out = await addWatermark(await blankPdf(), {
      image: png,
      imageScale: 0.5,
      opacity: 0.5,
      angle: 0,
      position: 'center',
    });
    const p = px(await renderPage(out), 150, 200);
    expect(p[0]).toBeGreaterThan(245);
    expect(p[1]).toBeGreaterThan(115);
    expect(p[1]).toBeLessThan(140);
  });

  it('rotates counter-clockwise about its centre', async () => {
    const out = await addWatermark(await blankPdf(), {
      image: png,
      imageScale: 0.5,
      opacity: 1,
      angle: 90,
      position: 'center',
    });
    const r = await renderPage(out);
    // Turned a quarter: the picture now spans x 150–250, y 100–300 and its red half is the lower one.
    expect(isRed(px(r, 200, 250))).toBe(true);
    expect(isWhite(px(r, 200, 150))).toBe(true);
    expect(isWhite(px(r, 120, 250))).toBe(true);
    expect(isWhite(px(r, 280, 250))).toBe(true);
  });

  it('puts the picture in a corner, inside the margin', async () => {
    const out = await addWatermark(await blankPdf(), {
      image: png,
      imageScale: 0.25,
      opacity: 1,
      angle: 0,
      position: 'top-right',
    });
    const r = await renderPage(out);
    // 100×50 pt at x 272–372, y 28–78: red left half 272–322.
    expect(isRed(px(r, 290, 50))).toBe(true);
    expect(isWhite(px(r, 350, 50))).toBe(true);
    expect(isWhite(px(r, 290, 20))).toBe(true);
    expect(isWhite(px(r, 50, 350))).toBe(true);
  });

  it('tiles the picture across the whole page', async () => {
    const out = await addWatermark(await blankPdf(), {
      image: png,
      imageScale: 0.15,
      opacity: 1,
      angle: 0,
      position: 'tile',
    });
    const r = await renderPage(out);
    const quadrants = [0, 0, 0, 0];
    for (let y = 0; y < 400; y += 2)
      for (let x = 0; x < 400; x += 2)
        if (isRed(px(r, x, y))) quadrants[(y < 200 ? 0 : 2) + (x < 200 ? 0 : 1)]++;
    for (const n of quadrants) expect(n).toBeGreaterThan(100);
    const centre = await renderPage(
      await addWatermark(await blankPdf(), { image: png, imageScale: 0.15, opacity: 1, angle: 0 }),
    );
    let single = 0;
    for (let y = 0; y < 400; y += 2) for (let x = 0; x < 400; x += 2) if (isRed(px(centre, x, y))) single++;
    expect(quadrants.reduce((a, b) => a + b)).toBeGreaterThan(single * 4);
  });

  it('keeps the picture upright on a page with /Rotate 90', async () => {
    // Visual page is 300 wide × 400 tall.
    const out = await addWatermark(await blankPdf([400, 300], 90), {
      image: png,
      imageScale: 0.5,
      opacity: 1,
      angle: 0,
      position: 'center',
    });
    const r = await renderPage(out);
    expect([r.width, r.height]).toEqual([300, 400]);
    // 150×75 pt centred on (150, 200): x 75–225, y 162.5–237.5; red left half x 75–150.
    expect(isRed(px(r, 100, 200))).toBe(true);
    expect(isWhite(px(r, 200, 200))).toBe(true);
    expect(isWhite(px(r, 100, 140))).toBe(true);
  });

  it('embeds a JPEG and only stamps the selected pages', async () => {
    const doc = await PDFDocument.create();
    doc.addPage([400, 400]);
    doc.addPage([400, 400]);
    const out = await addWatermark(await doc.save(), {
      image: { bytes: solidJpeg('#0000ff'), type: 'image/jpeg' },
      imageScale: 0.5,
      opacity: 1,
      angle: 0,
      position: 'center',
      pages: [1],
    });
    const first = px(await renderPage(out, 1), 200, 200);
    const second = px(await renderPage(out, 2), 200, 200);
    expect(isWhite(first)).toBe(true);
    expect(second[2]).toBeGreaterThan(235);
    expect(second[0]).toBeLessThan(25);
  });

  it('refuses unreadable pictures and a missing mark', async () => {
    const bytes = await blankPdf();
    await expect(
      addWatermark(bytes, { image: { bytes: new Uint8Array([1, 2, 3]), type: 'image/png' } }),
    ).rejects.toThrow(PdfOpError);
    await expect(addWatermark(bytes, {})).rejects.toThrow(/watermark text/);
  });
});
