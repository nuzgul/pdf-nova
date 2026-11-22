/**
 * Clearing an area of a scanned page (a photo, a logo, a stamp, a paragraph, the content of a table's cell): the
 * paper under it is rebuilt from the page around it, pure and without the DOM (runs in a Web Worker and in Node).
 *
 * The page around the area (the band) is read first: the paper's light is its upper envelope (a grey closing wider
 * than any stroke, which follows gradients and shadows but not ink), and a pixel is paper when it sits at that light
 * within the grain. The light is then carried in from all four sides: a profile of the paper along each side,
 * fitted on the band's paper only (ink at the border is bridged along the side), blended across the area as a
 * Coons patch, so a gradient or a soft shadow crossing the area goes on through it. Ruled lines that enter one side
 * and leave the opposite one at the same place and thickness are drawn across with their own darkness; nothing else
 * of what was there survives. The paper's own grain is laid over it: patches of the real paper's grain copied from
 * the band (Gaussian grain only where the band has no paper). Like composePatch, the result is laid over the scan as
 * a PNG: the scan itself is never rewritten.
 */
import {
  grow,
  levels,
  normal,
  paperLight,
  randomSource,
  type PxRect,
  type Raster,
  type Rgb,
} from './scan-look';

export interface EraseInput {
  /** The scan around the area: the area plus a margin of surrounding page on every side where the page has one. */
  crop: Raster;
  /** The area to clear, in the crop's pixels. */
  rect: PxRect;
  /** Seeds the grain: the same input gives the same pixels. */
  seed: number;
}

export interface EraseResult {
  /** RGBA, the crop's size: opaque rebuilt paper inside `rect`; outside it transparent pixels in the paper's colour
   *  (same convention as composePatch, so a viewer smoothing the picture adds no dark fringe). */
  rgba: Uint8ClampedArray;
  /** Share of the band around the area that is plain paper (0–1). Low = the area sits in drawings, a photo or
   *  dense text, and the fill is a guess the user must be told about. */
  paperShare: number;
  /** Ruled lines carried across the area. */
  rules: number;
}

const luma = (r: number, g: number, b: number) => 0.299 * r + 0.587 * g + 0.114 * b;

/** How far around the area the page is read, in pixels. */
const BAND = 48;
/** Half the width of the closing that finds the paper's light: strokes and rules up to twice this are ink. */
const CLOSE = 10;
/** A side's paper profile: fitted on this many rows of the band, over this many positions either side. */
const DEPTH = 12;
const ALONG = 12;
/** The positions either side over which the paper's change in depth is measured. */
const DEPTH_ALONG = 48;
/** A crossing rule: the strip of band it is looked for in, the share of the strip's row it darkens, its most rows. */
const STRIP = 32;
const RULED = 0.9;
const THICK = 8;

/** The page around an area, in a window holding the area and the band (window coordinates throughout). */
interface Around {
  ww: number;
  wh: number;
  /** The window in the crop. */
  wx: number;
  wy: number;
  /** The area, in the window. */
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  /** The frame's stretches of rows (see `stretches`): only their pixels are read. */
  rows: Int32Array;
  /** The window's colours, 3 values per pixel. */
  rgb: Uint8Array;
  /** Every band pixel's grey against the paper's light there: paper is about 0, ink well below. */
  r: Float32Array;
  /** Band pixels; band pixels on plain paper; paper pixels clear of anything else (to measure and sample). */
  band: Uint8Array;
  /** The band's pixels, listed. */
  list: Int32Array;
  paper: Uint8Array;
  donor: Uint8Array;
  /** How far below the paper a pixel may be and still be paper (grey levels): darker is ink. */
  tol: number;
  /** The paper's grain (sigma, grey levels), as the band's spread about its light. */
  sigma: number;
  bandCount: number;
  paperCount: number;
}

/**
 * The window's frame: the band and the area's first FRAME pixels inside it. Nothing the page is read for lies
 * deeper in the area, so the passes over the page skip the area's middle. As (row, from, to) triples.
 */
const FRAME = CLOSE + 3;
function stretches(ww: number, wh: number, x0: number, y0: number, x1: number, y1: number): Int32Array {
  const out: number[] = [];
  for (let y = 0; y < wh; y++)
    if (y >= y0 + FRAME && y < y1 - FRAME && x1 - x0 > 2 * FRAME)
      out.push(y, 0, x0 + FRAME, y, x1 - FRAME, ww);
    else out.push(y, 0, ww);
  return Int32Array.from(out);
}

/**
 * The largest value within `R` of every pixel of the frame, written to `out`: along rows (`across`), or up and down
 * the columns. Pixels outside the frame must hold the lowest value in `src`. Up and down, row by row (memory in
 * order), and `src` is spent: each of its rows is first made the largest of the next `span` rows (doubling, in
 * place), then two such runs cover the 2R + 1 rows (at the window's top edge a few rows more).
 */
function slideMax(
  src: Float32Array,
  out: Float32Array,
  w: number,
  R: number,
  across: boolean,
  rows: Int32Array,
) {
  const h = src.length / w;
  if (!across) {
    let span = 1;
    for (; span < R + 1; span *= 2)
      for (let s = 0; s < rows.length; s += 3) {
        const y = rows[s];
        if (y + span >= h) continue;
        for (let i = y * w + rows[s + 1], end = y * w + rows[s + 2], k = span * w; i < end; i++)
          if (src[i + k] > src[i]) src[i] = src[i + k];
      }
    for (let s = 0; s < rows.length; s += 3) {
      const y = rows[s];
      const first = Math.max(0, y - R) * w;
      const second = Math.max(0, Math.min(h - 1, y + R) - span + 1) * w;
      for (let x = rows[s + 1]; x < rows[s + 2]; x++) {
        const [p, q] = [src[first + x], src[second + x]];
        out[y * w + x] = p > q ? p : q;
      }
    }
    return;
  }
  const queue = new Int32Array(w);
  for (let s = 0; s < rows.length; s += 3) {
    const [y, from, to] = [rows[s], rows[s + 1], rows[s + 2]];
    const base = y * w;
    let head = 0;
    let tail = 0;
    for (let p = from; p < to + R; p++) {
      if (p < to) {
        const v = src[base + p];
        while (tail > head && src[base + queue[tail - 1]] <= v) tail--;
        queue[tail++] = p;
      }
      const c = p - R;
      if (c < from) continue;
      while (queue[head] < c - R) head++;
      out[base + c] = src[base + queue[head]];
    }
  }
}

