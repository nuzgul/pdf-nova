/**
 * Page outline detection in a photo: pooled straight-line candidates (Hough) from several edge maps, every
 * plausible quad scored against the image, the winner refined on a larger copy. See docs/scan-engine/PLAN.md.
 */
import { isConvexQuad, orderQuad, quadArea } from './geometry';
import { boxBlur, downscale, luminance, otsu, rankFilter, sampleBilinear } from './image';
import { CONFIDENT, FULL_QUAD, type DetectResult, type Pixels, type Point, type Quad } from './types';

const ANALYSE_SIDE = 512;
const REFINE_SIDE = 1024;

interface Edges {
  /** 0…1 strength of thinned edge pixels, 0 elsewhere. */
  weight: Float32Array;
  /** Normal direction of the edge, radians in [0, π). */
  theta: Float32Array;
}

interface Line {
  nx: number;
  ny: number;
  rho: number;
  frame: boolean;
  /** Visible part of the line inside the image, as parameters along its direction. */
  t0: number;
  t1: number;
  /** Prefix sums of edge support per 1 px step from t0. */
  support?: Float32Array;
}

interface Candidate {
  quad: Quad;
  score: number;
  frameSides: number;
  lines: Line[];
  /** Corners where a side has no edge just before reaching them (see `bareCorners`). */
  bare: number;
}

/** Find the page in a photo. Corners are 0…1 of the photo's width/height. */
export function detectDocument(src: Pixels): DetectResult {
  const mid = downscale(src, REFINE_SIDE);
  const small = downscale(mid, ANALYSE_SIDE);
  const W = small.width;
  const H = small.height;
  const N = W * H;
  const longSide = Math.max(W, H);

  // 1–2. Luminance with printed text removed (grey closing), chroma (desks and wood are saturated, paper is not).
  const closed = luminance(small);
  const r = Math.max(2, Math.round(longSide * 0.0175));
  rankFilter(closed, W, H, r, 'max');
  rankFilter(closed, W, H, r, 'min');
  boxBlur(closed, W, H, 1, 2);
  const chroma = new Float32Array(N);
  const d = small.data;
  for (let i = 0, p = 0; i < N; i++, p += 4) {
    const mx = Math.max(d[p], d[p + 1], d[p + 2]);
    const mn = Math.min(d[p], d[p + 1], d[p + 2]);
    chroma[i] = mx - mn;
  }
  boxBlur(chroma, W, H, 1, 2);
  // Paper score: bright and unsaturated.
  const paper = new Float32Array(N);
  for (let i = 0; i < N; i++) paper[i] = closed[i] - 1.5 * chroma[i];

  // 3. Edge evidence from three maps, pooled by taking the strongest per pixel.
  const mask = paperMask(paper, W, H);
  const maskF = new Float32Array(N);
  for (let i = 0; i < N; i++) maskF[i] = mask.data[i];
  boxBlur(maskF, W, H, 1, 2);
  const edges = pool(W, H, [
    cannyLike(closed, W, H, 1.5),
    cannyLike(chroma, W, H, 4),
    // Mask boundary, kept only where the paper score really steps (a smooth light gradient is not an edge).
    cannyLike(maskF, W, H, 0.08, paper, 3),
  ]);

  // 4. Lines.
  const lines = houghLines(edges, W, H, 26);
  for (const l of lines) l.support = supportProfile(l, edges, W, H);
  lines.push(...frameLines(W, H));

  // 5–6. Quads from two roughly parallel pairs, scored against the image.
  const cands = enumerate(lines, W, H, paper, mask.threshold);
  if (cands.length === 0) return { quad: cloneQuad(FULL_QUAD), found: false, confidence: 0 };
  cands.sort((a, b) => b.score - a.score);
  let best = cands[0];
  // Never crop into the page: a clearly plausible quad (of real borders) that contains the winner is preferred.
  // Frame borders are excluded here: they always contain the page and must win on their own evidence.
  // The larger quad must also have paper inside each of its corners: the union of a page and a second sheet
  // lying under it (sides borrowed from both) has desk there.
  const onPaper = (q: Quad) => cornersOnPaper(q, paper, W, H, mask.threshold);
  for (const c of cands) {
    if (c.score < best.score * 0.82 || c === best || c.frameSides > best.frameSides) continue;
    if (
      quadArea(c.quad) > quadArea(best.quad) * 1.05 &&
      contains(c.quad, best.quad, 2) &&
      onPaper(c.quad) >= onPaper(best.quad) &&
      c.bare <= best.bare
    )
      best = c;
  }
  // A side that stops short of its corner: the union of the page and a sheet under it (two sides borrowed from
  // the lower sheet) or a curled corner. An outline inside it whose sides do reach their corners and that scores
  // nearly as well is the page on top (round 2: the union won 0.67 to 0.66). Either way the choice is not
  // trusted: the user is asked to check the corners (a curl cannot be outlined by straight sides either).
  const unsure = best.bare > 0;
  if (unsure) {
    const top = best;
    const inner = cands.find(
      (c) =>
        c.bare === 0 &&
        c.score >= top.score * 0.97 &&
        c.frameSides <= top.frameSides &&
        contains(top.quad, c.quad, 2),
    );
    if (inner) best = inner;
  }
  // A nested rival: another outline inside or around the chosen one, clearly different (corners > 2 % of the
  // diagonal apart) and nearly as good. Two sheets on top of each other, a fold or a curl give one; an ordinary
  // page's next outline scores under 0.8 of it on the corpus. The photo does not say which is the page.
  const diag = Math.hypot(W, H);
  const chosen = best;
  const rival = cands.some(
    (c) =>
      c !== chosen &&
      c.score >= chosen.score * 0.9 &&
      cornerDistance(c.quad, chosen.quad) > 0.02 * diag &&
      (contains(chosen.quad, c.quad, 2) || contains(c.quad, chosen.quad, 2)),
  );
  let confidence = clamp01((best.score - 0.3) / 0.45) * (best.frameSides >= 2 ? 0.6 : 1);
  if (unsure || rival) confidence = Math.min(confidence, UNSURE);
  if (best.frameSides === 4 || confidence < 0.15) {
    return { quad: cloneQuad(FULL_QUAD), found: false, confidence: Math.min(confidence, 0.3) };
  }

  // 7. Sub-pixel refinement on the larger copy.
  const quadMid = refine(mid, best, W, H);
  const quad = orderQuad(quadMid.map((p) => ({ x: clamp01(p.x / mid.width), y: clamp01(p.y / mid.height) })));
  return { quad, found: true, confidence: Math.round(confidence * 1000) / 1000 };
}

