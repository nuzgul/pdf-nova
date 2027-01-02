/**
 * The page's own pictures in the editor (lib/pdf/page-images.ts): a click on an image of a native page takes it off
 * the page as a picture object. The object shows the picture's pixels as pdf.js draws them; saving moves, resizes or
 * removes the page's own image draw instead of embedding those pixels (edit.ts), so the picture is never
 * re-compressed. While it is off the page, the page is drawn from a one-page copy without that draw.
 */
import type { Box, RemovalTarget } from '@/lib/pdf/editor-model';
import type { PageImage } from '@/lib/pdf/page-images';
import type { PageShape, ShapeChange } from '@/lib/pdf/page-shapes';
import { runPdfTask } from '@/lib/pdf/client';
import { closePdf, openPdf } from '@/lib/pdf/render';
import { touches } from './selection';
import { withDocument } from './text-runs';

/** Larger files are not read in the worker (as for text detection). */
const MAX_BYTES = 60 * 1024 * 1024;
/** A draw covering this much of the page is the page's background or the scan itself, not a picture on it. */
const WHOLE_PAGE = 0.85;
/** Smaller than this (points) a picture is a rule, a bullet or a speck. */
const LEAST_SIDE = 8;

const lists = new WeakMap<Blob, Map<number, Promise<PageImage[]>>>();

/** The image draws of a page (read once per page). */
export function pagePictures(file: Blob, pageIndex: number): Promise<PageImage[]> {
  let pages = lists.get(file);
  if (!pages) lists.set(file, (pages = new Map()));
  let list = pages.get(pageIndex);
  if (!list) {
    list =
      file.size > MAX_BYTES
        ? Promise.resolve([])
        : withDocument(file, (token, bytes) => runPdfTask('pageImages', token, pageIndex, bytes)).catch(
            () => [],
          );
    pages.set(pageIndex, list);
  }
  return list;
}

const shapeLists = new WeakMap<Blob, Map<number, Promise<PageShape[]>>>();

/** The shapes of a page that can be selected and changed (page-shapes.ts), read once per page. */
export function pageShapeList(file: Blob, pageIndex: number): Promise<PageShape[]> {
  let pages = shapeLists.get(file);
  if (!pages) shapeLists.set(file, (pages = new Map()));
  let list = pages.get(pageIndex);
  if (!list) {
    list =
      file.size > MAX_BYTES
        ? Promise.resolve([])
        : withDocument(file, (token, bytes) => runPdfTask('pageShapes', token, pageIndex, bytes)).catch(
            () => [],
          );
    pages.set(pageIndex, list);
  }
  return list;
}

/** A point of the page inside a picture's turned frame. */
function inside(image: PageImage, p: { x: number; y: number }): boolean {
  const { frame } = image;
  const r = (-image.rotation * Math.PI) / 180;
  const [dx, dy] = [p.x - (frame.x + frame.w / 2), p.y - (frame.y + frame.h / 2)];
  const [u, v] = [dx * Math.cos(r) - dy * Math.sin(r), dx * Math.sin(r) + dy * Math.cos(r)];
  return Math.abs(u) <= frame.w / 2 && Math.abs(v) <= frame.h / 2;
}

/** Pictures the editor can take off the page: the page content's own image objects, drawn as plain turned boxes. */
const liftable = (image: PageImage) =>
  image.kind === 'xobject' &&
  !!image.ref &&
  image.where === 'page' &&
  !image.issue &&
  !image.stencil &&
  !image.skewed &&
  image.coverage < WHOLE_PAGE &&
  Math.min(image.frame.w, image.frame.h) >= LEAST_SIDE;

/** The picture under a point of the page that can be taken off it: the one drawn last wins. Null when none. */
export async function pagePictureAt(
  file: Blob,
  pageIndex: number,
  point: { x: number; y: number },
): Promise<PageImage | null> {
  const images = await pagePictures(file, pageIndex);
  for (let i = images.length - 1; i >= 0; i--)
    if (liftable(images[i]) && inside(images[i], point)) return images[i];
  return null;
}

/** The pictures a dragged box touches that can be taken off the page, not the one it was drawn inside of. */
export async function pagePicturesIn(file: Blob, pageIndex: number, box: Box): Promise<PageImage[]> {
  const corners = [
    { x: box.x, y: box.y },
    { x: box.x + box.w, y: box.y },
    { x: box.x, y: box.y + box.h },
    { x: box.x + box.w, y: box.y + box.h },
  ];
  return (await pagePictures(file, pageIndex)).filter(
    (i) => liftable(i) && touches(box, i.frame, i.rotation) && !corners.every((c) => inside(i, c)),
  );
}

/** The parts of a page (boxes in points) that are pictures large enough to hold text of their own. */
export async function pictureZones(file: Blob, pageIndex: number): Promise<Box[]> {
  const images = await pagePictures(file, pageIndex);
  return images
    .filter((i) => i.where === 'page' && !i.stencil && i.coverage >= 0.04 && Math.min(i.box.w, i.box.h) >= 72)
    .map((i) => i.box);
}

/** A picture of the page as pdf.js draws it, as a PNG (transparency kept). Null when it cannot be shown alone. */
export async function picturePixels(
  file: Blob,
  pageIndex: number,
  index: number,
): Promise<Uint8Array | null> {
  const alone = await withDocument(file, (token, bytes) =>
    runPdfTask('pictureAlone', token, pageIndex, index, bytes),
  ).catch(() => null);
  if (!alone) return null;
  const blob = new Blob([alone.pdf as BlobPart], { type: 'application/pdf' });
  try {
    const opened = await openPdf(blob);
    if (!opened.ok) return null;
    const page = await opened.doc.getPage(1);
    const canvas = document.createElement('canvas');
    canvas.width = alone.width;
    canvas.height = alone.height;
    await page.render({ canvas, viewport: page.getViewport({ scale: 1 }), background: 'rgba(0,0,0,0)' })
      .promise;
    const png = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
    canvas.width = canvas.height = 0;
    return png ? new Uint8Array(await png.arrayBuffer()) : null;
  } catch {
    return null;
  } finally {
    await closePdf(blob).catch(() => undefined);
  }
}

/**
 * The page without some of its image draws and with its shapes changed, as a one-page PDF to draw it from. Null
 * when it cannot be made.
 */
export async function pageWithout(
  file: Blob,
  pageIndex: number,
  indices: number[],
  shapes: ShapeChange[],
): Promise<Blob | null> {
  const pdf = await withDocument(file, (token, bytes) =>
    runPdfTask('pageWithoutImages', token, pageIndex, indices, shapes, bytes),
  ).catch(() => null);
  return pdf ? new Blob([pdf as BlobPart], { type: 'application/pdf' }) : null;
}

/**
 * The page without the glyphs of some of its texts (and some of its image draws), as a one-page PDF: what shows
 * under an edited text. `removed` tells which of the texts are gone from it. Null when it cannot be made.
 */
export async function pagePlate(
  file: Blob,
  pageIndex: number,
  indices: number[],
  shapes: ShapeChange[],
  targets: RemovalTarget[],
): Promise<{ blob: Blob; removed: boolean[] } | null> {
  const made = await withDocument(file, (token, bytes) =>
    runPdfTask('pagePlate', token, pageIndex, indices, shapes, targets, bytes),
  ).catch(() => null);
  return made
    ? { blob: new Blob([made.pdf as BlobPart], { type: 'application/pdf' }), removed: made.removed }
    : null;
}