/** A mask grown by `r` pixels every way, over the frame. */
function dilate(mask: Uint8Array, w: number, r: number, rows: Int32Array): Uint8Array {
  const h = mask.length / w;
  const across = new Uint8Array(mask.length);
  for (let s = 0; s < rows.length; s += 3) {
    const [base, from, to] = [rows[s] * w, rows[s + 1], rows[s + 2]];
    for (let x = from; x < to; x++)
      if (mask[base + x])
        for (let k = Math.max(from, x - r); k <= Math.min(to - 1, x + r); k++) across[base + k] = 1;
  }
  const out = new Uint8Array(mask.length);
  for (let s = 0; s < rows.length; s += 3) {
    const [y, from, to] = [rows[s], rows[s + 1], rows[s + 2]];
    for (let yy = Math.max(0, y - r); yy <= Math.min(h - 1, y + r); yy++)
      for (let x = from; x < to; x++) out[y * w + x] |= across[yy * w + x];
  }
  return out;
}

/**
 * The paper's light over the band: its grey closed over (2·CLOSE + 1)² pixels (the brightest grey around, then the
 * darkest of those), from band pixels only. A gradient or a shadow comes through unchanged; anything darker and
 * narrower than the window (letters, rules, a picture's rim) is lifted to the paper around it.
 */
function bandLight(L: Float32Array, band: Uint8Array, w: number, rows: Int32Array) {
  const NONE = -1e6;
  const [one, two] = [new Float32Array(L.length), new Float32Array(L.length).fill(NONE)];
  for (let j = 0; j < L.length; j++) one[j] = band[j] ? L[j] : NONE;
  slideMax(one, two, w, CLOSE, true, rows);
  slideMax(two, one, w, CLOSE, false, rows);
  // The darkest of those at band pixels, as the largest of their negatives.
  for (let j = 0; j < L.length; j++) one[j] = band[j] ? -one[j] : NONE;
  slideMax(one, two, w, CLOSE, true, rows);
  slideMax(two, one, w, CLOSE, false, rows);
  for (let j = 0; j < L.length; j++) one[j] = -one[j];
  return one;
}

/** Reads the page around an area. Null for an empty area, or one with almost no page around it. */
function around(crop: Raster, rect: PxRect): Around | null {
  const { width: W, height: H, data } = crop;
  const [cx0, cy0] = [Math.max(0, Math.round(rect.x)), Math.max(0, Math.round(rect.y))];
  const [cx1, cy1] = [Math.min(W, Math.round(rect.x + rect.w)), Math.min(H, Math.round(rect.y + rect.h))];
  if (!(cx1 > cx0 && cy1 > cy0)) return null;
  const [wx, wy] = [Math.max(0, cx0 - BAND), Math.max(0, cy0 - BAND)];
  const [ww, wh] = [Math.min(W, cx1 + BAND) - wx, Math.min(H, cy1 + BAND) - wy];
  const [x0, y0, x1, y1] = [cx0 - wx, cy0 - wy, cx1 - wx, cy1 - wy];
  const n = ww * wh;
  const rows = stretches(ww, wh, x0, y0, x1, y1);
  const rgb = new Uint8Array(n * 3);
  const L = new Float32Array(n);
  const band = new Uint8Array(n);
  const off = new Uint8Array(n);
  /** The band's pixels, listed. */
  const list = new Int32Array(n - (x1 - x0) * (y1 - y0));
  let bandCount = 0;
  for (let s = 0; s < rows.length; s += 3) {
    const y = rows[s];
    for (let x = rows[s + 1]; x < rows[s + 2]; x++) {
      const j = y * ww + x;
      const i = 4 * ((wy + y) * W + wx + x);
      rgb[3 * j] = data[i];
      rgb[3 * j + 1] = data[i + 1];
      rgb[3 * j + 2] = data[i + 2];
      L[j] = luma(data[i], data[i + 1], data[i + 2]);
      if (x < x0 || x >= x1 || y < y0 || y >= y1) {
        band[j] = 1;
        list[bandCount++] = j;
      } else if (x < x0 + 3 || x >= x1 - 3 || y < y0 + 3 || y >= y1 - 3) off[j] = 1;
    }
  }
  if (bandCount < 16) return null;
  const light = bandLight(L, band, ww, rows);
  const r = L;
  for (let j = 0; j < n; j++) if (!band[j]) r[j] = 0;
  for (const j of list) r[j] = L[j] - light[j];
  // The paper's place below its light (the closing rides on the top of the grain, so paper sits below it, with a
  // longer tail down than up) and its spread, from the band pixels that are not clearly ink.
  const hist = new Uint32Array(512);
  let counted = 0;
  for (const j of list)
    if (r[j] >= -40 && r[j] < 64) {
      hist[Math.floor((r[j] + 64) * 4)]++;
      counted++;
    }
  const quantile = (q: number) => {
    for (let b = 0, seen = 0; b < hist.length; b++)
      if ((seen += hist[b]) >= q * counted) return (b + 0.5) / 4 - 64;
    return 64;
  };
  const [low, middle, high] = [quantile(0.16), quantile(0.5), quantile(0.84)];
  const sigma = (high - low) / 2;
  // No paper's grain goes past these bounds, whatever the band holds: a band that is all picture does not widen
  // what counts as paper to take the picture in.
  const tol = Math.max(8, Math.min(20, 3.5 * (middle - low)));
  // Above the paper, more room: next to the area the closing sees half a window, sits lower, and the paper's
  // brighter grain must not be cut off there.
  const above = Math.max(16, Math.min(30, 2 * (high - low)));
  // A picture is not paper even where it is as light: it changes too fast from pixel to pixel.
  const steep = Math.max(16, Math.min(24, 6 * sigma));
  const paper = new Uint8Array(n);
  let paperCount = 0;
  for (const j of list) r[j] -= middle;
  for (const j of list) {
    if (r[j] < -tol) {
      off[j] = 1;
      continue;
    }
    // Neighbours off the band (the area, the window's edge) count as the pixel itself.
    const x = j % ww;
    const east = x + 1 < ww && band[j + 1] ? r[j + 1] : r[j];
    const west = x > 0 && band[j - 1] ? r[j - 1] : r[j];
    const south = j + ww < n && band[j + ww] ? r[j + ww] : r[j];
    const north = j >= ww && band[j - ww] ? r[j - ww] : r[j];
    const change = Math.abs(east - west) + Math.abs(south - north);
    if (r[j] <= above && change <= steep) {
      paper[j] = 1;
      paperCount++;
    }
  }
  // Samples keep two pixels away from ink (its soft edge is a shade darker) and from the area.
  const near = dilate(off, ww, 2, rows);
  const donor = new Uint8Array(n);
  for (const j of list) donor[j] = paper[j] && !near[j] ? 1 : 0;
  return {
    ww,
    wh,
    x0,
    y0,
    x1,
    y1,
    wx,
    wy,
    rows,
    rgb,
    r,
    band,
    list: list.subarray(0, bandCount),
    paper,
    donor,
    tol,
    sigma,
    bandCount,
    paperCount,
  };
}

