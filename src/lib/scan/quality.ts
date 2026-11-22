/**
 * What the photo itself has lost, measured on the flattened page before any cleaning: a burnt-out reflection
 * (glare), paper so dark that the ink no longer stands out of the noise (deep shadow), or the whole page out of
 * focus. The scanner cannot bring that text back; the workspace says so instead of pretending.
 *
 * Grid of cells on a ≤ 1000 px copy (the size the worker flattens to, so no resampling there): per cell the
 * paper level (90th percentile of luminance), the share of burnt pixels (every channel ≥ 250) and the 5th
 * percentile. Thresholds measured on the photo corpus (docs/scan-engine/RESULTS.md, round 2).
 */
import { downscale, luminance } from './image';
import type { Pixels, QualityIssue } from './types';

const SIDE = 1000;
/** Cells across the long side. */
const CELLS = 40;
/** A pixel is burnt when every channel is at least this. */
const BURNT = 250;
/** Paper level (0–255) under which ink at a tenth of it no longer clears ~10 levels of noise. */
const DARK_PAPER = 12;

export function assessQuality(page: Pixels): QualityIssue[] {
  const img = downscale(page, SIDE);
  const { width: W, height: H, data } = img;
  const cell = Math.max(6, Math.round(Math.max(W, H) / CELLS));
  const gw = Math.floor(W / cell);
  const gh = Math.floor(H / cell);
  if (gw < 6 || gh < 6) return [];
  const lum = luminance(img);
  const n = gw * gh;
  const paper = new Float32Array(n);
  const low = new Float32Array(n);
  const burnt = new Float32Array(n);
  // Percentiles from a 256-level histogram per cell (a sort per cell cost more than the rest together).
  const hist = new Uint32Array(256);
  const k = cell * cell;
  const at = (rank: number) => {
    let acc = 0;
    for (let v = 0; v < 256; v++) if ((acc += hist[v]) > rank) return v;
    return 255;
  };
  for (let j = 0; j < gh; j++) {
    for (let i = 0; i < gw; i++) {
      hist.fill(0);
      let b = 0;
      for (let y = j * cell; y < (j + 1) * cell; y++) {
        for (let x = i * cell, p = (y * W + x) * 4; x < (i + 1) * cell; x++, p += 4) {
          hist[lum[y * W + x] | 0]++;
          if (data[p] >= BURNT && data[p + 1] >= BURNT && data[p + 2] >= BURNT) b++;
        }
      }
      paper[j * gw + i] = at(Math.floor(k * 0.9));
      low[j * gw + i] = at(Math.floor(k * 0.05));
      burnt[j * gw + i] = b / k;
    }
  }
  // The page's own paper level: median over the inner cells (the outermost ring may hold desk).
  const inner: number[] = [];
  for (let j = 1; j < gh - 1; j++) for (let i = 1; i < gw - 1; i++) inner.push(paper[j * gw + i]);
  inner.sort((a, b) => a - b);
  const paperLevel = inner[inner.length >> 1];
  const issues: QualityIssue[] = [];

  // Glare: burnt cells (even their darkest pixels near white) on a page whose paper is clearly below white.
  // An evenly overexposed page (paper ≥ 240) cannot tell a reflection from paper and is left alone.
  if (paperLevel < 240) {
    const flag = new Uint8Array(n);
    for (let k = 0; k < n; k++) if (burnt[k] >= 0.6 && low[k] >= 244) flag[k] = 1;
    for (const c of components(flag, gw, gh)) {
      if (c.cells / n >= 0.004) issues.push(issue('glare', c, gw, gh, n));
    }
  }

  // Dark: paper under a fifth of the page's paper and under DARK_PAPER levels: the ink, at a tenth of the
  // paper, is then within the photo's noise and JPEG steps of it. Above that the cleaning brings the ink back
  // (corpus scene 31: paper ~23, stamp and small print restored). A printed dark area has a sharp border (its
  // neighbours show paper); a shadow fades out, so the ring around a dark region must be darker than the paper.
  if (paperLevel > 80) {
    const flag = new Uint8Array(n);
    const limit = Math.min(DARK_PAPER, 0.2 * paperLevel);
    for (let k = 0; k < n; k++) if (paper[k] < limit) flag[k] = 1;
    for (const c of components(flag, gw, gh)) {
      if (c.cells / n < 0.004) continue;
      const ring = ringLevels(c.members, flag, paper, gw, gh);
      if (ring.length && ring[ring.length >> 1] < 0.75 * paperLevel) issues.push(issue('dark', c, gw, gh, n));
    }
  }

  const sharpness = edgeSharpness(lum, W, H);
  if (sharpness !== null && sharpness < BLUR_LIMIT)
    issues.push({ kind: 'blur', area: 1, box: { x: 0, y: 0, w: 1, h: 1 } });
  return issues;
}

