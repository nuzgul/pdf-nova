import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import { changedPixels, cropDiff, diffOutside, inspectPdf, renderPage, type Raster } from './pdf-inspect';

/** A white w x h raster with the given pixels painted in `color`. */
function raster(w: number, h: number, dots: [number, number][] = [], color = [0, 0, 0]): Raster {
  const data = new Uint8ClampedArray(w * h * 4).fill(255);
  for (const [x, y] of dots) data.set([...color, 255], (y * w + x) * 4);
  return { width: w, height: h, data };
}

describe('pixel diff helpers', () => {
  const before = raster(10, 8);
  const after = raster(10, 8, [
    [1, 1],
    [2, 1],
    [8, 6],
  ]);

  it('counts changed pixels, inside a box and clipped to the raster', () => {
    expect(changedPixels(before, after)).toBe(3);
    expect(changedPixels(before, after, 30, [0, 0, 3, 3])).toBe(2);
    expect(changedPixels(before, after, 30, [7, 5, 50, 50])).toBe(1);
    expect(changedPixels(before, after, 30, [-5, -5, 7, 7])).toBe(1);
    expect(changedPixels(before, before)).toBe(0);
  });

  it('applies the tolerance to the summed RGB difference', () => {
    const faint = raster(4, 4, [[0, 0]], [245, 245, 245]);
    expect(changedPixels(raster(4, 4), faint, 30)).toBe(0);
    expect(changedPixels(raster(4, 4), faint, 29)).toBe(1);
  });

  it('diffOutside ignores the edited box only', () => {
    expect(diffOutside(before, after, [0, 0, 3, 3])).toBe(1);
    expect(diffOutside(before, after, [0, 0, 10, 8])).toBe(0);
    expect(diffOutside(before, after, [4, 4, 1, 1])).toBe(3);
  });

  it('cropDiff returns both crops and marks changed pixels red', () => {
    const { before: a, after: b, diff, changed, total } = cropDiff(before, after, [1, 1, 3, 2]);
    expect([a.width, a.height, total, changed]).toEqual([3, 2, 6, 2]);
    expect(Array.from(b.data.subarray(0, 4))).toEqual([0, 0, 0, 255]);
    expect(Array.from(a.data.subarray(0, 4))).toEqual([255, 255, 255, 255]);
    expect(Array.from(diff.data.subarray(0, 4))).toEqual([255, 0, 0, 255]);
    expect(Array.from(diff.data.subarray(8, 12))).toEqual([255, 255, 255, 255]);
  });

  it('refuses rasters of different sizes', () => {
    expect(() => changedPixels(raster(2, 2), raster(3, 2))).toThrow(/sizes differ/);
  });
});

describe('inspectPdf and renderPage', () => {
  it('reads style per item and renders the page', async () => {
    const doc = await PDFDocument.create();
    const page = doc.addPage([200, 100]);
    page.drawText('Blue', {
      x: 10,
      y: 60,
      size: 10.5,
      font: await doc.embedFont(StandardFonts.HelveticaBold),
      color: rgb(0.2, 0.4, 0.8),
    });
    page.drawText('Plain', {
      x: 10,
      y: 20,
      size: 12,
      font: await doc.embedFont(StandardFonts.TimesRomanItalic),
    });
    const bytes = await doc.save();

    const items = await inspectPdf(bytes);
    expect(items.map((i) => [i.str, i.rawFontName, i.size, i.fillHex, i.bold, i.italic])).toEqual([
      ['Blue', 'Helvetica-Bold', 10.5, '#3366cc', true, false],
      ['Plain', 'Times-Italic', 12, '#000000', false, true],
    ]);
    expect(items[0].origin).toEqual([10, 60]);

    const pixels = await renderPage(bytes, 1, 2);
    expect([pixels.width, pixels.height]).toEqual([400, 200]);
    const white = raster(400, 200);
    // "Blue" sits around y = 100 - 60 = 40 pt from the top: 80 px at scale 2.
    expect(changedPixels(white, pixels, 60, [20, 60, 60, 24])).toBeGreaterThan(50);
    expect(changedPixels(white, pixels, 60, [300, 0, 100, 200])).toBe(0);
  });
});