type Profile = [Float32Array, Float32Array, Float32Array];

/**
 * The paper along one side of the area, at the band's row next to it: for each position, the paper of the band's
 * first DEPTH rows (distance `d` = 1…DEPTH from the area) over ALONG positions either side, brought to d = 1 by its
 * change in depth (measured over DEPTH_ALONG positions). Positions with too little paper are filled from their
 * neighbours along the side. The side is read ALONG positions past both its ends, where the band goes on, so that
 * its ends (the corners, which steer the whole fill) are read from both sides too. Null when the side has no paper
 * at all (the page's edge, or all ink).
 */
function profile(a: Around, len: number, at: (p: number, d: number) => number): Profile | null {
  const long = sideOf(a, len + 2 * ALONG, (p, d) => at(p - ALONG, d));
  return long && (long.map((ch) => ch.slice(ALONG, ALONG + len)) as Profile);
}
function sideOf(a: Around, len: number, at: (p: number, d: number) => number): Profile | null {
  const K = 15;
  const sums = new Float64Array(len * K);
  for (let p = 0; p < len; p++)
    for (let d = 1; d <= DEPTH; d++) {
      const j = at(p, d);
      if (j < 0 || !a.donor[j]) continue;
      // Per position: n, Σd', Σd'², q·n, q²·n, q·Σd', then per colour Σv, Σd'v, q·Σv (d' = d − 1, q = position).
      const s = p * K;
      const e = d - 1;
      sums[s] += 1;
      sums[s + 1] += e;
      sums[s + 2] += e * e;
      sums[s + 3] += p;
      sums[s + 4] += p * p;
      sums[s + 5] += p * e;
      for (let c = 0; c < 3; c++) {
        const v = a.rgb[3 * j + c];
        sums[s + 6 + 3 * c] += v;
        sums[s + 7 + 3 * c] += e * v;
        sums[s + 8 + 3 * c] += p * v;
      }
    }
  const run = new Float64Array((len + 1) * K);
  for (let p = 0; p < len; p++)
    for (let k = 0; k < K; k++) run[(p + 1) * K + k] = run[p * K + k] + sums[p * K + k];
  const out: Profile = [new Float32Array(len), new Float32Array(len), new Float32Array(len)];
  let any = false;
  /** The window sums over positions within `reach` of `p`, with q' = q − p: n, Σd', Σd'², Σq', Σq'², Σd'q'. */
  const windowOf = (p: number, reach: number) => {
    const [lo, hi] = [Math.max(0, p - reach) * K, Math.min(len, p + reach + 1) * K];
    const t = (k: number) => run[hi + k] - run[lo + k];
    const [n, sd] = [t(0), t(1)];
    return {
      t,
      n,
      sd,
      sdd: t(2),
      sq: t(3) - p * n,
      sqq: t(4) - 2 * p * t(3) + p * p * n,
      sdq: t(5) - p * sd,
      /** Per colour: Σv, Σd'v, Σq'v. */
      z: (c: number) => [t(6 + 3 * c), t(7 + 3 * c), t(8 + 3 * c) - p * t(6 + 3 * c)],
    };
  };
  for (let p = 0; p < len; p++) {
    const near = windowOf(p, ALONG);
    if (near.n < 12) {
      for (let c = 0; c < 3; c++) out[c][p] = NaN;
      continue;
    }
    any = true;
    // How the paper changes away from the side, over a long stretch of it (a plane in depth and along the side, so
    // that a change along the side where ink hides some rows does not pass for one in depth), kept only as far as
    // it stands out of what the grain alone would make of it: extrapolating grain would streak the fill.
    const wide = windowOf(p, DEPTH_ALONG);
    const { n, sd, sdd, sq, sqq, sdq } = wide;
    const det = n * (sdd * sqq - sdq * sdq) - sd * (sd * sqq - sdq * sq) + sq * (sd * sdq - sdd * sq);
    const spread = sdd / n - (sd / n) ** 2;
    // A scan's grain goes in clumps of about 4 × 4 pixels: a twentieth of the samples are independent.
    const noise = (4.5 * a.sigma) / Math.sqrt(Math.max(1e-9, n * spread));
    for (let c = 0; c < 3; c++) {
      let slope = 0;
      if (det > 1e-9 * n * sdd * sqq) {
        const [z, zd, zq] = wide.z(c);
        slope = (n * (zd * sqq - sdq * zq) - z * (sd * sqq - sdq * sq) + sq * (sd * zq - zd * sq)) / det;
        slope *= Math.max(0, 1 - ((2.5 * noise) / Math.abs(slope || 1)) ** 2);
      }
      // The paper at d = 1 along the side: a line along it through the nearby paper, less the change in depth.
      const [z, , zq] = near.z(c);
      const [w0, wq] = [z - slope * near.sd, zq - slope * near.sdq];
      // The line along the side only where the paper spreads along it (between words its slope is noise, and
      // carried to a word's far end it would streak): otherwise the plain mean.
      const den = near.n * near.sqq - near.sq * near.sq;
      const along = den / (near.n * near.n) >= (ALONG / 4) ** 2;
      out[c][p] = along ? (w0 * near.sqq - near.sq * wq) / den : w0 / near.n;
    }
  }
  if (!any) return null;
  // Gaps (ink touching the side) are bridged in a straight line; the ends keep the last value known.
  for (const ch of out) {
    let last = -1;
    for (let p = 0; p <= len; p++) {
      if (p < len && Number.isNaN(ch[p])) continue;
      for (let q = last + 1; q < p; q++)
        ch[q] =
          last < 0 ? ch[p] : p === len ? ch[last] : ch[last] + ((ch[p] - ch[last]) * (q - last)) / (p - last);
      last = p;
    }
  }
  return out;
}

