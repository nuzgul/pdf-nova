/**
 * Contract of the document scanner (Scan to PDF): shared by the engine (pure TypeScript, runs in a worker and
 * in Node tests), the worker client and the workspace UI. No DOM types here.
 * Architecture and decisions: docs/scan-engine/PLAN.md.
 */

export interface Point {
  x: number;
  y: number;
}

/** The four corners of a page, clockwise from the top-left: [top-left, top-right, bottom-right, bottom-left]. */
export type Quad = [Point, Point, Point, Point];

/** Plain RGBA pixels, 4 bytes per pixel, row by row (an `ImageData` fits this shape). */
export interface Pixels {
  data: Uint8ClampedArray;
  width: number;
  height: number;
}

export const SCAN_FILTERS = ['auto', 'original', 'color', 'gray', 'bw', 'clean', 'receipt'] as const;
/**
 * auto: picks and tunes the cleaning for the page (white paper → clean, coloured page → colour kept).
 * original: perspective-corrected photo, untouched pixels.
 * color: even lighting and stronger contrast, colours kept, paper not forced to white.
 * gray: clean grayscale scan.
 * bw: black text on white (adaptive threshold, soft edges kept).
 * clean: paper made white and even, coloured ink (stamps, signatures, highlights) kept.
 * receipt: grayscale tuned for small, faint thermal print.
 */
export type ScanFilter = (typeof SCAN_FILTERS)[number];

/** Manual fine-tuning on top of a filter. `original` ignores them all. */
export interface Adjustments {
  /** -1 (darker) … 1 (lighter); 0 leaves the filter's result. */
  brightness: number;
  /** -1 (flatter) … 1 (stronger); 0 leaves the filter's result. */
  contrast: number;
  /** 0 (none) … 1 (strongest); 0.5 is the filter's tuned sharpening. */
  sharpness: number;
  /** 0 (barely cleaned) … 1 (strongest cleaning); 0.5 is the filter's tuned strength. */
  strength: number;
}

export const DEFAULT_ADJUSTMENTS: Adjustments = { brightness: 0, contrast: 0, sharpness: 0.5, strength: 0.5 };

export type QuarterTurn = 0 | 90 | 180 | 270;

export interface DetectResult {
  /**
   * The page outline, each coordinate 0…1 of the analysed image's width/height. When no page was found this
   * is the whole image (nothing is cropped away).
   */
  quad: Quad;
  /** A page outline was found. */
  found: boolean;
  /** 0…1. Under `CONFIDENT` the workspace asks the user to check the corners before trusting the crop. */
  confidence: number;
}

/** Detection confidence from which the automatic crop is trusted without asking. */
export const CONFIDENT = 0.55;

/** The whole image as a quad (no crop). */
export const FULL_QUAD: Quad = [
  { x: 0, y: 0 },
  { x: 1, y: 0 },
  { x: 1, y: 1 },
  { x: 0, y: 1 },
];

/**
 * Something the photo itself has lost, which no cleaning brings back (src/lib/scan/quality.ts):
 * glare = a burnt-out reflection, dark = paper too dark for the ink to show, blur = the page is out of focus.
 */
export interface QualityIssue {
  kind: 'glare' | 'dark' | 'blur';
  /** Share of the page, 0…1. */
  area: number;
  /** Bounding box on the flattened page (rotation 0), each value 0…1 of its width/height. */
  box: { x: number; y: number; w: number; h: number };
}

/** What turns one photo into one scanned page. */
export interface PageSettings {
  /** Page outline, 0…1 of the upright photo (EXIF orientation already applied). */
  quad: Quad;
  /** Extra clockwise turn of the flattened page. */
  rotation: QuarterTurn;
  filter: ScanFilter;
  adjust: Adjustments;
}
