/**
 * Page geometry: corner order, homography, real aspect ratio of a photographed page and the flattened size.
 * Pixel coordinates use the pixel-area convention (pixel i spans [i, i+1)); normalized ones are 0…1.
 */
import type { Point, Quad, QuarterTurn } from './types';

/** Any 4 points → [top-left, top-right, bottom-right, bottom-left], clockwise on screen (y down). */
export function orderQuad(points: Point[]): Quad {
  if (points.length !== 4) throw new Error('orderQuad needs 4 points');
  const cx = (points[0].x + points[1].x + points[2].x + points[3].x) / 4;
  const cy = (points[0].y + points[1].y + points[2].y + points[3].y) / 4;
  // atan2 grows clockwise on screen because y points down.
  const sorted = points
    .map((p) => ({ p, a: Math.atan2(p.y - cy, p.x - cx) }))
    .sort((a, b) => a.a - b.a)
    .map((e) => e.p);
  let start = 0;
  for (let i = 1; i < 4; i++) {
    if (sorted[i].x + sorted[i].y < sorted[start].x + sorted[start].y) start = i;
  }
  return [0, 1, 2, 3].map((i) => ({ ...sorted[(start + i) % 4] })) as Quad;
}

function cross(o: Point, a: Point, b: Point): number {
  return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
}

export function isConvexQuad(q: Quad): boolean {
  let sign = 0;
  for (let i = 0; i < 4; i++) {
    const c = cross(q[i], q[(i + 1) % 4], q[(i + 2) % 4]);
    if (!Number.isFinite(c) || Math.abs(c) < 1e-12) return false;
    const s = Math.sign(c);
    if (sign === 0) sign = s;
    else if (s !== sign) return false;
  }
  return true;
}

/** Shoelace area (absolute). */
export function quadArea(q: Quad): number {
  let a = 0;
  for (let i = 0; i < 4; i++) {
    const p = q[i];
    const n = q[(i + 1) % 4];
    a += p.x * n.y - n.x * p.y;
  }
  return Math.abs(a) / 2;
}

export function toPixels(q: Quad, width: number, height: number): Quad {
  return q.map((p) => ({ x: p.x * width, y: p.y * height })) as Quad;
}

export function toNormalized(q: Quad, width: number, height: number): Quad {
  return q.map((p) => ({ x: p.x / width, y: p.y / height })) as Quad;
}

/**
 * Corner order that makes the warp produce the page turned clockwise by `rotation`: turning a page 90°
 * clockwise brings its bottom-left corner to the top-left, so the corners shift by one per quarter turn.
 */
export function rotateQuad(q: Quad, rotation: QuarterTurn): Quad {
  const k = (((rotation / 90) % 4) + 4) % 4;
  return [0, 1, 2, 3].map((i) => ({ ...q[(i - k + 4) % 4] })) as Quad;
}

/** 3×3 row-major homography mapping `from` corners onto `to` corners (h33 = 1). Throws on a degenerate quad. */
export function homography(from: Quad, to: Quad): Float64Array {
  const a = new Float64Array(72); // 8 rows × 9 (augmented)
  for (let i = 0; i < 4; i++) {
    const { x, y } = from[i];
    const { x: u, y: v } = to[i];
    a.set([x, y, 1, 0, 0, 0, -u * x, -u * y, u], i * 18);
    a.set([0, 0, 0, x, y, 1, -v * x, -v * y, v], i * 18 + 9);
  }
  for (let col = 0; col < 8; col++) {
    let pivot = col;
    for (let r = col + 1; r < 8; r++) if (Math.abs(a[r * 9 + col]) > Math.abs(a[pivot * 9 + col])) pivot = r;
    const pv = a[pivot * 9 + col];
    if (!Number.isFinite(pv) || Math.abs(pv) < 1e-12) throw new Error('Degenerate quad');
    if (pivot !== col) {
      for (let k = 0; k < 9; k++) {
        const t = a[col * 9 + k];
        a[col * 9 + k] = a[pivot * 9 + k];
        a[pivot * 9 + k] = t;
      }
    }
    for (let r = 0; r < 8; r++) {
      if (r === col) continue;
      const f = a[r * 9 + col] / pv;
      if (f === 0) continue;
      for (let k = col; k < 9; k++) a[r * 9 + k] -= f * a[col * 9 + k];
    }
  }
  const h = new Float64Array(9);
  for (let i = 0; i < 8; i++) h[i] = a[i * 9 + 8] / a[i * 9 + i];
  h[8] = 1;
  return h;
}

export function applyHomography(h: Float64Array, p: Point): Point {
  const w = h[6] * p.x + h[7] * p.y + h[8];
  return { x: (h[0] * p.x + h[1] * p.y + h[2]) / w, y: (h[3] * p.x + h[4] * p.y + h[5]) / w };
}