/** Confidence given to an outline that must be checked: just under CONFIDENT. */
const UNSURE = CONFIDENT - 0.05;

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const cloneQuad = (q: Quad) => q.map((p) => ({ ...p })) as Quad;

/** Otsu split of the paper score, largest component, holes filled. */
function paperMask(score: Float32Array, W: number, H: number): { data: Uint8Array; threshold: number } {
  let lo = Infinity;
  let hi = -Infinity;
  for (let i = 0; i < score.length; i++) {
    lo = Math.min(lo, score[i]);
    hi = Math.max(hi, score[i]);
  }
  const threshold = otsu(score, lo, hi);
  const label = new Int32Array(W * H);
  const queue = new Int32Array(W * H);
  let bestLabel = 0;
  let bestSize = 0;
  let next = 1;
  for (let s = 0; s < W * H; s++) {
    if (label[s] || score[s] <= threshold) continue;
    let head = 0;
    let tail = 0;
    queue[tail++] = s;
    label[s] = next;
    while (head < tail) {
      const i = queue[head++];
      const x = i % W;
      const y = (i - x) / W;
      if (x > 0 && !label[i - 1] && score[i - 1] > threshold) {
        label[i - 1] = next;
        queue[tail++] = i - 1;
      }
      if (x < W - 1 && !label[i + 1] && score[i + 1] > threshold) {
        label[i + 1] = next;
        queue[tail++] = i + 1;
      }
      if (y > 0 && !label[i - W] && score[i - W] > threshold) {
        label[i - W] = next;
        queue[tail++] = i - W;
      }
      if (y < H - 1 && !label[i + W] && score[i + W] > threshold) {
        label[i + W] = next;
        queue[tail++] = i + W;
      }
    }
    if (tail > bestSize) {
      bestSize = tail;
      bestLabel = next;
    }
    next++;
  }
  // Fill holes: everything not reachable from the border through non-paper pixels is paper.
  const out = new Uint8Array(W * H);
  const outside = new Uint8Array(W * H);
  let head = 0;
  let tail = 0;
  const push = (i: number) => {
    if (!outside[i] && label[i] !== bestLabel) {
      outside[i] = 1;
      queue[tail++] = i;
    }
  };
  for (let x = 0; x < W; x++) {
    push(x);
    push((H - 1) * W + x);
  }
  for (let y = 0; y < H; y++) {
    push(y * W);
    push(y * W + W - 1);
  }
  while (head < tail) {
    const i = queue[head++];
    const x = i % W;
    const y = (i - x) / W;
    if (x > 0) push(i - 1);
    if (x < W - 1) push(i + 1);
    if (y > 0) push(i - W);
    if (y < H - 1) push(i + W);
  }
  for (let i = 0; i < W * H; i++) out[i] = outside[i] ? 0 : 1;
  return { data: out, threshold };
}

/**
 * Thin edges (Sobel, non-maximum suppression, hysteresis). Thresholds follow the gradient histogram with an
 * absolute floor. With `gate`, an edge only counts where `gate` itself has a gradient of at least `gateMin`.
 */