/** A side made from its opposite one, leaned by how the sides beside it change between the two (null: unknown). */
function fromOpposite(opp: Profile, start: Rgb | null, end: Rgb | null): Profile {
  const [s, e] = [start ?? end ?? [0, 0, 0], end ?? start ?? [0, 0, 0]];
  const len = opp[0].length;
  return opp.map((ch, c) =>
    ch.map((v, p) => v + s[c] + ((e[c] - s[c]) * p) / Math.max(1, len - 1)),
  ) as Profile;
}
/** A side drawn straight between two values. */
function straight(len: number, start: Rgb, end: Rgb): Profile {
  return [0, 1, 2].map((c) =>
    Float32Array.from({ length: len }, (_, p) => start[c] + ((end[c] - start[c]) * p) / Math.max(1, len - 1)),
  ) as Profile;
}
const first = (p: Profile): Rgb => [p[0][0], p[1][0], p[2][0]];
const last = (p: Profile): Rgb => [p[0][p[0].length - 1], p[1][p[1].length - 1], p[2][p[2].length - 1]];
const minus = (x: Rgb, y: Rgb): Rgb => [x[0] - y[0], x[1] - y[1], x[2] - y[2]];
const mean = (x: Rgb, y: Rgb): Rgb => [(x[0] + y[0]) / 2, (x[1] + y[1]) / 2, (x[2] + y[2]) / 2];

/** The mean colour of the window's pixels picked by `mask`, or null. */
function meanOf(a: Around, mask: Uint8Array, keep?: (j: number) => boolean): Rgb | null {
  const sum = [0, 0, 0];
  let n = 0;
  // Every mask here holds band pixels only.
  for (const j of a.list) {
    if (!mask[j] || (keep && !keep(j))) continue;
    for (let c = 0; c < 3; c++) sum[c] += a.rgb[3 * j + c];
    n++;
  }
  return n ? [sum[0] / n, sum[1] / n, sum[2] / n] : null;
}

/** Black and white only, as twoTone in scan-text.ts tells it: hardly a band pixel in between. */
function twoTone(a: Around): boolean {
  let grey = 0;
  for (const j of a.list) if (a.rgb[3 * j + 1] > 16 && a.rgb[3 * j + 1] < 239) grey++;
  return grey < a.bandCount * 0.015;
}

/**
 * Ruled lines across the area along one direction (rows for `across` = false: lines entering the left side and
 * leaving the right one). A rule is a run of at most THICK positions where the strip of band beside the area is ink
 * nearly all along, found on both sides at the same place (within a pixel) and thickness. Each, with two positions
 * of soft edge either side, is given how much darker than the paper it is on each side.
 */
function crossing(
  a: Around,
  across: boolean,
  start: Profile,
  end: Profile,
): { dark: Float32Array; lines: number; on: Uint8Array } | null {
  const { ww, wh, x0, y0, x1, y1 } = a;
  const [len, from] = across ? [x1 - x0, x0] : [y1 - y0, y0];
  const [k0, k1] = across
    ? [Math.min(STRIP, y0), Math.min(STRIP, wh - y1)]
    : [Math.min(STRIP, x0), Math.min(STRIP, ww - x1)];
  if (k0 < 8 || k1 < 8) return null;
  const pixel = (p: number, k: number, side: number) =>
    across ? (side ? y1 - 1 + k : y0 - k) * ww + from + p : (from + p) * ww + (side ? x1 - 1 + k : x0 - k);
  /**
   * The runs of ruled positions on one side, as [first, last] pairs. Positions just past the area's ends count
   * too: the edge of a block of ink that only overlaps the area is not a thin rule.
   */
  const runs = (side: number, kn: number) => {
    const found: number[] = [];
    const [lo, hi] = [Math.max(-from, -THICK - 1), Math.min((across ? ww : wh) - from, len + THICK + 1)];
    for (let p = lo, open = lo - 1; p <= hi; p++) {
      let on = false;
      if (p < hi) {
        let inked = 0;
        for (let k = 1; k <= kn; k++) if (a.r[pixel(p, k, side)] < -a.tol) inked++;
        on = inked >= RULED * kn;
      }
      if (on && open < lo) open = p;
      if (!on && open >= lo) {
        // Thin, and inside the area at least in part.
        if (p - open <= THICK && p > 0 && open < len) found.push(open, p - 1);
        open = lo - 1;
      }
    }
    return found;
  };
  const [one, two] = [runs(0, k0), runs(1, k1)];
  const take = new Uint8Array(len);
  let lines = 0;
  for (let i = 0; i < one.length; i += 2)
    for (let k = 0; k < two.length; k += 2) {
      if (Math.abs(one[i] - two[k]) > 1 || Math.abs(one[i + 1] - two[k + 1]) > 1) continue;
      lines++;
      const [lo, hi] = [Math.min(one[i], two[k]) - 2, Math.max(one[i + 1], two[k + 1]) + 2];
      for (let p = Math.max(0, lo); p <= Math.min(len - 1, hi); p++) take[p] = 1;
    }
  if (!lines) return null;
  // dark: per position, 3 channels on the start side then 3 on the end side.
  const dark = new Float32Array(len * 6);
  for (let p = 0; p < len; p++) {
    if (!take[p]) continue;
    for (const [side, kn, prof] of [
      [0, k0, start],
      [1, k1, end],
    ] as const) {
      const sum = [0, 0, 0];
      for (let k = 1; k <= kn; k++) {
        const j = pixel(p, k, side);
        for (let c = 0; c < 3; c++) sum[c] += prof[c][p + 1] - a.rgb[3 * j + c];
      }
      for (let c = 0; c < 3; c++) dark[p * 6 + side * 3 + c] = Math.max(0, sum[c] / kn);
    }
  }
  return { dark, lines, on: take };
}