const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

/** Focal length assumed when the photo does not reveal it: a 26–28 mm-equivalent phone lens ≈ 0.62 × diagonal. */
const DEFAULT_FOCAL = 0.62;

/**
 * Real width/height of the photographed page (Zhang & He, "Whiteboard scanning and image enhancement"): the
 * focal length is solved from the two vanishing points, principal point at the image centre. When a vanishing
 * point is at infinity the focal length is unobservable, so a typical phone focal length is assumed (with no
 * perspective at all this equals the mean side-length ratio).
 */
export function estimateAspect(quadPx: Quad, width: number, height: number): number {
  const [tl, tr, br, bl] = quadPx;
  const u0 = width / 2;
  const v0 = height / 2;
  const m = (p: Point) => [p.x - u0, p.y - v0, 1];
  const m1 = m(tl);
  const m2 = m(tr);
  const m3 = m(bl);
  const m4 = m(br);
  const crossV = (a: number[], b: number[]) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
  const dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const fallback = (dist(tl, tr) + dist(bl, br)) / Math.max(1e-9, dist(tl, bl) + dist(tr, br));
  const c14 = crossV(m1, m4);
  const k2 = dot(c14, m3) / dot(crossV(m2, m4), m3);
  const k3 = dot(c14, m2) / dot(crossV(m3, m4), m2);
  if (!Number.isFinite(k2) || !Number.isFinite(k3)) return fallback;
  const n2 = [k2 * m2[0] - m1[0], k2 * m2[1] - m1[1], k2 * m2[2] - m1[2]];
  const n3 = [k3 * m3[0] - m1[0], k3 * m3[1] - m1[1], k3 * m3[2] - m1[2]];
  const diag = Math.hypot(width, height);
  // f² = −v2·v3 for the two vanishing points. When either is far away (weak perspective along that side) the
  // product is numerically meaningless; then a typical focal length is used, and any plausible f gives nearly
  // the same ratio anyway.
  const far = (n: number[]) => Math.hypot(n[0], n[1]) > 20 * diag * Math.abs(n[2]);
  let f2 = -(n2[0] * n3[0] + n2[1] * n3[1]) / (n2[2] * n3[2]);
  if (far(n2) || far(n3) || !Number.isFinite(f2) || f2 <= 0) f2 = (DEFAULT_FOCAL * diag) ** 2;
  else f2 = Math.min((3 * diag) ** 2, Math.max((0.3 * diag) ** 2, f2));
  const num = n2[0] * n2[0] + n2[1] * n2[1] + f2 * n2[2] * n2[2];
  const den = n3[0] * n3[0] + n3[1] * n3[1] + f2 * n3[2] * n3[2];
  const ratio = Math.sqrt(num / den);
  return Number.isFinite(ratio) && ratio > 0 ? ratio : fallback;
}

/** Every image corner has a quad corner within 0.5 % of it (0…1 coordinates). */
export function isWholeImage(quad: Quad): boolean {
  return [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ].every(([x, y]) => quad.some((p) => Math.abs(p.x - x) <= 0.005 && Math.abs(p.y - y) <= 0.005));
}

const PAPER_RATIOS = [1 / Math.SQRT2, Math.SQRT2, 1 / 1.2941, 1.2941];

/** Flattened page size: real aspect (snapped to A4/Letter within 3 %), no upscaling, long side ≤ maxSide. */
export function outputSize(
  quad: Quad,
  srcWidth: number,
  srcHeight: number,
  rotation: QuarterTurn,
  maxSide: number,
): { width: number; height: number } {
  const q = toPixels(quad, srcWidth, srcHeight);
  let aspect: number;
  if (isWholeImage(quad)) {
    // The whole photo (nothing found, or the page fills the frame): keep the photo's own shape, never snap.
    aspect = srcWidth / srcHeight;
  } else {
    aspect = estimateAspect(q, srcWidth, srcHeight);
    for (const r of PAPER_RATIOS) {
      if (Math.abs(aspect / r - 1) <= 0.03) {
        aspect = r;
        break;
      }
    }
  }
  // As many pixels as the photo holds along the longer of each pair of opposite sides.
  const w0 = Math.max(dist(q[0], q[1]), dist(q[3], q[2]));
  const h0 = Math.max(dist(q[0], q[3]), dist(q[1], q[2]));
  let w = Math.max(w0, h0 * aspect);
  let h = w / aspect;
  const scale = Math.min(1, maxSide / Math.max(w, h));
  w = Math.max(1, Math.round(w * scale));
  h = Math.max(1, Math.round(h * scale));
  return rotation === 90 || rotation === 270 ? { width: h, height: w } : { width: w, height: h };
}
