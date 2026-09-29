'use client';

import type { Worker as TesseractWorker } from 'tesseract.js';

/** Languages shipped with PDF NOW (models self-hosted under /vendor/tessdata). */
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

export interface OcrPageResult {
  text: string;
  /** Mean word confidence 0–100 (0 when no words). */
  confidence: number;
  words: OcrWord[];
  /** Single-page PDF holding only the invisible text layer (Tesseract's PDF renderer). */
  textLayer: Uint8Array;
  imageWidth: number;
  imageHeight: number;
}

export interface OcrEngine {
  recognize(image: Blob, width: number, height: number, dpi: number): Promise<OcrPageResult>;
  terminate(): Promise<void>;
}

const abs = (path: string) => new URL(path, window.location.origin).href;

/**
 * Start a Tesseract (WASM, LSTM engine) worker for the chosen languages. All
 * assets are served from this site; the page image never leaves the browser.
 * Language models are cached by tesseract.js in IndexedDB after first use.
 */
export async function createOcrEngine(
  languages: OcrLanguage[],
  onStatus?: (status: string, progress: number) => void,
): Promise<OcrEngine> {
  const { createWorker, OEM, PSM } = await import('tesseract.js');
  const worker: TesseractWorker = await createWorker(languages, OEM.LSTM_ONLY, {
    workerPath: abs('/vendor/tesseract/worker.min.js'),
    corePath: abs('/vendor/tesseract/core'),
    langPath: abs('/vendor/tessdata'),
    gzip: true,
    logger: (m: { status: string; progress: number }) => onStatus?.(m.status, m.progress),
  });
  await worker.setParameters({
    tessedit_pageseg_mode: PSM.AUTO,
    preserve_interword_spaces: '1',
  });

  return {
    async recognize(image, width, height, dpi) {
      await worker.setParameters({ user_defined_dpi: String(Math.round(dpi)) });
      const { data } = await worker.recognize(
        image,
        { pdfTitle: 'PDF NOW OCR', pdfTextOnly: true },
        { text: true, blocks: true, pdf: true },
      );
      const words: OcrWord[] = [];
      for (const block of data.blocks ?? []) {
        for (const para of block.paragraphs) {
          for (const line of para.lines) {
            for (const w of line.words) {
              if (!w.text.trim()) continue;
              words.push({ text: w.text, confidence: w.confidence, ...w.bbox });
            }
          }
        }
      }
      const confidence = words.length ? words.reduce((n, w) => n + w.confidence, 0) / words.length : 0;
      const pdf = data.pdf as unknown as ArrayLike<number> | null;
      if (!pdf) throw new Error('No text layer produced');
      return {
        text: data.text ?? '',
        confidence,
        words,
        textLayer: pdf instanceof Uint8Array ? pdf : Uint8Array.from(pdf),
        imageWidth: width,
        imageHeight: height,
      };
    },
    terminate: () => worker.terminate().then(() => undefined),
  };
}
