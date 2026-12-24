'use client';

import type { PDFDocumentProxy } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { vendorPath } from '@/config/base-path';

/**
 * Lazy pdf.js loader for previews, rasterising and text extraction.
 * pdf.js (~520 KB + worker) is only downloaded the first time a page needs it.
 *
 * We use the *legacy* build: pdf.js 6 relies on very new JS APIs
 * (e.g. Map.prototype.getOrInsertComputed) that many current browsers lack;
 * the legacy build includes the polyfills.
 */
type PdfJs = typeof import('pdfjs-dist/legacy/build/pdf.mjs');
let pdfjsPromise: Promise<PdfJs> | null = null;

export function loadPdfJs(): Promise<PdfJs> {
  pdfjsPromise ??= import('pdfjs-dist/legacy/build/pdf.mjs').then((pdfjs) => {
    pdfjs.GlobalWorkerOptions.workerPort = new Worker(
      new URL('pdfjs-dist/legacy/build/pdf.worker.min.mjs', import.meta.url),
      { type: 'module', name: 'pdfjs' },
    );
    return pdfjs;
  });
  return pdfjsPromise;
}

export type OpenResult =
  | { ok: true; doc: PDFDocumentProxy }
  | { ok: false; reason: 'encrypted' | 'invalid' | 'unsupported-browser' };

const cache = new WeakMap<Blob, Promise<OpenResult>>();

/**
 * Self-hosted pdf.js assets (copied by scripts/copy-vendor-assets.mjs): WASM
 * decoders for JPEG 2000 / JBIG2 images — without them scanned pages render
 * blank — plus CMaps for CJK fonts and data for the non-embedded standard fonts.
 */
const ASSET_OPTIONS = () => {
  const base = new URL(`${vendorPath('pdfjs')}/`, window.location.origin).href;
  return {
    wasmUrl: `${base}wasm/`,
    cMapUrl: `${base}cmaps/`,
    cMapPacked: true,
    standardFontDataUrl: `${base}standard_fonts/`,
  };
};

/** Open a PDF file with pdf.js (cached per File). */
export function openPdf(file: Blob): Promise<OpenResult> {
  let entry = cache.get(file);
  if (!entry) {
    entry = (async (): Promise<OpenResult> => {
      let pdfjs: PdfJs;
      try {
        pdfjs = await loadPdfJs();
      } catch {
        return { ok: false, reason: 'unsupported-browser' };
      }
      try {
        const data = new Uint8Array(await file.arrayBuffer());
        // fontExtraProperties keeps each font's program and code map: the editor previews a PDF's own glyphs with
        // them (features/editor/pdf-face.ts).
        const doc = await pdfjs.getDocument({ data, ...ASSET_OPTIONS(), fontExtraProperties: true }).promise;
        return { ok: true, doc };
      } catch (err) {
        return { ok: false, reason: (err as Error)?.name === 'PasswordException' ? 'encrypted' : 'invalid' };
      }
    })();
    cache.set(file, entry);
  }
  return entry;
}

export type OpenImagesResult =
  | { ok: true; doc: PDFDocumentProxy; pdfjs: PdfJs }
  | { ok: false; reason: 'encrypted' | 'invalid' | 'unsupported-browser' };

/**
 * Open a PDF to take its pictures out (Extract images). Not cached: the caller destroys `doc.loadingTask`.
 * pdf.js is told to return plain pixel arrays instead of canvas bitmaps — alpha and colours then come out
 * exactly as the PDF defines them, with no premultiplied-alpha rounding — and to drop pictures over
 * `maxPixels` rather than decode them.
 */
export async function openPdfForImages(file: Blob, maxPixels: number): Promise<OpenImagesResult> {
  let pdfjs: PdfJs;
  try {
    pdfjs = await loadPdfJs();
  } catch {
    return { ok: false, reason: 'unsupported-browser' };
  }
  try {
    const data = new Uint8Array(await file.arrayBuffer());
    const doc = await pdfjs.getDocument({
      data,
      ...ASSET_OPTIONS(),
      isOffscreenCanvasSupported: false,
      isImageDecoderSupported: false,
      maxImageSize: maxPixels,
    }).promise;
    return { ok: true, doc, pdfjs };
  } catch (err) {
    return { ok: false, reason: (err as Error)?.name === 'PasswordException' ? 'encrypted' : 'invalid' };
  }
}

/** Release pdf.js resources for a file. */
export async function closePdf(file: Blob): Promise<void> {
  const entry = cache.get(file);
  cache.delete(file);
  const result = await entry;
  if (result?.ok) await result.doc.loadingTask.destroy();
}

/**
 * Render a page into a canvas at the given CSS width (device-pixel sharp).
 * Returns the page's aspect ratio (height / width).
 */
export async function renderPage(
  doc: PDFDocumentProxy,
  pageNumber: number,
  canvas: HTMLCanvasElement,
  cssWidth: number,
  extraRotation = 0,
  signal?: AbortSignal,
): Promise<number> {
  const page = await doc.getPage(pageNumber);
  const base = page.getViewport({ scale: 1, rotation: (page.rotate + extraRotation) % 360 });
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const viewport = page.getViewport({
    scale: (cssWidth / base.width) * dpr,
    rotation: (page.rotate + extraRotation) % 360,
  });
  canvas.width = Math.floor(viewport.width);
  canvas.height = Math.floor(viewport.height);
  if (signal?.aborted) throw new DOMException('Cancelled', 'AbortError');
  const task = page.render({ canvas, viewport });
  const cancel = () => task.cancel();
  signal?.addEventListener('abort', cancel, { once: true });
  try {
    await task.promise;
  } finally {
    signal?.removeEventListener('abort', cancel);
    page.cleanup();
  }
  return base.height / base.width;
}

/** Render a page to an image Blob at a given scale (1 = 72 DPI). */
export async function renderPageToBlob(
  doc: PDFDocumentProxy,
  pageNumber: number,
  scale: number,
  type: 'image/jpeg' | 'image/png' | 'image/webp',
  quality = 0.92,
  transparent = false,
): Promise<Blob> {
  const page = await doc.getPage(pageNumber);
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.floor(viewport.width));
  canvas.height = Math.max(1, Math.floor(viewport.height));
  // pdf.js paints a white page background by default.
  await page.render({ canvas, viewport, background: transparent ? 'rgba(0,0,0,0)' : undefined }).promise;
  page.cleanup();
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
  canvas.width = canvas.height = 0; // free memory promptly
  if (!blob) throw new Error('Could not encode image');
  return blob;
}

/**
 * Extract text per page (reading-order lines) with pdf.js. Runs on the
 * device; used by PDF to Text and by AI tools to build page-cited context.
 */
export async function extractPageTexts(
  file: Blob,
  onProgress?: (done: number, total: number) => void,
  signal?: AbortSignal,
): Promise<import('./text').PageText[]> {
  const r = await openPdf(file);
  if (!r.ok) throw new Error(r.reason);
  const { itemsToLines } = await import('./text');
  const pages = [];
  for (let i = 1; i <= r.doc.numPages; i++) {
    signal?.throwIfAborted();
    const page = await r.doc.getPage(i);
    const content = await page.getTextContent();
    const items = content.items.filter(
      (it): it is typeof it & { str: string; transform: number[] } => 'str' in it,
    );
    pages.push({ page: i, lines: itemsToLines(items, page.getViewport({ scale: 1 }).transform) });
    page.cleanup();
    onProgress?.(i, r.doc.numPages);
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
  signal?.throwIfAborted();
  return pages;
}
