/** Measurements on flattened synthetic pages (test helper): paper evenness, ink contrast, colour retention. */
import type { Pixels, Point, Quad } from '../types';
import type { SynthScene } from './synth';

export const lumAt = (img: Pixels, x: number, y: number): number => {
  const xi = Math.max(0, Math.min(img.width - 1, Math.floor(x)));
  const yi = Math.max(0, Math.min(img.height - 1, Math.floor(y)));
  const p = (yi * img.width + xi) * 4;
  return 0.299 * img.data[p] + 0.587 * img.data[p + 1] + 0.114 * img.data[p + 2];
};

const rgbAt = (img: Pixels, x: number, y: number): [number, number, number] => {
  const xi = Math.max(0, Math.min(img.width - 1, Math.floor(x)));
  const yi = Math.max(0, Math.min(img.height - 1, Math.floor(y)));
  const p = (yi * img.width + xi) * 4;
  return [img.data[p], img.data[p + 1], img.data[p + 2]];
};

/** HSV saturation (0…1) and hue (degrees). */
export function hsv([r, g, b]: [number, number, number]): { s: number; h: number } {
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  const d = mx - mn;
  let h = 0;
  if (d > 0) {
    if (mx === r) h = 60 * (((g - b) / d + 6) % 6);
    else if (mx === g) h = 60 * ((b - r) / d + 2);
    else h = 60 * ((r - g) / d + 4);
  }
  return { s: mx ? d / mx : 0, h };
}

export const hueDiff = (a: number, b: number) => {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
};

const percentile = (v: number[], p: number) => {
  const s = [...v].sort((a, b) => a - b);
  return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : NaN;
};

/** Page-px → output-px scale for an output that shows exactly the page. */
function mapper(scene: SynthScene, out: Pixels) {
  const sx = out.width / scene.page.width;
  const sy = out.height / scene.page.height;
  return (p: Point) => ({ x: p.x * sx, y: p.y * sy });
}

/** Paper samples: page pixels at least `gap` px from any ink and from the page edge. */
function paperPoints(scene: SynthScene, gap = 5, step = 9): Point[] {
  const { width: W, height: H } = scene.page;
  const pts: Point[] = [];
  const margin = Math.round(Math.min(W, H) * 0.03);
  for (let y = margin; y < H - margin; y += step) {
    for (let x = margin; x < W - margin; x += step) {
      let clear = true;
      for (let j = -gap; j <= gap && clear; j++) {
        for (let i = -gap; i <= gap; i++) {
          if (scene.ink[(y + j) * W + x + i]) {
            clear = false;
            break;
          }
        }
      }
      if (clear) pts.push({ x: x + 0.5, y: y + 0.5 });
    }
  }
  return pts;
}

export interface PaperStats {
  mean: number;
  /** Spread of 60-page-px block means of the paper (p95 − p5), i.e. leftover shading. */
  spread: number;
  /** Mean R − B on paper (colour cast). */
  cast: number;
}

export function paperStats(scene: SynthScene, out: Pixels): PaperStats {
  const map = mapper(scene, out);
  const pts = paperPoints(scene);
  const blocks = new Map<string, number[]>();
  let sum = 0;
  let cast = 0;
  for (const p of pts) {
    const q = map(p);
    const l = lumAt(out, q.x, q.y);
    const [r, , b] = rgbAt(out, q.x, q.y);
    sum += l;
    cast += r - b;
    const key = `${Math.floor(p.x / 60)},${Math.floor(p.y / 60)}`;
    if (!blocks.has(key)) blocks.set(key, []);
    blocks.get(key)!.push(l);
  }
  const means = [...blocks.values()]
    .filter((v) => v.length >= 8)
    .map((v) => v.reduce((a, b) => a + b, 0) / v.length);
  return {
    mean: sum / pts.length,
    spread: percentile(means, 0.95) - percentile(means, 0.05),
    cast: cast / pts.length,
  };
}

/** Darkest output luminance in a small window around a page point (in output px). */
function minAround(out: Pixels, q: Point, r: number): number {
  let m = 255;
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) m = Math.min(m, lumAt(out, q.x + i, q.y + j));
  return m;
}