/**
 * Grain for the area: patches of the band's paper, taken from random places of the band (randomly flipped), each
 * less the plane that best fits it (its light, even across a shadow), blended where they overlap with weights whose
 * squares add to one so that the grain keeps its strength over the seams. Pixels a patch lacks, or the whole area
 * when the band has no paper, take Gaussian grain of the paper's strength. Added to the area in `rgba` (`W` pixels
 * wide), straight into its bytes: each pixel takes the rounding of at most four patches, a fraction of a grey level.
 */
function transplant(a: Around, random: () => number, rgba: Uint8ClampedArray, W: number) {
  const { ww, wh, x0, y0, x1, y1, donor, rgb, sigma } = a;
  const [rw, rh] = [x1 - x0, y1 - y0];
  /** The first byte of the area's row `y` in `rgba`. */
  const rowAt = (y: number) => 4 * ((a.wy + y0 + y) * W + a.wx + x0);
  // Places a patch can be taken from: wholly in the band, nine tenths paper.
  let S = 0;
  const spots: number[] = [];
  for (const size of [16, 8, 4]) {
    const step = size / 2;
    const allowed = Math.floor(0.1 * size * size);
    for (let y = 0; y + size <= wh; y += step)
      for (let x = 0; x + size <= ww; x += step) {
        if (x < x1 && x + size > x0 && y < y1 && y + size > y0) {
          x = Math.max(x, x1 - step);
          continue;
        }
        let missing = 0;
        for (let v = 0; v < size && missing <= allowed; v++)
          for (let u = 0, j = (y + v) * ww + x; u < size; u++) missing += 1 - donor[j + u];
        if (missing <= allowed) spots.push(x, y);
      }
    if (spots.length >= 32) {
      S = size;
      break;
    }
    spots.length = 0;
  }
  if (!S) {
    // No paper to copy from: what the band's spread says, though no paper grain is that strong.
    for (let y = 0; y < rh; y++)
      for (let x = 0, o = rowAt(y); x < rw; x++, o += 4)
        for (let c = 0; c < 3; c++) rgba[o + c] += normal(random) * Math.min(sigma, 6);
    return;
  }
  const O = Math.max(1, S / 8);
  const step = S - O;
  const weights = Float32Array.from({ length: S }, (_, t) =>
    t < O
      ? Math.sin(((t + 0.5) / O) * (Math.PI / 2)) ** 2
      : t >= S - O
        ? Math.sin(((S - t - 0.5) / O) * (Math.PI / 2)) ** 2
        : 1,
  );
  // The squares of the weights summed over the patches covering a pixel: the patches lie on a grid, so this is a
  // product of one sum along x and one along y.
  const cover = (len: number) => {
    const sum = new Float32Array(len);
    for (let t = -O; t < len; t += step)
      for (let k = 0; k < S; k++) if (t + k >= 0 && t + k < len) sum[t + k] += weights[k] ** 2;
    return sum.map((v) => (v > 0 ? 1 / Math.sqrt(v) : 0));
  };
  const [normX, normY] = [cover(rw), cover(rh)];
  const plane = new Float64Array(9);
  const coef = new Float64Array(9);
  const mid = (S - 1) / 2;
  for (let ty = -O; ty < rh; ty += step)
    for (let tx = -O; tx < rw; tx += step) {
      const pick = 2 * Math.floor(random() * (spots.length / 2));
      const [sx, sy] = [spots[pick], spots[pick + 1]];
      const [fx, fy] = [random() < 0.5, random() < 0.5];
      // The plane of each colour over the patch's paper: least squares in u, v about the patch's middle, on every
      // other pixel each way (a plane needs no more).
      let [n, su, sv, suu, svv, suv] = [0, 0, 0, 0, 0, 0];
      plane.fill(0);
      for (let v = 0; v < S; v += 2)
        for (let u = 0; u < S; u += 2) {
          const j = (sy + v) * ww + sx + u;
          if (!donor[j]) continue;
          const pu = u - mid;
          const pv = v - mid;
          n++;
          su += pu;
          sv += pv;
          suu += pu * pu;
          svv += pv * pv;
          suv += pu * pv;
          for (let c = 0; c < 3; c++) {
            plane[c] += rgb[3 * j + c];
            plane[3 + c] += pu * rgb[3 * j + c];
            plane[6 + c] += pv * rgb[3 * j + c];
          }
        }
      const det = n * (suu * svv - suv * suv) - su * (su * svv - suv * sv) + sv * (su * suv - suu * sv);
      // coef: per colour, the plane's level, slope along u and slope along v.
      for (let c = 0; c < 3; c++) {
        const [z, zu, zv] = [plane[c], plane[3 + c], plane[6 + c]];
        const flat = Math.abs(det) < 1e-6;
        coef[3 * c] = flat
          ? z / n
          : (z * (suu * svv - suv * suv) - su * (zu * svv - suv * zv) + sv * (zu * suv - suu * zv)) / det;
        coef[3 * c + 1] = flat
          ? 0
          : (n * (zu * svv - suv * zv) - z * (su * svv - suv * sv) + sv * (su * zv - zu * sv)) / det;
        coef[3 * c + 2] = flat
          ? 0
          : (n * (suu * zv - zu * suv) - su * (su * zv - zu * sv) + z * (su * suv - suu * sv)) / det;
      }
      for (let v = Math.max(0, -ty); v < S && ty + v < rh; v++) {
        const sv0 = fy ? S - 1 - v : v;
        const pv = sv0 - mid;
        const row = (sy + sv0) * ww + sx;
        const wv = weights[v] * normY[ty + v];
        const line = rowAt(ty + v);
        // The plane along this row of the patch.
        const [b0, b1, b2] = [coef[0] + coef[2] * pv, coef[3] + coef[5] * pv, coef[6] + coef[8] * pv];
        const [k0, k1, k2] = [coef[1], coef[4], coef[7]];
        for (let u = Math.max(0, -tx); u < S && tx + u < rw; u++) {
          const su0 = fx ? S - 1 - u : u;
          const pu = su0 - mid;
          const j = row + su0;
          const o = line + 4 * (tx + u);
          const wt = weights[u] * normX[tx + u] * wv;
          if (donor[j]) {
            rgba[o] += wt * (rgb[3 * j] - b0 - k0 * pu);
            rgba[o + 1] += wt * (rgb[3 * j + 1] - b1 - k1 * pu);
            rgba[o + 2] += wt * (rgb[3 * j + 2] - b2 - k2 * pu);
          } else for (let c = 0; c < 3; c++) rgba[o + c] += wt * normal(random) * sigma;
        }
      }
    }
}

