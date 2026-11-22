/**
 * Which clockwise quarter turn makes the text of a flattened page upright.
 *
 * 1. Ink: luminance against a local paper estimate (max filter over 8 px cell means, blurred), so shadows and
 *    colour casts drop out; dark enough → ink. Runs longer than 5 % of the page (rules, grain) are erased.
 * 2. Axis: in square tiles, lines of text give a row profile that alternates between full and empty rows while
 *    the column profile stays flat. Every tile with clear ink votes. No clear majority or too few lines → no
 *    text → no turn, confidence 0.
 * 3. Up or down: the page is turned so its lines run along the width, deskewed and cut into strips; in each
 *    strip every line's dense band (x-height) votes: more ink above it than below (ascenders, capitals), a
 *    sharper lower edge (baseline). Votes become a z score, weighted by the measured per-line accuracy, plus a
 *    capped layout cue (ink above the middle). A sideways page always takes the better of 90/270; an upright one
 *    is turned over only on strong evidence. Measurements: docs/scan-engine/orientation-corpus.txt.
 */
import { boxBlur, luminance, rankFilter } from './image';
import type { Pixels, QuarterTurn } from './types';

export interface PageOrientation {
  /** Clockwise turn that makes the text upright; 0 when the page already is, or when nothing can be told. */
  rotation: QuarterTurn;
  /** 0…1: how sure. */
  confidence: number;
}

/** Paper estimate grid: one cell per BG_CELL px. */
const BG_CELL = 8;
/** Ink: darker than this share of the local paper brightness. */
const INK_RATIO = 0.72;
/**
 * Clear ink, for the axis vote and the text test: a dark texture (wood grain, fabric) sits at 0.7 of its own
 * brightest parts and must not read as lines of text; the faint parts of thin strokes (0.65 … 0.72) still feed
 * the up/down cues, where small print needs them (small print: 91 % of lines right with them, 64 % without).
 */
const CLEAR_INK_RATIO = 0.65;

/** Ink mask of the page (2 = clear ink, 1 = faint ink), with a thin border left out (page edge shadows). */
function inkMask(page: Pixels): Uint8Array {
  const { width: W, height: H } = page;
  const lum = luminance(page);
  // Paper: mean of each BG_CELL² cell, brightest within 2 cells (ink and shadows' edges drop out), smoothed.
  const sw = Math.ceil(W / BG_CELL);
  const sh = Math.ceil(H / BG_CELL);
  const bg = new Float32Array(sw * sh);
  const n = new Float32Array(sw * sh);
  for (let y = 0; y < H; y++) {
    const o = ((y / BG_CELL) | 0) * sw;
    for (let x = 0, i = y * W; x < W; x++, i++) {
      bg[o + ((x / BG_CELL) | 0)] += lum[i];
      n[o + ((x / BG_CELL) | 0)]++;
    }
  }
  for (let i = 0; i < bg.length; i++) bg[i] /= n[i];
  rankFilter(bg, sw, sh, 2, 'max');
  boxBlur(bg, sw, sh, 2);
  // Bilinear between cell centres: per row in y, per pixel in x.
  const x0 = new Int32Array(W);
  const ax = new Float32Array(W);
  for (let x = 0; x < W; x++) {
    const f = Math.min(sw - 1, Math.max(0, (x + 0.5) / BG_CELL - 0.5));
    x0[x] = Math.min(sw - 2, Math.floor(f));
    ax[x] = f - x0[x];
  }
  const line = new Float32Array(sw);
  const mask = new Uint8Array(W * H);
  const bx = Math.round(W * 0.02);
  const by = Math.round(H * 0.02);
  for (let y = by; y < H - by; y++) {
    const f = Math.min(sh - 1, Math.max(0, (y + 0.5) / BG_CELL - 0.5));
    const j = Math.min(sh - 2, Math.floor(f));
    const ay = f - j;
    for (let i = 0; i < sw; i++) line[i] = bg[j * sw + i] * (1 - ay) + bg[(j + 1) * sw + i] * ay;
    for (let x = bx, o = y * W + bx; x < W - bx; x++, o++) {
      const i = x0[x];
      const paper = line[i] + (line[i + 1] - line[i]) * ax[x];
      const v = lum[o];
      // Dark surroundings (no paper) are not ink.
      if (paper > 60 && v < INK_RATIO * paper) mask[o] = v < CLEAR_INK_RATIO * paper ? 2 : 1;
    }
  }
  return mask;
}

