'use client';

import type { ScanRequest, ScanResponse } from './scan.worker';
import type { DetectResult, PageSettings, Pixels, QualityIssue, QuarterTurn } from './types';

/**
 * Main-thread side of the scanner: decodes photos (canvas, EXIF orientation applied), hands the pixels to
 * `scan.worker.ts`, encodes results. Nothing leaves the device. Previews work on a copy of at most
 * `ANALYSIS_SIDE` px; an export decodes the photo again at full size, one page at a time.
 */

/** Long side of a preview render. */
export const PREVIEW_SIDE = 1400;
/** Long side of the copy the page is detected on and previews are rendered from. */
const ANALYSIS_SIDE = 1600;
/** Largest decoded long side (4096² is also the canvas limit of iOS Safari). */
const MAX_DECODE_SIDE = 4096;

export type ScanErrorCode = 'UNREADABLE' | 'CANCELLED' | 'FAILED';

/** `UNREADABLE`: the browser cannot decode this image. `FAILED`: the engine gave up (usually memory). */
export class ScanError extends Error {
  constructor(readonly code: ScanErrorCode) {
    super(code);
    this.name = 'ScanError';
  }
}

/** The worker no longer holds the preview pixels of a page: they are sent again. */
class MissingSource extends Error {}

type Reply = Extract<ScanResponse, { ok: true }>;
type WithoutId<T> = T extends unknown ? Omit<T, 'id'> : never;
type Send = WithoutId<ScanRequest>;

let worker: Worker | null = null;
let nextId = 1;
const pending = new Map<number, { resolve: (reply: Reply) => void; reject: (error: Error) => void }>();
/** Keys whose preview pixels the worker holds (the worker keeps the 4 most recent). */
let held: string[] = [];

function getWorker(): Worker {
  if (worker) return worker;
  worker = new Worker(new URL('./scan.worker.ts', import.meta.url), {
    type: 'module',
    name: 'pdf-nova-scan',
  });
  worker.onmessage = (event: MessageEvent<ScanResponse>) => {
    const reply = event.data;
    const entry = pending.get(reply.id);
    if (!entry) return;
    pending.delete(reply.id);
    if (reply.ok) entry.resolve(reply);
    else entry.reject(reply.code === 'MISSING' ? new MissingSource() : new ScanError('FAILED'));
  };
  worker.onerror = () => {
    // The worker died (out of memory on a large photo): fail what was running, start fresh next time.
    for (const entry of pending.values()) entry.reject(new ScanError('FAILED'));
    pending.clear();
    held = [];
    worker?.terminate();
    worker = null;
  };
  return worker;
}

function call(request: Send, transfer: Transferable[] = []): Promise<Reply> {
  return new Promise((resolve, reject) => {
    const id = nextId++;
    pending.set(id, { resolve, reject });
    getWorker().postMessage({ ...request, id }, transfer);
  });
}

function hold(key: string) {
  held = [...held.filter((k) => k !== key), key].slice(-4);
}

/** At most two photos are decoded at once, whatever the caller does (memory on phones). */
let decoding = 0;
const waiting: (() => void)[] = [];
async function decodeSlot<T>(job: () => Promise<T>): Promise<T> {
  if (decoding >= 2) await new Promise<void>((resolve) => waiting.push(resolve));
  decoding++;
  try {
    return await job();
  } finally {
    decoding--;
    waiting.shift()?.();
  }
}

type AnyCanvas = HTMLCanvasElement | OffscreenCanvas;
type AnyContext = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

function makeCanvas(width: number, height: number): { canvas: AnyCanvas; ctx: AnyContext } {
  const canvas: AnyCanvas =
    typeof OffscreenCanvas === 'undefined'
      ? Object.assign(document.createElement('canvas'), { width, height })
      : new OffscreenCanvas(width, height);
  const ctx = canvas.getContext('2d', { willReadFrequently: true }) as AnyContext | null;
  if (!ctx) throw new ScanError('FAILED');
  return { canvas, ctx };
}