export interface InkStats {
  /** Paper luminance minus the darkest pixel across each 1 px table line (mean over samples). */
  lineContrast: number;
  /** Same for the isolated dots (mean), and the weakest dot. */
  dotContrast: number;
  weakestDot: number;
  /** Paper minus the 25th percentile of light-grey text pixels. */
  grayTextContrast: number;
}

export function inkStats(scene: SynthScene, out: Pixels): InkStats {
  const map = mapper(scene, out);
  const f = scene.features;
  const paper = paperStats(scene, out).mean;
  const r = Math.max(2, Math.round((3 * out.width) / scene.page.width));
  const lines: number[] = [];
  if (f.grid) {
    // Vertical lines halfway between two horizontal ones (cell text is centred lower down).
    for (const x of f.grid.xs)
      for (let k = 0; k + 1 < f.grid.ys.length; k++)
        lines.push(minAround(out, map({ x, y: f.grid.ys[k] + 12 }), r));
  }
  const dots = f.dots.map((d) => paper - minAround(out, map(d), r));
  const gray: number[] = [];
  if (f.grayText) {
    const { x0, y0, x1, y1 } = f.grayText;
    const W = scene.page.width;
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++)
        if (scene.ink[y * W + x]) gray.push(lumAt(out, ...xy(map({ x: x + 0.5, y: y + 0.5 }))));
  }
  return {
    lineContrast: lines.length ? paper - lines.reduce((a, b) => a + b, 0) / lines.length : NaN,
    dotContrast: dots.length ? dots.reduce((a, b) => a + b, 0) / dots.length : NaN,
    weakestDot: dots.length ? Math.min(...dots) : NaN,
    grayTextContrast: gray.length ? paper - percentile(gray, 0.25) : NaN,
  };
}

const xy = (p: Point): [number, number] => [p.x, p.y];

export interface ColorStats {
  stampSat: number;
  stampHue: number;
  sigSat: number;
  sigHue: number;
  highlightSat: number;
  highlightHue: number;
}

/** Mean saturation/hue of the stamp ring, the signature stroke and the highlighter (strongly inked pixels only). */
export function colorStats(scene: SynthScene, img: Pixels, inPage = true): ColorStats {
  const f = scene.features;
  const W = scene.page.width;
  const map = inPage ? (p: Point) => p : mapper(scene, img);
  const collect = (
    test: (x: number, y: number) => boolean,
    x0: number,
    y0: number,
    x1: number,
    y1: number,
  ) => {
    let s = 0;
    let hx = 0;
    let hy = 0;
    let n = 0;
    for (let y = Math.floor(y0); y < y1; y += 1) {
      for (let x = Math.floor(x0); x < x1; x += 1) {
        if (!test(x + 0.5, y + 0.5) || !scene.ink[y * W + x]) continue;
        const q = map({ x: x + 0.5, y: y + 0.5 });
        const c = hsv(rgbAt(img, q.x, q.y));
        s += c.s;
        hx += Math.cos((c.h * Math.PI) / 180) * c.s;
        hy += Math.sin((c.h * Math.PI) / 180) * c.s;
        n++;
      }
    }
    return { s: n ? s / n : NaN, h: ((Math.atan2(hy, hx) * 180) / Math.PI + 360) % 360 };
  };
  const st = f.stamp!;
  const stamp = collect(
    (x, y) => Math.abs(Math.hypot(x - st.cx, y - st.cy) - st.r) < 2,
    st.cx - st.r - 5,
    st.cy - st.r - 5,
    st.cx + st.r + 5,
    st.cy + st.r + 5,
  );
  const sig = f.signature!;
  const xs = sig.map((p) => p.x);
  const ys = sig.map((p) => p.y);
  const near = (x: number, y: number) => sig.some((p) => Math.abs(p.x - x) < 0.8 && Math.abs(p.y - y) < 0.8);
  const signature = collect(
    near,
    Math.min(...xs) - 2,
    Math.min(...ys) - 2,
    Math.max(...xs) + 2,
    Math.max(...ys) + 2,
  );
  const h = f.highlight!;
  // Highlighter between the glyphs: the row's paper pixels inside the marker band.
  let hs = 0;
  let hx = 0;
  let hy = 0;
  let hn = 0;
  for (let y = h.y0 + 2; y < h.y1 - 2; y++) {
    for (let x = h.x0 + 2; x < h.x1 - 2; x++) {
      const q = map({ x: x + 0.5, y: y + 0.5 });
      const c = hsv(rgbAt(img, q.x, q.y));
      if (Math.min(...rgbAt(img, q.x, q.y).slice(0, 2)) < 120) continue; // glyph pixels
      hs += c.s;
      hx += Math.cos((c.h * Math.PI) / 180) * c.s;
      hy += Math.sin((c.h * Math.PI) / 180) * c.s;
      hn++;
    }
  }
  return {
    stampSat: stamp.s,
    stampHue: stamp.h,
    sigSat: signature.s,
    sigHue: signature.h,
    highlightSat: hs / hn,
    highlightHue: ((Math.atan2(hy, hx) * 180) / Math.PI + 360) % 360,
  };
}

