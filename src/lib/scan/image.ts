/**
 * Small image helpers for the scanner engine: plain typed arrays, no DOM, so they run in a worker and in Node.
 * Coordinates follow the pixel-area convention: pixel (i, j) covers [i, i+1) × [j, j+1), its centre is i + 0.5.
 */
import type { Pixels } from './types';

export function createPixels(width: number, height: number): Pixels {
  return { data: new Uint8ClampedArray(width * height * 4), width, height };
}

export function copyPixels(src: Pixels): Pixels {
  return { data: new Uint8ClampedArray(src.data), width: src.width, height: src.height };
}

/**
 * Area-average shrink of an interleaved image (`channels` values per pixel). Each source pixel spreads over at
 * most two output cells per axis, so one pass is O(pixels) and only one output-sized float buffer is allocated.
 * Only for shrinking (out ≤ in on both axes).
 */
export function resizeArea(
  data: ArrayLike<number>,
  width: number,
  height: number,
  channels: number,
  outWidth: number,
  outHeight: number,
): Float32Array {
  const out = new Float32Array(outWidth * outHeight * channels);
  const sx = outWidth / width;
  const sy = outHeight / height;
  const cellX = new Int32Array(width);
  const firstX = new Float32Array(width);
  for (let x = 0; x < width; x++) {
    const a = x * sx;
    const i = Math.min(Math.floor(a), outWidth - 1);
    cellX[x] = i;
    firstX[x] = i + 1 >= outWidth || a + sx <= i + 1 ? sx : i + 1 - a;
  }
  const row = new Float32Array(outWidth * channels);
  const rowStride = outWidth * channels;
  for (let y = 0; y < height; y++) {
    row.fill(0);
    let p = y * width * channels;
    if (channels === 4) {
      // RGBA fast path (the common case), unrolled.
      for (let x = 0; x < width; x++, p += 4) {
        const o = cellX[x] * 4;
        const w0 = firstX[x];
        const r = data[p];
        const g = data[p + 1];
        const b = data[p + 2];
        const al = data[p + 3];
        row[o] += r * w0;
        row[o + 1] += g * w0;
        row[o + 2] += b * w0;
        row[o + 3] += al * w0;
        const w1 = sx - w0;
        if (w1 > 1e-7) {
          row[o + 4] += r * w1;
          row[o + 5] += g * w1;
          row[o + 6] += b * w1;
          row[o + 7] += al * w1;
        }
      }
    } else {
      for (let x = 0; x < width; x++, p += channels) {
        const o = cellX[x] * channels;
        const w0 = firstX[x];
        const w1 = sx - w0;
        for (let c = 0; c < channels; c++) {
          const v = data[p + c];
          row[o + c] += v * w0;
          if (w1 > 1e-7) row[o + channels + c] += v * w1;
        }
      }
    }
    const a = y * sy;
    const j = Math.min(Math.floor(a), outHeight - 1);
    const wy0 = j + 1 >= outHeight || a + sy <= j + 1 ? sy : j + 1 - a;
    const wy1 = sy - wy0;
    let o = j * rowStride;
    for (let k = 0; k < rowStride; k++) out[o + k] += row[k] * wy0;
    if (wy1 > 1e-7) {
      o += rowStride;
      for (let k = 0; k < rowStride; k++) out[o + k] += row[k] * wy1;
    }
  }
  return out;
}

