/**
 * Seeded generator of realistic "phone photos of a document" with ground truth, for the scanner engine tests.
 * The page is drawn flat, then projected through a pinhole camera (principal point at the image centre) onto a
 * background, lit unevenly, colour-cast, blurred and noised. The detector never sees these parameters.
 */
import { homography } from '../geometry';
import type { Pixels, Point, Quad } from '../types';

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type RGB = [number, number, number];
type Blend = 'normal' | 'multiply';

/** Smooth value noise in [0, 1], tiling every `size` cells. */
function valueNoise(rand: () => number, size = 64): (x: number, y: number) => number {
  const g = new Float32Array(size * size);
  for (let i = 0; i < g.length; i++) g[i] = rand();
  return (x, y) => {
    const xf = Math.floor(x);
    const yf = Math.floor(y);
    let tx = x - xf;
    let ty = y - yf;
    tx = tx * tx * (3 - 2 * tx);
    ty = ty * ty * (3 - 2 * ty);
    const x0 = ((xf % size) + size) % size;
    const y0 = ((yf % size) + size) % size;
    const x1 = (x0 + 1) % size;
    const y1 = (y0 + 1) % size;
    const a = g[y0 * size + x0] + (g[y0 * size + x1] - g[y0 * size + x0]) * tx;
    const b = g[y1 * size + x0] + (g[y1 * size + x1] - g[y1 * size + x0]) * tx;
    return a + (b - a) * ty;
  };
}

/** Float RGB drawing surface with anti-aliased primitives and an "ink" mask (anything drawn on the paper). */
class Sheet {
  readonly rgb: Float32Array;
  readonly ink: Uint8Array;
  constructor(
    readonly w: number,
    readonly h: number,
    paper: RGB,
  ) {
    this.rgb = new Float32Array(w * h * 3);
    this.ink = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) this.rgb.set(paper, i * 3);
  }
  blend(i: number, col: RGB, a: number, mode: Blend) {
    if (a <= 0) return;
    const p = i * 3;
    for (let c = 0; c < 3; c++) {
      const v = this.rgb[p + c];
      this.rgb[p + c] = mode === 'multiply' ? v * (1 - a + (a * col[c]) / 255) : v * (1 - a) + col[c] * a;
    }
    if (a > 0.05) this.ink[i] = 1;
  }
  rect(x0: number, y0: number, x1: number, y1: number, col: RGB, alpha = 1, mode: Blend = 'normal') {
    for (let y = Math.max(0, Math.floor(y0)); y < Math.min(this.h, Math.ceil(y1)); y++) {
      const cy = Math.min(y + 1, y1) - Math.max(y, y0);
      for (let x = Math.max(0, Math.floor(x0)); x < Math.min(this.w, Math.ceil(x1)); x++) {
        const cx = Math.min(x + 1, x1) - Math.max(x, x0);
        this.blend(y * this.w + x, col, alpha * cx * cy, mode);
      }
    }
  }
  /** Shape given by a coverage function over a bounding box. */
  shape(
    bx0: number,
    by0: number,
    bx1: number,
    by1: number,
    cov: (x: number, y: number) => number,
    col: RGB,
    alpha = 1,
    mode: Blend = 'normal',
  ) {
    for (let y = Math.max(0, Math.floor(by0)); y < Math.min(this.h, Math.ceil(by1)); y++) {
      for (let x = Math.max(0, Math.floor(bx0)); x < Math.min(this.w, Math.ceil(bx1)); x++) {
        const c = cov(x + 0.5, y + 0.5);
        if (c > 0) this.blend(y * this.w + x, col, alpha * Math.min(1, c), mode);
      }
    }
  }
  disc(cx: number, cy: number, r: number, col: RGB) {
    this.shape(
      cx - r - 1,
      cy - r - 1,
      cx + r + 1,
      cy + r + 1,
      (x, y) => r + 0.5 - Math.hypot(x - cx, y - cy),
      col,
    );
  }
  ring(cx: number, cy: number, r: number, th: number, col: RGB, alpha: number, mode: Blend) {
    this.shape(
      cx - r - th,
      cy - r - th,
      cx + r + th,
      cy + r + th,
      (x, y) => th / 2 + 0.5 - Math.abs(Math.hypot(x - cx, y - cy) - r),
      col,
      alpha,
      mode,
    );
  }
  stroke(pts: Point[], width: number, col: RGB, alpha = 1, mode: Blend = 'normal') {
    let bx0 = Infinity;
    let by0 = Infinity;
    let bx1 = -Infinity;
    let by1 = -Infinity;
    for (const p of pts) {
      bx0 = Math.min(bx0, p.x);
      by0 = Math.min(by0, p.y);
      bx1 = Math.max(bx1, p.x);
      by1 = Math.max(by1, p.y);
    }
    const pad = width + 2;
    this.shape(
      bx0 - pad,
      by0 - pad,
      bx1 + pad,
      by1 + pad,
      (x, y) => {
        let d = Infinity;
        for (let i = 0; i + 1 < pts.length; i++) d = Math.min(d, segDist(x, y, pts[i], pts[i + 1]));
        return width / 2 + 0.5 - d;
      },
      col,
      alpha,
      mode,
    );
  }
  toPixels(): Pixels {
    const data = new Uint8ClampedArray(this.w * this.h * 4);
    for (let i = 0, p = 0; i < this.w * this.h; i++, p += 4) {
      data[p] = this.rgb[i * 3];
      data[p + 1] = this.rgb[i * 3 + 1];
      data[p + 2] = this.rgb[i * 3 + 2];
      data[p + 3] = 255;
    }
    return { data, width: this.w, height: this.h };
  }
}

