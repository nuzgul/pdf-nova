import { buildForm } from './form-builder';
import { compareText } from './compare';
import { createDocument } from './create';
import {
  addPageNumbers,
  addWatermark,
  assemblePages,
  cropPdf,
  imagesToPdf,
  mergePdfs,
  organizePages,
  readMetadata,
  resizePdf,
  splitPdf,
  updateMetadata,
} from './ops';
import { browserCodec } from './browser-codec';
import { addHeaderFooter } from './header-footer';
import type { EditorObject } from './editor-model';
import { exportEdits } from './edit';
import { addTextLayers } from './ocr-layer';
import { redactPdf } from './redact';
import { fillForm, readForm } from './forms';
import { repairPdf } from './repair';
import { analyzePdf, compressPdf, type CompressOptions } from './compress';
import { scanImages } from './images';
import { documentFontsTask, releaseDoc, scanPageTask } from './scan-page';
import {
  pageImagesTask,
  pagePlateTask,
  pageShapesTask,
  pageWithoutImagesTask,
  pictureAloneTask,
} from './page-image-tasks';

/**
 * Operations the PDF worker can run. Adding an entry here makes it available
 * type-safely through runPdfTask() in ./client.ts.
 */
export const PDF_TASKS = {
  buildForm,
  compareText,
  createDocument,
  merge: mergePdfs,
  split: splitPdf,
  organize: organizePages,
  assemble: assemblePages,
  crop: cropPdf,
  resize: resizePdf,
  pageNumbers: addPageNumbers,
  watermark: addWatermark,
  imagesToPdf,
  readMetadata,
  updateMetadata,
  compress: (bytes: Uint8Array, options: CompressOptions) => compressPdf(bytes, options, browserCodec),
  analyze: analyzePdf,
  edit: (bytes: Uint8Array, objects: EditorObject[]) => exportEdits(bytes, objects),
  headerFooter: (bytes: Uint8Array, settings: Parameters<typeof addHeaderFooter>[1]) =>
    addHeaderFooter(bytes, settings),
  ocrLayers: addTextLayers,
  redact: redactPdf,
  readForm,
  fillForm,
  repair: repairPdf,
  scanImages,
  // Edit Text detection: pdf-lib document cached per token in the worker (see scan-page.ts).
  scanPageText: scanPageTask,
  documentFonts: documentFontsTask,
  releaseDoc,
  // The page's own pictures in the editor (page-image-tasks.ts), on the same cached document.
  pageImages: pageImagesTask,
  pageShapes: pageShapesTask,
  pageWithoutImages: pageWithoutImagesTask,
  pagePlate: pagePlateTask,
  pictureAlone: pictureAloneTask,
} as const;

/** Tasks that only read: their results are data, not PDFs, so output validation is skipped. */
export const READ_ONLY_TASKS: ReadonlySet<PdfTaskName> = new Set([
  'scanPageText',
  'documentFonts',
  'releaseDoc',
  'pageImages',
]);

export type PdfTaskName = keyof typeof PDF_TASKS;
export type PdfTaskArgs<K extends PdfTaskName> = Parameters<(typeof PDF_TASKS)[K]>;
export type PdfTaskResult<K extends PdfTaskName> = Awaited<ReturnType<(typeof PDF_TASKS)[K]>>;

export interface PdfTaskRequest<K extends PdfTaskName = PdfTaskName> {
  id: number;
  task: K;
  args: PdfTaskArgs<K>;
}

export type PdfTaskResponse =
  | { id: number; progress: { done: number; total: number } }
  | { id: number; ok: true; result: unknown }
  | {
      id: number;
      ok: false;
      /** `key`/`params`: the message key (errors namespace) the page translates; `message` is the English. */
      error: { code: string; message: string; key?: string; params?: Record<string, string | number> };
    };
