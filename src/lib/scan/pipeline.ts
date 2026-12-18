/** One photo → one scanned page: flatten the outlined page, then apply the scan filter. */
import { applyFilter } from './enhance';
import {
  isConvexQuad,
  isWholeImage,
  orderQuad,
  outputSize,
  quadArea,
  rotateQuad,
  toPixels,
} from './geometry';
import { warpPerspective } from './warp';
import { FULL_QUAD, type PageSettings, type Pixels, type Point, type Quad } from './types';

/** Perspective-corrected page at its real aspect ratio, long side ≤ maxSide, turned by `rotation`. */
export function flattenPage(
  src: Pixels,
  settings: Pick<PageSettings, 'quad' | 'rotation'>,
  maxSide: number,
): Pixels {
  // Corners dragged into a crossed order are put back in order; a collapsed outline means the whole photo.
  let quad = isConvexQuad(settings.quad) ? settings.quad : orderQuad(settings.quad);
  if (!isConvexQuad(quad) || quadArea(quad) < 1e-4) quad = FULL_QUAD;
  const { width, height } = outputSize(quad, src.width, src.height, settings.rotation, maxSide);
  let px = toPixels(rotateQuad(quad, settings.rotation), src.width, src.height);
  // Sit just inside the outline: the edge pixels mix paper with desk and the page's cast shadow, which the
  // cleaning would turn into a dark frame. The whole photo is never inset.
  if (!isWholeImage(quad)) px = insetQuad(px, Math.max(1.5, INSET * Math.hypot(src.width, src.height)));
  return warpPerspective(src, px, width, height);
}

/** Inset as a share of the photo's diagonal (≈ 3 px on a 1600 px photo); chosen by measuring border darkness. */
const INSET = 0.0015;

/** Every side moved inwards by `d` px (side lines shifted, then intersected again). */
function insetQuad(q: Quad, d: number): Quad {
  const cx = (q[0].x + q[1].x + q[2].x + q[3].x) / 4;
  const cy = (q[0].y + q[1].y + q[2].y + q[3].y) / 4;
  const lines = q.map((a, i) => {
    const b = q[(i + 1) % 4];
    const l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    let nx = -(b.y - a.y) / l;
    let ny = (b.x - a.x) / l;
    if ((cx - a.x) * nx + (cy - a.y) * ny < 0) {
      nx = -nx;
      ny = -ny;
    }
    return { nx, ny, c: nx * a.x + ny * a.y + d };
  });
  const out: Point[] = [];
  for (let i = 0; i < 4; i++) {
    // Corner i joins side i-1 and side i.
    const a = lines[(i + 3) % 4];
    const b = lines[i];
    const det = a.nx * b.ny - a.ny * b.nx;
    if (Math.abs(det) < 1e-9) return q;
    out.push({ x: (a.c * b.ny - a.ny * b.c) / det, y: (a.nx * b.c - a.c * b.nx) / det });
  }
  return isConvexQuad(out as Quad) ? (out as Quad) : q;
}

export function renderPage(src: Pixels, settings: PageSettings, maxSide: number): Pixels {
  const flat = flattenPage(src, settings, maxSide);
  return settings.filter === 'original' ? flat : applyFilter(flat, settings.filter, settings.adjust);
}
