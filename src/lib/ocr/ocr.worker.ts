import type { Worker as TesseractWorker } from 'tesseract.js';
import type { OcrEngine, OcrLanguage, OcrLine, OcrWord } from './tesseract';
import { vendorPath } from '@/config/base-path';
const abs = (path: string) => new URL(path, self.location.origin).href;
let engine: OcrEngine | undefined;
// Own the Tesseract child worker inside a dedicated supervisor. Terminating this
// worker also stops its descendants, including while createWorker is still pending.
async function initialize(languages: OcrLanguage[]): Promise<OcrEngine> {
  const { createWorker, OEM, PSM } = await import('tesseract.js');
  const worker: TesseractWorker = await createWorker(languages, OEM.LSTM_ONLY, {
    workerPath: abs(`${vendorPath('tesseract')}/worker.min.js`),
    corePath: abs(`${vendorPath('tesseract')}/core`),
    langPath: abs(vendorPath('tessdata')),
    gzip: true,
    logger: (m: { status: string; progress: number }) => self.postMessage({ progress: m }),
    errorHandler: () => self.postMessage({ failed: true }),
  });
  await worker.setParameters({
    tessedit_pageseg_mode: PSM.AUTO,
    preserve_interword_spaces: '1',
  });

  return {
    async recognize(image, width, height, dpi, layer = true) {
      await worker.setParameters({ user_defined_dpi: String(Math.round(dpi)) });
      const { data } = await worker.recognize(
        image,
        { pdfTitle: 'PDF NOVA OCR', pdfTextOnly: true },
        { text: true, blocks: true, pdf: layer },
      );
      const words: OcrWord[] = [];
      const lines: OcrLine[] = [];
      for (const block of data.blocks ?? []) {
        for (const para of block.paragraphs) {
          for (const line of para.lines) {
            const inLine: OcrWord[] = [];
            for (const w of line.words) {
              if (!w.text.trim()) continue;
              inLine.push({ text: w.text, confidence: w.confidence, ...w.bbox });
            }
            words.push(...inLine);
            if (!inLine.length) continue;
            const { x0, y0, x1, y1 } = line.baseline;
            lines.push({
              confidence: line.confidence,
              ...line.bbox,
              baseline: { x0, y0, x1, y1 },
              words: inLine,
            });
          }
        }
      }
      const confidence = words.length ? words.reduce((n, w) => n + w.confidence, 0) / words.length : 0;
      const pdf = data.pdf as unknown as ArrayLike<number> | null;
      if (layer && !pdf) throw new Error('No text layer produced');
      return {
        text: data.text ?? '',
        confidence,
        words,
        lines,
        textLayer: !pdf ? new Uint8Array(0) : pdf instanceof Uint8Array ? pdf : Uint8Array.from(pdf),
        imageWidth: width,
        imageHeight: height,
      };
    },
    terminate: () => worker.terminate().then(() => undefined),
  };
}
self.onmessage = async (event: MessageEvent) => {
  const { id, operation, languages, image, width, height, dpi, layer } = event.data;
  try {
    if (operation === 'initialize') {
      engine = await initialize(languages);
      self.postMessage({ id, result: null });
    } else if (operation === 'recognize' && engine) {
      const result = await engine.recognize(image, width, height, dpi, layer);
      self.postMessage({ id, result }, { transfer: [result.textLayer.buffer] });
    }
  } catch {
    self.postMessage({ failed: true });
  }
};