/** A picture of `w` × `h` pixels all of one colour and alpha. */
function flat(w: number, h: number, colour: Rgb, alpha: number): Uint8ClampedArray {
  const out = new Uint8ClampedArray(w * h * 4);
  if (!out.length) return out;
  out.set([...colour, alpha]);
  for (let filled = 4; filled < out.length; filled *= 2)
    out.copyWithin(filled, 0, Math.min(filled, out.length - filled));
  return out;
}

/**
 * The area cleared to the paper under it (see the top of this file). Null for an area that is empty or outside
 * the crop.
 */
export function eraseArea({ crop, rect, seed }: EraseInput): EraseResult | null {
  const { width: W, height: H } = crop;
  const [cx0, cy0] = [Math.max(0, Math.round(rect.x)), Math.max(0, Math.round(rect.y))];
  const [cx1, cy1] = [Math.min(W, Math.round(rect.x + rect.w)), Math.min(H, Math.round(rect.y + rect.h))];
  if (!(cx1 > cx0 && cy1 > cy0)) return null;
  const a = around(crop, rect);
  if (!a) {
    // The area is (nearly) the whole crop: nothing around it to rebuild from but the crop's own paper.
    const paper = levels(crop)?.paper ?? [255, 255, 255];
    const rgba = flat(W, H, paper, 0);
    for (let y = cy0; y < cy1; y++) for (let x = cx0; x < cx1; x++) rgba[4 * (y * W + x) + 3] = 255;
    return { rgba, paperShare: 0, rules: 0 };
  }
  const { ww, wh, x0, y0, x1, y1 } = a;
  const [rw, rh] = [x1 - x0, y1 - y0];
  const paperColour = meanOf(a, a.paper) ?? meanOf(a, a.band) ?? [255, 255, 255];
  const bitonal = twoTone(a);

  // 1. The paper along the four sides, from one before the area to one past it (the corners); sides the page lacks.
  const at = (x: number, y: number) => (x >= 0 && y >= 0 && x < ww && y < wh ? y * ww + x : -1);
  let top = profile(a, rw + 2, (p, d) => at(x0 - 1 + p, y0 - d));
  let bottom = profile(a, rw + 2, (p, d) => at(x0 - 1 + p, y1 - 1 + d));
  let left = profile(a, rh + 2, (p, d) => at(x0 - d, y0 - 1 + p));
  let right = profile(a, rh + 2, (p, d) => at(x1 - 1 + d, y0 - 1 + p));
  if (!top && !bottom && !left && !right) top = straight(rw + 2, paperColour, paperColour);
  if (!top && !bottom) {
    const [l, r] = [left ?? right!, right ?? left!];
    [top, bottom] = [straight(rw + 2, first(l), first(r)), straight(rw + 2, last(l), last(r))];
  }
  if (!left && !right) {
    const [t, b] = [top ?? bottom!, bottom ?? top!];
    [left, right] = [straight(rh + 2, first(t), first(b)), straight(rh + 2, last(t), last(b))];
  }
  const down = (side: Profile | null) => (side ? minus(last(side), first(side)) : null);
  const up = (side: Profile | null) => (side ? minus(first(side), last(side)) : null);
  top ??= fromOpposite(bottom!, up(left), up(right));
  bottom ??= fromOpposite(top, down(left), down(right));
  left ??= fromOpposite(right!, up(top), up(bottom));
  right ??= fromOpposite(left, down(top), down(bottom));
  // Each corner is where two sides meet: they are made to agree there, each side bent only near its ends (an end
  // is read from one side of it alone, so it is the least sure part of a side and must not tilt all of it).
  const tl = mean(first(top), first(left));
  const tr = mean(last(top), first(right));
  const bl = mean(first(bottom), last(left));
  const br = mean(last(bottom), last(right));
  const meet = (side: Profile, s: Rgb, e: Rgb): Profile => {
    const [ds, de] = [minus(s, first(side)), minus(e, last(side))];
    const len = side[0].length;
    const reach = Math.min(2 * ALONG, len - 1) || 1;
    return side.map((ch, c) =>
      ch.map(
        (v, p) => v + ds[c] * Math.max(0, 1 - p / reach) + de[c] * Math.max(0, 1 - (len - 1 - p) / reach),
      ),
    ) as Profile;
  };
  [top, bottom, left, right] = [
    meet(top, tl, tr),
    meet(bottom, bl, br),
    meet(left, tl, bl),
    meet(right, tr, br),
  ];

  // 2. Ruled lines crossing the area.
  const rows = crossing(a, false, left, right);
  const columns = crossing(a, true, top, bottom);
  const ink = meanOf(a, a.band, (j) => a.r[j] < -a.tol) ?? [0, 0, 0];
  const half = Math.max(1, luma(...paperColour) - luma(...ink)) / 2;

  // 3. The fill: a Coons patch of the four sides, less the rules, then the grain. With u, v across the area, the
  //    patch is top + v·(bottom − top) + a + u·b, where a and b change only from row to row.
  const rgba = flat(W, H, paperColour, 0);
  const across = [0, 1, 2].map((c) => bottom[c].map((v, p) => v - top[c][p]));
  /** How much darker a rule makes a pixel, in one channel: the deeper of the rules crossing there. */
  const ruleAt = (x: number, y: number, u: number, v: number, c: number) => {
    const h = rows?.on[y] ? (1 - u) * rows.dark[y * 6 + c] + u * rows.dark[y * 6 + 3 + c] : 0;
    const k = columns?.on[x] ? (1 - v) * columns.dark[x * 6 + c] + v * columns.dark[x * 6 + 3 + c] : 0;
    return h > k ? h : k;
  };
  const columnRuled = columns?.on ?? new Uint8Array(rw);
  const us = Float32Array.from({ length: rw }, (_, x) => (x + 1) / (rw + 1));
  for (let y = 0; y < rh; y++) {
    const v = (y + 1) / (rh + 1);
    const rowRuled = rows?.on[y] === 1;
    let o = 4 * ((a.wy + y0 + y) * W + a.wx + x0);
    for (let c = 0; c < 3; c++) {
      const [T, D] = [top[c], across[c]];
      const start = left[c][y + 1] - ((1 - v) * tl[c] + v * bl[c]);
      const lean = right[c][y + 1] - ((1 - v) * tr[c] + v * br[c]) - start;
      for (let x = 0, q = o + c; x < rw; x++, q += 4) {
        const u = us[x];
        let value = T[x + 1] + v * D[x + 1] + start + u * lean;
        if (rowRuled || columnRuled[x]) value -= ruleAt(x, y, u, v, c);
        rgba[q] = value;
      }
    }
    for (let x = 0; x < rw; x++, o += 4) {
      rgba[o + 3] = 255;
      if (!bitonal) continue;
      // Black and white: paper, or ink where a rule crosses.
      const u = us[x];
      const dark =
        rowRuled || columnRuled[x]
          ? (ruleAt(x, y, u, v, 0) + ruleAt(x, y, u, v, 1) + ruleAt(x, y, u, v, 2)) / 3
          : 0;
      const colour = dark > half ? ink : paperColour;
      for (let c = 0; c < 3; c++) rgba[o + c] = colour[c];
    }
  }
  if (!bitonal) transplant(a, randomSource(seed), rgba, W);
  return { rgba, paperShare: a.paperCount / a.bandCount, rules: (rows?.lines ?? 0) + (columns?.lines ?? 0) };
}