/** Edge steepness (see `edgeSharpness`) under which the page is called out of focus. */
const BLUR_LIMIT = 0.29;

/**
 * How steep the ink edges are: at edge pixels with real contrast, the gradient over the local contrast (max − min
 * in a 5 × 5 window), upper quartile (the edge pixels proper, not their shoulders); null when the page has too
 * few edges to tell. Corpus tuning set (1000 px page): focused photos 0.33–0.48, a photo blurred by 3.2 px 0.24.
 */
export function edgeSharpness(lum: Float32Array, W: number, H: number): number | null {
  const ratios: number[] = [];
  const step = Math.max(1, Math.round(Math.sqrt((W * H) / 60000)));
  for (let y = 3; y < H - 3; y += step) {
    for (let x = 3; x < W - 3; x += step) {
      const i = y * W + x;
      const gx = (lum[i + 1] - lum[i - 1]) / 2;
      const gy = (lum[i + W] - lum[i - W]) / 2;
      const g = Math.hypot(gx, gy);
      if (g < 8) continue;
      let mn = 255;
      let mx = 0;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const v = lum[i + dy * W + dx];
          if (v < mn) mn = v;
          if (v > mx) mx = v;
        }
      }
      if (mx - mn < 50) continue;
      ratios.push(g / (mx - mn));
    }
  }
  if (ratios.length < 200) return null;
  ratios.sort((a, b) => a - b);
  // Upper half: the edge pixels proper, not their shoulders.
  return ratios[Math.floor(ratios.length * 0.75)];
}

interface Component {
  cells: number;
  members: number[];
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** 4-connected groups of flagged cells. */
function components(flag: Uint8Array, gw: number, gh: number): Component[] {
  const seen = new Uint8Array(flag.length);
  const out: Component[] = [];
  for (let s = 0; s < flag.length; s++) {
    if (!flag[s] || seen[s]) continue;
    const members = [s];
    seen[s] = 1;
    const c: Component = { cells: 0, members, x0: gw, y0: gh, x1: 0, y1: 0 };
    for (let h = 0; h < members.length; h++) {
      const k = members[h];
      const x = k % gw;
      const y = (k - x) / gw;
      c.x0 = Math.min(c.x0, x);
      c.x1 = Math.max(c.x1, x);
      c.y0 = Math.min(c.y0, y);
      c.y1 = Math.max(c.y1, y);
      for (const [nx, ny] of [
        [x - 1, y],
        [x + 1, y],
        [x, y - 1],
        [x, y + 1],
      ]) {
        const m = ny * gw + nx;
        if (nx >= 0 && ny >= 0 && nx < gw && ny < gh && flag[m] && !seen[m]) {
          seen[m] = 1;
          members.push(m);
        }
      }
    }
    c.cells = members.length;
    out.push(c);
  }
  return out;
}

/** Paper levels of the cells just outside a region (two cells deep), sorted. */
function ringLevels(
  members: number[],
  flag: Uint8Array,
  paper: Float32Array,
  gw: number,
  gh: number,
): number[] {
  const ring = new Set<number>();
  for (const k of members) {
    const x = k % gw;
    const y = (k - x) / gw;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const nx = x + dx;
        const ny = y + dy;
        const m = ny * gw + nx;
        if (nx >= 0 && ny >= 0 && nx < gw && ny < gh && !flag[m]) ring.add(m);
      }
    }
  }
  return [...ring].map((m) => paper[m]).sort((a, b) => a - b);
}

function issue(kind: QualityIssue['kind'], c: Component, gw: number, gh: number, n: number): QualityIssue {
  const r = (v: number) => Math.round(v * 1000) / 1000;
  return {
    kind,
    area: r(c.cells / n),
    box: { x: r(c.x0 / gw), y: r(c.y0 / gh), w: r((c.x1 - c.x0 + 1) / gw), h: r((c.y1 - c.y0 + 1) / gh) },
  };
}
