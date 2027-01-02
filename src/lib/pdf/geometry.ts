import type { PDFPage } from 'pdf-lib';

/**
 * Helpers for working in *visual* page coordinates — what the reader sees —
 * regardless of the page's /Rotate value and CropBox origin.
 *
 * Visual space: origin bottom-left of the displayed page, x right, y up,
 * size = displayed width/height.
 */

export type Rotation = 0 | 90 | 180 | 270;

export function normalizeRotation(deg: number): Rotation {
  return ((((Math.round(deg / 90) * 90) % 360) + 360) % 360) as Rotation;
}

export interface VisualBox {
  /** User-space origin of the visible (crop) box. */
  x0: number;
  y0: number;
  /** Unrotated (user-space) width/height of the visible box. */
  width: number;
  height: number;
  rotation: Rotation;
  /** Displayed width/height (swapped for 90/270). */
  visualWidth: number;
  visualHeight: number;
}

type Rect = { x: number; y: number; width: number; height: number };

/** A box written with its corners in any order ([0 842 595 0]): lower-left origin, positive size. */
function normalized({ x, y, width, height }: Rect): Rect {
  return {
    x: Math.min(x, x + width),
    y: Math.min(y, y + height),
    width: Math.abs(width),
    height: Math.abs(height),
  };
}

/** The page area viewers show (as pdf.js does): the CropBox clipped to the MediaBox, or the MediaBox. */
function visibleRect(page: PDFPage): Rect {
  const media = normalized(page.getMediaBox());
  const crop = normalized(page.getCropBox());
  const x = Math.max(media.x, crop.x);
  const y = Math.max(media.y, crop.y);
  const width = Math.min(media.x + media.width, crop.x + crop.width) - x;
  const height = Math.min(media.y + media.height, crop.y + crop.height) - y;
  return width > 0 && height > 0 ? { x, y, width, height } : media;
}

export function visualBox(page: PDFPage): VisualBox {
  const { x, y, width, height } = visibleRect(page);
  const rotation = normalizeRotation(page.getRotation().angle);
  const swap = rotation === 90 || rotation === 270;
  return {
    x0: x,
    y0: y,
    width,
    height,
    rotation,
    visualWidth: swap ? height : width,
    visualHeight: swap ? width : height,
  };
}

/** Map a visual point to user-space coordinates. */
export function toUserSpace(box: VisualBox, vx: number, vy: number): { x: number; y: number } {
  const { x0, y0, width: W, height: H, rotation } = box;
  switch (rotation) {
    case 90:
      return { x: x0 + W - vy, y: y0 + vx };
    case 180:
      return { x: x0 + W - vx, y: y0 + H - vy };
    case 270:
      return { x: x0 + vy, y: y0 + H - vx };
    default:
      return { x: x0 + vx, y: y0 + vy };
  }
}

/** Map a user-space point to visual coordinates with a top-left origin (y down), as viewers show the page. */
export function toVisualTopLeft(box: VisualBox, x: number, y: number): { x: number; y: number } {
  const { x0, y0, width: W, height: H, rotation } = box;
  let vx: number;
  let vy: number;
  switch (rotation) {
    case 90:
      vx = y - y0;
      vy = x0 + W - x;
      break;
    case 180:
      vx = x0 + W - x;
      vy = y0 + H - y;
      break;
    case 270:
      vx = y0 + H - y;
      vy = x - x0;
      break;
    default:
      vx = x - x0;
      vy = y - y0;
  }
  return { x: vx, y: box.visualHeight - vy };
}

export interface Margins {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

/** Convert margins measured on the visual page to user-space sides. */
export function visualMarginsToUser(rotation: Rotation, m: Margins): Margins {
  switch (rotation) {
    case 90:
      return { top: m.right, right: m.bottom, bottom: m.left, left: m.top };
    case 180:
      return { top: m.bottom, right: m.left, bottom: m.top, left: m.right };
    case 270:
      return { top: m.left, right: m.top, bottom: m.right, left: m.bottom };
    default:
      return m;
  }
}

export const MM_TO_PT = 72 / 25.4;

/** Distance in points between an image watermark and the page edge (shared by the PDF export and the preview). */
export const IMAGE_WATERMARK_MARGIN = 28;

/** Common page sizes in points (portrait). */
export const PAGE_SIZES = {
  a4: { width: 595.28, height: 841.89, label: 'A4 (210 × 297 mm)' },
  letter: { width: 612, height: 792, label: 'US Letter (8.5 × 11 in)' },
  legal: { width: 612, height: 1008, label: 'US Legal (8.5 × 14 in)' },
  a3: { width: 841.89, height: 1190.55, label: 'A3 (297 × 420 mm)' },
  a5: { width: 419.53, height: 595.28, label: 'A5 (148 × 210 mm)' },
  tabloid: { width: 792, height: 1224, label: 'Tabloid (11 × 17 in)' },
} as const;

export type PageSizeId = keyof typeof PAGE_SIZES;
