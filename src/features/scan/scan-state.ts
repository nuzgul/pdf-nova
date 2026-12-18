import type { OcrLanguage } from '@/lib/ocr/tesseract';
import { isConvexQuad } from '@/lib/scan/geometry';
import {
  CONFIDENT,
  type DetectResult,
  type PageSettings,
  type Point,
  type Quad,
  type QualityIssue,
  type QuarterTurn,
} from '@/lib/scan/types';

/** Per-page scan state of the workspace, kept in a map keyed by the work-file id. */

type PageStatus = 'queued' | 'processing' | 'ready' | 'error';

export interface PhotoUrl {
  url: string;
  width: number;
  height: number;
}

export interface ScanPage {
  id: string;
  file: File;
  status: PageStatus;
  /** While `processing`: what the engine is doing. */
  stage: 'detect' | 'render' | null;
  error?: 'unreadable' | 'failed';
  /** The upright photo (at most 1600 px), for the corner editor and the comparison. */
  display?: PhotoUrl;
  /** The processed page (at most `PREVIEW_SIDE` px). */
  preview?: PhotoUrl;
  thumb?: string;
  detection?: DetectResult;
  /** The turn the scanner chose from the direction of the text (what Re-scan automatically goes back to). */
  autoRotation?: QuarterTurn;
  /** What the photo itself has lost inside the page as it is cropped now (glare, deep shadow, blur). */
  quality?: QualityIssue[];
  settings?: PageSettings;
  /** The corners were confirmed or edited by the user. */
  reviewed: boolean;
  /** The settings changed and the preview shows an older render. */
  stale: boolean;
}

/** Value of `data-status`: ready pages whose crop may be wrong show `check` until the user has looked. */
export function pageTone(page: ScanPage): 'queued' | 'processing' | 'ready' | 'check' | 'error' {
  if (page.status !== 'ready') return page.status;
  const d = page.detection;
  return d && !page.reviewed && (!d.found || d.confidence < CONFIDENT) ? 'check' : 'ready';
}

const LOCALE_LANGUAGE: Record<string, OcrLanguage> = {
  en: 'eng',
  fr: 'fra',
  es: 'spa',
  de: 'deu',
  it: 'ita',
  ar: 'ara',
};

export function defaultOcrLanguage(locale: string): OcrLanguage {
  return LOCALE_LANGUAGE[locale] ?? 'eng';
}

/** The quad with corner `index` moved to `p` (clamped to the photo), or null when that would make it non-convex. */
export function moveCorner(quad: Quad, index: number, p: Point): Quad | null {
  const next = quad.map((c, i) =>
    i === index ? { x: Math.min(1, Math.max(0, p.x)), y: Math.min(1, Math.max(0, p.y)) } : c,
  ) as Quad;
  return isConvexQuad(next) ? next : null;
}
