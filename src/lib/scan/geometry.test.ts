import { describe, expect, it } from 'vitest';
import {
  applyHomography,
  estimateAspect,
  homography,
  isConvexQuad,
  orderQuad,
  outputSize,
  quadArea,
  rotateQuad,
  toNormalized,
  toPixels,
} from './geometry';
import { SCENES, makePage } from './testing/synth';
import type { Point, Quad } from './types';

const sq: Quad = [
  { x: 0, y: 0 },
  { x: 10, y: 0 },
  { x: 10, y: 20 },
  { x: 0, y: 20 },
];

/** Pinhole projection of an upright page (height 1) as in the synthetic scenes. */
function project(
  pw: number,
  ph: number,
  rotZ: number,
  tiltX: number,
  tiltY: number,
  f: number,
  D: number,
  W: number,
  H: number,
): Quad {
  const r = Math.PI / 180;
  return [
    [0, 0],
    [pw, 0],
    [pw, ph],
    [0, ph],
  ].map(([u, v]) => {
    let X = (u - pw / 2) / ph;
    let Y = (v - ph / 2) / ph;
    let Z = 0;
    [X, Z] = [
      X * Math.cos(tiltY * r) + Z * Math.sin(tiltY * r),
      -X * Math.sin(tiltY * r) + Z * Math.cos(tiltY * r),
    ];
    [Y, Z] = [
      Y * Math.cos(tiltX * r) - Z * Math.sin(tiltX * r),
      Y * Math.sin(tiltX * r) + Z * Math.cos(tiltX * r),
    ];
    [X, Y] = [
      X * Math.cos(rotZ * r) - Y * Math.sin(rotZ * r),
      X * Math.sin(rotZ * r) + Y * Math.cos(rotZ * r),
    ];
    return { x: (f * X) / (Z + D) + W / 2, y: (f * Y) / (Z + D) + H / 2 };
  }) as Quad;
}

describe('geometry', () => {
  it('orders any 4 points clockwise from the top-left', () => {
    const shuffled: Point[] = [sq[2], sq[0], sq[3], sq[1]];
    expect(orderQuad(shuffled)).toEqual(sq);
    // A page turned 25°: the visually top-left corner first.
    const turned = project(1000, 1414, 25, 0, 0, 1000, 2, 1200, 1600);
    expect(orderQuad([turned[3], turned[1], turned[0], turned[2]])).toEqual(turned);
  });

  it('checks convexity and area', () => {
    expect(isConvexQuad(sq)).toBe(true);
    expect(isConvexQuad([sq[0], sq[2], sq[1], sq[3]])).toBe(false);
    expect(isConvexQuad([sq[0], sq[0], sq[2], sq[3]])).toBe(false);
    expect(quadArea(sq)).toBe(200);
  });

  it('converts between pixels and 0…1', () => {
    const n = toNormalized(sq, 10, 20);
    expect(n[2]).toEqual({ x: 1, y: 1 });
    expect(toPixels(n, 10, 20)).toEqual(sq);
  });

  it('solves a homography that maps the 4 corners exactly', () => {
    const to = project(1000, 1414, 12, 30, -8, 1500, 1.6, 1200, 1600);
    const h = homography(sq, to);
    for (let i = 0; i < 4; i++) {
      const p = applyHomography(h, sq[i]);
      expect(p.x).toBeCloseTo(to[i].x, 6);
      expect(p.y).toBeCloseTo(to[i].y, 6);
    }
    expect(() => homography([sq[0], sq[0], sq[0], sq[0]], to)).toThrow();
  });

  it('rotates the corner order so a quarter turn moves the bottom-left corner to the top-left', () => {
    expect(rotateQuad(sq, 90)[0]).toEqual(sq[3]);
    expect(rotateQuad(sq, 180)[0]).toEqual(sq[2]);
    expect(rotateQuad(sq, 270)[0]).toEqual(sq[1]);
    expect(rotateQuad(sq, 0)).toEqual(sq);
  });

  it('recovers the real aspect ratio of a photographed page (Zhang & He) within 1 %', () => {
    const W = 1200;
    const H = 1600;
    const diag = Math.hypot(W, H);
    const cases = [
      { rz: 0, tx: 0, ty: 0, f: 0.62 },
      { rz: 20, tx: 25, ty: 10, f: 0.62 },
      { rz: -5, tx: 35, ty: -12, f: 0.8 },
      { rz: 80, tx: 15, ty: 20, f: 0.55 },
      { rz: 3, tx: 30, ty: 0, f: 0.62 }, // one vanishing point at infinity: the default focal length is used
    ];
    for (const c of cases) {
      for (const [pw, ph] of [
        [1000, 1414],
        [420, 1500],
        [1414, 1000],
      ]) {
        const q = project(pw, ph, c.rz, c.tx, c.ty, c.f * diag, 1.7, W, H);
        expect(Math.abs(estimateAspect(q, W, H) / (pw / ph) - 1)).toBeLessThan(0.01);
      }
    }
    // Pure 30° tilt (one vanishing point at infinity) with a lens other than the assumed 0.62 × diagonal: the
    // ratio can only be approximate. Measured: 0.55 → 3.2 %, 0.70 → 2.8 %, 0.80 → 5.4 % (known weak case).
    const err = (f: number) =>
      Math.abs(estimateAspect(project(1000, 1414, 4, 30, 0, f * diag, 1.7, W, H), W, H) / (1000 / 1414) - 1);
    expect(err(0.7)).toBeLessThan(0.03);
    expect(err(0.8)).toBeLessThan(0.06);
  });

  it('sizes the flattened page: snapped to A4, no upscaling, capped, swapped for quarter turns', () => {
    const W = 1200;
    const H = 1600;
    const spec = SCENES.find((s) => s.name === 'perspective')!;
    const page = makePage('letter', 1);
    const q = project(
      page.page.width,
      page.page.height,
      spec.rotZ,
      spec.tiltX,
      spec.tiltY,
      spec.focal * Math.hypot(W, H),
      1.5,
      W,
      H,
    );
    const n = toNormalized(q, W, H);
    const s = outputSize(n, W, H, 0, 4000);
    expect(s.height / s.width).toBeCloseTo(Math.SQRT2, 2);
    // Never larger than what the photo holds along the longer of each pair of sides.
    const longest = Math.max(
      ...[0, 1, 2, 3].map((i) => Math.hypot(q[i].x - q[(i + 1) % 4].x, q[i].y - q[(i + 1) % 4].y)),
    );
    expect(Math.max(s.width, s.height)).toBeLessThanOrEqual(Math.ceil(longest * Math.SQRT2));
    const capped = outputSize(n, W, H, 0, 500);
    expect(Math.max(capped.width, capped.height)).toBe(500);
    expect(outputSize(n, W, H, 90, 500)).toEqual({ width: capped.height, height: capped.width });
    // A square-ish card is not snapped.
    const card = outputSize(toNormalized(project(856, 540, 0, 0, 0, 1000, 2, W, H), W, H), W, H, 0, 2000);
    expect(card.width / card.height).toBeCloseTo(856 / 540, 2);
  });
});