function cannyLike(
  map: Float32Array,
  W: number,
  H: number,
  floor: number,
  gate?: Float32Array,
  gateMin = 0,
): Edges {
  const N = W * H;
  const mag = new Float32Array(N);
  const ang = new Float32Array(N);
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      const gx =
        (map[i - W + 1] +
          2 * map[i + 1] +
          map[i + W + 1] -
          map[i - W - 1] -
          2 * map[i - 1] -
          map[i + W - 1]) /
        8;
      const gy =
        (map[i + W - 1] +
          2 * map[i + W] +
          map[i + W + 1] -
          map[i - W - 1] -
          2 * map[i - W] -
          map[i - W + 1]) /
        8;
      let m = Math.sqrt(gx * gx + gy * gy);
      if (gate) {
        const hx = (gate[i + 1] - gate[i - 1]) / 2;
        const hy = (gate[i + W] - gate[i - W]) / 2;
        if (hx * hx + hy * hy < gateMin * gateMin) m = 0;
      }
      mag[i] = m;
      // Edges under half the floor never survive, so their direction is not needed.
      if (m < floor * 0.5) continue;
      let a = Math.atan2(gy, gx);
      if (a < 0) a += Math.PI;
      if (a >= Math.PI) a -= Math.PI;
      ang[i] = a;
    }
  }
  // High threshold: 90th percentile of non-zero gradients, never under the floor.
  const hist = new Uint32Array(1024);
  let maxMag = 0;
  for (let i = 0; i < N; i++) maxMag = Math.max(maxMag, mag[i]);
  const weight = new Float32Array(N);
  if (maxMag < floor) return { weight, theta: ang };
  let count = 0;
  for (let i = 0; i < N; i++) {
    if (mag[i] > 0) {
      hist[Math.min(1023, Math.floor((mag[i] / maxMag) * 1023))]++;
      count++;
    }
  }
  let acc = 0;
  let p90 = maxMag;
  for (let b = 0; b < 1024; b++) {
    acc += hist[b];
    if (acc >= count * 0.9) {
      p90 = ((b + 1) / 1024) * maxMag;
      break;
    }
  }
  const high = Math.max(floor, p90);
  const low = high * 0.5;
  // Non-maximum suppression along the gradient direction.
  const keep = new Uint8Array(N);
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      const m = mag[i];
      if (m < low) continue;
      const a = ang[i];
      let o: number;
      if (a < Math.PI / 8 || a >= (7 * Math.PI) / 8) o = 1;
      else if (a < (3 * Math.PI) / 8) o = W + 1;
      else if (a < (5 * Math.PI) / 8) o = W;
      else o = W - 1;
      if (m >= mag[i + o] && m > mag[i - o]) keep[i] = m >= high ? 2 : 1;
    }
  }
  // Hysteresis: weak edges survive when connected to a strong one.
  const queue = new Int32Array(N);
  let tail = 0;
  for (let i = 0; i < N; i++) if (keep[i] === 2) queue[tail++] = i;
  let head = 0;
  while (head < tail) {
    const i = queue[head++];
    weight[i] = Math.min(1, mag[i] / (2 * high));
    for (const o of [-W - 1, -W, -W + 1, -1, 1, W - 1, W, W + 1]) {
      const j = i + o;
      if (j >= 0 && j < N && keep[j] === 1) {
        keep[j] = 2;
        queue[tail++] = j;
      }
    }
  }
  return { weight, theta: ang };
}

function pool(W: number, H: number, maps: Edges[]): Edges {
  const weight = new Float32Array(W * H);
  const theta = new Float32Array(W * H);
  for (const m of maps) {
    for (let i = 0; i < W * H; i++) {
      if (m.weight[i] > weight[i]) {
        weight[i] = m.weight[i];
        theta[i] = m.theta[i];
      }
    }
  }
  return { weight, theta };
}

const THETA_BINS = 360; // 0.5° per bin
const VOTE_SPREAD = 8; // ±4°

