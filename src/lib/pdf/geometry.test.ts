import { PDFDocument, PDFName } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import { toUserSpace, visualBox } from './geometry';

async function pageWith(boxes: { media?: number[]; crop?: number[] }, size: [number, number] = [600, 800]) {
  const doc = await PDFDocument.create();
  const page = doc.addPage(size);
  if (boxes.media) page.node.set(PDFName.of('MediaBox'), doc.context.obj(boxes.media));
  if (boxes.crop) page.node.set(PDFName.of('CropBox'), doc.context.obj(boxes.crop));
  // Through save and load, as the export reads an uploaded file.
  return (await PDFDocument.load(await doc.save())).getPage(0);
}

describe('visualBox', () => {
  it('clips a CropBox larger than the MediaBox to the MediaBox, as pdf.js shows the page', async () => {
    const box = visualBox(await pageWith({ crop: [-20, -30, 650, 850] }));
    expect(box).toMatchObject({ x0: 0, y0: 0, width: 600, height: 800, visualWidth: 600, visualHeight: 800 });
    // A point placed 10 pt from the top-left corner on screen lands there in the saved file.
    expect(toUserSpace(box, 10, 800 - 10)).toEqual({ x: 10, y: 790 });
  });

  it('keeps a CropBox inside the MediaBox', async () => {
    const box = visualBox(await pageWith({ crop: [50, 60, 550, 760] }));
    expect(box).toMatchObject({ x0: 50, y0: 60, width: 500, height: 700 });
  });

  it('falls back to the MediaBox when the CropBox lies outside it', async () => {
    const box = visualBox(await pageWith({ crop: [700, 900, 800, 1000] }));
    expect(box).toMatchObject({ x0: 0, y0: 0, width: 600, height: 800 });
  });

  it('normalizes a MediaBox written top to bottom ([0 842 595 0])', async () => {
    const box = visualBox(await pageWith({ media: [0, 842, 595, 0] }));
    expect(box).toMatchObject({ x0: 0, y0: 0, width: 595, height: 842, visualHeight: 842 });
    // A page number 28 pt above the bottom edge stays on the page.
    expect(toUserSpace(box, 297, 28).y).toBe(28);
  });

  it('normalizes a reversed CropBox before clipping it', async () => {
    const box = visualBox(await pageWith({ media: [0, 842, 595, 0], crop: [580, 800, 20, 40] }));
    expect(box).toMatchObject({ x0: 20, y0: 40, width: 560, height: 760 });
  });
});