function toBlob(canvas: AnyCanvas, type: string, quality?: number): Promise<Blob> {
  if ('convertToBlob' in canvas) return canvas.convertToBlob({ type, quality });
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new ScanError('FAILED'))), type, quality),
  );
}

/** The photo upright, whatever the browser needs to decode it. */
async function openImage(
  file: Blob,
): Promise<{ image: CanvasImageSource; width: number; height: number; close: () => void }> {
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    return { image: bitmap, width: bitmap.width, height: bitmap.height, close: () => bitmap.close() };
  } catch {
    // Older Safari: no createImageBitmap options, or a format only <img> decodes (HEIC on Apple devices).
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.decoding = 'async';
      img.src = url;
      await img.decode();
      if (!img.naturalWidth) throw new Error();
      return {
        image: img,
        width: img.naturalWidth,
        height: img.naturalHeight,
        close: () => URL.revokeObjectURL(url),
      };
    } catch {
      URL.revokeObjectURL(url);
      throw new ScanError('UNREADABLE');
    }
  }
}

interface Decoded {
  pixels: Pixels;
  /** Upright size of the photo itself. */
  fullWidth: number;
  fullHeight: number;
  canvas: AnyCanvas;
}

function decode(file: Blob, maxSide: number): Promise<Decoded> {
  return decodeSlot(async () => {
    const opened = await openImage(file);
    try {
      const scale = Math.min(1, maxSide / Math.max(opened.width, opened.height));
      const width = Math.max(1, Math.round(opened.width * scale));
      const height = Math.max(1, Math.round(opened.height * scale));
      const { canvas, ctx } = makeCanvas(width, height);
      ctx.imageSmoothingQuality = 'high';
      // Transparent images scan as if lying on white paper.
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(opened.image, 0, 0, width, height);
      const image = ctx.getImageData(0, 0, width, height);
      return {
        pixels: { data: image.data, width, height },
        fullWidth: opened.width,
        fullHeight: opened.height,
        canvas,
      };
    } catch (error) {
      throw error instanceof ScanError ? error : new ScanError('FAILED');
    } finally {
      opened.close();
    }
  });
}

function free(canvas: AnyCanvas) {
  canvas.width = canvas.height = 0;
}

async function encode(pixels: Pixels, type: string, quality?: number): Promise<Blob> {
  const { canvas, ctx } = makeCanvas(pixels.width, pixels.height);
  try {
    ctx.putImageData(
      new ImageData(pixels.data as Uint8ClampedArray<ArrayBuffer>, pixels.width, pixels.height),
      0,
      0,
    );
    return await toBlob(canvas, type, quality);
  } finally {
    free(canvas);
  }
}

const previewKey = (key: string) => `${key}@preview`;

export interface AnalyzedPhoto {
  /** Upright size of the photo. */
  width: number;
  height: number;
  /** A copy of at most 1600 px for the corner editor and the before/after view (JPEG). */
  display: Blob;
  displayWidth: number;
  displayHeight: number;
  detection: DetectResult;
  /** The clockwise turn that makes the text upright, as far as the page tells (0 when it does not). */
  rotation: QuarterTurn;
  /** What the photo itself has lost (glare, deep shadow, blur); boxes on the unturned flattened page. */
  quality: QualityIssue[];
}

/**
 * Decode a photo and find the page in it. `key` names the page in later `renderScan` calls.
 * Throws `ScanError('UNREADABLE')` when the browser cannot decode the file.
 */