/** Hough (ρ, θ) voting near each edge's own normal, non-maximum suppression, least-squares refit. */
function houghLines(edges: Edges, W: number, H: number, maxLines: number): Line[] {
  const diag = Math.ceil(Math.hypot(W, H));
  const nRho = 2 * diag + 1;
  const acc = new Float32Array(THETA_BINS * nRho);
  const cos = new Float32Array(THETA_BINS);
  const sin = new Float32Array(THETA_BINS);
  for (let t = 0; t < THETA_BINS; t++) {
    cos[t] = Math.cos((t * Math.PI) / THETA_BINS);
    sin[t] = Math.sin((t * Math.PI) / THETA_BINS);
  }
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const w = edges.weight[i];
      if (w <= 0) continue;
      const tc = Math.round((edges.theta[i] / Math.PI) * THETA_BINS);
      for (let k = -VOTE_SPREAD; k <= VOTE_SPREAD; k++) {
        // θ wraps at π, where the same line has the opposite ρ (handled in the peak search).
        let t = tc + k;
        if (t < 0) t += THETA_BINS;
        else if (t >= THETA_BINS) t -= THETA_BINS;
        acc[t * nRho + Math.round((x + 0.5) * cos[t] + (y + 0.5) * sin[t]) + diag] += w;
      }
    }
  }
  const minVotes = Math.min(W, H) * 0.08;
  const peaks: { t: number; r: number; v: number }[] = [];
  const RT = 6;
  const RR = 6;
  for (let t = 0; t < THETA_BINS; t++) {
    for (let r = 0; r < nRho; r++) {
      const v = acc[t * nRho + r];
      if (v < minVotes) continue;
      let isMax = true;
      for (let dt = -RT; dt <= RT && isMax; dt++) {
        let tt = t + dt;
        let rr0 = r;
        if (tt < 0) {
          tt += THETA_BINS;
          rr0 = 2 * diag - r;
        } else if (tt >= THETA_BINS) {
          tt -= THETA_BINS;
          rr0 = 2 * diag - r;
        }
        for (let dr = -RR; dr <= RR; dr++) {
          const rr = rr0 + dr;
          if (rr < 0 || rr >= nRho || (dt === 0 && dr === 0)) continue;
          const u = acc[tt * nRho + rr];
          if (u > v || (u === v && (dt < 0 || (dt === 0 && dr < 0)))) {
            isMax = false;
            break;
          }
        }
      }
      if (isMax) peaks.push({ t, r, v });
    }
  }
  peaks.sort((a, b) => b.v - a.v);
  const lines: Line[] = [];
  for (const p of peaks) {
    if (lines.length >= maxLines) break;
    const theta = (p.t * Math.PI) / THETA_BINS;
    const line = refit(edges, W, H, Math.cos(theta), Math.sin(theta), p.r - diag);
    if (!line) continue;
    // Skip near-duplicates of a stronger line.
    if (
      lines.some(
        (l) =>
          Math.abs(l.nx * line.nx + l.ny * line.ny) > Math.cos((2 * Math.PI) / 180) &&
          Math.abs(l.rho - line.rho * Math.sign(l.nx * line.nx + l.ny * line.ny)) < 3,
      )
    )
      continue;
    lines.push(line);
  }
  return lines;
}

/** Least-squares line through the edge pixels within 2 px of a Hough line whose normals agree. */
function refit(edges: Edges, W: number, H: number, nx: number, ny: number, rho: number): Line | null {
  let line = makeLine(nx, ny, rho, W, H, false);
  if (!line) return null;
  for (let iter = 0; iter < 2; iter++) {
    let sw = 0;
    let sx = 0;
    let sy = 0;
    let sxx = 0;
    let syy = 0;
    let sxy = 0;
    const dx = -line.ny;
    const dy = line.nx;
    const lineTheta = Math.atan2(line.ny, line.nx);
    for (let t = line.t0; t <= line.t1; t += 1) {
      for (let k = -2; k <= 2; k++) {
        const px = line.rho * line.nx + t * dx + k * line.nx;
        const py = line.rho * line.ny + t * dy + k * line.ny;
        const x = Math.floor(px);
        const y = Math.floor(py);
        if (x < 0 || y < 0 || x >= W || y >= H) continue;
        const i = y * W + x;
        const w = edges.weight[i];
        if (w <= 0 || angleDiff(edges.theta[i], lineTheta) > 0.2) continue;
        const cx = x + 0.5;
        const cy = y + 0.5;
        sw += w;
        sx += w * cx;
        sy += w * cy;
        sxx += w * cx * cx;
        syy += w * cy * cy;
        sxy += w * cx * cy;
      }
    }
    if (sw < 10) return iter === 0 ? null : line;
    const mx = sx / sw;
    const my = sy / sw;
    const cxx = sxx / sw - mx * mx;
    const cyy = syy / sw - my * my;
    const cxy = sxy / sw - mx * my;
    // Normal = eigenvector of the smallest eigenvalue of the covariance.
    const phi = 0.5 * Math.atan2(2 * cxy, cxx - cyy); // direction of the largest spread
    const nnx = -Math.sin(phi);
    const nny = Math.cos(phi);
    const next = makeLine(nnx, nny, nnx * mx + nny * my, W, H, false);
    if (!next) return line;
    line = next;
  }
  return line;
}

/** Angle between two undirected directions (radians, 0…π/2). */
function angleDiff(a: number, b: number): number {
  let d = Math.abs(a - b) % Math.PI;
  if (d > Math.PI / 2) d = Math.PI - d;
  return d;
}

