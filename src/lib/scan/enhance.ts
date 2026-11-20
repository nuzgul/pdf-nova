/**
 * Scan filters: divide by the estimated paper background (removes shadows, gradients and colour casts), then a
 * tone curve that sends paper to white and keeps ink, then a thresholded unsharp mask. See docs/scan-engine/PLAN.md.
 */
import { boxBlur, copyPixels, downscale, luminance, resizeArea, sampleBilinear } from './image';
import type { Adjustments, Pixels, ScanFilter } from './types';

type Concrete = Exclude<ScanFilter, 'auto' | 'original'>;

/** Paper colour per block (high percentile, so ink is ignored), smoothed; 1 or 3 channels. */
interface Background {
  gw: number;
  gh: number;
  block: number;
  ch: number;
  values: Float32Array;
}

const LUT_SIZE = 1024;
const LUT_MAX = 1.25; // divided values above 1.25 × paper are clipped (glare)
const LUT_SCALE = (LUT_SIZE - 1) / LUT_MAX;

export function applyFilter(src: Pixels, filter: ScanFilter, adjust: Adjustments): Pixels {
  if (filter === 'original') return copyPixels(src);
  let f: Concrete;
  let a = adjust;
  if (filter === 'auto') {
    const stats = pageStats(src);
    f = decide(stats);
    a = tune(stats, f, adjust);
  } else f = filter;
  let out: Pixels;
  if (f === 'color') out = colorFilter(src, a);
  else if (f === 'bw') out = bwFilter(src, a);
  else if (f === 'receipt') out = cleanFilter(src, a, { blockDiv: 40, gamma: 0.9, whiten: 0.04, sharpen: 1.8, gray: true });
  else out = cleanFilter(src, a, { blockDiv: 28, gamma: 0.5, whiten: 0, sharpen: 1, gray: f === 'gray' });
  finalAdjust(out, a);
  return out;
}

export function resolveAuto(src: Pixels): Concrete {
  return decide(pageStats(src));
}

interface PageStats {
  aspect: number;
  /** Share of blocks whose paper is near neutral after removing the global cast. */
  paperShare: number;
  /** Share of blocks filled with saturated colour (photos, seals, coloured frames). */
  colorfulShare: number;
  /** Darkest ink relative to the paper (5th percentile of divided luminance, 0…1). */
  inkLevel: number;
  /** Noise on paper relative to paper level. */
  noise: number;
}

function decide(s: PageStats): Concrete {
  if (s.aspect >= 2.3 && s.paperShare >= 0.7 && s.colorfulShare < 0.02) return 'receipt';
  if (s.colorfulShare >= 0.03 || s.paperShare < 0.6) return 'color';
  return 'clean';
}

/** Auto: faint print gets stronger cleaning, noisy photos less sharpening. */
function tune(s: PageStats, f: Concrete, a: Adjustments): Adjustments {
  let strength = a.strength;
  let sharpness = a.sharpness;
  if (f !== 'color' && s.inkLevel > 0.4) strength += Math.min(0.25, (s.inkLevel - 0.4) * 0.8);
  if (s.noise > 0.02) sharpness -= Math.min(0.25, (s.noise - 0.02) * 8);
  return { ...a, strength: clamp(strength, 0, 1), sharpness: clamp(sharpness, 0, 1) };
}