/** Fiducial centres found in a flattened page (dark-pixel centroid near each expected place), as output px. */
export function findMarks(scene: SynthScene, out: Pixels): { expected: Point; found: Point | null }[] {
  const map = mapper(scene, out);
  const r = Math.round((22 * out.width) / scene.page.width);
  return scene.features.marks.map((m) => {
    const e = map(m);
    let sx = 0;
    let sy = 0;
    let n = 0;
    for (let y = Math.floor(e.y - r); y <= e.y + r; y++) {
      for (let x = Math.floor(e.x - r); x <= e.x + r; x++) {
        if (x < 0 || y < 0 || x >= out.width || y >= out.height) continue;
        const w = Math.max(0, 140 - lumAt(out, x, y));
        sx += w * (x + 0.5);
        sy += w * (y + 0.5);
        n += w;
      }
    }
    return { expected: e, found: n > 0 ? { x: sx / n, y: sy / n } : null };
  });
}

/** Max corner distance between two quads as % of the image diagonal, best over the 4 cyclic shifts. */
export function cornerError(a: Quad, b: Quad, W: number, H: number): number {
  let best = Infinity;
  for (let s = 0; s < 4; s++) {
    let m = 0;
    for (let i = 0; i < 4; i++)
      m = Math.max(m, Math.hypot((a[i].x - b[(i + s) % 4].x) * W, (a[i].y - b[(i + s) % 4].y) * H));
    best = Math.min(best, m);
  }
  return (100 * best) / Math.hypot(W, H);
}

/** The part of a (normalized) quad inside the frame (Sutherland–Hodgman); may have more than 4 corners. */
export function clipToFrame(q: Quad): Point[] {
  let poly: Point[] = q.map((p) => ({ ...p }));
  const planes: [(p: Point) => number, (a: Point, b: Point) => Point][] = [
    [(p) => p.x, (a, b) => lerp(a, b, a.x / (a.x - b.x))],
    [(p) => 1 - p.x, (a, b) => lerp(a, b, (1 - a.x) / (b.x - a.x))],
    [(p) => p.y, (a, b) => lerp(a, b, a.y / (a.y - b.y))],
    [(p) => 1 - p.y, (a, b) => lerp(a, b, (1 - a.y) / (b.y - a.y))],
  ];
  for (const [inside, cut] of planes) {
    const next: Point[] = [];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i];
      const b = poly[(i + 1) % poly.length];
      const ia = inside(a) >= 0;
      const ib = inside(b) >= 0;
      if (ia) next.push(a);
      if (ia !== ib) next.push(cut(a, b));
    }
    poly = next;
  }
  // Drop near-duplicate points (a corner exactly on the frame).
  return poly.filter(
    (p, i) => Math.hypot(p.x - poly[(i + 1) % poly.length].x, p.y - poly[(i + 1) % poly.length].y) > 1e-6,
  );
}

const lerp = (a: Point, b: Point, t: number): Point => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
});