/** A line clipped to the image (Liang–Barsky); null when it misses the image. */
function makeLine(nx: number, ny: number, rho: number, W: number, H: number, frame: boolean): Line | null {
  const px = rho * nx;
  const py = rho * ny;
  const dx = -ny;
  const dy = nx;
  let t0 = -Infinity;
  let t1 = Infinity;
  const clip = (p: number, d: number, lo: number, hi: number) => {
    if (Math.abs(d) < 1e-12) return p >= lo && p <= hi;
    let a = (lo - p) / d;
    let b = (hi - p) / d;
    if (a > b) [a, b] = [b, a];
    t0 = Math.max(t0, a);
    t1 = Math.min(t1, b);
    return true;
  };
  if (!clip(px, dx, 0, W) || !clip(py, dy, 0, H) || t1 - t0 < 2) return null;
  return { nx, ny, rho, frame, t0, t1 };
}

function frameLines(W: number, H: number): Line[] {
  return [
    { nx: 0, ny: 1, rho: 0, frame: true, t0: -W, t1: 0 },
    { nx: 1, ny: 0, rho: W, frame: true, t0: 0, t1: H },
    { nx: 0, ny: 1, rho: H, frame: true, t0: -W, t1: 0 },
    { nx: 1, ny: 0, rho: 0, frame: true, t0: 0, t1: H },
  ];
}

/** Per-pixel support along a line: an edge of the same orientation within 2 px. Stored as prefix sums. */
function supportProfile(line: Line, edges: Edges, W: number, H: number): Float32Array {
  const n = Math.max(1, Math.floor(line.t1 - line.t0));
  const prefix = new Float32Array(n + 1);
  const dx = -line.ny;
  const dy = line.nx;
  const lineTheta = Math.atan2(line.ny, line.nx);
  for (let s = 0; s < n; s++) {
    const t = line.t0 + s + 0.5;
    let hit = 0;
    for (let k = -2; k <= 2 && !hit; k++) {
      const x = Math.floor(line.rho * line.nx + t * dx + k * line.nx);
      const y = Math.floor(line.rho * line.ny + t * dy + k * line.ny);
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      const i = y * W + x;
      if (edges.weight[i] >= 0.15 && angleDiff(edges.theta[i], lineTheta) < 0.21) hit = 1;
    }
    prefix[s + 1] = prefix[s] + hit;
  }
  return prefix;
}

function intersect(a: Line, b: Line): Point | null {
  const det = a.nx * b.ny - a.ny * b.nx;
  if (Math.abs(det) < 1e-9) return null;
  return { x: (a.rho * b.ny - a.ny * b.rho) / det, y: (a.nx * b.rho - a.rho * b.nx) / det };
}

/** Parameter of a point along a line's direction. */
const along = (l: Line, p: Point) => -l.ny * p.x + l.nx * p.y;

function interiorAngles(q: Quad): number[] {
  return q.map((p, i) => {
    const a = q[(i + 3) % 4];
    const b = q[(i + 1) % 4];
    const v1x = a.x - p.x;
    const v1y = a.y - p.y;
    const v2x = b.x - p.x;
    const v2y = b.y - p.y;
    const c = (v1x * v2x + v1y * v2y) / (Math.hypot(v1x, v1y) * Math.hypot(v2x, v2y));
    return (Math.acos(Math.max(-1, Math.min(1, c))) * 180) / Math.PI;
  });
}

function enumerate(
  lines: Line[],
  W: number,
  H: number,
  paper: Float32Array,
  paperThreshold: number,
): Candidate[] {
  const pairs: [number, number][] = [];
  const dir = lines.map((l) => Math.atan2(l.ny, l.nx));
  for (let i = 0; i < lines.length; i++) {
    for (let j = i + 1; j < lines.length; j++) {
      if (angleDiff(dir[i], dir[j]) < (40 * Math.PI) / 180) pairs.push([i, j]);
    }
  }
  const mx = W * 0.06;
  const my = H * 0.06;
  const imageArea = W * H;
  const out: Candidate[] = [];
  const seen = new Set<string>();
  for (let p = 0; p < pairs.length; p++) {
    for (let q = p + 1; q < pairs.length; q++) {
      const [a, b] = pairs[p];
      const [c, e] = pairs[q];
      if (a === c || a === e || b === c || b === e) continue;
      const crossAngle = angleDiff(dir[a], dir[c]);
      if (crossAngle < (45 * Math.PI) / 180) continue;
      const key = [a, b, c, e].sort((x, y) => x - y).join(',');
      if (seen.has(key)) continue;
      seen.add(key);
      const sides = [lines[a], lines[c], lines[b], lines[e]];
      const pts: Point[] = [];
      for (let k = 0; k < 4; k++) {
        const pt = intersect(sides[k], sides[(k + 1) % 4]);
        if (!pt || pt.x < -mx || pt.y < -my || pt.x > W + mx || pt.y > H + my) break;
        pts.push(pt);
      }
      if (pts.length !== 4) continue;
      // pts[k] joins sides k and k+1, so side k runs from pts[k-1] to pts[k].
      const raw = pts as Quad;
      if (!isConvexQuad(raw)) continue;
      const area = quadArea(raw);
      if (area < imageArea * 0.08) continue;
      const angles = interiorAngles(raw);
      if (angles.some((v) => v < 50 || v > 130)) continue;
      const len = [0, 1, 2, 3].map((k) =>
        Math.hypot(raw[k].x - raw[(k + 3) % 4].x, raw[k].y - raw[(k + 3) % 4].y),
      );
      if (Math.min(...len) < Math.min(W, H) * 0.1) continue;
      if (Math.max(len[0], len[2]) > 3 * Math.min(len[0], len[2])) continue;
      if (Math.max(len[1], len[3]) > 3 * Math.min(len[1], len[3])) continue;
      let score = scoreQuad(raw, sides, W, H, paper, paperThreshold, angles, area / imageArea);
      if (score <= 0) continue;
      // A page has paper inside its corners; a quad with sides borrowed from a second sheet does not.
      // One doubtful corner is allowed (a corner in shadow, or on a desk as light as the paper).
      const corners = cornersOnPaper(raw, paper, W, H, paperThreshold);
      if (corners <= 2) score *= 0.7 + (0.3 * corners) / 4;
      const bare = bareCorners(raw, sides, W, H);
      out.push({
        quad: orderQuad(raw),
        score,
        frameSides: sides.filter((s) => s.frame).length,
        lines: sides,
        bare,
      });
    }
  }
  return out;
}