/** What the scan looks like around an area: for the object's ScanLook (see `ScanLook` in editor-model.ts). */
export function areaLook(
  crop: Raster,
  rect: PxRect,
): { paper: Rgb; ink: Rgb; noise: number; bitonal: boolean } {
  const a = around(crop, rect);
  const whole = () => levels(crop);
  if (!a) {
    const l = whole();
    return { paper: l?.paper ?? [255, 255, 255], ink: l?.ink ?? [0, 0, 0], noise: 0, bitonal: false };
  }
  const paper = meanOf(a, a.paper) ?? whole()?.paper ?? [255, 255, 255];
  // The ink: its darkest sixth in the band (`levels` takes the fullest ink the same way).
  const inked: number[] = [];
  for (let j = 0; j < a.band.length; j++) if (a.band[j] && a.r[j] < -a.tol) inked.push(j);
  let ink: Rgb | null = null;
  if (inked.length >= 8) {
    inked.sort((p, q) => a.r[p] - a.r[q]);
    const darkest = new Uint8Array(a.band.length);
    for (const j of inked.slice(0, Math.max(8, Math.ceil(inked.length * 0.15)))) darkest[j] = 1;
    ink = meanOf(a, darkest);
  }
  // The grain as `grain` measures it: paper pixels about their four neighbours.
  const { ww, wh, donor, rgb } = a;
  const L = (j: number) => luma(rgb[3 * j], rgb[3 * j + 1], rgb[3 * j + 2]);
  let [sum, n] = [0, 0];
  for (let y = 1; y < wh - 1; y++)
    for (let x = 1; x < ww - 1; x++) {
      const j = y * ww + x;
      if (!donor[j] || !donor[j - 1] || !donor[j + 1] || !donor[j - ww] || !donor[j + ww]) continue;
      const diff = L(j) - (L(j - 1) + L(j + 1) + L(j - ww) + L(j + ww)) / 4;
      sum += diff * diff;
      n++;
    }
  return {
    paper,
    ink: ink ?? whole()?.ink ?? [0, 0, 0],
    noise: n < 50 ? 0 : Math.sqrt(sum / n / 1.25),
    bitonal: twoTone(a),
  };
}

/**
 * The picture (or other block of content) under a point, as a box to clear: null on plain paper, and null when
 * the block covers most of the page (the scan is itself one picture).
 *
 * Read on a copy at most 512 cells across: a cell holds content when it is darker than the paper's light there
 * (paperLight) on average or at its darkest pixel, or when its pixels vary like a picture's. Long thin ruled lines
 * (a table's grid, a page border) are set aside so that they do not join everything they cross; the rest is joined
 * over small gaps and its enclosed holes filled, so letters join into words, lines into a paragraph, and a framed
 * picture is one block. A click on a line of text returns its whole paragraph; on a word in a table, the cell's
 * text. A ruled frame hugging the block (a stamp's box) is taken back in.
 */