/** Size that fits `maxSide` on the long side, keeping the aspect ratio (never larger than the input). */
export function fitSize(width: number, height: number, maxSide: number): { width: number; height: number } {
  const scale = Math.min(1, maxSide / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

/** Area-average shrink so the long side is at most `maxSide`. Returns `src` itself when it is already small. */
export function downscale(src: Pixels, maxSide: number): Pixels {
  const { width, height } = fitSize(src.width, src.height, maxSide);
  if (width === src.width && height === src.height) return src;
  const data = new Uint8ClampedArray(resizeArea(src.data, src.width, src.height, 4, width, height));
  return { data, width, height };
}

/** Rec. 601 luminance 0…255 as floats. */
export function luminance(src: Pixels, out = new Float32Array(src.width * src.height)): Float32Array {
  const d = src.data;
  for (let i = 0, p = 0; i < out.length; i++, p += 4)
    out[i] = 0.299 * d[p] + 0.587 * d[p + 1] + 0.114 * d[p + 2];
  return out;
}

/** In-place box blur of a single-channel image (running sums, O(1) per pixel, edges clamped). */
export function boxBlur(buf: Float32Array, width: number, height: number, radius: number, passes = 1): void {
  const r = Math.max(0, Math.round(radius));
  if (r === 0) return;
  const norm = 1 / (2 * r + 1);
  const line = new Float32Array(width);
  // Vertical pass walks rows (cache friendly); the r + 2 last original rows are kept for the running sum.
  const ringRows = r + 2;
  const ring = new Float32Array(ringRows * width);
  const acc = new Float64Array(width);
  for (let pass = 0; pass < passes; pass++) {
    for (let y = 0; y < height; y++) {
      const o = y * width;
      line.set(buf.subarray(o, o + width));
      let sum = 0;
      for (let k = -r; k <= r; k++) sum += line[k < 0 ? 0 : k >= width ? width - 1 : k];
      for (let x = 0; x < width; x++) {
        buf[o + x] = sum * norm;
        const add = x + r + 1;
        const sub = x - r;
        sum += line[add >= width ? width - 1 : add] - line[sub < 0 ? 0 : sub];
      }
    }
    acc.fill(0);
    for (let k = -r; k <= r; k++) {
      const o = (k < 0 ? 0 : k >= height ? height - 1 : k) * width;
      for (let x = 0; x < width; x++) acc[x] += buf[o + x];
    }
    for (let y = 0; y < height; y++) {
      const o = y * width;
      ring.set(buf.subarray(o, o + width), (y % ringRows) * width);
      for (let x = 0; x < width; x++) buf[o + x] = acc[x] * norm;
      if (y === height - 1) break;
      const add = Math.min(height - 1, y + r + 1);
      const sub = Math.max(0, y - r);
      const addRow =
        add > y ? buf.subarray(add * width, add * width + width) : ring.subarray((add % ringRows) * width);
      const subOff = (sub % ringRows) * width;
      for (let x = 0; x < width; x++) acc[x] += addRow[x] - ring[subOff + x];
    }
  }
}

/**
 * In-place max (dilate) or min (erode) filter over a (2r+1)² square, separable, O(1) per pixel
 * (van Herk / Gil-Werman: running extremes within blocks of 2r+1, forwards and backwards).
 */
export function rankFilter(
  buf: Float32Array,
  width: number,
  height: number,
  r: number,
  mode: 'max' | 'min',
): void {
  if (r <= 0) return;
  const k = 2 * r + 1;
  const maxN = Math.max(width, height);
  const padded = maxN + 2 * r;
  const len = Math.ceil(padded / k) * k;
  const line = new Float32Array(len);
  const g = new Float32Array(len);
  const h = new Float32Array(len);
  const sign = mode === 'max' ? 1 : -1; // min = -max(-x)
  const run = (n: number, start: number, step: number) => {
    // Pad with -Infinity so the window shrinks at the ends instead of seeing fake values.
    line.fill(-Infinity);
    for (let i = 0; i < n; i++) line[i + r] = sign * buf[start + i * step];
    for (let b = 0; b < len; b += k) {
      g[b] = line[b];
      for (let i = b + 1; i < b + k; i++) g[i] = g[i - 1] > line[i] ? g[i - 1] : line[i];
      h[b + k - 1] = line[b + k - 1];
      for (let i = b + k - 2; i >= b; i--) h[i] = h[i + 1] > line[i] ? h[i + 1] : line[i];
    }
    // Window [i, i + 2r] in padded coordinates = [x - r, x + r] in the original line.
    for (let i = 0; i < n; i++) {
      const a = h[i];
      const c = g[i + 2 * r];
      buf[start + i * step] = sign * (a > c ? a : c);
    }
  };
  for (let y = 0; y < height; y++) run(width, y * width, 1);
  for (let x = 0; x < width; x++) run(height, x, width);
}

/** Otsu threshold of values in [lo, hi] (histogram with `bins` buckets); returns the threshold value. */
export function otsu(values: Float32Array, lo: number, hi: number, bins = 256): number {
  const hist = new Float64Array(bins);
  const scale = (bins - 1) / Math.max(1e-6, hi - lo);
  for (let i = 0; i < values.length; i++) {
    const b = Math.round((values[i] - lo) * scale);
    hist[b < 0 ? 0 : b >= bins ? bins - 1 : b]++;
  }
  let total = 0;
  let sumAll = 0;
  for (let b = 0; b < bins; b++) {
    total += hist[b];
    sumAll += b * hist[b];
  }
  let w0 = 0;
  let sum0 = 0;
  let best = 0;
  let bestVar = -1;
  for (let b = 0; b < bins - 1; b++) {
    w0 += hist[b];
    sum0 += b * hist[b];
    const w1 = total - w0;
    if (w0 === 0 || w1 === 0) continue;
    const m0 = sum0 / w0;
    const m1 = (sumAll - sum0) / w1;
    const v = w0 * w1 * (m0 - m1) * (m0 - m1);
    if (v > bestVar) {
      bestVar = v;
      best = b;
    }
  }
  return lo + (best + 0.5) / scale;
}

/** Bilinear sample of a single-channel image at continuous coordinates (pixel centres at i + 0.5), clamped. */
export function sampleBilinear(
  buf: Float32Array,
  width: number,
  height: number,
  x: number,
  y: number,
): number {
  let fx = x - 0.5;
  let fy = y - 0.5;
  fx = fx < 0 ? 0 : fx > width - 1 ? width - 1 : fx;
  fy = fy < 0 ? 0 : fy > height - 1 ? height - 1 : fy;
  const x0 = Math.floor(fx);
  const y0 = Math.floor(fy);
  const x1 = Math.min(width - 1, x0 + 1);
  const y1 = Math.min(height - 1, y0 + 1);
  const ax = fx - x0;
  const ay = fy - y0;
  const top = buf[y0 * width + x0] * (1 - ax) + buf[y0 * width + x1] * ax;
  const bottom = buf[y1 * width + x0] * (1 - ax) + buf[y1 * width + x1] * ax;
  return top * (1 - ay) + bottom * ay;
}