function pageStats(src: Pixels): PageStats {
  const small = downscale(src, 400);
  const { width: W, height: H } = small;
  const block = Math.max(8, Math.round(Math.max(W, H) / 16));
  const bg = estimateBackground(small, block, 3, 0.9);
  const n = bg.gw * bg.gh;
  // Global cast = median paper colour of the blocks.
  const med = [0, 1, 2].map((c) => {
    const v = Array.from({ length: n }, (_, i) => bg.values[i * 3 + c]).sort((x, y) => x - y);
    return Math.max(1, v[n >> 1]);
  });
  const medLum = 0.299 * med[0] + 0.587 * med[1] + 0.114 * med[2];
  let paperBlocks = 0;
  for (let i = 0; i < n; i++) {
    const r = bg.values[i * 3] / med[0];
    const g = bg.values[i * 3 + 1] / med[1];
    const b = bg.values[i * 3 + 2] / med[2];
    const lum = 0.299 * bg.values[i * 3] + 0.587 * bg.values[i * 3 + 1] + 0.114 * bg.values[i * 3 + 2];
    if (Math.max(r, g, b) - Math.min(r, g, b) < 0.1 && lum > 0.6 * medLum) paperBlocks++;
  }
  // Colourful blocks: mean colour (cast removed) strongly saturated.
  const mean = resizeArea(small.data, W, H, 4, bg.gw, bg.gh);
  let colorful = 0;
  for (let i = 0; i < n; i++) {
    const r = mean[i * 4] / med[0];
    const g = mean[i * 4 + 1] / med[1];
    const b = mean[i * 4 + 2] / med[2];
    const mx = Math.max(r, g, b);
    if (mx > 0.15 && (mx - Math.min(r, g, b)) / mx > 0.3) colorful++;
  }
  // Ink level and paper noise from the divided luminance.
  const lum = luminance(small);
  const bgLum = estimateBackground(small, block, 1, 0.9);
  const hist = new Uint32Array(256);
  let flatSum = 0;
  let flatSq = 0;
  let flatN = 0;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const v = lum[y * W + x] / Math.max(16, sampleGrid(bgLum, 0, x, y));
      hist[Math.min(255, Math.round(v * 200))]++;
      if (v > 0.9 && v < 1.1) {
        flatSum += v;
        flatSq += v * v;
        flatN++;
      }
    }
  }
  let acc = 0;
  let p5 = 0;
  for (let b = 0; b < 256; b++) {
    acc += hist[b];
    if (acc >= W * H * 0.05) {
      p5 = b / 200;
      break;
    }
  }
  const fm = flatN ? flatSum / flatN : 1;
  return {
    aspect: Math.max(W, H) / Math.min(W, H),
    paperShare: paperBlocks / n,
    colorfulShare: colorful / n,
    inkLevel: p5,
    noise: flatN ? Math.sqrt(Math.max(0, flatSq / flatN - fm * fm)) : 0,
  };
}

/** Bilinear read of a background grid at pixel (x, y) (centre convention). */
function sampleGrid(bg: Background, c: number, x: number, y: number): number {
  let gx = (x + 0.5) / bg.block - 0.5;
  let gy = (y + 0.5) / bg.block - 0.5;
  gx = gx < 0 ? 0 : gx > bg.gw - 1 ? bg.gw - 1 : gx;
  gy = gy < 0 ? 0 : gy > bg.gh - 1 ? bg.gh - 1 : gy;
  const x0 = Math.floor(gx);
  const y0 = Math.floor(gy);
  const x1 = Math.min(bg.gw - 1, x0 + 1);
  const y1 = Math.min(bg.gh - 1, y0 + 1);
  const ax = gx - x0;
  const ay = gy - y0;
  const v = (i: number, j: number) => bg.values[(j * bg.gw + i) * bg.ch + c];
  return (v(x0, y0) * (1 - ax) + v(x1, y0) * ax) * (1 - ay) + (v(x0, y1) * (1 - ax) + v(x1, y1) * ax) * ay;
}

/**
 * Paper colour per block: the `pct` percentile of each channel (or of luminance when ch = 1) over a sparse
 * sample of the block, so text and small marks are ignored. Blocks much darker than their neighbourhood (a
 * large dark picture, not a shadow) are replaced by their neighbours, then the grid is smoothed.
 */