export function areaAt(img: Raster, x: number, y: number): PxRect | null {
  const { width: W, height: H, data } = img;
  if (!(x >= 0 && y >= 0 && x < W && y < H)) return null;
  const k = Math.max(1, Math.ceil(Math.max(W, H) / 512));
  const [w, h] = [Math.ceil(W / k), Math.ceil(H / k)];
  const n = w * h;
  const sum = new Float32Array(n);
  const sq = new Float32Array(n);
  const low = new Float32Array(n).fill(255);
  const cellOf = Int32Array.from({ length: W }, (_, X) => Math.floor(X / k));
  for (let Y = 0; Y < H; Y++) {
    const row = Math.floor(Y / k) * w;
    for (let X = 0, i = 4 * Y * W; X < W; X++, i += 4) {
      const v = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      const c = row + cellOf[X];
      sum[c] += v;
      sq[c] += v * v;
      if (v < low[c]) low[c] = v;
    }
  }
  const grey = new Uint8ClampedArray(n * 4);
  const spread = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const [cx, cy] = [i % w, Math.floor(i / w)];
    const count = (Math.min(W, (cx + 1) * k) - cx * k) * (Math.min(H, (cy + 1) * k) - cy * k);
    sum[i] /= count;
    spread[i] = Math.sqrt(Math.max(0, sq[i] / count - sum[i] * sum[i]));
    grey.fill(sum[i], 4 * i, 4 * i + 3);
    grey[4 * i + 3] = 255;
  }
  const light = paperLight({ data: grey, width: w, height: h }, 32);
  const content = new Uint8Array(n);
  for (let cy = 0; cy < h; cy++)
    for (let cx = 0; cx < w; cx++) {
      const i = cy * w + cx;
      let varies = spread[i];
      // Cells of one or two pixels say nothing of their own spread: their neighbours do.
      if (k < 3) {
        let [s, s2, m] = [0, 0, 0];
        for (let yy = Math.max(0, cy - 1); yy <= Math.min(h - 1, cy + 1); yy++)
          for (let xx = Math.max(0, cx - 1); xx <= Math.min(w - 1, cx + 1); xx++) {
            const v = sum[yy * w + xx];
            [s, s2, m] = [s + v, s2 + v * v, m + 1];
          }
        varies = Math.sqrt(Math.max(0, s2 / m - (s / m) ** 2));
      }
      const paper = light(cx, cy);
      if (paper - sum[i] > 40 || paper - low[i] > 60 || varies > 12) content[i] = 1;
    }
  // Ruled lines: a long run one way, at most 3 cells thick the other.
  const longer = Math.max(16, Math.round(0.15 * Math.max(w, h)));
  const runs = (across: boolean) => {
    const out = new Uint16Array(n);
    const [lines, length] = across ? [h, w] : [w, h];
    const at = (l: number, p: number) => (across ? l * w + p : p * w + l);
    for (let l = 0; l < lines; l++)
      for (let p = 0; p < length; p++) {
        if (!content[at(l, p)]) continue;
        let q = p;
        while (q + 1 < length && content[at(l, q + 1)]) q++;
        for (let t = p; t <= q; t++) out[at(l, t)] = q - p + 1;
        p = q;
      }
    return out;
  };
  const [runX, runY] = [runs(true), runs(false)];
  const ruled = new Uint8Array(n);
  const mask = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    if (!content[i]) continue;
    if ((runX[i] >= longer && runY[i] <= 3) || (runY[i] >= longer && runX[i] <= 3)) ruled[i] = 1;
    else mask[i] = 1;
  }
  const reach = Math.max(1, Math.round((0.006 * Math.max(W, H)) / k));
  const joined = grow(mask, w, h, reach);
  // Holes: what is not content and cannot be reached from the page's edge.
  const outside = new Uint8Array(n);
  const stack: number[] = [];
  const reachFrom = (i: number) => {
    if (joined[i] || outside[i]) return;
    outside[i] = 1;
    stack.push(i);
  };
  for (let cx = 0; cx < w; cx++) {
    reachFrom(cx);
    reachFrom((h - 1) * w + cx);
  }
  for (let cy = 0; cy < h; cy++) {
    reachFrom(cy * w);
    reachFrom(cy * w + w - 1);
  }
  while (stack.length) {
    const i = stack.pop()!;
    const [cx, cy] = [i % w, Math.floor(i / w)];
    if (cx > 0) reachFrom(i - 1);
    if (cx < w - 1) reachFrom(i + 1);
    if (cy > 0) reachFrom(i - w);
    if (cy < h - 1) reachFrom(i + w);
  }
  const start = Math.floor(y / k) * w + Math.floor(x / k);
  if (outside[start]) return null;
  // The block under the click.
  const seen = new Uint8Array(n);
  let [bx0, by0, bx1, by1, cells] = [w, h, -1, -1, 0];
  stack.push(start);
  seen[start] = 1;
  while (stack.length) {
    const i = stack.pop()!;
    const [cx, cy] = [i % w, Math.floor(i / w)];
    cells++;
    if (mask[i])
      [bx0, by0, bx1, by1] = [Math.min(bx0, cx), Math.min(by0, cy), Math.max(bx1, cx), Math.max(by1, cy)];
    for (let yy = Math.max(0, cy - 1); yy <= Math.min(h - 1, cy + 1); yy++)
      for (let xx = Math.max(0, cx - 1); xx <= Math.min(w - 1, cx + 1); xx++) {
        const j = yy * w + xx;
        if (seen[j] || outside[j]) continue;
        seen[j] = 1;
        stack.push(j);
      }
  }
  if (bx1 < 0) return null;
  // A frame of ruled lines hugging the block.
  const hug = reach + 3;
  const share = (fixed: number, from: number, to: number, across: boolean) => {
    let on = 0;
    for (let t = from; t <= to; t++) on += ruled[across ? fixed * w + t : t * w + fixed];
    return on / (to - from + 1);
  };
  for (let cy = by0 - 1; cy >= Math.max(0, by0 - hug); cy--) if (share(cy, bx0, bx1, true) >= 0.7) by0 = cy;
  for (let cy = by1 + 1; cy <= Math.min(h - 1, by1 + hug); cy++)
    if (share(cy, bx0, bx1, true) >= 0.7) by1 = cy;
  for (let cx = bx0 - 1; cx >= Math.max(0, bx0 - hug); cx--) if (share(cx, by0, by1, false) >= 0.7) bx0 = cx;
  for (let cx = bx1 + 1; cx <= Math.min(w - 1, bx1 + hug); cx++)
    if (share(cx, by0, by1, false) >= 0.7) bx1 = cx;
  if ((bx1 - bx0 + 1) * (by1 - by0 + 1) >= 0.75 * n || cells >= 0.75 * n) return null;
  const MARGIN = 4;
  const [px0, py0] = [Math.max(0, bx0 * k - MARGIN), Math.max(0, by0 * k - MARGIN)];
  const [px1, py1] = [Math.min(W, (bx1 + 1) * k + MARGIN), Math.min(H, (by1 + 1) * k + MARGIN)];
  return { x: px0, y: py0, w: px1 - px0, h: py1 - py0 };
}
