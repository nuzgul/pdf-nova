import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { areaAt, areaLook, eraseArea, type EraseResult } from './scan-erase';
import { encodePng, gaussian, normal, randomSource, type PxRect, type Raster, type Rgb } from './scan-look';

// ---------------------------------------------------------------------------
// Synthetic scans: paper (tint × light + grain), then ink and pictures drawn over it, all as numbers.
// ---------------------------------------------------------------------------

interface Page {
  w: number;
  h: number;
  /** RGB, 3 values per pixel. */
  rgb: Float32Array;
  /** The light falling on each pixel (1 = full). */
  light: Float32Array;
  tint: Rgb;
}

function page(
  w: number,
  h: number,
  o: {
    tint?: Rgb;
    light?: (x: number, y: number) => number;
    noise?: number;
    blur?: number;
    seed?: number;
  } = {},
): Page {
  const tint = o.tint ?? [236, 236, 236];
  const light = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) light[y * w + x] = o.light ? o.light(x, y) : 1;
  const random = randomSource(o.seed ?? 1);
  let grain: Float32Array<ArrayBufferLike> = Float32Array.from({ length: w * h }, () => normal(random));
  // A scan's grain is not white noise: blurred, neighbours go together (as a JPEG's do).
  if (o.blur) {
    grain = gaussian(grain, w, h, o.blur);
    const sd = Math.sqrt(grain.reduce((s, v) => s + v * v, 0) / grain.length);
    grain = grain.map((v) => v / sd);
  }
  const rgb = new Float32Array(w * h * 3);
  for (let i = 0; i < w * h; i++)
    for (let c = 0; c < 3; c++) rgb[i * 3 + c] = (tint[c] + grain[i] * (o.noise ?? 0)) * light[i];
  return { w, h, rgb, light, tint };
}

const clone = (p: Page): Page => ({ ...p, rgb: p.rgb.slice() });

/** Ink in a rectangle, in the light of the page. */
function box(p: Page, x: number, y: number, w: number, h: number, ink: Rgb) {
  for (let yy = Math.max(0, y); yy < Math.min(p.h, y + h); yy++)
    for (let xx = Math.max(0, x); xx < Math.min(p.w, x + w); xx++)
      for (let c = 0; c < 3; c++) p.rgb[(yy * p.w + xx) * 3 + c] = ink[c] * p.light[yy * p.w + xx];
}

/** A line of "words" (dashes of ink) from x0 to x1. */
function words(p: Page, x0: number, x1: number, y: number, h: number, ink: Rgb, seed = 3) {
  const random = randomSource(seed);
  for (let x = x0; x < x1;) {
    const len = 20 + Math.floor(random() * 50);
    box(p, x, y, Math.min(len, x1 - x), h, ink);
    x += len + 10 + Math.floor(random() * 6);
  }
}

/** A photo: shades and texture, with a dark frame. */
function photo(p: Page, x: number, y: number, w: number, h: number, seed = 5, frame = 4) {
  const random = randomSource(seed);
  for (let yy = Math.max(0, y); yy < Math.min(p.h, y + h); yy++)
    for (let xx = Math.max(0, x); xx < Math.min(p.w, x + w); xx++) {
      const edge = xx - x < frame || x + w - 1 - xx < frame || yy - y < frame || y + h - 1 - yy < frame;
      const v = edge
        ? 25
        : 120 +
          60 * Math.sin(xx / 7) * Math.cos(yy / 11) +
          40 * Math.sin((xx + yy) / 23) +
          15 * normal(random);
      const i = yy * p.w + xx;
      p.rgb.set([v * p.light[i], v * 0.9 * p.light[i], v * 0.7 * p.light[i]], i * 3);
    }
}

function raster(p: Page): Raster {
  const data = new Uint8ClampedArray(p.w * p.h * 4);
  for (let i = 0; i < p.w * p.h; i++) {
    for (let c = 0; c < 3; c++) data[i * 4 + c] = Math.round(p.rgb[i * 3 + c]);
    data[i * 4 + 3] = 255;
  }
  return { data, width: p.w, height: p.h };
}

const lum = (d: ArrayLike<number>, i: number) => 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];

// ---------------------------------------------------------------------------
// Measures
// ---------------------------------------------------------------------------

/** Mean grey of `img` (raster or result) over a rectangle. */
function meanIn(d: ArrayLike<number>, w: number, r: PxRect): number {
  let s = 0;
  for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) s += lum(d, 4 * (y * w + x));
  return s / (r.w * r.h);
}