export async function analyzePhoto(file: Blob, key: string, signal?: AbortSignal): Promise<AnalyzedPhoto> {
  if (signal?.aborted) throw new ScanError('CANCELLED');
  const decoded = await decode(file, ANALYSIS_SIDE);
  try {
    const display = await toBlob(decoded.canvas, 'image/jpeg', 0.86);
    if (signal?.aborted) throw new ScanError('CANCELLED');
    const { pixels } = decoded;
    hold(previewKey(key));
    const reply = await call({ type: 'detect', key: previewKey(key), pixels }, [pixels.data.buffer]);
    if (signal?.aborted) throw new ScanError('CANCELLED');
    return {
      width: decoded.fullWidth,
      height: decoded.fullHeight,
      display,
      displayWidth: pixels.width,
      displayHeight: pixels.height,
      detection: reply.detection!,
      rotation: reply.rotation ?? 0,
      quality: reply.quality ?? [],
    };
  } finally {
    free(decoded.canvas);
  }
}

export interface ScanOutput {
  /** Long side of the result in pixels (the page is never enlarged beyond what the photo holds). */
  maxSide: number;
  type: 'image/jpeg' | 'image/png';
  /** JPEG quality 0…1. */
  quality?: number;
}

export interface RenderedScan {
  blob: Blob;
  width: number;
  height: number;
  /** From `renderScan`: what the photo has lost, boxes on this (turned) page. */
  quality?: QualityIssue[];
}

/**
 * One photo turned into one scanned page. Up to `PREVIEW_SIDE` it renders from the cached preview copy (fast,
 * for the editor); above, it decodes the photo again at the size the output needs (export).
 */
export async function renderScan(
  file: Blob,
  key: string,
  settings: PageSettings,
  output: ScanOutput,
  signal?: AbortSignal,
): Promise<RenderedScan> {
  if (signal?.aborted) throw new ScanError('CANCELLED');
  const preview = output.maxSide <= PREVIEW_SIDE;
  const request = { type: 'render' as const, settings, maxSide: output.maxSide };
  let reply: Reply;
  if (preview && held.includes(previewKey(key))) {
    hold(previewKey(key));
    reply = await call({ ...request, key: previewKey(key), store: true }).catch(async (error) => {
      if (!(error instanceof MissingSource)) throw error;
      held = held.filter((k) => k !== previewKey(key));
      return renderFresh();
    });
  } else reply = await renderFresh();
  if (signal?.aborted) throw new ScanError('CANCELLED');
  const pixels = reply.pixels!;
  const blob = await encode(pixels, output.type, output.quality);
  return { blob, width: pixels.width, height: pixels.height, quality: reply.quality ?? [] };

  async function renderFresh(): Promise<Reply> {
    // A page rarely fills the photo: decode with headroom so the flattened page still has `maxSide` pixels.
    const side = preview ? ANALYSIS_SIDE : Math.min(MAX_DECODE_SIDE, Math.ceil(output.maxSide / 0.6));
    const decoded = await decode(file, side);
    free(decoded.canvas);
    if (signal?.aborted) throw new ScanError('CANCELLED');
    if (preview) hold(previewKey(key));
    return call(
      { ...request, key: preview ? previewKey(key) : key, store: preview, pixels: decoded.pixels },
      [decoded.pixels.data.buffer],
    );
  }
}

/** The same picture, larger (smooth resampling), as a JPEG: text recognition reads small print better enlarged. */
export async function enlargeImage(image: Blob, factor: number): Promise<RenderedScan> {
  const bitmap = await createImageBitmap(image);
  const width = Math.round(bitmap.width * factor);
  const height = Math.round(bitmap.height * factor);
  const { canvas, ctx } = makeCanvas(width, height);
  try {
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bitmap, 0, 0, width, height);
    return { blob: await toBlob(canvas, 'image/jpeg', 0.92), width, height };
  } finally {
    bitmap.close();
    free(canvas);
  }
}

/** Forget the cached pixels of one page, or stop the engine and free everything (no key). */
export function releaseScan(key?: string): void {
  if (!worker) return;
  if (key === undefined) {
    for (const entry of pending.values()) entry.reject(new ScanError('CANCELLED'));
    pending.clear();
    held = [];
    worker.terminate();
    worker = null;
    return;
  }
  held = held.filter((k) => k !== previewKey(key));
  void call({ type: 'release', key: previewKey(key) }).catch(() => undefined);
}
