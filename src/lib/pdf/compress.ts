/**
 * Local PDF compression: image recompression + structural clean-up.
 *
 * Environment-agnostic: raster work is delegated to an injected ImageCodec
 * (OffscreenCanvas in the browser worker, a fake in unit tests).
 */
import { unzlibSync } from 'fflate';
import { PDFArray, PDFDict, PDFName, PDFNumber, PDFRawStream, PDFRef, type PDFObject } from 'pdf-lib';
import { LEVEL_PRESETS, type CompressionLevel } from './compress-presets';
import { loadPdf, PdfOpError } from './ops';
import { saveReachable } from './safe-copy';

export interface CompressOptions {
  level: CompressionLevel;
  /** Override the preset's longest-edge pixel cap. */
  maxDimension?: number;
  /** Override the preset's JPEG quality (0–1). */
  quality?: number;
  /** Remove embedded page thumbnails (/Thumb). */
  removeThumbnails?: boolean;
  /** Remove application private data (/PieceInfo). */
  removePieceInfo?: boolean;
  /** Remove document metadata (Info + XMP). */
  removeMetadata?: boolean;
}

/** Raster operations the compressor needs. Implementations must return JPEG bytes. */
export interface ImageCodec {
  /** Re-encode a JPEG, scaled so neither side exceeds `maxDimension`. */
  recompressJpeg(jpeg: Uint8Array, maxDimension: number, quality: number): Promise<EncodedImage | null>;
  /** Encode raw 8-bit RGB or gray pixels as JPEG, scaled to `maxDimension`. */
  encodeRaw(
    pixels: Uint8Array,
    width: number,
    height: number,
    channels: 1 | 3,
    maxDimension: number,
    quality: number,
  ): Promise<EncodedImage | null>;
}

export interface EncodedImage {
  bytes: Uint8Array;
  width: number;
  height: number;
}

export interface CompressResult {
  bytes: Uint8Array;
  originalSize: number;
  imagesFound: number;
  imagesRecompressed: number;
  thumbnailsRemoved: number;
}

const name = (dict: PDFDict, key: string) => {
  const v = dict.lookup(PDFName.of(key));
  return v instanceof PDFName ? v.asString() : undefined;
};

function filters(dict: PDFDict): string[] {
  const f = dict.lookup(PDFName.of('Filter'));
  if (f instanceof PDFName) return [f.asString()];
  if (f instanceof PDFArray) return f.asArray().map((x) => (x instanceof PDFName ? x.asString() : ''));
  return [];
}

/** Channels for colour spaces we can safely re-encode; null = leave untouched. */
function channelsOf(dict: PDFDict, context: PDFDict['context']): 1 | 3 | null {
  const cs = dict.get(PDFName.of('ColorSpace'));
  const resolved: PDFObject | undefined = cs instanceof PDFRef ? context.lookup(cs) : cs;
  if (resolved instanceof PDFName) {
    if (resolved.asString() === '/DeviceRGB') return 3;
    if (resolved.asString() === '/DeviceGray') return 1;
    return null;
  }
  if (resolved instanceof PDFArray && resolved.size() === 2) {
    const kind = resolved.lookup(0);
    const profile = resolved.lookup(1);
    if (kind instanceof PDFName && kind.asString() === '/ICCBased' && profile instanceof PDFRawStream) {
      const n = profile.dict.lookup(PDFName.of('N'));
      if (n instanceof PDFNumber && (n.asNumber() === 3 || n.asNumber() === 1)) return n.asNumber() as 1 | 3;
    }
  }
  return null;
}

