/**
 * Scan filters: divide by the estimated paper background (removes shadows, gradients and colour casts), then a
 * tone curve that sends paper to white and keeps ink, then a thresholded unsharp mask. See docs/scan-engine/PLAN.md.
 */
import { boxBlur, copyPixels, downscale, luminance, rankFilter, resizeArea, sampleBilinear } from './image';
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
/**
 * Largest brightening of the paper (clean, gray, receipt, bw). Dark content blocks are filled from their
 * neighbours before the division, so only paper reaches this: up to 12× lifts a shadow at a tenth of the lit
 * paper back to white (was 4×, which left deep shadows grey). Colour keeps 4×.
 */
const SHADOW_GAIN = 12;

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
  else if (f === 'receipt')
    out = cleanFilter(src, a, { blockDiv: 40, gamma: 0.9, whiten: 0.04, sharpen: 1.8, gray: true });
  else out = cleanFilter(src, a, { blockDiv: 40, gamma: 0.5, whiten: 0, sharpen: 1, gray: f === 'gray' });
  trimEdges(out);
  finalAdjust(out, a);
  return out;
}

/**
 * The outline rarely sits exactly on the paper's edge: a sliver of desk along the border turns into a dark
 * (or, in black & white, dashed) frame. The outermost ~0.15 % repeats the first clean row/column inside.
 */
function trimEdges(img: Pixels): void {
  const { width: W, height: H, data } = img;
  const m = Math.max(2, Math.round(Math.max(W, H) / 700));
  if (W <= 4 * m || H <= 4 * m) return;
  const copy = (to: number, from: number) => {
    data[to] = data[from];
    data[to + 1] = data[from + 1];
    data[to + 2] = data[from + 2];
  };
  for (let y = 0; y < H; y++) {
    const sy = y < m ? m : y >= H - m ? H - 1 - m : y;
    for (let x = 0; x < W; x++) {
      const sx = x < m ? m : x >= W - m ? W - 1 - m : x;
      if (sx !== x || sy !== y) copy((y * W + x) * 4, (sy * W + sx) * 4);
      else if (x === m) x = W - m - 1; // skip the interior of the row
    }
  }
}

export function resolveAuto(src: Pixels): Concrete {
  return decide(pageStats(src));
}

export interface PageStats {
  aspect: number;
  /** Share of blocks whose paper is near neutral after removing the global cast. */
  paperShare: number;
  /** Share of blocks filled with saturated colour (photos, seals, coloured frames). */
  colorfulShare: number;
  /** Darkest ink relative to the paper (2nd percentile of divided luminance, 0…1). */
  inkLevel: number;
}

function decide(s: PageStats): Concrete {
  if (s.aspect >= 2.3 && s.paperShare >= 0.7 && s.colorfulShare < 0.02) return 'receipt';
  if (s.colorfulShare >= 0.03 || s.paperShare < 0.6) return 'color';
  return 'clean';
}

/** Auto: faint print (pencil, washed-out copies) gets a stronger curve. Noise is handled inside every filter. */
function tune(s: PageStats, f: Concrete, a: Adjustments): Adjustments {
  if (f === 'color' || s.inkLevel <= 0.35) return a;
  return { ...a, strength: clamp(a.strength + Math.min(0.3, (s.inkLevel - 0.35) * 1.2), 0, 1) };
}