function segDist(x: number, y: number, a: Point, b: Point): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const l2 = dx * dx + dy * dy;
  const t = l2 === 0 ? 0 : Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / l2));
  return Math.hypot(x - a.x - t * dx, y - a.y - t * dy);
}

const INK: RGB = [28, 28, 34];

/** One glyph-like shape of strokes standing on `base` (x-height `xh`); returns its advance. */
function glyph(
  s: Sheet,
  rand: () => number,
  x: number,
  base: number,
  xh: number,
  col: RGB,
  marks: boolean,
): number {
  const st = Math.max(0.8, xh * 0.14);
  const w = xh * (0.55 + rand() * 0.35);
  const k = rand();
  if (k < 0.12) {
    s.rect(x, base - xh * 1.7, x + st, base, col); // l
    return st + xh * 0.35;
  }
  if (k < 0.24 && marks) {
    s.rect(x, base - xh, x + st, base, col); // i with its dot
    s.disc(x + st / 2, base - xh - Math.max(2, xh * 0.45), Math.max(0.9, st * 0.75), col);
    return st + xh * 0.35;
  }
  if (k < 0.5) {
    s.rect(x, base - xh, x + w, base - xh + st, col); // o-like box
    s.rect(x, base - st, x + w, base, col);
    s.rect(x, base - xh, x + st, base, col);
    s.rect(x + w - st, base - xh, x + w, base, col);
  } else if (k < 0.72) {
    s.rect(x, base - xh, x + st, base, col); // n
    s.rect(x + w - st, base - xh, x + w, base, col);
    s.rect(x, base - xh, x + w, base - xh + st, col);
  } else if (k < 0.86) {
    s.rect(x, base - xh, x + st, base + xh * 0.6, col); // p
    s.rect(x, base - xh, x + w, base - xh + st, col);
    s.rect(x, base - st, x + w, base, col);
    s.rect(x + w - st, base - xh, x + w, base, col);
  } else {
    s.rect(x, base - xh, x + w, base - xh + st, col); // e
    s.rect(x, base - xh / 2, x + w, base - xh / 2 + st, col);
    s.rect(x, base - st, x + w, base, col);
    s.rect(x, base - xh, x + st, base, col);
  }
  if (marks && rand() < 0.12) {
    // Diacritic: a short slanted accent above the glyph.
    const ax = x + w / 2;
    const ay = base - xh - Math.max(2.5, xh * 0.5);
    s.stroke(
      [
        { x: ax - xh * 0.15, y: ay + xh * 0.15 },
        { x: ax + xh * 0.15, y: ay - xh * 0.15 },
      ],
      st,
      col,
    );
  }
  return w + Math.max(1.2, xh * 0.22);
}

function textRow(
  s: Sheet,
  rand: () => number,
  x0: number,
  x1: number,
  base: number,
  xh: number,
  col: RGB,
  marks = true,
) {
  let x = x0;
  while (x < x1 - xh * 3) {
    const n = 2 + Math.floor(rand() * 7);
    for (let i = 0; i < n && x < x1 - xh; i++) x += glyph(s, rand, x, base, xh, col, marks);
    x += xh * (0.6 + rand() * 0.5);
  }
}

export interface PageFeatures {
  /** Fiducial disc centres (page px). */
  marks: Point[];
  stamp?: { cx: number; cy: number; r: number };
  signature?: Point[];
  highlight?: { x0: number; y0: number; x1: number; y1: number };
  grayText?: { x0: number; y0: number; x1: number; y1: number };
  /** 1 px table lines: vertical x positions (centre) and horizontal y positions with their extent. */
  grid?: { xs: number[]; ys: number[]; x0: number; x1: number; y0: number; y1: number };
  /** Centres of i-dots in the body text (small isolated marks). */
  dots: Point[];
}

export type PageKind = 'letter' | 'receipt' | 'certificate' | 'handwritten';

export interface SynthPage {
  page: Pixels;
  ink: Uint8Array;
  features: PageFeatures;
}

