import {
  concatTransformationMatrix,
  decodePDFRawStream,
  PDFArray,
  PDFDocument,
  PDFName,
  PDFRawStream,
  popGraphicsState,
  pushGraphicsState,
} from 'pdf-lib';
import { isolatePageContent, visualMatrix } from './edit';
import { visualBox } from './geometry';
import { loadPdf, PdfOpError } from './ops';
import { normalizeRtlText } from './rtl-text';

export interface TextLayer {
  /** 0-based page index in the base document. */
  page: number;
  /** Single-page, text-only PDF from Tesseract (invisible text, render mode 3). */
  pdf: Uint8Array;
}

/**
 * Make a PDF searchable: overlay each page with the invisible text layer
 * Tesseract produced for its rendered image, scaled to the visible page.
 * Original page content (vector text, images) is kept untouched; the text
 * layer only adds selectable/searchable text — like OCRmyPDF's sandwich mode.
 */
export async function addTextLayers(bytes: Uint8Array, layers: TextLayer[]): Promise<Uint8Array> {
  const doc = await loadPdf(bytes);
  const pages = doc.getPages();
  for (const layer of layers) {
    const page = pages[layer.page];
    if (!page) throw new PdfOpError('INVALID_INPUT', 'OCR result refers to a missing page.');
    let embedded;
    try {
      [embedded] = await doc.embedPdf(await normalizedLayer(layer.pdf), [0]);
    } catch {
      throw new PdfOpError('INVALID_INPUT', `The text layer for page ${layer.page + 1} could not be read.`);
    }
    const box = visualBox(page);
    isolatePageContent(doc, page);
    page.pushOperators(pushGraphicsState(), concatTransformationMatrix(...visualMatrix(box)));
    page.drawPage(embedded, { x: 0, y: 0, width: box.visualWidth, height: box.visualHeight });
    page.pushOperators(popGraphicsState());
  }
  return doc.save({ useObjectStreams: true });
}

/** Re-encode right-to-left words of the text-only page in visual order (see rtl-text.ts). */
async function normalizedLayer(bytes: Uint8Array): Promise<PDFDocument> {
  const layer = await PDFDocument.load(bytes, { updateMetadata: false });
  const page = layer.getPage(0);
  const contents = page.node.get(PDFName.of('Contents'));
  const resolved = contents ? layer.context.lookup(contents) : undefined;
  const refs = resolved instanceof PDFArray ? resolved.asArray() : contents ? [contents] : [];
  const parts: string[] = [];
  for (const ref of refs) {
    const stream = layer.context.lookup(ref);
    if (!(stream instanceof PDFRawStream)) return layer;
    parts.push(new TextDecoder('latin1').decode(decodePDFRawStream(stream).decode()));
  }
  const original = parts.join('\n');
  const rewritten = normalizeRtlText(original);
  if (rewritten !== original) {
    const bytesOut = Uint8Array.from(rewritten, (c) => c.charCodeAt(0));
    page.node.set(PDFName.of('Contents'), layer.context.register(layer.context.flateStream(bytesOut)));
  }
  return layer;
}