/** What Auto decides from (exported for the corpus bench). */
export function pageStats(src: Pixels): PageStats {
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
  // Colourful blocks: mean colour (cast removed) strongly saturated, and not dark: a deep shadow keeps a tint of
  // its own (skylight, the generator's blue-black) that reads as saturation at a tenth of the paper's level,
  // which sent a shadowed letter down the colour route (round 2, scene 31).
  const mean = resizeArea(small.data, W, H, 4, bg.gw, bg.gh);
  let colorful = 0;
  for (let i = 0; i < n; i++) {
    const r = mean[i * 4] / med[0];
    const g = mean[i * 4 + 1] / med[1];
    const b = mean[i * 4 + 2] / med[2];
    const mx = Math.max(r, g, b);
    const level = 0.299 * r + 0.587 * g + 0.114 * b;
    if (level >= 0.3 && (mx - Math.min(r, g, b)) / mx > 0.3) colorful++;
  }
  // Ink level: the darkest 2 % of the divided luminance, on a copy large enough to keep text strokes.
  const mid = downscale(src, 1000);
  const bgLum = estimateBackground(
    mid,
    Math.max(12, Math.round(Math.max(mid.width, mid.height) / 28)),
    1,
    0.9,
  );
  const lum = luminance(mid);
  const hist = new Uint32Array(256);
  for (let y = 0; y < mid.height; y++) {
    for (let x = 0; x < mid.width; x++) {
      const v = lum[y * mid.width + x] / Math.max(16, sampleGrid(bgLum, 0, x, y));
      hist[Math.min(255, Math.round(v * 200))]++;
    }
  }
  let acc = 0;
  let p2 = 0;
  for (let b = 0; b < 256; b++) {
    acc += hist[b];
    if (acc >= lum.length * 0.02) {
      p2 = b / 200;
      break;
    }
  }
  return {
    aspect: Math.max(W, H) / Math.min(W, H),
    paperShare: paperBlocks / n,
    colorfulShare: colorful / n,
    inkLevel: p2,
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
 * Paper colour per block, ignoring text and small marks: the `pct` percentile of luminance, and for colour the
 * mean RGB of the pixels at or above it (a per-channel percentile is pushed up by noise far more in the dark,
 * weak blue channel, which left yellowish blotches in deep shadows). Statistics come from an area-averaged copy
 * (~16 samples across a block) to cut noise further. Blocks much darker than their neighbourhood (a large dark
 * picture, not a shadow) are replaced by their neighbours, then the grid is smoothed.
 */
function estimateBackground(
  src: Pixels,
  block: number,
  ch: 1 | 3,
  pct: number,
  inkFill = 0.25,
  colourContent = false,
): Background {
  const gw = Math.max(1, Math.ceil(src.width / block));
  const gh = Math.max(1, Math.ceil(src.height / block));
  const small = block > 16 ? downscale(src, (Math.max(src.width, src.height) * 16) / block) : src;
  const { width: W, height: H, data } = small;
  const sbx = (block * W) / src.width;
  const sby = (block * H) / src.height;
  const n = gw * gh;
  const cell = new Int32Array(W * H);
  const lum = new Uint8Array(W * H);
  const hist = new Uint16Array(n * 256);
  const counts = new Uint32Array(n);
  for (let y = 0, i = 0; y < H; y++) {
    const by = Math.min(gh - 1, ((y + 0.5) / sby) | 0);
    for (let x = 0; x < W; x++, i++) {
      const k = by * gw + Math.min(gw - 1, ((x + 0.5) / sbx) | 0);
      const p = i * 4;
      const l = (0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2] + 0.5) | 0;
      cell[i] = k;
      lum[i] = l;
      hist[k * 256 + l]++;
      counts[k]++;
    }
  }
  const level = new Uint8Array(n);
  for (let k = 0; k < n; k++) {
    const need = counts[k] * pct;
    let acc = 0;
    let v = 255;
    for (let b = 0; b < 256; b++) {
      acc += hist[k * 256 + b];
      if (acc >= need) {
        v = b;
        break;
      }
    }
    level[k] = counts[k] ? v : 255;
  }
  const values = new Float32Array(n * ch);
  if (ch === 1) values.set(level);
  else {
    const sums = new Float64Array(n * 4);
    for (let i = 0; i < W * H; i++) {
      const k = cell[i];
      if (lum[i] < level[k]) continue;
      const p = i * 4;
      sums[k * 4] += data[p];
      sums[k * 4 + 1] += data[p + 1];
      sums[k * 4 + 2] += data[p + 2];
      sums[k * 4 + 3]++;
    }
    for (let k = 0; k < n; k++) {
      const m = sums[k * 4 + 3];
      for (let c = 0; c < 3; c++) values[k * 3 + c] = m ? sums[k * 4 + c] / m : 255;
    }
  }
  const bg: Background = { gw, gh, block, ch, values };
  fillDarkBlocks(bg, inkFill, colourContent);
  smoothGrid(bg);
  return bg;
}

/**
 * Second, finer pass (half the block size) on the already divided image, paper pixels only: the coarse map
 * cannot follow a steep illumination edge (a hand or phone shadow), which left a grey smudge along it. Each
 * fine block measures how far its paper still is from 1 and corrects the map there; blocks with little paper
 * (large ink areas) are left alone, so dark content is not erased.
 */
function refineBackground(src: Pixels, bg: Background): Background {
  const block = Math.max(8, Math.round(bg.block / 2));
  const gw = Math.max(1, Math.ceil(src.width / block));
  const gh = Math.max(1, Math.ceil(src.height / block));
  const small = block > 8 ? downscale(src, (Math.max(src.width, src.height) * 8) / block) : src;
  const { width: W, height: H, data } = small;
  const sx = src.width / W;
  const sy = src.height / H;
  const BINS = 128; // v in [0.5, 1.3)
  const hist = new Uint16Array(gw * gh * BINS);
  const counts = new Uint32Array(gw * gh);
  const paperish = new Uint32Array(gw * gh);
  const bgLum = (x: number, y: number) =>
    bg.ch === 1
      ? sampleGrid(bg, 0, x, y)
      : 0.299 * sampleGrid(bg, 0, x, y) + 0.587 * sampleGrid(bg, 1, x, y) + 0.114 * sampleGrid(bg, 2, x, y);
  for (let y = 0; y < H; y++) {
    const fy = (y + 0.5) * sy;
    const by = Math.min(gh - 1, (fy / block) | 0);
    for (let x = 0; x < W; x++) {
      const fx = (x + 0.5) * sx;
      const k = by * gw + Math.min(gw - 1, (fx / block) | 0);
      const p = (y * W + x) * 4;
      const v =
        (0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2]) /
        Math.max(4, bgLum(fx - 0.5, fy - 0.5));
      counts[k]++;
      if (v < 0.6) continue;
      paperish[k]++;
      hist[k * BINS + Math.min(BINS - 1, Math.max(0, ((v - 0.5) * (BINS / 0.8)) | 0))]++;
    }
  }
  const res = new Float32Array(gw * gh).fill(1);
  for (let k = 0; k < gw * gh; k++) {
    if (paperish[k] < counts[k] * 0.3) continue;
    const need = paperish[k] * 0.8;
    let acc = 0;
    for (let b = 0; b < BINS; b++) {
      acc += hist[k * BINS + b];
      if (acc >= need) {
        res[k] = 0.5 + ((b + 0.5) * 0.8) / BINS;
        break;
      }
    }
  }
  const fine: Background = { gw, gh, block, ch: 1, values: res };
  smoothGrid(fine);
  const values = new Float32Array(gw * gh * bg.ch);
  for (let j = 0; j < gh; j++) {
    for (let i = 0; i < gw; i++) {
      const k = j * gw + i;
      const r = clamp(res[k], 0.6, 1.15);
      // Fine block centre in full-size pixels, read from the coarse map.
      const cx = (i + 0.5) * block - 0.5;
      const cy = (j + 0.5) * block - 0.5;
      for (let c = 0; c < bg.ch; c++) values[k * bg.ch + c] = sampleGrid(bg, c, cx, cy) * r;
    }
  }
  return { gw, gh, block, ch: bg.ch, values };
}

