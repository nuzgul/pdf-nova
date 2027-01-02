/**
 * Worker tasks around the pictures of a page (page-images.ts), for the editor: the list of a page's image draws,
 * the page without some of them (what the editor draws under a picture taken off the page), and one picture alone
 * (what that picture object shows). The document is the worker's parsed copy (scan-page.ts cachedDoc); it is never
 * changed here: both PDFs are small new files.
 */
import {
  concatTransformationMatrix,
  drawObject,
  PDFDocument,
  PDFObjectCopier,
  PDFRef,
  popGraphicsState,
  pushGraphicsState,
} from 'pdf-lib';
import type { RemovalTarget } from './editor-model';
import { changeImages, pageImages, type PageImage } from './page-images';
import { changeShapes, pageShapes, type PageShape, type ShapeChange } from './page-shapes';
import { removeText } from './remove-text';
import { cachedDoc } from './scan-page';

async function pageOf(token: string, pageIndex: number, bytes: Uint8Array | null) {
  const doc = await cachedDoc(token, bytes);
  return doc && Number.isInteger(pageIndex) && pageIndex >= 0 && pageIndex < doc.getPageCount() ? doc : null;
}

/** The image draws of a page; empty when the file cannot be read. */
export async function pageImagesTask(
  token: string,
  pageIndex: number,
  bytes: Uint8Array | null,
): Promise<PageImage[]> {
  const doc = await pageOf(token, pageIndex, bytes);
  return doc ? pageImages(doc, pageIndex) : [];
}

/** The shapes of a page that can be changed (page-shapes.ts); empty when the file cannot be read. */
export async function pageShapesTask(
  token: string,
  pageIndex: number,
  bytes: Uint8Array | null,
): Promise<PageShape[]> {
  const doc = await pageOf(token, pageIndex, bytes);
  return doc ? pageShapes(doc, pageIndex) : [];
}

/**
 * A one-page PDF: the page without the given image draws and with its shapes changed as the saved file will have
 * them. Null when that cannot be done in its content.
 */
export async function pageWithoutImagesTask(
  token: string,
  pageIndex: number,
  indices: number[],
  shapes: ShapeChange[],
  bytes: Uint8Array | null,
): Promise<Uint8Array | null> {
  const doc = await pageOf(token, pageIndex, bytes);
  if (!doc) return null;
  const out = await PDFDocument.create();
  const [page] = await out.copyPages(doc, [pageIndex]);
  out.addPage(page);
  if (!changeShapes(out, 0, shapes).ok) return null;
  const done = await changeImages(
    out,
    0,
    indices.map((index) => ({ index, action: 'remove' as const })),
  );
  return done.ok ? out.save() : null;
}

/**
 * A one-page PDF: the page without the glyphs of the given texts (the removal the export does, remove-text.ts) and
 * without the given image draws, and which of the texts are gone. It is what the editor shows under an edited text:
 * the page's real background there (a highlight band, a gradient, a picture), not a flat colour. Null when no text
 * could be taken out.
 */
export async function pagePlateTask(
  token: string,
  pageIndex: number,
  indices: number[],
  shapes: ShapeChange[],
  targets: RemovalTarget[],
  bytes: Uint8Array | null,
): Promise<{ pdf: Uint8Array; removed: boolean[] } | null> {
  const doc = await pageOf(token, pageIndex, bytes);
  if (!doc) return null;
  try {
    const out = await PDFDocument.create();
    const [page] = await out.copyPages(doc, [pageIndex]);
    out.addPage(page);
    if (!changeShapes(out, 0, shapes).ok) return null;
    if (indices.length) {
      const done = await changeImages(
        out,
        0,
        indices.map((index) => ({ index, action: 'remove' as const })),
      );
      if (!done.ok) return null;
    }
    const removed = removeText(out, out.getPage(0), targets).map((reason) => reason === null);
    return removed.some(Boolean) ? { pdf: await out.save(), removed } : null;
  } catch {
    return null;
  }
}

/** The most pixels a picture is shown at in the editor (its file keeps every pixel: the XObject is not touched). */
const SHOWN_PIXELS = 4_000_000;

/**
 * A one-page PDF holding only one picture of the page, the page being the picture (a point per shown pixel), and
 * mirrored when the page draws it mirrored. Null for an inline image or a picture that cannot be read.
 */
export async function pictureAloneTask(
  token: string,
  pageIndex: number,
  index: number,
  bytes: Uint8Array | null,
): Promise<{ pdf: Uint8Array; width: number; height: number } | null> {
  const doc = await pageOf(token, pageIndex, bytes);
  const image = doc && pageImages(doc, pageIndex)[index];
  const m = /^(\d+) (\d+) R$/.exec(image?.ref ?? '');
  if (!doc || !image || !m || !(image.pixelWidth > 0 && image.pixelHeight > 0)) return null;
  try {
    const out = await PDFDocument.create();
    const source = doc.context.lookup(PDFRef.of(Number(m[1]), Number(m[2])));
    if (!source) return null;
    const ref = out.context.register(PDFObjectCopier.for(doc.context, out.context).copy(source));
    const k = Math.min(1, Math.sqrt(SHOWN_PIXELS / (image.pixelWidth * image.pixelHeight)));
    const [width, height] = [
      Math.max(1, Math.round(image.pixelWidth * k)),
      Math.max(1, Math.round(image.pixelHeight * k)),
    ];
    const page = out.addPage([width, height]);
    const name = page.node.newXObject('Im', ref);
    page.pushOperators(
      pushGraphicsState(),
      image.flipped
        ? concatTransformationMatrix(-width, 0, 0, height, width, 0)
        : concatTransformationMatrix(width, 0, 0, height, 0, 0),
      drawObject(name),
      popGraphicsState(),
    );
    return { pdf: await out.save(), width, height };
  } catch {
    return null;
  }
}