function estimateBackground(src: Pixels, block: number, ch: 1 | 3, pct: number): Background {
  const { width: W, height: H, data } = src;
  const gw = Math.max(1, Math.ceil(W / block));
  const gh = Math.max(1, Math.ceil(H / block));
  const values = new Float32Array(gw * gh * ch);
  const step = Math.max(1, Math.round(block / 16));
  const hist = new Uint32Array(gw * ch * 256);
  const counts = new Uint32Array(gw);
  for (let by = 0; by < gh; by++) {
    hist.fill(0);
    counts.fill(0);
    const y1 = Math.min(H, (by + 1) * block);
    for (let y = by * block; y < y1; y += step) {
      for (let x = 0; x < W; x += step) {
        const bx = (x / block) | 0;
        const p = (y * W + x) * 4;
        counts[bx]++;
        if (ch === 1) {
          hist[bx * 256 + ((0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2] + 0.5) | 0)]++;
        } else {
          hist[(bx * 3) * 256 + data[p]]++;
          hist[(bx * 3 + 1) * 256 + data[p + 1]]++;
          hist[(bx * 3 + 2) * 256 + data[p + 2]]++;
        }
      }
    }
    for (let bx = 0; bx < gw; bx++) {
      const need = counts[bx] * pct;
      for (let c = 0; c < ch; c++) {
        const o = (bx * ch + c) * 256;
        let acc = 0;
        let v = 255;
        for (let b = 0; b < 256; b++) {
          acc += hist[o + b];
          if (acc >= need) {
            v = b;
            break;
          }
        }
        values[(by * gw + bx) * ch + c] = v;
      }
    }
  }
  const bg: Background = { gw, gh, block, ch, values };
  fillDarkBlocks(bg);
  smoothGrid(bg);
  return bg;
}

/** Replace blocks far darker than the bright part of their 5×5 neighbourhood (ink areas, not shadows). */
function fillDarkBlocks(bg: Background): void {
  const { gw, gh, ch, values } = bg;
  const n = gw * gh;
  const lum = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    lum[i] =
      ch === 1 ? values[i] : 0.299 * values[i * 3] + 0.587 * values[i * 3 + 1] + 0.114 * values[i * 3 + 2];
  }
  const bad = new Uint8Array(n);
  const neigh: number[] = [];
  for (let y = 0; y < gh; y++) {
    for (let x = 0; x < gw; x++) {
      neigh.length = 0;
      for (let j = Math.max(0, y - 2); j <= Math.min(gh - 1, y + 2); j++) {
        for (let i = Math.max(0, x - 2); i <= Math.min(gw - 1, x + 2); i++) neigh.push(lum[j * gw + i]);
      }
      neigh.sort((a, b) => a - b);
      const ref = neigh[Math.floor(neigh.length * 0.8)];
      if (lum[y * gw + x] < ref * 0.62) bad[y * gw + x] = 1;
    }
  }
  // Grow the good blocks into the bad ones (a few rounds; anything left keeps its own value).
  for (let round = 0; round < 8; round++) {
    let changed = false;
    const next = bad.slice();
    for (let y = 0; y < gh; y++) {
      for (let x = 0; x < gw; x++) {
        const i = y * gw + x;
        if (!bad[i]) continue;
        const sum = [0, 0, 0];
        let k = 0;
        for (let j = Math.max(0, y - 1); j <= Math.min(gh - 1, y + 1); j++) {
          for (let ii = Math.max(0, x - 1); ii <= Math.min(gw - 1, x + 1); ii++) {
            const q = j * gw + ii;
            if (bad[q]) continue;
            for (let c = 0; c < ch; c++) sum[c] += values[q * ch + c];
            k++;
          }
        }
        if (k) {
          for (let c = 0; c < ch; c++) values[i * ch + c] = sum[c] / k;
          next[i] = 0;
          changed = true;
        }
      }
    }
    bad.set(next);
    if (!changed) break;
  }
}

/** One [1 2 1] smoothing pass per axis on the grid. */
function smoothGrid(bg: Background): void {
  const { gw, gh, ch, values } = bg;
  const tmp = new Float32Array(values.length);
  for (let y = 0; y < gh; y++) {
    for (let x = 0; x < gw; x++) {
      for (let c = 0; c < ch; c++) {
        const l = values[(y * gw + Math.max(0, x - 1)) * ch + c];
        const r = values[(y * gw + Math.min(gw - 1, x + 1)) * ch + c];
        tmp[(y * gw + x) * ch + c] = (l + 2 * values[(y * gw + x) * ch + c] + r) / 4;
      }
    }
  }
  for (let y = 0; y < gh; y++) {
    for (let x = 0; x < gw; x++) {
      for (let c = 0; c < ch; c++) {
        const u = tmp[(Math.max(0, y - 1) * gw + x) * ch + c];
        const d = tmp[(Math.min(gh - 1, y + 1) * gw + x) * ch + c];
        values[(y * gw + x) * ch + c] = (u + 2 * tmp[(y * gw + x) * ch + c] + d) / 4;
      }
    }
  }
}