/**
 * Sensor noise on the paper relative to the paper level: differences of divided luminance 3 px apart on
 * sparse paper pixels (for two independent samples the median |difference| is 0.954 σ).
 */
function paperNoise(src: Pixels, bg: Background): number {
  const { width: W, height: H, data } = src;
  const diffs: number[] = [];
  const at = (x: number, y: number) => {
    const p = (y * W + x) * 4;
    let l = 0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2];
    let b = 0;
    if (bg.ch === 1) b = sampleGrid(bg, 0, x, y);
    else
      b = 0.299 * sampleGrid(bg, 0, x, y) + 0.587 * sampleGrid(bg, 1, x, y) + 0.114 * sampleGrid(bg, 2, x, y);
    l /= Math.max(16, b);
    return l;
  };
  const stepY = Math.max(1, Math.floor(H / 160));
  const stepX = Math.max(1, Math.floor(W / 160));
  for (let y = 0; y < H; y += stepY) {
    for (let x = 0; x + 3 < W; x += stepX) {
      const a = at(x, y);
      const b = at(x + 3, y);
      if (a > 0.85 && a < 1.15 && b > 0.85 && b < 1.15) diffs.push(Math.abs(a - b));
    }
  }
  if (diffs.length < 50) return 0;
  diffs.sort((u, v) => u - v);
  return diffs[diffs.length >> 1] / 0.954;
}