function fiducials(s: Sheet, m: number): Point[] {
  const { w, h } = s;
  const marks = [
    { x: m, y: m },
    { x: w / 2, y: m },
    { x: w - m, y: m },
    { x: w - m, y: h / 2 },
    { x: w - m, y: h - m },
    { x: w / 2, y: h - m },
    { x: m, y: h - m },
    { x: m, y: h / 2 },
  ];
  for (const p of marks) s.disc(p.x, p.y, 6, INK);
  return marks;
}

export function makePage(kind: PageKind, seed: number): SynthPage {
  const rand = mulberry32(seed);
  if (kind === 'receipt') {
    const s = new Sheet(420, 1500, [242, 240, 234]);
    const faint: RGB = [105, 105, 112];
    textRow(s, rand, 120, 300, 70, 12, faint, false);
    for (let y = 130; y < 1380; y += 22) {
      if (y % 220 === 130) s.rect(30, y - 4, 390, y - 3, faint);
      else {
        textRow(s, rand, 30, 250, y, 7, faint);
        textRow(s, rand, 320, 390, y, 7, faint, false);
      }
    }
    textRow(s, rand, 30, 390, 1430, 10, faint, false);
    return { page: s.toPixels(), ink: s.ink, features: { marks: [], dots: [] } };
  }
  if (kind === 'certificate') {
    const s = new Sheet(1414, 1000, [246, 238, 214]);
    // Coloured frame with a pattern, a title, a gold seal and a photo-like block.
    s.rect(30, 30, 1384, 970, [30, 70, 150], 1);
    s.rect(50, 50, 1364, 950, [246, 238, 214], 1);
    for (let x = 60; x < 1350; x += 24) s.rect(x, 60, x + 12, 72, [190, 150, 40]);
    for (let x = 60; x < 1350; x += 24) s.rect(x, 928, x + 12, 940, [190, 150, 40]);
    textRow(s, rand, 360, 1050, 200, 34, [150, 25, 40], false);
    for (let y = 300; y < 520; y += 40) textRow(s, rand, 250, 1160, y, 12, INK);
    s.disc(1120, 760, 95, [205, 160, 40]);
    s.ring(1120, 760, 70, 6, [150, 105, 20], 1, 'normal');
    for (let y = 600; y < 860; y++) {
      for (let x = 160; x < 420; x++) {
        const t = (x - 160) / 260;
        const u = (y - 600) / 260;
        s.blend(y * s.w + x, [40 + 180 * t, 120 + 100 * u, 200 - 150 * t], 1, 'normal');
      }
    }
    s.stroke(sigPath(560, 840, 260, 40, rand), 2.5, [25, 45, 165]);
    return { page: s.toPixels(), ink: s.ink, features: { marks: [], dots: [] } };
  }

  const s = new Sheet(1000, 1414, [246, 244, 238]);
  const paperNoise = valueNoise(rand, 128);
  for (let y = 0; y < s.h; y++) {
    for (let x = 0; x < s.w; x++) {
      const n = (paperNoise(x / 3, y / 3) - 0.5) * 3;
      const p = (y * s.w + x) * 3;
      s.rgb[p] += n;
      s.rgb[p + 1] += n;
      s.rgb[p + 2] += n;
    }
  }
  const marks = fiducials(s, 45);
  const dots: Point[] = [];
  const features: PageFeatures = { marks, dots };
  if (kind === 'handwritten') {
    for (let y = 160; y < 1100; y += 42) {
      let x = 100;
      while (x < 860) {
        const len = 40 + rand() * 90;
        const pts: Point[] = [];
        for (let t = 0; t <= len; t += 1.5) {
          pts.push({ x: x + t, y: y - 7 - 7 * Math.sin(t * 0.55 + rand() * 0.2) + 3 * Math.sin(t * 0.13) });
        }
        s.stroke(pts, 1.2, [30, 40, 120]);
        x += len + 18 + rand() * 12;
      }
    }
    features.signature = sigPath(560, 1220, 300, 50, rand);
    s.stroke(features.signature, 2.2, [25, 45, 165]);
    return { page: s.toPixels(), ink: s.ink, features };
  }

  // Letter: title, body with i-dots and accents, highlight, light-gray text, small print, 1 px table, signature, stamp.
  textRow(s, rand, 90, 700, 125, 20, INK, false);
  for (let y = 190; y <= 500; y += 26) {
    const before = s.ink.slice();
    textRow(s, rand, 90, 910, y, 10, INK);
    void before;
  }
  // Isolated dots on a row of their own (an ellipsis-like line) so their survival can be measured exactly.
  for (let x = 120; x < 880; x += 38) {
    s.disc(x, 528, 1.6, INK);
    dots.push({ x, y: 528 });
  }
  features.highlight = { x0: 150, y0: 281, x1: 600, y1: 299 };
  s.rect(150, 281, 600, 299, [255, 232, 70], 0.8, 'multiply');
  features.grayText = { x0: 90, y0: 560, x1: 910, y1: 620 };
  for (let y = 575; y <= 615; y += 20) textRow(s, rand, 90, 910, y, 10, [168, 168, 168]);
  for (let y = 650; y <= 700; y += 12) textRow(s, rand, 90, 910, y, 5, INK, false);
  const xs = [120, 272, 424, 576, 728, 880];
  const ys = [740, 792, 844, 896, 948, 1000];
  for (const x of xs) s.rect(x - 0.5, 740, x + 0.5, 1000, [60, 60, 64]);
  for (const y of ys) s.rect(120, y - 0.5, 880, y + 0.5, [60, 60, 64]);
  for (let r = 0; r < 5; r++)
    for (let c = 0; c < 5; c++) textRow(s, rand, xs[c] + 10, xs[c + 1] - 10, ys[r] + 34, 7, INK, false);
  features.grid = { xs, ys, x0: 120, x1: 880, y0: 740, y1: 1000 };
  features.signature = sigPath(180, 1200, 280, 45, rand);
  s.stroke(features.signature, 2.5, [25, 45, 165]);
  features.stamp = { cx: 760, cy: 1180, r: 85 };
  s.ring(760, 1180, 85, 7, [205, 35, 45], 0.9, 'multiply');
  s.ring(760, 1180, 62, 3, [205, 35, 45], 0.9, 'multiply');
  textRow(s, rand, 90, 910, 1330, 6, INK, false);
  return { page: s.toPixels(), ink: s.ink, features };
}

