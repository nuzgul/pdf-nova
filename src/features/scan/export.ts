'use client';

import { createOcrEngine, type OcrLanguage } from '@/lib/ocr/tesseract';
import { runPdfTask } from '@/lib/pdf/client';
import { PAGE_SIZES } from '@/lib/pdf/geometry';
import { enlargeImage, renderScan, ScanError } from '@/lib/scan/client';
import { DEFAULT_ADJUSTMENTS, type PageSettings } from '@/lib/scan/types';

/** Scanned pages → one PDF, with an optional searchable text layer (the OCR tool's engine, on the device). */

export type ScanQuality = 'small' | 'balanced' | 'high';
export type ScanPaper = 'auto' | 'a4' | 'letter' | 'legal';

/** Long side of a page in pixels and its JPEG quality. A4 is 11.7 in long: 1600 ≈ 137 dpi, 2200 ≈ 188, 3300 ≈ 282. */
const SCAN_QUALITY: Record<ScanQuality, { maxSide: number; jpeg: number }> = {
  small: { maxSide: 1600, jpeg: 0.62 },
  balanced: { maxSide: 2200, jpeg: 0.8 },
  high: { maxSide: 3300, jpeg: 0.92 },
};

/**
 * Recognition reads best near 300 dpi: a page under this long side is enlarged (up to 1.5×) for the text
 * recognition only — on the photo corpus that took small print from 87 % to 96 % of its words.
 */
const OCR_LONG_SIDE = 3300;
const OCR_MAX_ENLARGE = 1.5;

/** A photo has no physical size: an automatic page is as long as A4 and keeps the scan's proportions. */
const AUTO_LONG_SIDE_IN = PAGE_SIZES.a4.height / 72;

export interface ExportPage {
  /** The key the page was analysed with (`analyzePhoto`). */
  key: string;
  file: Blob;
  settings: PageSettings;
}

export interface ExportOptions {
  quality: ScanQuality;
  paper: ScanPaper;
  searchable: boolean;
  /** Recognition languages (1–3); used when `searchable`. */
  languages: OcrLanguage[];
}

export type ExportStep =
  | { kind: 'page'; page: number; total: number }
  | { kind: 'pdf' }
  | { kind: 'ocr-engine'; part: 'core' | 'language' | 'start'; percent: number }
  | { kind: 'ocr-page'; page: number; total: number }
  | { kind: 'ocr-layer' };

export interface ExportResult {
  bytes: Uint8Array;
  /** Pages rendered smaller than asked because the device ran out of memory at full size. */
  reduced: number;
  /**
   * off: not asked. done: text layer added. none: no text was recognised. failed: recognition could not run —
   * the PDF is complete either way.
   */
  ocr: 'off' | 'done' | 'none' | 'failed';
  /** Pages that received a text layer. */
  pagesWithText: number;
}

type Scan = { blob: Blob; width: number; height: number; dpi: number };

/**
 * The picture the text is read from: the automatically cleaned page, whatever filter the page is shown in (on
 * the photo corpus the cleaned page gives 91 % of the words, black and white 84 %, an unprocessed photo 47 %),
 * enlarged when it is small. Same corners and size as the exported page, so the text lands on its words.
 */
async function readable(
  page: ExportPage,
  scan: Scan,
  signal: AbortSignal,
): Promise<[Blob, number, number, number]> {
  let source: { blob: Blob; width: number; height: number } = scan;
  const { filter, adjust } = page.settings;
  const cleaned =
    filter === 'auto' &&
    (Object.keys(DEFAULT_ADJUSTMENTS) as (keyof typeof DEFAULT_ADJUSTMENTS)[]).every(
      (key) => adjust[key] === DEFAULT_ADJUSTMENTS[key],
    );
  if (!cleaned) {
    source = await renderScan(
      page.file,
      page.key,
      { ...page.settings, filter: 'auto', adjust: DEFAULT_ADJUSTMENTS },
      { maxSide: Math.max(scan.width, scan.height), type: 'image/jpeg', quality: 0.9 },
      signal,
    ).catch((error) => {
      if (signal.aborted) throw error;
      return scan;
    });
  }
  const factor = Math.min(OCR_MAX_ENLARGE, OCR_LONG_SIDE / Math.max(source.width, source.height));
  // Enlarging can fail on a phone short of memory: the page is then read at its own size.
  const large = factor > 1.1 ? await enlargeImage(source.blob, factor).catch(() => null) : null;
  // The dpi keeps the text layer the physical size of the exported page.
  const dpi = (scan.dpi * (large ?? source).width) / scan.width;
  return [(large ?? source).blob, (large ?? source).width, (large ?? source).height, dpi];
}

