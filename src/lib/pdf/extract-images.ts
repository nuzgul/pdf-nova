import type { PDFDocumentProxy, PDFPageProxy } from 'pdfjs-dist/legacy/build/pdf.mjs';
import type { ImageScan, ScannedImage } from './images';
import { encodePng, type PngKind } from './png';

/**
 * Turn the pictures of a PDF into files. Pure logic over a pdf.js document, so it runs in the browser and in
 * Node unit tests.
 *
 * - JPEGs that the scan marked as plain are saved exactly as stored in the PDF (no re-encoding).
 * - Every other picture is decoded by pdf.js (all filters and colour spaces, soft masks included) and written
 *   as a PNG without further processing; alpha is kept when the picture has any transparency.
 * - A picture used on several pages, or stored twice, is listed once with all its pages.
 */
export interface ExtractedImage {
  /** Stable within one run. */
  id: string;
  /** 1-based pages that show the picture. */
  pages: number[];
  width: number;
  height: number;
  format: 'jpg' | 'png';
  mime: 'image/jpeg' | 'image/png';
  bytes: Uint8Array;
  /** The JPEG exactly as stored in the PDF. */
  original: boolean;
  /** Where it came from, e.g. "JPEG", "Flate", "JBIG2". */
  source: string;
  /** What the colours are, e.g. "RGB", "Grayscale", "CMYK → RGB", "Black and white". */
  colors: string;
  /** The PNG has transparency. */
  alpha: boolean;
  note?: string;
}

export interface SkippedImage {
  pages: number[];
  width: number;
  height: number;
  reason: string;
}

export interface ExtractionResult {
  images: ExtractedImage[];
  skipped: SkippedImage[];
  /** Reading stopped early because the output reached the memory limit. */
  truncated: boolean;
}

export interface ExtractOptions {
  /** 1-based pages to read; all by default. */
  pages?: number[];
  /** Pictures with more pixels than this are not decoded. */
  maxPixels?: number;
  /** Stop after this many bytes of output. */
  maxBytes?: number;
  onProgress?: (done: number, total: number) => void;
  signal?: AbortSignal;
}

/** The parts of the pdf.js module the extraction needs (so tests can pass the Node build). */
export interface PdfJsImageConstants {
  OPS: Record<
    | 'paintImageXObject'
    | 'paintImageXObjectRepeat'
    | 'paintImageMaskXObject'
    | 'paintImageMaskXObjectRepeat'
    | 'paintImageMaskXObjectGroup',
    number
  >;
  ImageKind: Record<'GRAYSCALE_1BPP' | 'RGB_24BPP' | 'RGBA_32BPP', number>;
}

/** 80 megapixels: a 10 000 × 8 000 picture, about 320 MB of RGBA pixels. */
export const MAX_PIXELS = 80_000_000;
/** Output memory limit for one run. */
export const MAX_OUTPUT_BYTES = 600 * 1024 * 1024;

const FILTER_NAMES: Record<string, string> = {
  DCTDecode: 'JPEG',
  JPXDecode: 'JPEG 2000',
  FlateDecode: 'Flate',
  LZWDecode: 'LZW',
  CCITTFaxDecode: 'CCITT fax',
  JBIG2Decode: 'JBIG2',
  RunLengthDecode: 'Run-length',
};

/** The codec that holds the pixels (the last filter of the chain). */
function sourceOf(image: ScannedImage | undefined): string {
  const last = image?.filters.at(-1);
  return last ? (FILTER_NAMES[last] ?? last.replace(/Decode$/, '')) : image ? 'Uncompressed' : 'Image';
}

function colorsOf(image: ScannedImage | undefined): string {
  if (!image) return 'RGB';
  if (image.stencil) return 'Black and white';
  const cs = image.colorSpace;
  if (cs === 'DeviceGray' || cs === 'CalGray' || cs === 'ICCBased(1)')
    return image.bitsPerComponent === 1 ? 'Black and white' : 'Grayscale';
  if (cs === 'DeviceCMYK' || cs === 'ICCBased(4)') return 'CMYK → RGB';
  if (cs === 'Indexed') return 'Indexed colours → RGB';
  if (cs.startsWith('Separation') || cs === 'DeviceN') return 'Spot colours → RGB';
  return 'RGB';
}

async function sha256(bytes: Uint8Array): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', bytes.slice().buffer);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

interface Pixels {
  width: number;
  height: number;
  kind: number;
  data: Uint8Array | Uint8ClampedArray | null;
  bitmap?: ImageBitmap | null;
  ref?: string;
}