/** Undo PNG row predictors (PDF /Predictor >= 10). Pure — unit tested. */
export function unpredictPng(data: Uint8Array, width: number, colors: number): Uint8Array | null {
  const bpp = colors;
  const rowLen = width * colors;
  const rows = Math.floor(data.length / (rowLen + 1));
  if (rows === 0) return null;
  const out = new Uint8Array(rows * rowLen);
  for (let r = 0; r < rows; r++) {
    const type = data[r * (rowLen + 1)];
    const src = r * (rowLen + 1) + 1;
    const dst = r * rowLen;
    const prev = dst - rowLen;
    for (let i = 0; i < rowLen; i++) {
      const raw = data[src + i];
      const left = i >= bpp ? out[dst + i - bpp] : 0;
      const up = r > 0 ? out[prev + i] : 0;
      const upLeft = r > 0 && i >= bpp ? out[prev + i - bpp] : 0;
      let v: number;
      switch (type) {
        case 0:
          v = raw;
          break;
        case 1:
          v = raw + left;
          break;
        case 2:
          v = raw + up;
          break;
        case 3:
          v = raw + ((left + up) >> 1);
          break;
        case 4: {
          const p = left + up - upLeft;
          const pa = Math.abs(p - left);
          const pb = Math.abs(p - up);
          const pc = Math.abs(p - upLeft);
          v = raw + (pa <= pb && pa <= pc ? left : pb <= pc ? up : upLeft);
          break;
        }
        default:
          return null;
      }
      out[dst + i] = v & 0xff;
    }
  }
  return out;
}

export async function compressPdf(
  bytes: Uint8Array,
  options: CompressOptions,
  codec: ImageCodec,
): Promise<CompressResult> {
  const preset = LEVEL_PRESETS[options.level];
  if (!preset) throw new PdfOpError('INVALID_INPUT', 'pdf.unknownCompression');
  const maxDimension = options.maxDimension ?? preset.maxDimension;
  const quality = options.quality ?? preset.quality;
  const originalSize = bytes.byteLength;
  const doc = await loadPdf(bytes);
  const { context } = doc;

  let imagesFound = 0;
  let imagesRecompressed = 0;

  // Soft masks and stencil masks are alpha, not pictures: a JPEG (always RGB from the browser) would break them.
  const masks = new Set<PDFRef>();
  for (const [, obj] of context.enumerateIndirectObjects()) {
    const dict = obj instanceof PDFRawStream ? obj.dict : undefined;
    for (const key of ['SMask', 'Mask']) {
      const mask = dict?.get(PDFName.of(key));
      if (mask instanceof PDFRef) masks.add(mask);
    }
  }

  for (const [ref, obj] of context.enumerateIndirectObjects()) {
    if (!(obj instanceof PDFRawStream)) continue;
    const dict = obj.dict;
    if (name(dict, 'Subtype') !== '/Image') continue;
    imagesFound++;
    // Leave anything whose pixel values matter exactly or that we can't model.
    if (masks.has(ref) || dict.lookup(PDFName.of('ImageMask'))) continue;
    if (dict.has(PDFName.of('Decode')) || dict.lookup(PDFName.of('Mask')) instanceof PDFArray) continue;
    const bpc = dict.lookup(PDFName.of('BitsPerComponent'));
    if (!(bpc instanceof PDFNumber) || bpc.asNumber() !== 8) continue;
    const channels = channelsOf(dict, context);
    if (!channels) continue;
    const w = (dict.lookup(PDFName.of('Width')) as PDFNumber | undefined)?.asNumber() ?? 0;
    const h = (dict.lookup(PDFName.of('Height')) as PDFNumber | undefined)?.asNumber() ?? 0;
    if (w < 16 || h < 16) continue;
    const f = filters(dict);
    const original = obj.getContents();

    let encoded: EncodedImage | null = null;
    try {
      if (f.length === 1 && f[0] === '/DCTDecode') {
        encoded = await codec.recompressJpeg(original, maxDimension, quality);
      } else if (
        preset.convertLossless &&
        f.length === 1 &&
        f[0] === '/FlateDecode' &&
        original.length > 60_000
      ) {
        let pixels: Uint8Array = unzlibSync(original);
        const parms = dict.lookup(PDFName.of('DecodeParms'));
        const predictor =
          parms instanceof PDFDict
            ? ((parms.lookup(PDFName.of('Predictor')) as PDFNumber | undefined)?.asNumber() ?? 1)
            : 1;
        if (predictor >= 10) {
          const unpredicted = unpredictPng(pixels, w, channels);
          if (!unpredicted) continue;
          pixels = unpredicted;
        } else if (predictor !== 1) continue;
        if (pixels.length < w * h * channels) continue;
        encoded = await codec.encodeRaw(
          pixels.subarray(0, w * h * channels),
          w,
          h,
          channels,
          maxDimension,
          quality,
        );
      }
    } catch {
      encoded = null; // corrupt or unsupported image data — keep the original
    }
    if (!encoded || encoded.bytes.length >= original.length * 0.95) continue;

    const next = context.obj({}) as PDFDict;
    for (const [key, value] of dict.entries()) next.set(key, value);
    next.set(PDFName.of('Filter'), PDFName.of('DCTDecode'));
    next.set(PDFName.of('Width'), PDFNumber.of(encoded.width));
    next.set(PDFName.of('Height'), PDFNumber.of(encoded.height));
    next.set(PDFName.of('BitsPerComponent'), PDFNumber.of(8));
    next.delete(PDFName.of('DecodeParms'));
    // Browser JPEG encoders always write 3-channel RGB.
    if (channels === 1) next.set(PDFName.of('ColorSpace'), PDFName.of('DeviceRGB'));
    context.assign(ref, PDFRawStream.of(next, encoded.bytes));
    imagesRecompressed++;
  }

  let thumbnailsRemoved = 0;
  for (const page of doc.getPages()) {
    if (options.removeThumbnails !== false && page.node.has(PDFName.of('Thumb'))) {
      page.node.delete(PDFName.of('Thumb'));
      thumbnailsRemoved++;
    }
    if (options.removePieceInfo !== false) page.node.delete(PDFName.of('PieceInfo'));
  }
  if (options.removePieceInfo !== false) doc.catalog.delete(PDFName.of('PieceInfo'));
  if (options.removeMetadata) {
    doc.catalog.delete(PDFName.of('Metadata'));
    const infoRef = context.trailerInfo.Info;
    const info = infoRef ? context.lookup(infoRef, PDFDict) : undefined;
    if (info) for (const key of info.keys()) info.delete(key);
  }

  // Removed thumbnails, private data and metadata are only unlinked above: drop the objects themselves.
  const out = await saveReachable(doc, { useObjectStreams: true });
  return { bytes: out, originalSize, imagesFound, imagesRecompressed, thumbnailsRemoved };
}