/**
 * Rules are not text: runs longer than `long` px along either axis (table lines, underlines, separators, wood
 * grain) are erased in place.
 */
function eraseLongRuns(mask: Uint8Array, W: number, H: number, long: number): void {
  const scan = (n: number, start: number, step: number) => {
    let i = 0;
    while (i < n) {
      if (!mask[start + i * step]) {
        i++;
        continue;
      }
      const a = i;
      while (i < n && mask[start + i * step]) i++;
      if (i - a >= long) for (let k = a; k < i; k++) mask[start + k * step] = 0;
    }
  };
  for (let y = 0; y < H; y++) scan(W, y * W, 1);
  for (let x = 0; x < W; x++) scan(H, x, W);
}

/** Squared coefficient of variation of a profile. */
function cv2(p: Int32Array, n: number): number {
  let s = 0;
  let s2 = 0;
  for (let i = 0; i < n; i++) {
    s += p[i];
    s2 += p[i] * p[i];
  }
  const m = s / n;
  return m > 0 ? s2 / n / (m * m) - 1 : 0;
}

interface AxisVote {
  /** > 0: lines run along the width. Mean of the tile votes (log of row over column profile contrast, ±2). */
  score: number;
  /** Tiles with some ink (1 … 40 % of their area); tiles overlap by half. */
  tiles: number;
  /** Share of the voting weight that agrees with the sign of `score`. */
  agree: number;
}

function axisVote(mask: Uint8Array, W: number, H: number): AxisVote {
  const T = Math.max(24, Math.round(Math.min(W, H) / 6));
  const rows = new Int32Array(T);
  const cols = new Int32Array(T);
  let sum = 0;
  let pos = 0;
  let neg = 0;
  let tiles = 0;
  for (let ty = 0; ty + T <= H; ty += T >> 1) {
    for (let tx = 0; tx + T <= W; tx += T >> 1) {
      rows.fill(0);
      cols.fill(0);
      let n = 0;
      for (let y = 0; y < T; y++) {
        const o = (ty + y) * W + tx;
        for (let x = 0; x < T; x++) {
          if (mask[o + x] === 2) {
            rows[y]++;
            cols[x]++;
            n++;
          }
        }
      }
      const fill = n / (T * T);
      if (fill < 0.01 || fill > 0.4) continue;
      const v = Math.max(-2, Math.min(2, Math.log((cv2(rows, T) + 0.05) / (cv2(cols, T) + 0.05))));
      tiles++;
      sum += v;
      if (v > 0) pos += v;
      else neg -= v;
    }
  }
  const total = pos + neg;
  return { score: tiles ? sum / tiles : 0, tiles, agree: total ? Math.max(pos, neg) / total : 0 };
}

/** The mask turned clockwise by a quarter turn (lines along the height become lines along the width). */
function turnMask(mask: Uint8Array, W: number, H: number): Uint8Array {
  const out = new Uint8Array(W * H);
  // out is H wide, W high: out(x', y') = mask(x = y', y = H - 1 - x').
  for (let y = 0; y < H; y++) {
    const xo = H - 1 - y;
    const o = y * W;
    for (let x = 0; x < W; x++) if (mask[o + x]) out[x * H + xo] = 1;
  }
  return out;
}

interface UpDownCues {
  /** Text lines (dense bands, counted once per vertical strip). */
  lines: number;
  /** Lines with more ink above their dense band than below, and the reverse (ascenders, capitals). */
  ascent: [number, number];
  /** Lines whose dense band has a sharper lower edge than upper edge (baseline), and the reverse. */
  baseline: [number, number];
  /** Ink centroid above the middle of the page, as a share of the height (title and letterhead at the top). */
  layout: number;
}

