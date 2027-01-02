/** Perspective warp of the page outline onto an upright rectangle (inverse mapping, bilinear sampling). */
import { homography, toNormalized, toPixels } from './geometry';
import { downscale } from './image';
import type { Pixels, Quad } from './types';

const dist = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);

/**
 * `quadPx` corners land on the output's [TL, TR, BR, BL]. Samples outside the photo repeat its edge pixels, so
 * a slightly generous outline never adds a black fringe.
 */
export function warpPerspective(src: Pixels, quadPx: Quad, outWidth: number, outHeight: number): Pixels {
  // When the page shrinks a lot, bilinear sampling would skip pixels (aliasing on text and moiré):
  // sample from an area-averaged copy that is only a little larger than the output instead.
  const shrink = Math.min(
    Math.max(dist(quadPx[0], quadPx[1]), dist(quadPx[3], quadPx[2])) / outWidth,
    Math.max(dist(quadPx[0], quadPx[3]), dist(quadPx[1], quadPx[2])) / outHeight,
  );
  if (shrink > 1.6) {
    const factor = 1.25 / shrink;
    const small = downscale(src, Math.max(src.width, src.height) * factor);
    if (small !== src) {
      const q = toPixels(toNormalized(quadPx, src.width, src.height), small.width, small.height);
      return warpPerspective(small, q, outWidth, outHeight);
    }
  }

  const rect: Quad = [
    { x: 0, y: 0 },
    { x: outWidth, y: 0 },
    { x: outWidth, y: outHeight },
    { x: 0, y: outHeight },
  ];
  const h = homography(rect, quadPx);
  const out = new Uint8ClampedArray(outWidth * outHeight * 4);
  const { data, width: sw, height: sh } = src;
  const maxX = sw - 1;
  const maxY = sh - 1;
  const rowStride = sw * 4;
  let o = 0;
  for (let y = 0; y < outHeight; y++) {
    const cy = y + 0.5;
    // Homogeneous coordinates for the pixel centre x + 0.5, advanced by one column per step.
    let X = h[0] * 0.5 + h[1] * cy + h[2];
    let Y = h[3] * 0.5 + h[4] * cy + h[5];
    let W = h[6] * 0.5 + h[7] * cy + h[8];
    for (let x = 0; x < outWidth; x++, o += 4) {
      let fx = X / W - 0.5;
      let fy = Y / W - 0.5;
      X += h[0];
      Y += h[3];
      W += h[6];
      fx = fx < 0 ? 0 : fx > maxX ? maxX : fx;
      fy = fy < 0 ? 0 : fy > maxY ? maxY : fy;
      const x0 = fx | 0;
      const y0 = fy | 0;
      const ax = fx - x0;
      const ay = fy - y0;
      const p00 = y0 * rowStride + x0 * 4;
      const dx = x0 < maxX ? 4 : 0;
      const dy = y0 < maxY ? rowStride : 0;
      const p01 = p00 + dx;
      const p10 = p00 + dy;
      const p11 = p10 + dx;
      const w00 = (1 - ax) * (1 - ay);
      const w01 = ax * (1 - ay);
      const w10 = (1 - ax) * ay;
      const w11 = ax * ay;
      out[o] = data[p00] * w00 + data[p01] * w01 + data[p10] * w10 + data[p11] * w11;
      out[o + 1] = data[p00 + 1] * w00 + data[p01 + 1] * w01 + data[p10 + 1] * w10 + data[p11 + 1] * w11;
      out[o + 2] = data[p00 + 2] * w00 + data[p01 + 2] * w01 + data[p10 + 2] * w10 + data[p11 + 2] * w11;
      out[o + 3] = 255;
    }
  }
  return { data: out, width: outWidth, height: outHeight };
}