export interface PdfComposition {
  total: number;
  images: number;
  fonts: number;
  other: number;
  imageCount: number;
  pageCount: number;
}

/** Rough byte breakdown by object type (stream sizes), for the compression UI. */
export async function analyzePdf(bytes: Uint8Array): Promise<PdfComposition> {
  const doc = await loadPdf(bytes);
  let images = 0;
  let fonts = 0;
  let imageCount = 0;
  const fontFiles = new Set<string>();
  for (const [, obj] of doc.context.enumerateIndirectObjects()) {
    if (obj instanceof PDFDict && name(obj, 'Type') === '/FontDescriptor') {
      for (const key of ['FontFile', 'FontFile2', 'FontFile3']) {
        const ref = obj.get(PDFName.of(key));
        if (ref instanceof PDFRef) fontFiles.add(ref.toString());
      }
    }
  }
  for (const [ref, obj] of doc.context.enumerateIndirectObjects()) {
    if (!(obj instanceof PDFRawStream)) continue;
    const size = obj.getContents().length;
    if (name(obj.dict, 'Subtype') === '/Image') {
      images += size;
      imageCount++;
    } else if (fontFiles.has(ref.toString())) fonts += size;
  }
  const total = bytes.byteLength;
  return {
    total,
    images,
    fonts,
    other: Math.max(0, total - images - fonts),
    imageCount,
    pageCount: doc.getPageCount(),
  };
}