/**
 * Up/down cues of a mask whose lines run along the width; positive cues say the current top is the top.
 * The mask is deskewed (shear within ±2.5°) and cut into six strips, so a slight remaining skew or a second
 * column does not blur the lines; every line of every strip votes.
 */
function upDownCues(mask: Uint8Array, W: number, H: number): UpDownCues {
  let count = 0;
  for (let i = 0; i < mask.length; i++) if (mask[i]) count++;
  const xs = new Int32Array(count);
  const ys = new Int32Array(count);
  let cy = 0;
  for (let y = 0, k = 0; y < H; y++) {
    const o = y * W;
    for (let x = 0; x < W; x++) {
      if (mask[o + x]) {
        xs[k] = x;
        ys[k++] = y;
        cy += y;
      }
    }
  }
  const off = Math.ceil(Math.tan((2.5 * Math.PI) / 180) * W) + 1;
  const L = H + 2 * off;
  const prof = new Float64Array(L);
  let t = 0;
  let bestE = -1;
  for (let k = -10; k <= 10; k++) {
    const tk = Math.tan((k * 0.25 * Math.PI) / 180);
    prof.fill(0);
    for (let i = 0; i < count; i++) prof[Math.round(ys[i] + off - xs[i] * tk)]++;
    let e = 0;
    for (let i = 0; i < L; i++) e += prof[i] * prof[i];
    if (e > bestE * (1 + 1e-9)) {
      bestE = e;
      t = tk;
    }
  }
  const S = Math.max(40, Math.round(W / 6));
  const strips = Math.ceil(W / S);
  const profs = new Float64Array(strips * L);
  for (let i = 0; i < count; i++) profs[Math.floor(xs[i] / S) * L + Math.round(ys[i] + off - xs[i] * t)]++;
  const cues: UpDownCues = {
    lines: 0,
    ascent: [0, 0],
    baseline: [0, 0],
    layout: count ? 0.5 - cy / count / H : 0,
  };
  for (let s = 0; s < strips; s++) {
    const p = profs.subarray(s * L, s * L + L);
    let i = 0;
    while (i < L) {
      // A segment of inked rows, then its dense band(s): rows at half the segment's peak or more.
      if (p[i] === 0) {
        i++;
        continue;
      }
      const s0 = i;
      let peak = 0;
      while (i < L && p[i] > 0) peak = Math.max(peak, p[i++]);
      const s1 = i - 1;
      if (peak < 3) continue;
      const thr = 0.5 * peak;
      let j = s0;
      while (j <= s1) {
        if (p[j] < thr) {
          j++;
          continue;
        }
        const a = j;
        while (j <= s1 && p[j] >= thr) j++;
        const b = j - 1;
        if (b === a) continue;
        // Ink within 0.8 band heights above and below (ascenders and capitals against descenders).
        const reach = Math.ceil((b - a + 1) * 0.8) + 1;
        let up = 0;
        for (let k = 1; k <= reach && a - k >= s0 && p[a - k] < thr; k++) up += p[a - k];
        let down = 0;
        for (let k = 1; k <= reach && b + k <= s1 && p[b + k] < thr; k++) down += p[b + k];
        if (up !== down) cues.ascent[up > down ? 0 : 1]++;
        // The segment is bounded by empty rows, so a - 1 and b + 1 exist.
        const top = p[a] - p[a - 1];
        const bottom = p[b] - p[b + 1];
        if (top !== bottom) cues.baseline[bottom > top ? 0 : 1]++;
        cues.lines++;
      }
    }
  }
  return cues;
}

/** Sign-test z score of a [for, against] vote. */
function zOf([up, down]: [number, number]): number {
  return (up - down) / Math.sqrt(up + down + 1);
}