/**
 * Evidence for each side: real lines need edge support along the side and a paper-like inside against the
 * outside; a side on the frame border needs paper along it (the page runs out of the photo there).
 */
function scoreQuad(
  raw: Quad,
  sides: Line[],
  W: number,
  H: number,
  paper: Float32Array,
  paperThreshold: number,
  angles: number[],
  areaFrac: number,
): number {
  const cx = (raw[0].x + raw[1].x + raw[2].x + raw[3].x) / 4;
  const cy = (raw[0].y + raw[1].y + raw[2].y + raw[3].y) / 4;
  const ev: number[] = [];
  for (let k = 0; k < 4; k++) {
    const line = sides[k];
    const a = raw[(k + 3) % 4];
    const b = raw[k];
    const L = Math.hypot(b.x - a.x, b.y - a.y);
    // Inward normal.
    let inx = line.nx;
    let iny = line.ny;
    const mxp = (a.x + b.x) / 2;
    const myp = (a.y + b.y) / 2;
    if ((cx - mxp) * inx + (cy - myp) * iny < 0) {
      inx = -inx;
      iny = -iny;
    }
    const samples = 24;
    const inset = 4;
    let paperHits = 0;
    let inFrame = 0;
    const diffs: number[] = [];
    for (let s = 0; s < samples; s++) {
      const f = 0.08 + (0.84 * (s + 0.5)) / samples;
      const px = a.x + (b.x - a.x) * f;
      const py = a.y + (b.y - a.y) * f;
      const ix = px + inx * inset;
      const iy = py + iny * inset;
      const ox = px - inx * inset;
      const oy = py - iny * inset;
      if (ix < 0 || iy < 0 || ix > W || iy > H) continue;
      inFrame++;
      const vin = sampleBilinear(paper, W, H, ix, iy);
      if (vin > paperThreshold) paperHits++;
      if (ox >= 0 && oy >= 0 && ox <= W && oy <= H) diffs.push(vin - sampleBilinear(paper, W, H, ox, oy));
    }
    if (line.frame) {
      ev.push(inFrame ? (0.7 * paperHits) / inFrame : 0);
      continue;
    }
    // Edge coverage over the visible part of the side.
    const ta = along(line, a);
    const tb = along(line, b);
    const lo = Math.max(Math.min(ta, tb), line.t0);
    const hi = Math.min(Math.max(ta, tb), line.t1);
    if (hi - lo < 0.7 * L) return 0;
    const sup = line.support!;
    const i0 = Math.max(0, Math.min(sup.length - 1, Math.round(lo - line.t0)));
    const i1 = Math.max(0, Math.min(sup.length - 1, Math.round(hi - line.t0)));
    const coverage = i1 > i0 ? (sup[i1] - sup[i0]) / (i1 - i0) : 0;
    diffs.sort((u, v) => u - v);
    const median = diffs.length ? diffs[diffs.length >> 1] : 0;
    const contrast = Math.max(0, Math.min(1, median / 40));
    ev.push(coverage * (0.6 + 0.4 * contrast));
  }
  const minE = Math.min(...ev);
  const meanE = (ev[0] + ev[1] + ev[2] + ev[3]) / 4;
  const dev = angles.reduce((s, v) => s + Math.abs(90 - v), 0) / 4;
  return (0.55 * minE + 0.45 * meanE) * (0.8 + 0.2 * Math.sqrt(areaFrac)) * (1 - (0.3 * dev) / 40);
}

/**
 * Corners with paper just inside them (a small patch 6–10 % of the way to the centre, past a rounded or
 * dog-eared tip); a corner outside the photo counts as paper (the page runs out of the frame there).
 */