/**
 * Replace blocks far darker than the bright part of their 5×5 neighbourhood: large ink areas (black ink is ~0.1
 * of the paper). Shadows rarely fall under a quarter of the lit paper, so they stay and get corrected. With
 * `colourContent`, blocks whose colour differs from the paper's (a photo, a seal, a coloured band) are content
 * too: a shadow darkens the paper but keeps its hue.
 */
function fillDarkBlocks(bg: Background, ratio: number, colourContent = false): void {
  const { gw, gh, ch, values } = bg;
  const n = gw * gh;
  const lum = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    lum[i] =
      ch === 1 ? values[i] : 0.299 * values[i * 3] + 0.587 * values[i * 3 + 1] + 0.114 * values[i * 3 + 2];
  }
  const bad = new Uint8Array(n);
  if (colourContent && ch === 3) {
    const cr = new Float32Array(n);
    const cg = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const sum = values[i * 3] + values[i * 3 + 1] + values[i * 3 + 2] + 1e-3;
      cr[i] = values[i * 3] / sum;
      cg[i] = values[i * 3 + 1] / sum;
    }
    const mr = [...cr].sort((a, b) => a - b)[n >> 1];
    const mg = [...cg].sort((a, b) => a - b)[n >> 1];
    for (let i = 0; i < n; i++) if (Math.abs(cr[i] - mr) + Math.abs(cg[i] - mg) > 0.035) bad[i] = 1;
    // Greyish parts inside a picture: blocks mostly surrounded by content are content too.
    for (let round = 0; round < 3; round++) {
      const next = bad.slice();
      for (let y = 0; y < gh; y++) {
        for (let x = 0; x < gw; x++) {
          const i = y * gw + x;
          const around =
            (x > 0 ? bad[i - 1] : 0) +
            (x < gw - 1 ? bad[i + 1] : 0) +
            (y > 0 ? bad[i - gw] : 0) +
            (y < gh - 1 ? bad[i + gw] : 0);
          if (around >= 3) next[i] = 1;
        }
      }
      bad.set(next);
    }
  }
  // Blocks marked dark here (2) can be released again as shadow; colour-marked ones (1) cannot.
  const darkMark = 2;
  const neigh: number[] = [];
  for (let y = 0; y < gh; y++) {
    for (let x = 0; x < gw; x++) {
      neigh.length = 0;
      for (let j = Math.max(0, y - 2); j <= Math.min(gh - 1, y + 2); j++) {
        for (let i = Math.max(0, x - 2); i <= Math.min(gw - 1, x + 2); i++) neigh.push(lum[j * gw + i]);
      }
      neigh.sort((a, b) => a - b);
      const ref = neigh[Math.floor(neigh.length * 0.8)];
      if (lum[y * gw + x] < ref * ratio) bad[y * gw + x] = darkMark;
    }
  }
  if (!colourContent) keepShadows(bad, lum, gw, gh);
  // Grow the good blocks into the bad ones (a few rounds; anything left keeps its own value).
  for (let round = 0; round < 16; round++) {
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

/**
 * A deep shadow is darker than a quarter of the paper too, but it is not content: it fades out (the blocks just
 * around it sit between it and the paper), while a printed dark area has a sharp border (its neighbours show
 * paper). Dark regions whose surrounding ring lies under 70 % of the page's bright paper are released, so the
 * division follows the shadow and brings back whatever ink contrast it still holds. Regions touching only
 * colour-marked blocks are left alone.
 */
function keepShadows(bad: Uint8Array, lum: Float32Array, gw: number, gh: number): void {
  const n = gw * gh;
  const sorted = Float32Array.from(lum).sort();
  const bright = sorted[Math.floor(n * 0.8)];
  const seen = new Uint8Array(n);
  for (let s = 0; s < n; s++) {
    if (bad[s] !== 2 || seen[s]) continue;
    const members = [s];
    seen[s] = 1;
    for (let h = 0; h < members.length; h++) {
      const k = members[h];
      const x = k % gw;
      const y = (k - x) / gw;
      for (const m of [
        x > 0 ? k - 1 : -1,
        x < gw - 1 ? k + 1 : -1,
        y > 0 ? k - gw : -1,
        y < gh - 1 ? k + gw : -1,
      ]) {
        if (m >= 0 && bad[m] === 2 && !seen[m]) {
          seen[m] = 1;
          members.push(m);
        }
      }
    }
    const ring: number[] = [];
    const inRing = new Set<number>();
    for (const k of members) {
      const x = k % gw;
      const y = (k - x) / gw;
      for (let j = Math.max(0, y - 1); j <= Math.min(gh - 1, y + 1); j++) {
        for (let i = Math.max(0, x - 1); i <= Math.min(gw - 1, x + 1); i++) {
          const m = j * gw + i;
          if (!bad[m] && !inRing.has(m)) {
            inRing.add(m);
            ring.push(lum[m]);
          }
        }
      }
    }
    if (ring.length < 3) continue;
    ring.sort((a, b) => a - b);
    if (ring[ring.length >> 1] < 0.7 * bright) for (const k of members) bad[k] = 0;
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
    if (gw === 1) {
      x0[x] = 0;
      fx[x] = 0;
    }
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
      row[k] = Math.max(4, values[j0 * gw * ch + k] * (1 - ay) + values[j1 * gw * ch + k] * ay);
    }
    // The gain limit applies to brightness only; the channel ratios (colour cast) are always fully corrected.
    for (let i = 0; i < gw; i++) {
      const l = ch === 1 ? row[i] : 0.299 * row[i * 3] + 0.587 * row[i * 3 + 1] + 0.114 * row[i * 3 + 2];
      const limit = l < minBg ? l / minBg : 1;
      for (let c = 0; c < ch; c++) row[i * ch + c] = (LUT_SCALE / row[i * ch + c]) * limit;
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
function toneLut(strength: number, gammaBoost: number, whiten: number, noise = 0): Uint8ClampedArray {
  const s = clamp(strength, 0, 1);
  const wp = Math.min(1 - (0.02 + 0.06 * s) - whiten, 1 - 2.5 * noise);
  const bp = 0.04 + 0.14 * s;
  const gamma = 1 + gammaBoost * s;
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
  const bg = refineBackground(src, estimateBackground(src, block, 3, 0.9));
  // Noisy (low-light) photos need more headroom under white, or the paper turns speckled.
  const noise = paperNoise(src, bg);
  const lut = toneLut(a.strength, o.gamma, o.whiten, noise);
  const out = new Uint8ClampedArray(W * H * 4);
  const top = LUT_SIZE - 1;
  forEachGain(W, H, bg, SHADOW_GAIN, (p, g) => {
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
  // Sharpening noise only makes it visible: back off on noisy (low-light) photos.
  sharpen(result, a.sharpness * 2 * 0.6 * o.sharpen * clamp(1 - (noise - 0.02) * 10, 0.4, 1));
  return result;
}

/** color: luminance-only correction (hue and saturation kept), mild white balance, contrast, no forced white. */
function colorFilter(src: Pixels, a: Adjustments): Pixels {
  const { width: W, height: H, data } = src;
  const block = Math.max(16, Math.round(Math.max(W, H) / 40));
  // Paper colour per block with coloured content (photos, seals, bands) left out, then its luminance only.
  const rgbBg = estimateBackground(src, block, 3, 0.9, 0.25, true);
  const lumBg: Background = { ...rgbBg, ch: 1, values: new Float32Array(rgbBg.gw * rgbBg.gh) };
  for (let i = 0; i < lumBg.values.length; i++) {
    lumBg.values[i] =
      0.299 * rgbBg.values[i * 3] + 0.587 * rgbBg.values[i * 3 + 1] + 0.114 * rgbBg.values[i * 3 + 2];
  }
  // No fine pass here: on colour pages it would take pictures for shadowed paper and wash them out.
  const bg = lumBg;
  const s = clamp(a.strength, 0, 1);
  // Paper colour for a partial white balance, from the brightest quarter of the corrected page.
  const small = downscale(src, 256);
  const sbg = estimateBackground(
    small,
    Math.max(8, Math.round(Math.max(small.width, small.height) / 12)),
    1,
    0.9,
  );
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
  // 70 % of the cast is removed: a cream certificate stays slightly cream, a yellow lamp cast mostly goes.
  const wb = paper.map((v) => 1 + 0.7 * (paperLum / Math.max(1, v) - 1));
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
  forEachGain(W, H, bg, 4, (p, g) => {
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

/**
 * bw: local threshold on the divided luminance (paper = 1), 55 % of the way from the local ink level to the
 * paper: black strokes stay close to their width while faint 1 px lines and grey print still count as ink
 * (halfway left them dashed). Where there is no ink nearby the ceiling keeps it well under the paper, so noise
 * never turns black. A short ramp keeps glyph edges anti-aliased.
 */
function bwFilter(src: Pixels, a: Adjustments): Pixels {
  const { width: W, height: H, data } = src;
  const block = Math.max(12, Math.round(Math.max(W, H) / 40));
  const bg = refineBackground(src, estimateBackground(src, block, 3, 0.9));
  const noise = paperNoise(src, bg);
  const v = new Float32Array(W * H);
  forEachGain(W, H, bg, SHADOW_GAIN, (p, g) => {
    v[p >> 2] =
      (0.299 * data[p] * g[0] + 0.587 * data[p + 1] * g[1] + 0.114 * data[p + 2] * g[2]) / LUT_SCALE;
  });
  // Low-light noise would break thin lines into dashes: smooth a little first (not otherwise: smoothing
  // fattens small strokes and closes small counters).
  if (noise > 0.02) boxBlur(v, W, H, 1, 1);
  // Blur takes depth from marks smaller than its spread (a decimal point, a 0.6 px table rule): they sit near
  // the threshold and came out lost or dashed, while the halo of small blurred glyphs fell under it and made
  // them heavier. An unsharp mask (1–2 px) gives the small marks their depth back and narrows the halos;
  // large strokes and plain paper are unchanged. Measured on the corpus (round 2, RESULTS.md).
  // The local ink level below is read from the unsharpened values: the overshoot of large strokes would lower
  // it and cut thin strokes nearby (a receipt's light monospace print broke up).
  const plain = v.slice();
  sharpenField(v, W, H, Math.max(1, Math.round(Math.max(W, H) / 1100)), BW_SHARPEN);
  // Local ink level: minimum over 4×4 blocks, spread over a window about as wide as a line of text is high.
  // A wider window let a black heading set the level for the grey line under it, which then vanished.
  const f = 4;
  const sw = Math.ceil(W / f);
  const sh = Math.ceil(H / f);
  const dark = new Float32Array(sw * sh).fill(Infinity);
  for (let y = 0; y < H; y++) {
    const o = ((y / f) | 0) * sw;
    for (let x = 0; x < W; x++) {
      const j = o + ((x / f) | 0);
      const val = plain[y * W + x];
      if (val < dark[j]) dark[j] = val;
    }
  }
  const radius = Math.max(1, Math.round(Math.max(sw, sh) / 300));
  rankFilter(dark, sw, sh, radius, 'min');
  boxBlur(dark, sw, sh, radius, 1);
  // Strength moves the ceiling: stronger = fainter marks become ink.
  const ceiling = 0.85 + 0.1 * clamp(a.strength, 0, 1) - 2 * noise;
  const t = new Float32Array(sw * sh);
  for (let j = 0; j < t.length; j++) t[j] = Math.min(ceiling, dark[j] + (1 - dark[j]) * 0.55);
  const ramp = 0.06;
  const out = new Uint8ClampedArray(W * H * 4);
  for (let y = 0; y < H; y++) {
    const sy = (y + 0.5) / f;
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const o = clamp((v[i] - sampleBilinear(t, sw, sh, (x + 0.5) / f, sy)) / ramp + 0.5, 0, 1) * 255;
      const p = i * 4;
      out[p] = out[p + 1] = out[p + 2] = o;
      out[p + 3] = 255;
    }
  }
  return { data: out, width: W, height: H };
}

const BW_SHARPEN = 0.8;

/** In-place unsharp mask of a float field (two box passes of `radius`), floored at 0. */
function sharpenField(v: Float32Array, W: number, H: number, radius: number, amount: number): void {
  const soft = v.slice();
  boxBlur(soft, W, H, radius, 2);
  for (let i = 0; i < v.length; i++) {
    const s = v[i] + amount * (v[i] - soft[i]);
    v[i] = s < 0 ? 0 : s;
  }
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