/**
 * The step at the area's border: for every 32-pixel stretch of each side, the mean of the 4 filled rows inside it
 * less the mean of the 4 rows of real page just outside it. Sides at the crop's edge are skipped.
 */
function borderSteps(img: Raster, out: EraseResult, r: PxRect): number[] {
  const { width: w, height: h } = img;
  const steps: number[] = [];
  const S = 32;
  for (let x = r.x; x + S <= r.x + r.w; x += S) {
    if (r.y >= 4)
      steps.push(
        meanIn(out.rgba, w, { x, y: r.y, w: S, h: 4 }) - meanIn(img.data, w, { x, y: r.y - 4, w: S, h: 4 }),
      );
    if (r.y + r.h + 4 <= h)
      steps.push(
        meanIn(out.rgba, w, { x, y: r.y + r.h - 4, w: S, h: 4 }) -
          meanIn(img.data, w, { x, y: r.y + r.h, w: S, h: 4 }),
      );
  }
  for (let y = r.y; y + S <= r.y + r.h; y += S) {
    if (r.x >= 4)
      steps.push(
        meanIn(out.rgba, w, { x: r.x, y, w: 4, h: S }) - meanIn(img.data, w, { x: r.x - 4, y, w: 4, h: S }),
      );
    if (r.x + r.w + 4 <= w)
      steps.push(
        meanIn(out.rgba, w, { x: r.x + r.w - 4, y, w: 4, h: S }) -
          meanIn(img.data, w, { x: r.x + r.w, y, w: 4, h: S }),
      );
  }
  return steps;
}

/**
 * The fill against the page it should have rebuilt, without its grain: the mean error of each 16 × 16 block of the
 * area. Pass the true page's own pixels instead of a fill and it says how far the grain alone takes such blocks.
 */
function blockErrors(rgba: ArrayLike<number>, truth: Page, r: PxRect): number[] {
  const errors: number[] = [];
  const B = 16;
  for (let y = r.y; y + B <= r.y + r.h; y += B)
    for (let x = r.x; x + B <= r.x + r.w; x += B) {
      let [got, want] = [0, 0];
      for (let yy = y; yy < y + B; yy++)
        for (let xx = x; xx < x + B; xx++) {
          const i = yy * truth.w + xx;
          got += lum(rgba, 4 * i);
          want += lum(
            truth.tint.map((v) => v * truth.light[i]),
            0,
          );
        }
      errors.push((got - want) / (B * B));
    }
  return errors;
}

/**
 * The light rebuilt inside the area: the fill's worst 16-pixel block against the page's, and the worst the page's
 * own grain makes of the same blocks. The fill may be off by its grain, as the page is, plus half a grain.
 */
function lightInside(out: EraseResult, truth: Page, r: PxRect, noise: number) {
  const fill = maxAbs(blockErrors(out.rgba, truth, r));
  const own = maxAbs(blockErrors(raster(truth).data, truth, r));
  return { fill: round(fill), own: round(own), ok: fill <= own + noise / 2 };
}

/**
 * The grain of the fill (or the page) in a rectangle of flat paper: its sigma and its correlation at a lag. With
 * `fine`, the grain less its local mean over (2·fine + 1)² pixels: the texture alone, without slower changes.
 */
function grainStats(d: ArrayLike<number>, w: number, r: PxRect, fine = 0) {
  let v: number[] = [];
  for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) v.push(lum(d, 4 * (y * w + x)));
  if (fine)
    v = v.map((value, i) => {
      const [x, y] = [i % r.w, Math.floor(i / r.w)];
      let [s, n] = [0, 0];
      for (let yy = Math.max(0, y - fine); yy <= Math.min(r.h - 1, y + fine); yy++)
        for (let xx = Math.max(0, x - fine); xx <= Math.min(r.w - 1, x + fine); xx++)
          [s, n] = [s + v[yy * r.w + xx], n + 1];
      return value - s / n;
    });
  const m = v.reduce((s, x) => s + x, 0) / v.length;
  const sd = Math.sqrt(v.reduce((s, x) => s + (x - m) ** 2, 0) / v.length);
  const corr = (dx: number, dy: number) => {
    let [s, n] = [0, 0];
    for (let y = 0; y + dy < r.h; y++)
      for (let x = 0; x + dx < r.w; x++) {
        s += (v[y * r.w + x] - m) * (v[(y + dy) * r.w + x + dx] - m);
        n++;
      }
    return s / n / (sd * sd);
  };
  return { sd, rx: corr(1, 0), ry: corr(0, 1), corr };
}