function cornersOnPaper(q: Quad, paper: Float32Array, W: number, H: number, threshold: number): number {
  const cx = (q[0].x + q[1].x + q[2].x + q[3].x) / 4;
  const cy = (q[0].y + q[1].y + q[2].y + q[3].y) / 4;
  let n = 0;
  for (const p of q) {
    if (p.x < 0 || p.y < 0 || p.x > W || p.y > H) {
      n++;
      continue;
    }
    let hits = 0;
    for (const f of [0.06, 0.08, 0.1]) {
      const v = sampleBilinear(paper, W, H, p.x + (cx - p.x) * f, p.y + (cy - p.y) * f);
      if (v > threshold) hits++;
    }
    if (hits >= 2) n++;
  }
  return n;
}

/**
 * Corners that a side does not reach: along each real side, the stretch 5–20 % of its length away from the corner
 * must carry edge support (a page's border runs up to its corner; a rounded or dog-eared tip only takes the last
 * few per cent). The union of a page and a sheet under it has two corners where one side ends in desk.
 */
function bareCorners(raw: Quad, sides: Line[], W: number, H: number): number {
  let bare = 0;
  for (let k = 0; k < 4; k++) {
    const p = raw[k];
    if (p.x < 0 || p.y < 0 || p.x > W || p.y > H) continue;
    // Side k ends at corner k (from corner k-1); side k+1 starts there (towards corner k+1).
    const ends: [Line, Point][] = [
      [sides[k], raw[(k + 3) % 4]],
      [sides[(k + 1) % 4], raw[(k + 1) % 4]],
    ];
    for (const [line, other] of ends) {
      if (line.frame || !line.support) continue;
      const t0 = along(line, p);
      const t1 = along(line, other);
      const a = t0 + (t1 - t0) * 0.05;
      const b = t0 + (t1 - t0) * 0.2;
      const lo = Math.max(line.t0, Math.min(a, b));
      const hi = Math.min(line.t1, Math.max(a, b));
      const sup = line.support;
      const i0 = Math.max(0, Math.min(sup.length - 1, Math.round(lo - line.t0)));
      const i1 = Math.max(0, Math.min(sup.length - 1, Math.round(hi - line.t0)));
      if (i1 <= i0 || (sup[i1] - sup[i0]) / (i1 - i0) < 0.3) {
        bare++;
        break;
      }
    }
  }
  return bare;
}

/** Largest distance between corresponding corners of two ordered quads. */
function cornerDistance(a: Quad, b: Quad): number {
  return Math.max(...a.map((p, i) => Math.hypot(p.x - b[i].x, p.y - b[i].y)));
}

function contains(outer: Quad, inner: Quad, tol: number): boolean {
  return inner.every((p) => {
    for (let k = 0; k < 4; k++) {
      const a = outer[k];
      const b = outer[(k + 1) % 4];
      const c = (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x);
      if (c < -tol * Math.hypot(b.x - a.x, b.y - a.y)) return false;
    }
    return true;
  });
}

/**
 * Re-fit each real side on the larger copy: the strongest step of the paper score across the side at many
 * points, then a robust line fit; frame sides stay on the frame.
 */