/**
 * Cue weights = log-odds of the share of lines each cue gets right on the photo corpus: ascent 73 % (58 % on
 * tables full of digits … 91 % on small print), baseline 63 % (59 … 74 %). The page layout only breaks ties
 * (short documents start at the top; a full page says nothing), so it is capped.
 */
const W_ASCENT = 1;
const W_BASELINE = 0.5;
const LAYOUT_SCALE = 0.1;
const LAYOUT_CAP = 1.5;
/** Most photos are taken upright, and a wrongly flipped page is worse than an unflipped one. */
const UPRIGHT_PRIOR = 1.5;
const FLIP_MARGIN = 1.5;

interface OrientationMeasure {
  axis: AxisVote;
  cues: UpDownCues;
  /** Line evidence, about standard normal when the lines show no asymmetry; > 0: the current top is up. */
  lineZ: number;
  /** `lineZ` plus the capped layout cue. */
  evidence: number;
}

/** The measurements behind `detectOrientation` (exported for the corpus test). */
export function measureOrientation(page: Pixels): OrientationMeasure {
  const { width: W, height: H } = page;
  const mask = inkMask(page);
  eraseLongRuns(mask, W, H, Math.max(12, Math.round(0.05 * Math.max(W, H))));
  const axis = axisVote(mask, W, H);
  const cues = axis.score >= 0 ? upDownCues(mask, W, H) : upDownCues(turnMask(mask, W, H), H, W);
  const lineZ =
    (W_ASCENT * zOf(cues.ascent) + W_BASELINE * zOf(cues.baseline)) / Math.hypot(W_ASCENT, W_BASELINE);
  const layout = Math.max(-LAYOUT_CAP, Math.min(LAYOUT_CAP, cues.layout / LAYOUT_SCALE));
  return { axis, cues, lineZ, evidence: lineZ + layout };
}

/**
 * Evidence → probability. Halved: the strip lines of one page share a typeface, so their votes are not
 * independent and the z score overstates the certainty (synthetic glyphs with no real up/down asymmetry reach
 * |z| 2.7).
 */
const logistic = (x: number) => 1 / (1 + Math.exp(-x / 2));

export function detectOrientation(page: Pixels): PageOrientation {
  const { axis, cues, lineZ, evidence } = measureOrientation(page);
  // Text lines: enough tiles agreeing on one direction and lines found along it; otherwise leave it alone.
  const axisSure = Math.min(1, (axis.agree - 0.7) / 0.2);
  if (axis.tiles < 3 || Math.abs(axis.score) < 0.4 || axisSure <= 0 || cues.lines < 4)
    return { rotation: 0, confidence: 0 };
  if (axis.score < 0) {
    // Sideways: either turn beats none, so the evidence picks one however weak it is.
    return { rotation: evidence >= 0 ? 90 : 270, confidence: axisSure * logistic(Math.abs(evidence)) };
  }
  // Upright axis: turned over only on strong line evidence that the layout does not outweigh and that no cue
  // contradicts by more than one unit (a typeface or a script can reverse one cue: the box glyphs of
  // testing/synth.ts reverse both line cues, and only their layout, ink at the top, keeps them upright).
  // Pages of digits and capitals (tables, receipts) give weak line evidence (per-line ascent cue ~58 %); there
  // two independent cues must agree instead: the lines lean upside down AND the ink sits clearly in the lower
  // part (content starts at the top of a page; round 2, docs/scan-engine/RESULTS.md).
  const strongLines = lineZ <= -2 && evidence + UPRIGHT_PRIOR <= -FLIP_MARGIN;
  const agreeing = lineZ <= -1 && cues.layout <= -LAYOUT_CAP * LAYOUT_SCALE;
  const flip =
    (strongLines || agreeing) &&
    Math.max(zOf(cues.ascent), zOf(cues.baseline), cues.layout / LAYOUT_SCALE) <= 1;
  // Confidence from the page's own evidence (no prior): a page left as it is against some evidence says so.
  return { rotation: flip ? 180 : 0, confidence: axisSure * logistic(flip ? -evidence : evidence) };
}