const maxAbs = (values: number[]) => Math.max(...values.map(Math.abs));
const round = (v: number, k = 100) => Math.round(v * k) / k;

// ---------------------------------------------------------------------------
// What a person can look at, and the numbers behind the tests (vitest hides console.log)
// ---------------------------------------------------------------------------

const OUT = path.resolve(__dirname, '../../../tests/fixtures/scan-erase/out');
const numbers: Record<string, unknown> = {};
const pictures: Promise<void>[] = [];

/** The crop and the crop with the fill laid over it, side by side. */
function save(name: string, img: Raster, out: EraseResult) {
  const { width: w, height: h } = img;
  const both = new Uint8ClampedArray(w * 2 * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = 4 * (y * w + x);
      both.set(img.data.subarray(i, i + 4), 4 * (y * 2 * w + x));
      both.set(
        out.rgba[i + 3] ? out.rgba.subarray(i, i + 4) : img.data.subarray(i, i + 4),
        4 * (y * 2 * w + w + x),
      );
    }
  pictures.push(
    encodePng(both, 2 * w, h).then((png) => {
      mkdirSync(OUT, { recursive: true });
      writeFileSync(path.join(OUT, `${name}.png`), png);
    }),
  );
}

afterAll(async () => {
  await Promise.all(pictures);
  mkdirSync(OUT, { recursive: true });
  writeFileSync(path.join(OUT, '.gitignore'), '*\n');
  writeFileSync(path.join(OUT, 'numbers.json'), JSON.stringify(numbers, null, 2));
});

// ---------------------------------------------------------------------------