/** pdf.js hands out an object once its worker has decoded it; give up on one that never arrives. */
function resolveObject(page: PDFPageProxy, id: string): Promise<Pixels | null> {
  const store = id.startsWith('g_') ? page.commonObjs : page.objs;
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(null), 30_000);
    store.get(id, (value: Pixels | null) => {
      clearTimeout(timer);
      resolve(value);
    });
  });
}

/** RGBA of an ImageBitmap (only reached when pdf.js was not told to avoid bitmaps). */
async function bitmapPixels(bitmap: ImageBitmap): Promise<Uint8ClampedArray | null> {
  if (typeof OffscreenCanvas === 'undefined') return null;
  const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.drawImage(bitmap, 0, 0);
  return ctx.getImageData(0, 0, bitmap.width, bitmap.height).data;
}

/** pdf.js pixels → PNG bytes. Fully opaque RGBA is stored as RGB. */
async function toPng(p: Pixels, kinds: PdfJsImageConstants['ImageKind']) {
  const { width, height } = p;
  let data = p.data;
  let kind = p.kind;
  if (!data && p.bitmap) {
    data = await bitmapPixels(p.bitmap);
    kind = kinds.RGBA_32BPP;
  }
  if (!data) return null;
  let png: PngKind;
  if (kind === kinds.GRAYSCALE_1BPP || kind === undefined)
    png = 'gray1'; // stencil masks carry no kind
  else if (kind === kinds.RGB_24BPP) png = 'rgb';
  else if (kind === kinds.RGBA_32BPP) png = 'rgba';
  else return null;
  let alpha = false;
  if (png === 'rgba') {
    for (let i = 3; i < data.length; i += 4)
      if (data[i] !== 255) {
        alpha = true;
        break;
      }
    if (!alpha) {
      const rgb = new Uint8Array(width * height * 3);
      for (let s = 0, d = 0; d < rgb.length; s += 4, d += 3) {
        rgb[d] = data[s];
        rgb[d + 1] = data[s + 1];
        rgb[d + 2] = data[s + 2];
      }
      data = rgb;
      png = 'rgb';
    }
  }
  return { bytes: await encodePng(width, height, png, data), alpha, kind: png };
}

/**
 * Extract the pictures of the pages in `options.pages`. `scan` is the pdf-lib scan of the same file; without
 * one (an encrypted file the scan could not open) every picture is decoded and saved as PNG.
 */
