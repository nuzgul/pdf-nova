import { PDFDocument, PDFName, PDFRawStream } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import { exportEdits } from './edit';
import type { EditorObject, ImageObject, WhiteoutObject } from './editor-model';
import { IMAGE_REFUSED, pageImages } from './page-images';
import { encodePng } from './png';

/**
 * The page's own pictures in a save (edit.ts, "The page's own pictures taken off it"): a picture object carrying
 * `pdfImage` and its cover are not drawn; the page's image draw is moved, replaced or removed in the page content.
 */
async function png(r: number, g: number, b: number, side = 8): Promise<Uint8Array> {
  const data = new Uint8Array(side * side * 3);
  for (let i = 0; i < side * side; i++) data.set([r, g, b], 3 * i);
  return encodePng(side, side, 'rgb', data);
}

async function source(): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([400, 300]);
  page.drawImage(await doc.embedPng(await png(30, 90, 200)), { x: 200, y: 150, width: 120, height: 80 });
  return doc.save();
}

/** The image XObjects of a file. */
function imageObjects(doc: PDFDocument): PDFRawStream[] {
  return doc.context
    .enumerateIndirectObjects()
    .map(([, o]) => o)
    .filter(
      (o): o is PDFRawStream =>
        o instanceof PDFRawStream && o.dict.get(PDFName.of('Subtype')) === PDFName.of('Image'),
    );
}

async function pair(bytes: Uint8Array, change: (image: ImageObject) => ImageObject | null, index = 0) {
  const doc = await PDFDocument.load(bytes);
  const found = pageImages(doc, 0)[0];
  const cover: WhiteoutObject = {
    id: 'cover',
    type: 'whiteout',
    page: 0,
    ...found.frame,
    color: '#ffffff',
    pdfImage: { index },
  };
  const image: ImageObject = {
    id: 'image',
    type: 'image',
    page: 0,
    ...found.frame,
    bytes: await png(30, 90, 200),
    mime: 'image/png',
    coverId: 'cover',
    pdfImage: { index, frame: found.frame, rotation: found.rotation },
  };
  const changed = change(image);
  const objects: EditorObject[] = changed ? [cover, changed] : [cover];
  return { found, objects };
}

describe('saving a picture of the page taken off it', () => {
  it('moved and resized: the same image object, drawn at the new box, nothing embedded', async () => {
    const bytes = await source();
    const { objects } = await pair(bytes, (image) => ({ ...image, x: 40, y: 30, w: 60, h: 40 }));
    const out = await exportEdits(bytes, objects);
    expect(out.keptImages).toEqual([]);
    const [before, after] = [await PDFDocument.load(bytes), await PDFDocument.load(out.pdf)];
    const drawn = pageImages(after, 0);
    expect(drawn).toHaveLength(1);
    const { x, y, w, h } = drawn[0].frame;
    expect([x, y, w, h].map((v) => Math.round(v * 1000) / 1000)).toEqual([40, 30, 60, 40]);
    // One image in the file, its stored bytes those of the original.
    expect(imageObjects(after)).toHaveLength(1);
    expect(Buffer.from(imageObjects(after)[0].contents).equals(Buffer.from(imageObjects(before)[0].contents))).toBe(
      true,
    );
  });

  it('left where it was: the page content is not rewritten for it', async () => {
    const bytes = await source();
    const { objects, found } = await pair(bytes, (image) => image);
    const out = await exportEdits(bytes, objects);
    const after = await PDFDocument.load(out.pdf);
    const drawn = pageImages(after, 0);
    expect(drawn).toHaveLength(1);
    expect(drawn[0].frame).toEqual(found.frame);
    expect(imageObjects(after)).toHaveLength(1);
  });

  it('deleted: its draw leaves the page and the image leaves the file', async () => {
    const bytes = await source();
    const { objects } = await pair(bytes, () => null);
    const out = await exportEdits(bytes, objects);
    expect(out.keptImages).toEqual([]);
    const after = await PDFDocument.load(out.pdf);
    expect(pageImages(after, 0)).toHaveLength(0);
    expect(imageObjects(after)).toHaveLength(0);
  });

  it('replaced: the new picture is drawn in the old one\'s box, fitted, and the old image leaves the file', async () => {
    const bytes = await source();
    const red = await png(210, 20, 20);
    const { objects, found } = await pair(bytes, (image) => ({
      ...image,
      bytes: red,
      pdfImage: { ...image.pdfImage!, replaced: true },
    }));
    const out = await exportEdits(bytes, objects);
    expect(out.keptImages).toEqual([]);
    const after = await PDFDocument.load(out.pdf);
    const drawn = pageImages(after, 0);
    expect(drawn).toHaveLength(1);
    // A square picture in a 120 × 80 box: 80 × 80, centred.
    expect(Math.round(drawn[0].frame.w)).toBe(80);
    expect(Math.round(drawn[0].frame.h)).toBe(80);
    expect(Math.round(drawn[0].frame.x)).toBe(Math.round(found.frame.x + 20));
    expect(imageObjects(after)).toHaveLength(1);
  });

  it('with an opacity of its own: taken out of the page and drawn on top like an added picture', async () => {
    const bytes = await source();
    const { objects } = await pair(bytes, (image) => ({ ...image, opacity: 0.5 }));
    const out = await exportEdits(bytes, objects);
    expect(out.keptImages).toEqual([]);
    const after = await PDFDocument.load(out.pdf);
    // The page's own draw is gone; the picture is an embedded copy now.
    expect(pageImages(after, 0)).toHaveLength(1);
    expect(imageObjects(after)).toHaveLength(1);
  });

  it('a draw that cannot be changed is reported: the original stays under its cover, the picture on top', async () => {
    const bytes = await source();
    const { objects } = await pair(bytes, (image) => ({ ...image, x: 40, y: 30 }), 7);
    const out = await exportEdits(bytes, objects);
    expect(out.keptImages).toEqual([{ id: 'cover', reason: IMAGE_REFUSED.index }]);
    const after = await PDFDocument.load(out.pdf);
    // Nothing was lost: the original image and the picture drawn on top.
    expect(pageImages(after, 0)).toHaveLength(2);
  });
});