describe('eraseArea', () => {
  it('carries uneven light in from all four sides: no step at the border, the light right inside', () => {
    const noise = 3;
    // Light falling off diagonally, and a soft shadow crossing the area (40 % darker, over about 30 px).
    const light = (x: number, y: number) =>
      (1 - 0.25 * (x / 400) - 0.15 * (y / 400)) * (1 - 0.4 / (1 + Math.exp(-(x - 210) / 8)));
    const truth = page(400, 400, { light, noise, blur: 1, seed: 11 });
    const scan = clone(truth);
    photo(scan, 125, 125, 150, 150);
    const img = raster(scan);
    const rect = { x: 120, y: 120, w: 160, h: 160 };
    const out = eraseArea({ crop: img, rect, seed: 1 })!;
    save('light-shadow', img, out);
    const steps = borderSteps(img, out, rect);
    const inside = lightInside(out, truth, rect, noise);
    numbers.light = { sigma: noise, stepMax: round(maxAbs(steps)), blocks: inside };
    expect(maxAbs(steps)).toBeLessThanOrEqual(noise);
    expect(inside.ok).toBe(true);
    expect(out.paperShare).toBeGreaterThan(0.95);
    // Outside the area: transparent, in the paper's colour.
    expect(out.rgba[3]).toBe(0);
    expect(out.rgba[0]).toBeGreaterThan(150);
  });

  it('does not smear ink at the border into the area', () => {
    const noise = 3;
    const truth = page(360, 300, { noise, blur: 1, seed: 12, light: (x) => 1 - 0.2 * (x / 360) });
    const rect = { x: 100, y: 80, w: 160, h: 140 };
    const scan = clone(truth);
    // Text above and below that touches or crosses the border, a word beside it, and the object inside.
    words(scan, 60, 300, 70, 12, [40, 40, 40]);
    words(scan, 60, 300, 214, 12, [40, 40, 40], 4);
    box(scan, 262, 140, 30, 12, [40, 40, 40]);
    box(scan, 70, 150, 32, 12, [40, 40, 40]);
    photo(scan, 110, 100, 140, 100);
    // The truth is the page without what lies inside the area; the words outside it stay.
    const keep = clone(truth);
    const img = raster(scan);
    const out = eraseArea({ crop: img, rect, seed: 2 })!;
    save('text-around', img, out);
    // Streaks would be rows or columns of the fill darker than the paper: their means against the truth.
    const rowsOff: number[] = [];
    for (let y = rect.y + 14; y < rect.y + rect.h - 14; y++) {
      let [got, want] = [0, 0];
      for (let x = rect.x; x < rect.x + rect.w; x++) {
        got += lum(out.rgba, 4 * (y * 360 + x));
        want += lum(
          keep.tint.map((v) => v * keep.light[y * 360 + x]),
          0,
        );
      }
      rowsOff.push((got - want) / rect.w);
    }
    const colsOff: number[] = [];
    for (let x = rect.x + 2; x < rect.x + rect.w - 32; x++) {
      let [got, want] = [0, 0];
      for (let y = rect.y + 14; y < rect.y + rect.h - 14; y++) {
        got += lum(out.rgba, 4 * (y * 360 + x));
        want += lum(
          keep.tint.map((v) => v * keep.light[y * 360 + x]),
          0,
        );
      }
      colsOff.push((got - want) / (rect.h - 28));
    }
    let darkest = 255;
    for (let y = rect.y; y < rect.y + rect.h; y++)
      for (let x = rect.x; x < rect.x + rect.w; x++)
        darkest = Math.min(
          darkest,
          lum(out.rgba, 4 * (y * 360 + x)) -
            lum(
              keep.tint.map((v) => v * keep.light[y * 360 + x]),
              0,
            ),
        );
    const inside = lightInside(out, keep, rect, noise);
    numbers.bleed = {
      rowMax: round(maxAbs(rowsOff)),
      columnMax: round(maxAbs(colsOff)),
      darkestBelowPaper: round(-darkest),
      blocks: inside,
      paperShare: round(out.paperShare),
    };
    expect(maxAbs(rowsOff)).toBeLessThanOrEqual(noise);
    expect(maxAbs(colsOff)).toBeLessThanOrEqual(noise);
    expect(inside.ok).toBe(true);
    // No pixel as dark as ink: the darkest is grain (5 sigma), not a streak of text.
    expect(-darkest).toBeLessThan(6 * noise);
  });

  it('carries ruled lines that cross the area, stops the ones that do not, and drops the picture with its frame', () => {
    const noise = 2;
    const truth = page(420, 380, { noise, blur: 1, seed: 13, tint: [240, 238, 232] });
    // A table: two rows and one column of rules crossing the area, of their own darkness and thickness.
    box(truth, 0, 150, 420, 2, [70, 70, 70]);
    box(truth, 0, 240, 420, 3, [110, 110, 120]);
    box(truth, 210, 0, 2, 380, [60, 60, 60]);
    const rect = { x: 110, y: 110, w: 200, h: 180 };
    const scan = clone(truth);
    // A rule that enters from the left and stops inside, and a framed photo.
    box(scan, 20, 200, 150, 2, [70, 70, 70]);
    photo(scan, 230, 160, 70, 70);
    const img = raster(scan);
    const out = eraseArea({ crop: img, rect, seed: 3 })!;
    save('table-rules', img, out);
    /** Mean grey along a row (or column) of the area, the fill's and the truth's. */
    const along = (row: number | null, col: number | null, d: ArrayLike<number>, w: number) => {
      let s = 0;
      const [a, b] = row !== null ? [rect.x + 12, rect.x + rect.w - 12] : [rect.y + 12, rect.y + rect.h - 12];
      for (let t = a; t < b; t++) s += lum(d, 4 * (row !== null ? row * w + t : t * w + col!));
      return s / (b - a);
    };
    const t = raster(truth);
    const ruleRows = [150, 151, 240, 241, 242];
    const ruleError = maxAbs(
      ruleRows.map((y) => along(y, null, out.rgba, 420) - along(y, null, t.data, 420)),
    );
    const columnError = maxAbs(
      [210, 211].map((x) => along(null, x, out.rgba, 420) - along(null, x, t.data, 420)),
    );
    // Thickness: the rows of the fill clearly darker than its paper, between 140 and 160 and between 230 and 250.
    const paperRow = along(170, null, out.rgba, 420);
    const thick = (a: number, b: number) => {
      let n = 0;
      for (let y = a; y < b; y++) if (paperRow - along(y, null, out.rgba, 420) > 30) n++;
      return n;
    };
    // The rule that stops, and the photo's frame: paper inside the area.
    const stopped = along(200, null, out.rgba, 420) - along(200, null, t.data, 420);
    const frameRows = [160, 161, 162, 163, 226, 227, 228, 229].map(
      (y) =>
        meanIn(out.rgba, 420, { x: 232, y, w: 66, h: 1 }) - meanIn(t.data, 420, { x: 232, y, w: 66, h: 1 }),
    );
    numbers.rules = {
      carried: out.rules,
      ruleRowError: round(ruleError),
      ruleColumnError: round(columnError),
      thickness: [thick(140, 160), thick(230, 250)],
      stoppedRule: round(stopped),
      frameRowsMax: round(maxAbs(frameRows)),
    };
    expect(out.rules).toBe(3);
    expect(ruleError).toBeLessThanOrEqual(8);
    expect(columnError).toBeLessThanOrEqual(8);
    expect(thick(140, 160)).toBe(2);
    expect(thick(230, 250)).toBe(3);
    expect(Math.abs(stopped)).toBeLessThanOrEqual(noise);
    expect(maxAbs(frameRows)).toBeLessThanOrEqual(2 * noise);
  });

  it("grains the paper with the page's own grain: same strength, same texture, no repeating pattern", () => {
    const noise = 4;
    const truth = page(360, 360, { noise, blur: 1.2, seed: 14 });
    const rect = { x: 80, y: 80, w: 200, h: 200 };
    const scan = clone(truth);
    photo(scan, 85, 85, 190, 190);
    const img = raster(scan);
    const out = eraseArea({ crop: img, rect, seed: 4 })!;
    save('grain', img, out);
    const inner = { x: 90, y: 90, w: 180, h: 180 };
    const got = grainStats(out.rgba, 360, inner);
    const want = grainStats(raster(truth).data, 360, inner);
    // Repetition: the texture's correlation at every longer lag stays as low as the page's (slower changes, the
    // light carried in, are measured apart: the 16-pixel blocks against the page).
    const [gotFine, wantFine] = [
      grainStats(out.rgba, 360, inner, 6),
      grainStats(raster(truth).data, 360, inner, 6),
    ];
    let [echo, echoLag, pageEcho] = [0, 0, 0];
    for (let lag = 4; lag <= 40; lag++) {
      const e = Math.max(Math.abs(gotFine.corr(lag, 0)), Math.abs(gotFine.corr(0, lag)));
      if (e > echo) [echo, echoLag] = [e, lag];
      pageEcho = Math.max(pageEcho, Math.abs(wantFine.corr(lag, 0)), Math.abs(wantFine.corr(0, lag)));
    }
    const blocks = lightInside(out, truth, rect, noise);
    numbers.grain = {
      sigmaPage: round(want.sd),
      sigmaFill: round(got.sd),
      ratio: round(got.sd / want.sd),
      fineRatio: round(gotFine.sd / wantFine.sd),
      corrPage: [round(want.rx), round(want.ry)],
      corrFill: [round(got.rx), round(got.ry)],
      echoMax: round(echo),
      echoLag,
      pageEchoMax: round(pageEcho),
      blocks,
    };
    expect(got.sd / want.sd).toBeGreaterThan(0.75);
    expect(got.sd / want.sd).toBeLessThan(1.25);
    expect(gotFine.sd / wantFine.sd).toBeGreaterThan(0.75);
    expect(gotFine.sd / wantFine.sd).toBeLessThan(1.25);
    // The page's grain is correlated (white noise would be about 0); the fill's is too.
    expect(want.rx).toBeGreaterThan(0.5);
    expect(Math.abs(got.rx - want.rx)).toBeLessThan(0.15);
    expect(Math.abs(got.ry - want.ry)).toBeLessThan(0.15);
    expect(echo).toBeLessThan(pageEcho + 0.06);
    expect(blocks.ok).toBe(true);
  });

  it("keeps the paper's tint, channel by channel", () => {
    const tint: Rgb = [242, 230, 198];
    const truth = page(300, 260, { tint, noise: 3, blur: 1, seed: 15 });
    const rect = { x: 90, y: 70, w: 120, h: 120 };
    const scan = clone(truth);
    photo(scan, 95, 75, 110, 110);
    const img = raster(scan);
    const out = eraseArea({ crop: img, rect, seed: 5 })!;
    save('tint', img, out);
    const channel = (d: ArrayLike<number>, c: number) => {
      let s = 0;
      for (let y = rect.y; y < rect.y + rect.h; y++)
        for (let x = rect.x; x < rect.x + rect.w; x++) s += d[4 * (y * 300 + x) + c];
      return s / (rect.w * rect.h);
    };
    const off = [0, 1, 2].map((c) => channel(out.rgba, c) - tint[c]);
    numbers.tint = { want: tint, off: off.map((v) => round(v)) };
    for (const v of off) expect(Math.abs(v)).toBeLessThan(1.5);
  });

  it('gives a black-and-white scan a black-and-white fill, its rules in black', () => {
    const p = page(300, 240, { tint: [255, 255, 255] });
    words(p, 20, 280, 40, 10, [0, 0, 0]);
    box(p, 0, 120, 300, 3, [0, 0, 0]);
    const rect = { x: 80, y: 70, w: 140, h: 110 };
    // A logo inside: a solid disk.
    for (let y = 80; y < 170; y++)
      for (let x = 100; x < 200; x++)
        if ((x - 150) ** 2 + (y - 125) ** 2 < 40 ** 2) box(p, x, y, 1, 1, [0, 0, 0]);
    const img = raster(p);
    const out = eraseArea({ crop: img, rect, seed: 6 })!;
    save('bitonal', img, out);
    let [greys, black, misplaced] = [0, 0, 0];
    for (let y = rect.y; y < rect.y + rect.h; y++)
      for (let x = rect.x; x < rect.x + rect.w; x++) {
        const v = out.rgba[4 * (y * 300 + x)];
        if (v !== 0 && v !== 255) greys++;
        if (v === 0) black++;
        if ((v === 0) !== (y >= 120 && y < 123)) misplaced++;
      }
    numbers.bitonal = { greys, black, misplaced, look: areaLook(img, rect) };
    expect(greys).toBe(0);
    expect(black).toBe(3 * rect.w);
    expect(misplaced).toBe(0);
    expect(areaLook(img, rect).bitonal).toBe(true);
  });

  it('says when it cannot know: an area inside a photo has little paper around it', () => {
    const truth = page(400, 400, { noise: 3, seed: 16 });
    const scan = clone(truth);
    photo(scan, 40, 40, 320, 320);
    const img = raster(scan);
    const inside = eraseArea({ crop: img, rect: { x: 150, y: 150, w: 100, h: 100 }, seed: 7 });
    const onPaper = page(300, 260, { noise: 3, seed: 17 });
    words(onPaper, 40, 260, 60, 12, [40, 40, 40]);
    words(onPaper, 40, 260, 200, 12, [40, 40, 40], 8);
    photo(onPaper, 100, 100, 100, 70);
    const plain = eraseArea({ crop: raster(onPaper), rect: { x: 96, y: 96, w: 108, h: 78 }, seed: 7 });
    numbers.honest = { insidePhoto: round(inside!.paperShare), besideText: round(plain!.paperShare) };
    expect(inside).not.toBeNull();
    expect(inside!.paperShare).toBeLessThan(0.3);
    expect(plain!.paperShare).toBeGreaterThan(0.8);
  });

  it("fills an area at the page's edge from the sides that exist", () => {
    const noise = 3;
    const light = (x: number, y: number) => 1 - 0.3 * (x / 300) - 0.2 * (y / 300);
    const truth = page(300, 300, { light, noise, blur: 1, seed: 18 });
    const scan = clone(truth);
    photo(scan, 0, 0, 110, 90);
    photo(scan, 200, 150, 100, 100, 9);
    const img = raster(scan);
    const corner = { x: 0, y: 0, w: 116, h: 96 };
    const side = { x: 196, y: 146, w: 104, h: 108 };
    const a = eraseArea({ crop: img, rect: corner, seed: 8 })!;
    const b = eraseArea({ crop: img, rect: side, seed: 8 })!;
    save('page-edge', img, a);
    const result = {
      cornerSteps: round(maxAbs(borderSteps(img, a, corner))),
      cornerBlocks: lightInside(a, truth, corner, noise),
      sideSteps: round(maxAbs(borderSteps(img, b, side))),
      sideBlocks: lightInside(b, truth, side, noise),
    };
    numbers.edge = result;
    expect(result.cornerSteps).toBeLessThanOrEqual(noise);
    expect(result.sideSteps).toBeLessThanOrEqual(noise);
    expect(result.cornerBlocks.ok).toBe(true);
    expect(result.sideBlocks.ok).toBe(true);
  });

  it('gives the same pixels for the same input, never reads outside the crop, and ignores empty areas', () => {
    const p = page(120, 100, { noise: 3, seed: 19 });
    photo(p, 30, 30, 50, 40);
    const img = raster(p);
    const rect = { x: 28, y: 28, w: 54, h: 44 };
    const a = eraseArea({ crop: img, rect, seed: 9 })!;
    const b = eraseArea({ crop: img, rect, seed: 9 })!;
    const c = eraseArea({ crop: img, rect, seed: 10 })!;
    expect(Buffer.from(a.rgba).equals(Buffer.from(b.rgba))).toBe(true);
    expect(Buffer.from(a.rgba).equals(Buffer.from(c.rgba))).toBe(false);
    // Every read of the pixels is checked.
    const guarded = new Proxy(img.data, {
      get(target, key) {
        if (typeof key === 'string' && /^-?\d+$/.test(key)) {
          const i = Number(key);
          if (i < 0 || i >= target.length) throw new Error(`read outside the crop: ${i}`);
          return target[i];
        }
        const v = Reflect.get(target, key, target);
        return typeof v === 'function' ? v.bind(target) : v;
      },
    });
    const crop = { ...img, data: guarded };
    for (const r of [rect, { x: 0, y: 0, w: 30, h: 20 }, { x: 90, y: 70, w: 30, h: 30 }])
      expect(() => eraseArea({ crop, rect: r, seed: 1 })).not.toThrow();
    expect(() => areaLook(crop, rect)).not.toThrow();
    expect(eraseArea({ crop: img, rect: { x: 10, y: 10, w: 0, h: 5 }, seed: 1 })).toBeNull();
    expect(eraseArea({ crop: img, rect: { x: 200, y: 10, w: 20, h: 5 }, seed: 1 })).toBeNull();
    // An area that is the whole crop: still a fill, said to be a guess.
    const all = eraseArea({ crop: img, rect: { x: 0, y: 0, w: 120, h: 100 }, seed: 1 })!;
    expect(all.paperShare).toBe(0);
    expect(all.rgba[3]).toBe(255);
  });

  // Timing benches run on request (as edit-perf.test.ts): `SCAN_ERASE_PERF=1 npx vitest run src/lib/pdf/scan-erase.test.ts`.
  // A fixed limit in milliseconds fails on a loaded machine without the code being any slower.
  it.skipIf(!process.env.SCAN_ERASE_PERF)('clears a 1000 × 1000 area with a 48 px band quickly', () => {
    const truth = page(1096, 1096, {
      noise: 3,
      blur: 1,
      seed: 20,
      light: (x, y) => 1 - 0.2 * ((x + y) / 2192),
    });
    const scan = clone(truth);
    photo(scan, 60, 60, 976, 976);
    words(scan, 48, 1040, 20, 12, [40, 40, 40]);
    const img = raster(scan);
    const rect = { x: 48, y: 48, w: 1000, h: 1000 };
    eraseArea({ crop: img, rect, seed: 1 });
    // The fastest of a few runs: the time the work takes, not the time other programs held the processor.
    const times: number[] = [];
    let out: EraseResult | null = null;
    for (let k = 0; k < 7; k++) {
      const t0 = performance.now();
      out = eraseArea({ crop: img, rect, seed: 1 });
      times.push(performance.now() - t0);
    }
    times.sort((x, y) => x - y);
    numbers.speed = {
      ms: times.map((t) => round(t, 1)),
      fastest: round(times[0], 1),
      median: round(times[3], 1),
    };
    expect(out).not.toBeNull();
    expect(times[0]).toBeLessThan(200);
  });
});