function refine(mid: Pixels, cand: Candidate, W: number, H: number): Quad {
  const sx = mid.width / W;
  const sy = mid.height / H;
  const MW = mid.width;
  const MH = mid.height;
  const d = mid.data;
  const score = (x: number, y: number) => {
    // Bilinear sample of the paper score (luminance minus 1.5 × chroma) on the larger copy.
    let fx = x - 0.5;
    let fy = y - 0.5;
    fx = fx < 0 ? 0 : fx > MW - 1 ? MW - 1 : fx;
    fy = fy < 0 ? 0 : fy > MH - 1 ? MH - 1 : fy;
    const x0 = Math.floor(fx);
    const y0 = Math.floor(fy);
    const x1 = Math.min(MW - 1, x0 + 1);
    const y1 = Math.min(MH - 1, y0 + 1);
    const ax = fx - x0;
    const ay = fy - y0;
    const at = (xx: number, yy: number) => {
      const p = (yy * MW + xx) * 4;
      const r = d[p];
      const g = d[p + 1];
      const b = d[p + 2];
      return 0.299 * r + 0.587 * g + 0.114 * b - 1.5 * (Math.max(r, g, b) - Math.min(r, g, b));
    };
    return (
      (at(x0, y0) * (1 - ax) + at(x1, y0) * ax) * (1 - ay) + (at(x0, y1) * (1 - ax) + at(x1, y1) * ax) * ay
    );
  };
  // Coarse corners on the larger copy, in side order (corner k joins side k and side k+1).
  const sides = cand.lines;
  const coarse: Point[] = [];
  for (let k = 0; k < 4; k++) {
    const p = intersect(sides[k], sides[(k + 1) % 4])!;
    coarse.push({ x: p.x * sx, y: p.y * sy });
  }
  const fitted: (Line | null)[] = sides.map((side, k) => {
    if (side.frame) return null;
    const a = coarse[(k + 3) % 4];
    const b = coarse[k];
    const L = Math.hypot(b.x - a.x, b.y - a.y);
    let nx = -(b.y - a.y) / L;
    let ny = (b.x - a.x) / L;
    const cx = (coarse[0].x + coarse[1].x + coarse[2].x + coarse[3].x) / 4;
    const cy = (coarse[0].y + coarse[1].y + coarse[2].y + coarse[3].y) / 4;
    if ((cx - a.x) * nx + (cy - a.y) * ny < 0) {
      nx = -nx;
      ny = -ny;
    }
    const R = 8;
    const pts: { x: number; y: number; s: number }[] = [];
    const n = Math.max(8, Math.min(80, Math.floor(L / 6)));
    const prof = new Float32Array(4 * R + 1);
    for (let s = 0; s < n; s++) {
      const f = 0.06 + (0.88 * (s + 0.5)) / n;
      const px = a.x + (b.x - a.x) * f;
      const py = a.y + (b.y - a.y) * f;
      if (px < 1 || py < 1 || px > MW - 1 || py > MH - 1) continue;
      for (let j = 0; j <= 4 * R; j++) {
        const o = j / 2 - R;
        prof[j] = score(px + nx * o, py + ny * o);
      }
      // Strongest rise towards the inside (paper is the brighter, plainer side).
      let bestJ = -1;
      let bestV = 0;
      for (let j = 1; j < 4 * R; j++) {
        const v = prof[j + 1] - prof[j - 1];
        if (v > bestV) {
          bestV = v;
          bestJ = j;
        }
      }
      if (bestJ < 2 || bestJ > 4 * R - 2) continue;
      const vm = prof[bestJ] - prof[bestJ - 2];
      const vp = prof[bestJ + 2] - prof[bestJ];
      const den = vm - 2 * bestV + vp;
      const sub = den < 0 ? (0.5 * (vm - vp)) / den : 0;
      const o = (bestJ + Math.max(-0.5, Math.min(0.5, sub))) / 2 - R;
      pts.push({ x: px + nx * o, y: py + ny * o, s: bestV });
    }
    if (pts.length < 6) return null;
    // Drop weak steps (text, shadows), then fit and trim outliers twice.
    const strengths = pts.map((p) => p.s).sort((u, v) => u - v);
    const med = strengths[strengths.length >> 1];
    let use = pts.filter((p) => p.s >= med * 0.35);
    let fit: Line | null = null;
    for (let iter = 0; iter < 3 && use.length >= 6; iter++) {
      fit = fitLine(use, MW, MH);
      if (!fit) return null;
      const l = fit;
      const res = use.map((p) => Math.abs(p.x * l.nx + p.y * l.ny - l.rho));
      const sorted = [...res].sort((u, v) => u - v);
      const tol = Math.max(0.75, 2.5 * sorted[sorted.length >> 1]);
      use = use.filter((_, i) => res[i] <= tol);
    }
    return fit;
  });
  const coarseMid: Line[] = sides.map((l, k) => {
    // Frame lines scale to the larger copy's frame.
    if (l.frame) return { ...l, rho: l.nx ? l.rho * sx : l.rho * sy };
    const a = coarse[(k + 3) % 4];
    const b = coarse[k];
    const L = Math.hypot(b.x - a.x, b.y - a.y);
    const nx = -(b.y - a.y) / L;
    const ny = (b.x - a.x) / L;
    return { nx, ny, rho: nx * a.x + ny * a.y, frame: false, t0: 0, t1: 0 };
  });
  const final = fitted.map((f, k) => f ?? coarseMid[k]);
  const diag = Math.hypot(MW, MH);
  const corners: Point[] = [];
  for (let k = 0; k < 4; k++) {
    const p = intersect(final[k], final[(k + 1) % 4]);
    // A refined corner far from the coarse one means the fit locked onto something else.
    corners.push(p && Math.hypot(p.x - coarse[k].x, p.y - coarse[k].y) < diag * 0.02 ? p : coarse[k]);
  }
  return corners as Quad;
}

function fitLine(pts: { x: number; y: number }[], W: number, H: number): Line | null {
  let mx = 0;
  let my = 0;
  for (const p of pts) {
    mx += p.x;
    my += p.y;
  }
  mx /= pts.length;
  my /= pts.length;
  let cxx = 0;
  let cyy = 0;
  let cxy = 0;
  for (const p of pts) {
    cxx += (p.x - mx) ** 2;
    cyy += (p.y - my) ** 2;
    cxy += (p.x - mx) * (p.y - my);
  }
  const phi = 0.5 * Math.atan2(2 * cxy, cxx - cyy);
  const nx = -Math.sin(phi);
  const ny = Math.cos(phi);
  return { nx, ny, rho: nx * mx + ny * my, frame: false, t0: 0, t1: Math.max(W, H) };
}