/**
 * Walks the image row by row with the background bilinearly interpolated: calls `visit` with the pixel offset
 * and, per background channel, the gain that maps paper to LUT index ≈ 1/LUT_MAX of the table (1.0 × paper).
 */
function forEachGain(
  W: number,
  H: number,
  bg: Background,
  maxGain: number,
  visit: (p: number, g: Float32Array) => void,
): void {
  const { gw, gh, block, ch, values } = bg;
  const x0 = new Int32Array(W);
  const fx = new Float32Array(W);
  for (let x = 0; x < W; x++) {
    let g = (x + 0.5) / block - 0.5;
    g = g < 0 ? 0 : g > gw - 1 ? gw - 1 : g;
    x0[x] = Math.min(gw - 2, Math.floor(g));
    fx[x] = g - x0[x];
    if (gw === 1) (x0[x] = 0), (fx[x] = 0);
  }
  const row = new Float32Array(gw * ch);
  const gain = new Float32Array(ch);
  const minBg = 255 / maxGain;
  for (let y = 0; y < H; y++) {
    let gy = (y + 0.5) / block - 0.5;
    gy = gy < 0 ? 0 : gy > gh - 1 ? gh - 1 : gy;
    const j0 = Math.min(Math.max(0, gh - 2), Math.floor(gy));
    const j1 = Math.min(gh - 1, j0 + 1);
    const ay = gy - j0;
    for (let k = 0; k < gw * ch; k++) {
      const v = values[j0 * gw * ch + k] * (1 - ay) + values[j1 * gw * ch + k] * ay;
      row[k] = LUT_SCALE / Math.max(minBg, v);
    }
    let p = y * W * 4;
    for (let x = 0; x < W; x++, p += 4) {
      const i = x0[x];
      const f = fx[x];
      const i1 = gw === 1 ? i : i + 1;
      for (let c = 0; c < ch; c++) gain[c] = row[i * ch + c] + (row[i1 * ch + c] - row[i * ch + c]) * f;
      visit(p, gain);
    }
  }
}

/**
 * Tone curve on divided values (paper = 1): white point with headroom for leftover shading, black point,
 * and a gamma that darkens ink. `strength` 0…1 scales all three.
 */
function toneLut(strength: number, gammaBoost: number, whiten: number): Uint8ClampedArray {
  const s = clamp(strength, 0, 1);
  const wp = 1 - (0.03 + 0.14 * s) - whiten;
  const bp = 0.04 + 0.14 * s;
  const gamma = 1 + gammaBoost * s * 2 * 0.5;
  const lut = new Uint8ClampedArray(LUT_SIZE);
  for (let i = 0; i < LUT_SIZE; i++) {
    const v = i / LUT_SCALE;
    const t = clamp((v - bp) / (wp - bp), 0, 1);
    lut[i] = Math.round(255 * Math.pow(t, gamma));
  }
  return lut;
}

interface CleanOptions {
  /** Background block = long side / blockDiv. */
  blockDiv: number;
  gamma: number;
  whiten: number;
  sharpen: number;
  gray: boolean;
}