describe('areaLook', () => {
  it('measures the paper, the ink and the grain around an area', () => {
    const tint: Rgb = [238, 232, 214];
    const p = page(300, 240, { tint, noise: 3, seed: 21 });
    words(p, 30, 270, 50, 12, [50, 45, 90]);
    photo(p, 100, 90, 100, 60);
    const look = areaLook(raster(p), { x: 96, y: 86, w: 108, h: 68 });
    numbers.look = look;
    for (let c = 0; c < 3; c++) expect(Math.abs(look.paper[c] - tint[c])).toBeLessThan(1.5);
    expect(Math.abs(look.ink[2] - 90)).toBeLessThan(10);
    expect(look.ink[0]).toBeLessThan(60);
    // `grain` measures white grain as its sigma.
    expect(look.noise).toBeGreaterThan(3 * 0.8);
    expect(look.noise).toBeLessThan(3 * 1.2);
    expect(look.bitonal).toBe(false);
  });
});

describe('areaAt', () => {
  const light = (x: number, y: number) => 1 - 0.25 * (x / 1200) - 0.1 * (y / 1600);
  const p = page(1200, 1600, { noise: 3, blur: 1, seed: 22, light });
  photo(p, 100, 150, 360, 240);
  // A logo: a solid disk.
  for (let y = 190; y < 330; y++)
    for (let x = 880; x < 1020; x++)
      if ((x - 950) ** 2 + (y - 260) ** 2 < 70 ** 2) box(p, x, y, 1, 1, [40, 60, 140]);
  // A stamp: a red box with words inside, well clear of its sides.
  const red: Rgb = [180, 40, 40];
  box(p, 760, 450, 200, 3, red);
  box(p, 760, 557, 200, 3, red);
  box(p, 760, 450, 3, 110, red);
  box(p, 957, 450, 3, 110, red);
  words(p, 790, 930, 490, 12, red, 9);
  words(p, 790, 930, 515, 12, red, 10);
  // Two paragraphs of six lines, 24 px apart, the second 60 px below the first.
  for (let l = 0; l < 6; l++) words(p, 100, 700, 600 + 24 * l, 12, [35, 35, 35], 20 + l);
  for (let l = 0; l < 6; l++) words(p, 100, 700, 800 + 24 * l, 12, [35, 35, 35], 40 + l);
  // A table, with a line of words in a cell.
  const grid = [1000, 1100, 1200, 1300];
  for (const y of grid) box(p, 100, y, 1000, 2, [60, 60, 60]);
  for (const x of [100, 450, 800, 1100]) box(p, x, 1000, 2, 302, [60, 60, 60]);
  words(p, 465, 700, 1140, 12, [35, 35, 35], 60);
  const img = raster(p);
  const contains = (r: PxRect | null, x0: number, y0: number, x1: number, y1: number) =>
    !!r && r.x <= x0 && r.y <= y0 && r.x + r.w >= x1 && r.y + r.h >= y1;

  it('finds the photo, the logo and the stamp under a click, with a few pixels of margin', () => {
    const shot = areaAt(img, 250, 260);
    const logo = areaAt(img, 950, 260);
    const stamp = areaAt(img, 830, 495);
    numbers.areaAt = { shot, logo, stamp };
    expect(contains(shot, 100, 150, 460, 390)).toBe(true);
    expect(shot!.w).toBeLessThanOrEqual(360 + 16);
    expect(shot!.h).toBeLessThanOrEqual(240 + 16);
    expect(contains(logo, 881, 191, 1019, 329)).toBe(true);
    expect(logo!.w).toBeLessThanOrEqual(140 + 16);
    expect(contains(stamp, 760, 450, 960, 560)).toBe(true);
    expect(stamp!.w).toBeLessThanOrEqual(200 + 16);
  });

  it('gives a click on a line of text its paragraph, and a word in a table its cell, not the table', () => {
    const para = areaAt(img, 300, 650);
    const cell = areaAt(img, 500, 1145);
    Object.assign(numbers.areaAt as object, { para, cell });
    expect(contains(para, 100, 600, 690, 732)).toBe(true);
    expect(para!.y + para!.h).toBeLessThan(800);
    expect(contains(cell, 465, 1140, 690, 1152)).toBe(true);
    expect(cell!.x).toBeGreaterThan(450 - 12);
    expect(cell!.x + cell!.w).toBeLessThan(800 + 12);
    expect(cell!.y).toBeGreaterThan(1100 - 12);
    expect(cell!.y + cell!.h).toBeLessThan(1200 + 12);
  });

  it('returns null on plain paper, and for a scan that is all one picture', () => {
    expect(areaAt(img, 600, 1500)).toBeNull();
    expect(areaAt(img, 1150, 100)).toBeNull();
    const all = page(600, 800, { noise: 3, seed: 23 });
    photo(all, 0, 0, 600, 800);
    expect(areaAt(raster(all), 300, 400)).toBeNull();
  });

  it.skipIf(!process.env.SCAN_ERASE_PERF)('answers quickly on a 16-megapixel page', () => {
    const big = new Uint8ClampedArray(4000 * 4000 * 4).fill(235);
    const random = randomSource(24);
    for (let i = 0; i < 4000 * 4000; i++) {
      const v = 235 + 3 * normal(random);
      big[4 * i] = big[4 * i + 1] = big[4 * i + 2] = v;
    }
    for (let y = 1000; y < 2200; y++)
      for (let x = 600; x < 2400; x++) {
        const v = 120 + 60 * Math.sin(x / 9) * Math.cos(y / 13);
        big[4 * (y * 4000 + x)] = big[4 * (y * 4000 + x) + 1] = big[4 * (y * 4000 + x) + 2] = v;
      }
    const raster16 = { data: big, width: 4000, height: 4000 };
    const t0 = performance.now();
    const found = areaAt(raster16, 1500, 1600);
    const ms = performance.now() - t0;
    numbers.areaAtSpeed = { ms: round(ms, 1), found };
    expect(contains(found, 600, 1000, 2400, 2200)).toBe(true);
    expect(found!.w).toBeLessThanOrEqual(1800 + 24);
    expect(ms).toBeLessThan(1000);
  });
});