function sigPath(x0: number, y0: number, w: number, h: number, rand: () => number): Point[] {
  const pts: Point[] = [];
  const ph = rand() * 3;
  for (let t = 0; t <= 1; t += 0.002) {
    pts.push({
      x: x0 + w * t + 18 * Math.sin(t * 40 + ph),
      y: y0 + h * 0.5 * Math.sin(t * 9 + ph) - 14 * Math.cos(t * 40 + ph),
    });
  }
  return pts;
}

export type Background = 'wood' | 'lightDesk' | 'grayDesk' | 'whiteDesk' | 'cloth' | 'wall';

export interface SceneSpec {
  name: string;
  /** Hard scenes are allowed a larger corner error. */
  hard?: boolean;
  /** Edge case where an honest "not sure" is acceptable: only a confident answer is checked. */
  weak?: boolean;
  /** No page in the photo at all. */
  empty?: boolean;
  /** The page runs out of the frame (detection must not crop into it). */
  fullFrame?: boolean;
  width: number;
  height: number;
  kind: PageKind;
  background: Background;
  /** Camera: in-plane turn, tilts (degrees), focal length (× image diagonal). */
  rotZ: number;
  tiltX: number;
  tiltY: number;
  focal: number;
  /** Projected page height as a fraction of the image height, and the centre offset (fraction of the size). */
  fill: number;
  offX?: number;
  offY?: number;
  clutter?: Array<'pen' | 'paper' | 'mug' | 'finger'>;
  light?: {
    gradient: number;
    shadow?: number;
    cornerShadow?: number;
    cast?: RGB;
    noise: number;
    blur: number;
    exposure?: number;
  };
  seed: number;
}

export interface SynthScene {
  spec: SceneSpec;
  photo: Pixels;
  /** Page corners 0…1 in the photo, [TL, TR, BR, BL] of the page itself (empty scenes: the whole image). */
  truth: Quad;
  page: Pixels;
  ink: Uint8Array;
  features: PageFeatures;
  /** Page px → photo px. */
  pageToPhoto: Float64Array;
}

function project(spec: SceneSpec, pw: number, ph: number): Quad {
  const { width: W, height: H } = spec;
  const f = spec.focal * Math.hypot(W, H);
  const rad = Math.PI / 180;
  const [cz, sz] = [Math.cos(spec.rotZ * rad), Math.sin(spec.rotZ * rad)];
  const [cx, sx] = [Math.cos(spec.tiltX * rad), Math.sin(spec.tiltX * rad)];
  const [cy, sy] = [Math.cos(spec.tiltY * rad), Math.sin(spec.tiltY * rad)];
  const scale = 1 / ph;
  const rot = (u: number, v: number) => {
    // Page plane point (page height = 1 unit), rotated by Rz · Rx · Ry.
    let X = (u - pw / 2) * scale;
    let Y = (v - ph / 2) * scale;
    let Z = 0;
    [X, Z] = [X * cy + Z * sy, -X * sy + Z * cy];
    [Y, Z] = [Y * cx - Z * sx, Y * sx + Z * cx];
    [X, Y] = [X * cz - Y * sz, X * sz + Y * cz];
    return [X, Y, Z];
  };
  const corners = [
    [0, 0],
    [pw, 0],
    [pw, ph],
    [0, ph],
  ].map(([u, v]) => rot(u, v));
  // Distance so the projected height is about `fill` of the image, then the requested offset.
  const D = f / (spec.fill * H);
  const tx = ((spec.offX ?? 0) * W * D) / f;
  const ty = ((spec.offY ?? 0) * H * D) / f;
  return corners.map(([X, Y, Z]) => {
    const zc = Z + D;
    return { x: (f * (X + tx)) / zc + W / 2, y: (f * (Y + ty)) / zc + H / 2 };
  }) as Quad;
}