export async function exportScanPdf(
  pages: ExportPage[],
  options: ExportOptions,
  onStep: (step: ExportStep) => void,
  signal: AbortSignal,
): Promise<ExportResult> {
  const preset = SCAN_QUALITY[options.quality];
  const scans: Scan[] = [];
  let reduced = 0;
  for (const [i, page] of pages.entries()) {
    signal.throwIfAborted();
    onStep({ kind: 'page', page: i + 1, total: pages.length });
    // Black-and-white text shows JPEG ringing first: never under 0.85 there.
    const quality = page.settings.filter === 'bw' ? Math.max(preset.jpeg, 0.85) : preset.jpeg;
    const render = (maxSide: number) =>
      renderScan(page.file, page.key, page.settings, { maxSide, type: 'image/jpeg', quality }, signal);
    let scan;
    try {
      scan = await render(preset.maxSide);
    } catch (error) {
      if (!(error instanceof ScanError) || error.code !== 'FAILED') throw error;
      // The engine ran out of memory at this size: once more, smaller, and the result says so.
      scan = await render(Math.round(preset.maxSide * 0.6));
      reduced++;
    }
    scans.push({ ...scan, dpi: Math.max(scan.width, scan.height) / AUTO_LONG_SIDE_IN });
  }

  signal.throwIfAborted();
  onStep({ kind: 'pdf' });
  const images = [];
  for (const scan of scans) {
    images.push({
      bytes: new Uint8Array(await scan.blob.arrayBuffer()),
      type: 'image/jpeg' as const,
      dpi: scan.dpi,
    });
  }
  // Every page first fits its scan exactly, so a text layer lines up; a paper size is applied at the end.
  let bytes = await runPdfTask('imagesToPdf', images, { pageSize: 'fit' });
  let ocr: ExportResult['ocr'] = 'off';
  let pagesWithText = 0;

  if (options.searchable && options.languages.length) {
    let engine: Awaited<ReturnType<typeof createOcrEngine>> | undefined;
    try {
      engine = await createOcrEngine(
        options.languages,
        (status, progress) => {
          if (!status.includes('loading') && !status.includes('initializ')) return;
          const part = status.includes('language') ? 'language' : status.includes('core') ? 'core' : 'start';
          onStep({ kind: 'ocr-engine', part, percent: Math.round(progress * 100) });
        },
        signal,
      );
      const layers: { page: number; pdf: Uint8Array }[] = [];
      for (const [i, scan] of scans.entries()) {
        signal.throwIfAborted();
        onStep({ kind: 'ocr-page', page: i + 1, total: scans.length });
        try {
          const result = await engine.recognize(...(await readable(pages[i], scan, signal)));
          if (result.words.length) layers.push({ page: i, pdf: result.textLayer });
        } catch (error) {
          if (signal.aborted) throw error;
          // This page stays an image; the others can still be searchable.
        }
      }
      if (layers.length) {
        onStep({ kind: 'ocr-layer' });
        // The task takes ownership of its input: a copy, so the plain PDF survives a failure.
        bytes = await runPdfTask('ocrLayers', bytes.slice(), layers);
        ocr = 'done';
        pagesWithText = layers.length;
      } else ocr = 'none';
    } catch (error) {
      if (signal.aborted) throw error;
      ocr = 'failed';
    } finally {
      await engine?.terminate();
    }
  }

  signal.throwIfAborted();
  if (options.paper !== 'auto')
    bytes = await runPdfTask('resize', bytes, { size: options.paper, orientation: 'auto' });
  return { bytes, reduced, ocr, pagesWithText };
}