export async function extractImages(
  doc: PDFDocumentProxy,
  scan: ImageScan | null,
  pdfjs: PdfJsImageConstants,
  options: ExtractOptions = {},
): Promise<ExtractionResult> {
  const { OPS, ImageKind } = pdfjs;
  const maxPixels = options.maxPixels ?? MAX_PIXELS;
  const maxBytes = options.maxBytes ?? MAX_OUTPUT_BYTES;
  const wanted = (options.pages ?? Array.from({ length: doc.numPages }, (_, i) => i + 1)).filter(
    (p) => p >= 1 && p <= doc.numPages,
  );
  const inScope = new Set(wanted);
  const scanned = new Map((scan?.images ?? []).map((i) => [i.ref, i]));

  const images: ExtractedImage[] = [];
  const skipped: SkippedImage[] = [];
  /** Output by content, so a picture stored twice is listed once. */
  const byHash = new Map<string, ExtractedImage>();
  /** pdf.js object id or PDF reference → the picture, for pictures met again on later pages. */
  const seen = new Map<string, ExtractedImage | null>();
  let total = 0;
  let truncated = false;

  const addPages = (target: { pages: number[] }, pages: number[]) => {
    for (const p of pages) if (!target.pages.includes(p)) target.pages.push(p);
    target.pages.sort((a, b) => a - b);
  };

  async function add(image: ExtractedImage): Promise<ExtractedImage> {
    const hash = await sha256(image.bytes);
    const same = byHash.get(hash);
    if (same) {
      addPages(same, image.pages);
      return same;
    }
    byHash.set(hash, image);
    images.push(image);
    total += image.bytes.length;
    return image;
  }

  // 1. JPEGs saved exactly as stored.
  for (const s of scan?.images ?? []) {
    const pages = s.pages.filter((p) => inScope.has(p));
    if (!s.jpeg || !pages.length) continue;
    seen.set(
      s.ref,
      await add({
        id: s.ref,
        pages,
        width: s.width,
        height: s.height,
        format: 'jpg',
        mime: 'image/jpeg',
        bytes: s.jpeg,
        original: true,
        source: 'JPEG',
        colors: colorsOf(s),
        alpha: false,
      }),
    );
  }

  // 2. Everything else, page by page, through pdf.js. Pages whose pictures are all plain JPEGs are not read.
  const needed = new Set((scan?.images ?? []).filter((i) => !i.jpeg).flatMap((i) => i.pages));
  const pagesToRead = scan ? wanted.filter((p) => needed.has(p)) : wanted;
  const skip = (pages: number[], width: number, height: number, reason: string) =>
    skipped.push({ pages, width, height, reason });

  // Pictures in the scan that are too large never reach pdf.js (it is told to drop them), so report them here.
  for (const s of scan?.images ?? []) {
    const pages = s.pages.filter((p) => inScope.has(p));
    if (!s.jpeg && pages.length && s.width * s.height > maxPixels)
      skip(
        pages,
        s.width,
        s.height,
        `Larger than ${Math.round(maxPixels / 1e6)} megapixels, too big to decode in the browser.`,
      );
  }

  options.onProgress?.(0, pagesToRead.length);
  let done = 0;
  readPages: for (const n of pagesToRead) {
    options.signal?.throwIfAborted();
    const page = await doc.getPage(n);
    const list = await page.getOperatorList();
    for (let i = 0; i < list.fnArray.length; i++) {
      const fn = list.fnArray[i];
      const args = list.argsArray[i] as unknown[];
      let ids: string[] = [];
      if (fn === OPS.paintImageXObject || fn === OPS.paintImageXObjectRepeat) ids = [args[0] as string];
      else if (fn === OPS.paintImageMaskXObject || fn === OPS.paintImageMaskXObjectRepeat)
        ids = [(args[0] as { data: string }).data];
      else if (fn === OPS.paintImageMaskXObjectGroup)
        ids = (args[0] as { data: string }[]).map((m) => m.data);
      for (const id of ids) {
        if (typeof id !== 'string') continue;
        if (seen.has(id)) {
          const known = seen.get(id);
          if (known) addPages(known, [n]);
          continue;
        }
        if (total >= maxBytes) {
          truncated = true;
          break readPages;
        }
        const pixels = await resolveObject(page, id);
        const ref = pixels?.ref;
        const meta = ref ? scanned.get(ref) : undefined;
        if (ref && meta?.jpeg) {
          seen.set(id, seen.get(ref) ?? null); // already saved in step 1
          continue;
        }
        if (ref && seen.has(ref)) {
          const known = seen.get(ref);
          seen.set(id, known ?? null);
          if (known) addPages(known, [n]);
          continue;
        }
        if (!pixels || (!pixels.data && !pixels.bitmap)) {
          skip([n], meta?.width ?? 0, meta?.height ?? 0, 'This picture could not be decoded.');
          seen.set(id, null);
          if (ref) seen.set(ref, null);
          continue;
        }
        if (pixels.width * pixels.height > maxPixels) {
          skip(
            [n],
            pixels.width,
            pixels.height,
            `Larger than ${Math.round(maxPixels / 1e6)} megapixels, too big to decode in the browser.`,
          );
          seen.set(id, null);
          continue;
        }
        const png = await toPng(pixels, ImageKind);
        if (!png) {
          skip([n], pixels.width, pixels.height, 'This picture format is not supported.');
          seen.set(id, null);
          continue;
        }
        const stencil = pixels.kind === undefined || meta?.stencil;
        const extracted = await add({
          id: ref ?? id,
          pages: meta ? meta.pages.filter((p) => inScope.has(p)) : [n],
          width: pixels.width,
          height: pixels.height,
          format: 'png',
          mime: 'image/png',
          bytes: png.bytes,
          original: false,
          source: stencil && !meta ? 'Stencil mask' : sourceOf(meta),
          colors: stencil || (!meta && png.kind === 'gray1') ? 'Black and white' : colorsOf(meta),
          alpha: png.alpha,
          note: stencil
            ? 'Stencil mask: painted in the page colour, saved as black on white.'
            : png.alpha
              ? 'Transparency is kept.'
              : undefined,
        });
        addPages(extracted, [n]);
        seen.set(id, extracted);
        if (ref) seen.set(ref, extracted);
        // Let the page breathe between pictures.
        await new Promise((resolve) => setTimeout(resolve, 0));
      }
    }
    page.cleanup();
    options.onProgress?.(++done, pagesToRead.length);
  }

  images.sort((a, b) => a.pages[0] - b.pages[0]);
  return { images, skipped, truncated };
}