function gauss(rand: () => number): number {
  return (rand() + rand() + rand() + rand() - 2) * 1.7320508;
}

/** Render the photo for a scene. */
export function makeScene(spec: SceneSpec): SynthScene {
  const rand = mulberry32(spec.seed * 7919 + 13);
  const { width: W, height: H } = spec;
  const { page, ink, features } = makePage(spec.kind, spec.seed);
  const quadPx = project(spec, page.width, page.height);
  const pageRect: Quad = [
    { x: 0, y: 0 },
    { x: page.width, y: 0 },
    { x: page.width, y: page.height },
    { x: 0, y: page.height },
  ];
  const pageToPhoto = homography(pageRect, quadPx);
  const photoToPage = homography(quadPx, pageRect);
  const rgb = new Float32Array(W * H * 3);
  const n1 = valueNoise(rand, 64);
  const n2 = valueNoise(rand, 64);
  const grainAngle = rand() * Math.PI;
  const ga = Math.cos(grainAngle);
  const gb = Math.sin(grainAngle);
  const unit = Math.hypot(W, H) / 2000; // scale so textures look the same at any resolution
  const cloth = rand() * 0.6 + 0.2;

  // Background.
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const p = (y * W + x) * 3;
      const X = x / unit;
      const Y = y / unit;
      let col: RGB;
      if (spec.background === 'wood') {
        const t = X * ga + Y * gb;
        const v = -X * gb + Y * ga;
        // Long streaks along t, gently wavy.
        const g = Math.sin(v * 0.09 + 5 * n1(t / 260, v / 260)) * 0.5 + 0.5;
        const k = 0.72 + 0.28 * g + (n2(X / 6, Y / 6) - 0.5) * 0.08;
        col = [100 * k, 60 * k, 33 * k];
      } else if (spec.background === 'lightDesk') {
        const k = 1 + (n1(X / 400, Y / 400) - 0.5) * 0.05 + (n2(X / 4, Y / 4) - 0.5) * 0.02;
        col = [222 * k, 216 * k, 202 * k];
      } else if (spec.background === 'grayDesk') {
        // Neutral grey laminate: no colour difference from the paper, only brightness.
        const k = 1 + (n1(X / 300, Y / 300) - 0.5) * 0.06 + (n2(X / 3, Y / 3) - 0.5) * 0.03;
        col = [200 * k, 199 * k, 197 * k];
      } else if (spec.background === 'whiteDesk') {
        // White table: almost the paper itself.
        const k = 1 + (n1(X / 300, Y / 300) - 0.5) * 0.03 + (n2(X / 3, Y / 3) - 0.5) * 0.02;
        col = [236 * k, 235 * k, 231 * k];
      } else if (spec.background === 'cloth') {
        const u = X * Math.cos(cloth) + Y * Math.sin(cloth);
        const v = -X * Math.sin(cloth) + Y * Math.cos(cloth);
        const a = Math.floor(u / 40) % 2 === 0;
        const b = Math.floor(v / 40) % 2 === 0;
        const red = ((u % 80) + 80) % 80 < 4 || ((v % 80) + 80) % 80 < 4;
        col = red ? [170, 40, 45] : a !== b ? [60, 85, 150] : a ? [35, 50, 100] : [205, 200, 186];
      } else {
        const k = 0.95 + 0.05 * (x / W) + (n1(X / 500, Y / 500) - 0.5) * 0.04;
        col = [212 * k, 207 * k, 196 * k];
      }
      rgb[p] = col[0];
      rgb[p + 1] = col[1];
      rgb[p + 2] = col[2];
    }
  }

  // Clutter, under the page.
  const blendPoly = (pts: Point[], col: RGB) => {
    const edges = pts.map((a, i) => {
      const b = pts[(i + 1) % pts.length];
      const l = Math.hypot(b.x - a.x, b.y - a.y);
      return { a, nx: -(b.y - a.y) / l, ny: (b.x - a.x) / l };
    });
    const xs = pts.map((p) => p.x);
    const ys = pts.map((p) => p.y);
    for (let y = Math.max(0, Math.floor(Math.min(...ys))); y < Math.min(H, Math.ceil(Math.max(...ys))); y++) {
      for (
        let x = Math.max(0, Math.floor(Math.min(...xs)));
        x < Math.min(W, Math.ceil(Math.max(...xs)));
        x++
      ) {
        let d = Infinity;
        for (const e of edges) d = Math.min(d, (x + 0.5 - e.a.x) * e.nx + (y + 0.5 - e.a.y) * e.ny);
        const a = Math.max(0, Math.min(1, d + 0.5));
        if (a <= 0) continue;
        const p = (y * W + x) * 3;
        for (let c = 0; c < 3; c++) rgb[p + c] = rgb[p + c] * (1 - a) + col[c] * a;
      }
    }
  };
  const rect = (cx: number, cy: number, w: number, h: number, ang: number): Point[] => {
    const c = Math.cos(ang);
    const s = Math.sin(ang);
    return [
      [-w / 2, -h / 2],
      [w / 2, -h / 2],
      [w / 2, h / 2],
      [-w / 2, h / 2],
    ].map(([u, v]) => ({ x: cx + u * c - v * s, y: cy + u * s + v * c }));
  };
  for (const item of spec.clutter ?? []) {
    if (item === 'pen') blendPoly(rect(W * 0.86, H * 0.55, 18 * unit, 520 * unit, 0.35), [30, 40, 95]);
    if (item === 'paper') blendPoly(rect(W * 0.05, H * 0.08, 700 * unit, 900 * unit, 0.5), [238, 238, 234]);
    if (item === 'mug') {
      const cx = W * 0.88;
      const cy = H * 0.12;
      const r = 150 * unit;
      const pts = Array.from({ length: 64 }, (_, i) => ({
        x: cx + r * Math.cos((i / 64) * 2 * Math.PI),
        y: cy + r * Math.sin((i / 64) * 2 * Math.PI),
      }));
      blendPoly(pts, [150, 30, 38]);
      blendPoly(
        pts.map((p) => ({ x: cx + (p.x - cx) * 0.8, y: cy + (p.y - cy) * 0.8 })),
        [60, 25, 20],
      );
    }
  }

  // Page: colour from the flat page through the inverse homography, coverage from the distance to the outline.
  if (!spec.empty) {
    const edges = quadPx.map((a, i) => {
      const b = quadPx[(i + 1) % 4];
      const l = Math.hypot(b.x - a.x, b.y - a.y);
      return { a, nx: -(b.y - a.y) / l, ny: (b.x - a.x) / l };
    });
    const pd = page.data;
    const pw = page.width;
    const ph = page.height;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        let d = Infinity;
        for (const e of edges) d = Math.min(d, (x + 0.5 - e.a.x) * e.nx + (y + 0.5 - e.a.y) * e.ny);
        // Soft drop shadow: the page lies slightly above the desk, lit from the top-left.
        if (d < 0.5) {
          let ds = Infinity;
          for (const e of edges)
            ds = Math.min(ds, (x + 0.5 - 5 * unit - e.a.x) * e.nx + (y + 0.5 - 7 * unit - e.a.y) * e.ny);
          const k = 1 - 0.35 * Math.max(0, Math.min(1, (ds + 9 * unit) / (18 * unit)));
          const p = (y * W + x) * 3;
          rgb[p] *= k;
          rgb[p + 1] *= k;
          rgb[p + 2] *= k;
        }
        const a = Math.max(0, Math.min(1, d + 0.5));
        if (a <= 0) continue;
        const w = photoToPage[6] * (x + 0.5) + photoToPage[7] * (y + 0.5) + 1;
        let u = (photoToPage[0] * (x + 0.5) + photoToPage[1] * (y + 0.5) + photoToPage[2]) / w - 0.5;
        let v = (photoToPage[3] * (x + 0.5) + photoToPage[4] * (y + 0.5) + photoToPage[5]) / w - 0.5;
        u = Math.max(0, Math.min(pw - 1.001, u));
        v = Math.max(0, Math.min(ph - 1.001, v));
        const u0 = Math.floor(u);
        const v0 = Math.floor(v);
        const au = u - u0;
        const av = v - v0;
        const q = (v0 * pw + u0) * 4;
        const p = (y * W + x) * 3;
        for (let c = 0; c < 3; c++) {
          const val =
            (pd[q + c] * (1 - au) + pd[q + 4 + c] * au) * (1 - av) +
            (pd[q + pw * 4 + c] * (1 - au) + pd[q + pw * 4 + 4 + c] * au) * av;
          rgb[p + c] = rgb[p + c] * (1 - a) + val * a;
        }
      }
    }
  }

  // Things lying on top of the page: a finger over one edge.
  for (const item of spec.clutter ?? []) {
    if (item !== 'finger') continue;
    const a = quadPx[3];
    const b = quadPx[2];
    const cx = a.x + (b.x - a.x) * 0.4;
    const cy = a.y + (b.y - a.y) * 0.4;
    blendPoly(rect(cx, cy + 60 * unit, 110 * unit, 330 * unit, 0.25), [196, 146, 118]);
  }

  // Light: exposure, gradient, a soft hand-like shadow, a shadow over a corner, colour cast, then lens blur and noise.
  const L = spec.light ?? { gradient: 0.15, noise: 2, blur: 1 };
  const ang = rand() * Math.PI * 2;
  const shadow = L.shadow
    ? { cx: W * (0.3 + rand() * 0.4), cy: H * (0.3 + rand() * 0.4), rx: W * 0.22, ry: H * 0.12, d: L.shadow }
    : null;
  const cast = L.cast ?? [1, 1, 1];
  const exposure = L.exposure ?? 1;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const t = ((x / W - 0.5) * Math.cos(ang) + (y / H - 0.5) * Math.sin(ang)) * 2;
      let k = exposure * (1 - L.gradient * (0.5 - 0.5 * t));
      if (shadow) {
        const dx = (x - shadow.cx) / shadow.rx;
        const dy = (y - shadow.cy) / shadow.ry;
        k *= 1 - shadow.d * Math.exp(-(dx * dx + dy * dy) * 1.5);
      }
      if (L.cornerShadow) {
        // Soft-edged half-plane over the top-right corner of the frame.
        const s = (x / W - y / H - 0.45) * 25;
        k *= 1 - L.cornerShadow / (1 + Math.exp(-s));
      }
      const p = (y * W + x) * 3;
      rgb[p] *= k * cast[0];
      rgb[p + 1] *= k * cast[1];
      rgb[p + 2] *= k * cast[2];
    }
  }
  if (L.blur > 0) {
    const ch = new Float32Array(W * H);
    for (let c = 0; c < 3; c++) {
      for (let i = 0; i < W * H; i++) ch[i] = rgb[i * 3 + c];
      blurChannel(ch, W, H, L.blur);
      for (let i = 0; i < W * H; i++) rgb[i * 3 + c] = ch[i];
    }
  }
  const data = new Uint8ClampedArray(W * H * 4);
  for (let i = 0; i < W * H; i++) {
    const n = L.noise;
    data[i * 4] = rgb[i * 3] + gauss(rand) * n;
    data[i * 4 + 1] = rgb[i * 3 + 1] + gauss(rand) * n;
    data[i * 4 + 2] = rgb[i * 3 + 2] + gauss(rand) * n;
    data[i * 4 + 3] = 255;
  }
  const truth = spec.empty
    ? ([
        { x: 0, y: 0 },
        { x: 1, y: 0 },
        { x: 1, y: 1 },
        { x: 0, y: 1 },
      ] as Quad)
    : (quadPx.map((p) => ({ x: p.x / W, y: p.y / H })) as Quad);
  return { spec, photo: { data, width: W, height: H }, truth, page, ink, features, pageToPhoto };
}

