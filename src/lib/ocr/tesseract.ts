'use client';

import { PdfTaskError } from '@/lib/pdf/client';

/** Languages shipped with PDF NOVA (models self-hosted under /vendor/tessdata). */
export const OCR_LANGUAGES = {
  eng: 'English',
  fra: 'French',
  ara: 'Arabic',
  spa: 'Spanish',
  deu: 'German',
  ita: 'Italian',
} as const;

export type OcrLanguage = keyof typeof OCR_LANGUAGES;

export interface OcrWord {
  text: string;
  confidence: number;
  /** Box in the recognised image's pixels. */
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** A line of text as the engine saw it, in the recognised image's pixels. */
export interface OcrLine {
  confidence: number;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  /** Two points of the baseline, left and right. */
  baseline: { x0: number; y0: number; x1: number; y1: number };
  words: OcrWord[];
}

export interface OcrPageResult {
  text: string;
  /** Mean word confidence 0–100 (0 when no words). */
  confidence: number;
  words: OcrWord[];
  lines: OcrLine[];
  /** Single-page PDF holding only the invisible text layer (Tesseract's PDF renderer); empty when not asked for. */
  textLayer: Uint8Array;
  imageWidth: number;
  imageHeight: number;
}

export interface OcrEngine {
  /** `layer: false` skips the text-layer PDF (Edit PDF only needs the lines). */
  recognize(image: Blob, width: number, height: number, dpi: number, layer?: boolean): Promise<OcrPageResult>;
  terminate(): Promise<void>;
}

/**
 * Each engine has a cancellable supervisor, including during WASM/model startup. When the engine fails (a crash,
 * or a page that stops responding), that page fails and the next page starts a fresh engine — once per engine, so
 * one that keeps failing does not reload the models page after page.
 */
export async function createOcrEngine(
  languages: OcrLanguage[],
  onStatus?: (status: string, progress: number) => void,
  signal?: AbortSignal,
): Promise<OcrEngine> {
  let engine = await startEngine(languages, onStatus, signal);
  let restarted = false;
  return {
    async recognize(...args) {
      if (engine.failed() && !restarted) {
        restarted = true;
        engine = await startEngine(languages, onStatus, signal);
      }
      return engine.recognize(...args);
    },
    terminate: () => engine.terminate(),
  };
}

/** One OCR worker. `failed()`: it stopped on an engine error or a timeout, not on a cancel. */
async function startEngine(
  languages: OcrLanguage[],
  onStatus?: (status: string, progress: number) => void,
  signal?: AbortSignal,
): Promise<OcrEngine & { failed: () => boolean }> {
  signal?.throwIfAborted();
  const worker = new Worker(new URL('./ocr.worker.ts', import.meta.url), {
    type: 'module',
    name: 'pdf-nova-ocr',
  });
  let nextId = 0;
  let stopped = false;
  let failed = false;
  const pending = new Map<
    number,
    { resolve: (result: OcrPageResult) => void; reject: (error: Error) => void }
  >();
  let timer: ReturnType<typeof setTimeout> | undefined;
  function stop(error: Error = new DOMException('OCR cancelled', 'AbortError')) {
    if (stopped) return;
    stopped = true;
    clearTimeout(timer);
    signal?.removeEventListener('abort', abort);
    worker.terminate();
    for (const job of pending.values()) job.reject(error);
    pending.clear();
  }
  const abort = () => stop();
  const fail = (error: Error) => {
    if (!stopped) failed = true;
    stop(error);
  };
  const failure = () => fail(PdfTaskError.of('OCR_ENGINE', 'pdf.ocrEngine'));
  function watch() {
    clearTimeout(timer);
    timer = setTimeout(() => fail(PdfTaskError.of('OCR_TIMEOUT', 'pdf.ocrTimeout')), 120_000);
  }
  worker.onmessage = ({ data }) => {
    if (stopped) return;
    if (data.failed) {
      failure();
      return;
    }
    if (data.progress) {
      watch();
      onStatus?.(data.progress.status, data.progress.progress);
      return;
    }
    const job = pending.get(data.id);
    if (job) {
      pending.delete(data.id);
      clearTimeout(timer);
      job.resolve(data.result);
    }
  };
  worker.onerror = failure;
  worker.onmessageerror = failure;
  signal?.addEventListener('abort', abort, { once: true });
  const call = (operation: string, args: Record<string, unknown>) =>
    new Promise<OcrPageResult>((resolve, reject) => {
      if (stopped) {
        reject(new DOMException('OCR cancelled', 'AbortError'));
        return;
      }
      const id = ++nextId;
      pending.set(id, { resolve, reject });
      watch();
      try {
        worker.postMessage({ id, operation, ...args });
      } catch {
        failure();
      }
    });
  await call('initialize', { languages });
  return {
    recognize: (image, width, height, dpi, layer = true) =>
      call('recognize', { image, width, height, dpi, layer }),
    terminate: async () => stop(),
    failed: () => failed,
  };
}