/** clean / gray / receipt: per-channel division (shadow and colour cast together), tone curve, sharpening. */
function cleanFilter(src: Pixels, a: Adjustments, o: CleanOptions): Pixels {
  const { width: W, height: H, data } = src;
  const block = Math.max(12, Math.round(Math.max(W, H) / o.blockDiv));
  const bg = estimateBackground(src, block, 3, 0.9);
  const lut = toneLut(a.strength, o.gamma, o.whiten);
  const out = new Uint8ClampedArray(W * H * 4);
  const top = LUT_SIZE - 1;
  forEachGain(W, H, bg, 4, (p, g) => {
    let r = (data[p] * g[0]) | 0;
    let gg = (data[p + 1] * g[1]) | 0;
    let b = (data[p + 2] * g[2]) | 0;
    r = r > top ? top : r;
    gg = gg > top ? top : gg;
    b = b > top ? top : b;
    if (o.gray) {
      const y = lut[(0.299 * r + 0.587 * gg + 0.114 * b) | 0];
      out[p] = out[p + 1] = out[p + 2] = y;
    } else {
      out[p] = lut[r];
      out[p + 1] = lut[gg];
      out[p + 2] = lut[b];
    }
    out[p + 3] = 255;
  });
  const result = { data: out, width: W, height: H };
  sharpen(result, a.sharpness * 2 * 0.6 * o.sharpen);
  return result;
}

/** color: luminance-only correction (hue and saturation kept), mild white balance, contrast, no forced white. */
function colorFilter(src: Pixels, a: Adjustments): Pixels {
  const { width: W, height: H, data } = src;
  const block = Math.max(16, Math.round(Math.max(W, H) / 12));
  const bg = estimateBackground(src, block, 1, 0.9);
  const s = clamp(a.strength, 0, 1);
  // Paper colour for a partial white balance, from the brightest quarter of the corrected page.
  const small = downscale(src, 256);
  const sbg = estimateBackground(small, Math.max(8, Math.round(Math.max(small.width, small.height) / 12)), 1, 0.9);
  const sums = [0, 0, 0];
  let k = 0;
  for (let y = 0; y < small.height; y++) {
    for (let x = 0; x < small.width; x++) {
      const p = (y * small.width + x) * 4;
      const d = small.data;
      const l = 0.299 * d[p] + 0.587 * d[p + 1] + 0.114 * d[p + 2];
      if (l > sampleGrid(sbg, 0, x, y) * 0.92) {
        sums[0] += d[p];
        sums[1] += d[p + 1];
        sums[2] += d[p + 2];
        k++;
      }
    }
  }
  const paper = sums.map((v) => (k ? v / k : 255));
  const paperLum = 0.299 * paper[0] + 0.587 * paper[1] + 0.114 * paper[2];
  // Half of the cast is removed: a cream certificate stays cream, a yellow lamp cast mostly goes.
  const wb = paper.map((v) => 1 + 0.5 * (paperLum / Math.max(1, v) - 1));
  const target = 0.93 + 0.03 * s; // paper ends near 240, not clipped
  const sat = 1 + 0.3 * s;
  const contrast = 1 + 0.4 * s;
  const lut = new Uint8ClampedArray(LUT_SIZE);
  for (let i = 0; i < LUT_SIZE; i++) {
    const v = (i / LUT_SCALE) * target;
    // Contrast pivots around the paper tone so paper stays put and ink deepens.
    lut[i] = Math.round(255 * clamp(target - (target - v) * contrast, 0, 1));
  }
  const out = new Uint8ClampedArray(W * H * 4);
  const top = LUT_SIZE - 1;
  forEachGain(W, H, bg, 2.5, (p, g) => {
    const gain = g[0];
    const r = data[p] * wb[0];
    const gg = data[p + 1] * wb[1];
    const b = data[p + 2] * wb[2];
    const y = 0.299 * r + 0.587 * gg + 0.114 * b;
    const iy = Math.min(top, (y * gain) | 0);
    const ny = lut[iy];
    // Same tone change for every channel (ratio to luminance), then saturation around the new luminance.
    const ratio = y > 0.5 ? ny / y : 0;
    out[p] = ny + (r * ratio - ny) * sat;
    out[p + 1] = ny + (gg * ratio - ny) * sat;
    out[p + 2] = ny + (b * ratio - ny) * sat;
    out[p + 3] = 255;
  });
  const result = { data: out, width: W, height: H };
  sharpen(result, a.sharpness * 2 * 0.5);
  return result;
}