/** Lens-like blur: a 3-tap [1 2 1]/4 kernel repeated `passes` times on both axes. */
function blurChannel(buf: Float32Array, w: number, h: number, passes: number) {
  const tmp = new Float32Array(Math.max(w, h));
  for (let k = 0; k < passes; k++) {
    for (let y = 0; y < h; y++) {
      const o = y * w;
      for (let x = 0; x < w; x++) tmp[x] = buf[o + x];
      for (let x = 0; x < w; x++)
        buf[o + x] = (tmp[Math.max(0, x - 1)] + 2 * tmp[x] + tmp[Math.min(w - 1, x + 1)]) / 4;
    }
    for (let x = 0; x < w; x++) {
      for (let y = 0; y < h; y++) tmp[y] = buf[y * w + x];
      for (let y = 0; y < h; y++)
        buf[y * w + x] = (tmp[Math.max(0, y - 1)] + 2 * tmp[y] + tmp[Math.min(h - 1, y + 1)]) / 4;
    }
  }
}

const P = 1200;
const Q = 1600;

/** The test corpus. */
export const SCENES: SceneSpec[] = [
  {
    name: 'wood-frontal',
    width: P,
    height: Q,
    kind: 'letter',
    background: 'wood',
    rotZ: 2,
    tiltX: 4,
    tiltY: -3,
    focal: 0.62,
    fill: 0.78,
    seed: 1,
  },
  {
    name: 'rotated-25',
    width: P,
    height: Q,
    kind: 'letter',
    background: 'wood',
    rotZ: 25,
    tiltX: 8,
    tiltY: 5,
    focal: 0.62,
    fill: 0.62,
    seed: 2,
  },
  {
    name: 'perspective',
    width: P,
    height: Q,
    kind: 'letter',
    background: 'wood',
    rotZ: -4,
    tiltX: 34,
    tiltY: 8,
    focal: 0.7,
    fill: 0.72,
    offY: 0.03,
    seed: 3,
  },
  {
    name: 'corner-shadow',
    width: P,
    height: Q,
    kind: 'letter',
    background: 'wood',
    rotZ: -6,
    tiltX: 12,
    tiltY: 0,
    focal: 0.62,
    fill: 0.74,
    seed: 4,
    light: { gradient: 0.15, cornerShadow: 0.55, noise: 2, blur: 1 },
  },
  {
    name: 'yellow-lowlight',
    hard: true,
    width: P,
    height: Q,
    kind: 'letter',
    background: 'wood',
    rotZ: 5,
    tiltX: 10,
    tiltY: -6,
    focal: 0.62,
    fill: 0.74,
    seed: 5,
    light: { gradient: 0.3, shadow: 0.35, cast: [1, 0.86, 0.6], noise: 7, blur: 2, exposure: 0.62 },
  },
  {
    name: 'light-desk',
    hard: true,
    width: P,
    height: Q,
    kind: 'letter',
    background: 'lightDesk',
    rotZ: 7,
    tiltX: 14,
    tiltY: 4,
    focal: 0.62,
    fill: 0.72,
    seed: 6,
  },
  {
    name: 'clutter',
    width: Q,
    height: P,
    kind: 'letter',
    background: 'wood',
    rotZ: 84,
    tiltX: 10,
    tiltY: 6,
    focal: 0.62,
    fill: 1.0,
    offX: -0.05,
    clutter: ['pen', 'paper', 'mug'],
    seed: 7,
  },
  {
    name: 'cloth-hand-shadow',
    width: P,
    height: Q,
    kind: 'letter',
    background: 'cloth',
    rotZ: -12,
    tiltX: 16,
    tiltY: -5,
    focal: 0.62,
    fill: 0.7,
    seed: 8,
    clutter: ['finger'],
    light: { gradient: 0.2, shadow: 0.45, noise: 3, blur: 1 },
  },
  {
    name: 'gray-desk',
    hard: true,
    width: P,
    height: Q,
    kind: 'letter',
    background: 'grayDesk',
    rotZ: -9,
    tiltX: 18,
    tiltY: 7,
    focal: 0.62,
    fill: 0.7,
    seed: 17,
    light: { gradient: 0.35, shadow: 0.3, noise: 4, blur: 1 },
  },
  {
    name: 'white-on-white',
    weak: true,
    width: P,
    height: Q,
    kind: 'letter',
    background: 'whiteDesk',
    rotZ: 5,
    tiltX: 12,
    tiltY: -4,
    focal: 0.62,
    fill: 0.72,
    seed: 18,
    light: { gradient: 0.2, noise: 3, blur: 1 },
  },
  {
    name: 'blurry',
    hard: true,
    width: P,
    height: Q,
    kind: 'letter',
    background: 'wood',
    rotZ: -7,
    tiltX: 20,
    tiltY: 9,
    focal: 0.62,
    fill: 0.7,
    seed: 19,
    light: { gradient: 0.25, shadow: 0.3, noise: 5, blur: 5 },
  },
  {
    name: 'receipt',
    width: P,
    height: Q,
    kind: 'receipt',
    background: 'wood',
    rotZ: 6,
    tiltX: 10,
    tiltY: 0,
    focal: 0.62,
    fill: 0.82,
    seed: 9,
  },
  {
    name: 'certificate',
    width: Q,
    height: P,
    kind: 'certificate',
    background: 'wood',
    rotZ: -3,
    tiltX: 12,
    tiltY: 6,
    focal: 0.62,
    fill: 0.62,
    seed: 10,
  },
  {
    name: 'handwritten',
    width: P,
    height: Q,
    kind: 'handwritten',
    background: 'wood',
    rotZ: 3,
    tiltX: 8,
    tiltY: 3,
    focal: 0.62,
    fill: 0.76,
    seed: 11,
  },
  {
    name: 'beyond-frame',
    hard: true,
    width: P,
    height: Q,
    kind: 'letter',
    background: 'wood',
    rotZ: 4,
    tiltX: 6,
    tiltY: 0,
    focal: 0.62,
    fill: 0.86,
    offX: 0.18,
    seed: 12,
  },
  {
    name: 'fills-frame',
    fullFrame: true,
    width: P,
    height: Q,
    kind: 'letter',
    background: 'wood',
    rotZ: 1,
    tiltX: 3,
    tiltY: 0,
    focal: 0.62,
    fill: 1.12,
    seed: 13,
  },
  {
    name: 'empty-wood',
    empty: true,
    width: P,
    height: Q,
    kind: 'letter',
    background: 'wood',
    rotZ: 0,
    tiltX: 0,
    tiltY: 0,
    focal: 0.62,
    fill: 0.7,
    seed: 14,
  },
  {
    name: 'empty-wall',
    empty: true,
    width: P,
    height: Q,
    kind: 'letter',
    background: 'wall',
    rotZ: 0,
    tiltX: 0,
    tiltY: 0,
    focal: 0.62,
    fill: 0.7,
    seed: 15,
    light: { gradient: 0.25, noise: 3, blur: 1 },
  },
];

export const SCENE_12MP: SceneSpec = {
  name: '12mp',
  width: 3000,
  height: 4000,
  kind: 'letter',
  background: 'wood',
  rotZ: 6,
  tiltX: 14,
  tiltY: -4,
  focal: 0.62,
  fill: 0.8,
  seed: 16,
  light: { gradient: 0.2, noise: 3, blur: 2 },
};
