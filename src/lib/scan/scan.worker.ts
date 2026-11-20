/// <reference lib="webworker" />
import { detectDocument } from './detect';
import { applyFilter } from './enhance';
import { detectOrientation } from './orientation';
import { flattenPage } from './pipeline';
import type { DetectResult, PageSettings, Pixels, QuarterTurn } from './types';

/**
 * The scanner's worker: page detection and rendering off the main thread. It keeps the last few preview-size
 * photos (so moving a corner or changing a filter does not send the pixels again) and the last flattened pages
 * (so a filter or slider change skips the warp). Full-size export photos are never kept.
 */
export type ScanRequest =
  | { id: number; type: 'detect'; key: string; pixels: Pixels }
  | {
      id: number;
      type: 'render';
      key: string;
      /** Sent on a cache miss, or always for an export. */
      pixels?: Pixels;
      /** Keep `pixels` for later renders (previews only). */
      store: boolean;
      settings: PageSettings;
      maxSide: number;
    }
  | { id: number; type: 'release'; key?: string };

export type ScanResponse =
  | { id: number; ok: true; detection?: DetectResult; rotation?: QuarterTurn; pixels?: Pixels }
  | { id: number; ok: false; code: 'MISSING' | 'FAILED' };

const MAX_SOURCES = 4;
const sources = new Map<string, Pixels>();
/** Flattened pages by corners + size: the preview, its thumbnail and the filter chips each keep one. */
const MAX_FLATS = 3;
const flats = new Map<string, Pixels>();

function remember(key: string, pixels: Pixels) {
  sources.delete(key);
  sources.set(key, pixels);
  while (sources.size > MAX_SOURCES) sources.delete(sources.keys().next().value as string);
}

/** Long side of the flattened copy the text direction is read from. */
const ORIENTATION_SIDE = 1000;

/** The turn that makes the text of the page upright; 0 when it cannot be told (a failure here never blocks a scan). */
function uprightTurn(photo: Pixels, detection: DetectResult): QuarterTurn {
  try {
    return detectOrientation(flattenPage(photo, { quad: detection.quad, rotation: 0 }, ORIENTATION_SIDE))
      .rotation;
  } catch {
    return 0;
  }
}

function handle(request: ScanRequest): ScanResponse {
  const { id } = request;
  if (request.type === 'release') {
    if (request.key === undefined) sources.clear();
    else sources.delete(request.key);
    flats.clear();
    return { id, ok: true };
  }
  if (request.type === 'detect') {
    remember(request.key, request.pixels);
    const detection = detectDocument(request.pixels);
    return { id, ok: true, detection, rotation: uprightTurn(request.pixels, detection) };
  }
  const source = request.pixels ?? sources.get(request.key);
  if (!source) return { id, ok: false, code: 'MISSING' };
  if (request.pixels && request.store) remember(request.key, request.pixels);
  const { settings, maxSide } = request;
  const tag = request.store ? JSON.stringify([request.key, settings.quad, settings.rotation, maxSide]) : '';
  let page = tag ? flats.get(tag) : undefined;
  if (!page) {
    page = flattenPage(source, settings, maxSide);
    // An export page is large and used once: not kept.
    if (tag) {
      flats.set(tag, page);
      while (flats.size > MAX_FLATS) flats.delete(flats.keys().next().value as string);
    }
  }
  return { id, ok: true, pixels: applyFilter(page, settings.filter, settings.adjust) };
}

self.onmessage = (event: MessageEvent<ScanRequest>) => {
  let response: ScanResponse;
  try {
    response = handle(event.data);
  } catch {
    response = { id: event.data.id, ok: false, code: 'FAILED' };
  }
  const transfer = response.ok && response.pixels ? [response.pixels.data.buffer] : [];
  (self as DedicatedWorkerGlobalScope).postMessage(response, transfer);
};