/** bw: Sauvola threshold on the divided luminance, with a short ramp so glyph edges stay anti-aliased. */
function bwFilter(src: Pixels, a: Adjustments): Pixels {
  const { width: W, height: H, data } = src;
  const block = Math.max(12, Math.round(Math.max(W, H) / 28));
  const bg = estimateBackground(src, block, 3, 0.9);
  const v = new Float32Array(W * H);
  forEachGain(W, H, bg, 4, (p, g) => {
    const r = data[p] * g[0];
    const gg = data[p + 1] * g[1];
    const b = data[p + 2] * g[2];
    v[p >> 2] = (0.299 * r + 0.587 * gg + 0.114 * b) / LUT_SCALE;
  });
  // Local mean and deviation on a 1/4 grid (cheap, smooth enough for a window of ~1/40 of the page).
  const f = 4;
  const sw = Math.max(1, Math.round(W / f));
  const sh = Math.max(1, Math.round(H / f));
  const mean = resizeArea(v, W, H, 1, sw, sh);
  const sq = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) sq[i] = v[i] * v[i];
  const meanSq = resizeArea(sq, W, H, 1, sw, sh);
  const radius = Math.max(2, Math.round(Math.max(sw, sh) / 80));
  boxBlur(mean, sw, sh, radius, 2);
  boxBlur(meanSq, sw, sh, radius, 2);
  const k = 0.12 + 0.2 * clamp(a.strength, 0, 1);
  const ramp = 0.06;
  const out = new Uint8ClampedArray(W * H * 4);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const sx = ((x + 0.5) * sw) / W;
      const sy = ((y + 0.5) * sh) / H;
      const m = sampleBilinear(mean, sw, sh, sx, sy);
      const sd = Math.sqrt(Math.max(0, sampleBilinear(meanSq, sw, sh, sx, sy) - m * m));
      // Never call paper-level pixels ink, whatever the neighbourhood says.
      const t = Math.min(0.88, m * (1 + k * (sd / 0.5 - 1)));
      const i = y * W + x;
      const o = clamp((v[i] - t) / ramp + 0.5, 0, 1) * 255;
      const p = i * 4;
      out[p] = out[p + 1] = out[p + 2] = o;
      out[p + 3] = 255;
    }
  }
  return { data: out, width: W, height: H };
}

/**
 * Thresholded unsharp mask on luminance, the same delta added to every channel (hue kept). Small differences
 * (paper grain, noise) are left alone; paper is already white, so the bright overshoot clips instead of haloing.
 */
function sharpen(img: Pixels, amount: number): void {
  if (amount <= 0.01) return;
  const { width: W, height: H, data } = img;
  const blur = luminance(img);
  const radius = Math.max(1, Math.round(Math.max(W, H) / 2000));
  boxBlur(blur, W, H, radius, 2);
  const T = 3;
  for (let i = 0, p = 0; i < W * H; i++, p += 4) {
    const y = 0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2];
    let d = y - blur[i];
    if (d > T) d -= T;
    else if (d < -T) d += T;
    else continue;
    d *= amount;
    data[p] += d;
    data[p + 1] += d;
    data[p + 2] += d;
  }
}

/** Brightness (gamma, so nothing clips) and contrast (around mid-grey), gentle at ±1. */
function finalAdjust(img: Pixels, a: Adjustments): void {
  const b = clamp(a.brightness, -1, 1);
  const c = clamp(a.contrast, -1, 1);
  if (b === 0 && c === 0) return;
  const gamma = Math.pow(2, -b * 0.8);
  const k = Math.pow(2, c * 0.8);
  const lut = new Uint8ClampedArray(256);
  for (let i = 0; i < 256; i++) {
    const v = Math.pow(i / 255, gamma);
    lut[i] = Math.round(255 * clamp(0.5 + (v - 0.5) * k, 0, 1));
  }
  const d = img.data;
  for (let p = 0; p < d.length; p += 4) {
    d[p] = lut[d[p]];
    d[p + 1] = lut[d[p + 1]];
    d[p + 2] = lut[d[p + 2]];
  }
}

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}
