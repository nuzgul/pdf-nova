import { describe, expect, it } from 'vitest';
import { downscale } from './image';
import { detectOrientation } from './orientation';
import { SCENES, makePage, makeScene, mulberry32, type PageKind } from './testing/synth';
import type { Pixels, QuarterTurn } from './types';

/** The page turned clockwise by `t`. */
function turn(p: Pixels, t: QuarterTurn): Pixels {
  if (t === 0) return p;
  const { width: W, height: H, data } = p;
  const w = t === 180 ? W : H;
  const out = new Uint8ClampedArray(data.length);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const [X, Y] = t === 90 ? [H - 1 - y, x] : t === 180 ? [W - 1 - x, H - 1 - y] : [y, W - 1 - x];
      out.set(data.subarray((y * W + x) * 4, (y * W + x) * 4 + 4), (Y * w + X) * 4);
    }
  }
  return { data: out, width: w, height: t === 180 ? H : W };
}

/**
 * A page of Latin-like print filling the whole sheet (so the layout says nothing): 9 px x-height glyphs on a
 * baseline, a third of them with an ascender, one in ten with a descender. Lit unevenly, yellowish, noisy.
 */
function latinPage(seed: number): Pixels {
  const W = 700;
  const H = 1000;
  const rand = mulberry32(seed);
  const ink = new Uint8Array(W * H);
  const rect = (x0: number, y0: number, x1: number, y1: number) => {
    for (let y = y0; y < y1; y++) ink.fill(1, y * W + x0, y * W + x1);
  };
  for (let base = 70; base < H - 50; base += 24) {
    let x = 60 + Math.floor(rand() * 10);
    while (x < W - 70) {
      const n = 2 + Math.floor(rand() * 7);
      for (let i = 0; i < n; i++, x += 8) {
        const k = rand();
        rect(x, base - 9, x + 2, base + (k > 0.9 ? 4 : 0)); // stem, a descender on one in ten
        rect(x + 4, base - 9, x + 6, base); // second stem
        rect(x, base - 2, x + 6, base); // foot on the baseline
        if (k < 0.33) rect(x, base - 15, x + 2, base - 9); // ascender
      }
      x += 6;
    }
  }
  const data = new Uint8ClampedArray(W * H * 4);
  for (let i = 0, p = 0; i < W * H; i++, p += 4) {
    const light = 170 + 70 * ((i % W) / W) + (rand() - 0.5) * 10;
    const v = ink[i] ? light * 0.25 : light;
    data[p] = v;
    data[p + 1] = v * 0.96;
    data[p + 2] = v * 0.85;
    data[p + 3] = 255;
  }
  return { data, width: W, height: H };
}

describe('detectOrientation', () => {
  it('turns Latin print upright from any quarter turn', () => {
    const page = latinPage(3);
    for (const t of [0, 90, 180, 270] as const) {
      const o = detectOrientation(turn(page, t));
      expect(o.rotation, `turned ${t}`).toBe((360 - t) % 360);
      expect(o.confidence, `turned ${t}`).toBeGreaterThan(0.9);
    }
  });

  // The glyphs of testing/synth.ts are boxes with as many descenders as ascenders: no up/down signal (measured
  // line evidence between -2.7 and +3.4), so only the axis is checked, and that an upright page is never turned
  // and an upside-down one never turned sideways.
  it.each<PageKind>(['letter', 'receipt', 'certificate', 'handwritten'])(
    'finds the lines of a %s page',
    (kind) => {
      const page = downscale(makePage(kind, 1).page, 1000);
      for (const t of [0, 90, 180, 270] as const) {
        const o = detectOrientation(turn(page, t));
        expect(o.rotation % 180, `turned ${t}`).toBe(t % 180);
        expect(o.confidence, `turned ${t}`).toBeGreaterThan(0);
        if (t === 0) expect(o.rotation).toBe(0);
      }
    },
  );

  it('leaves a blank page alone', () => {
    const rand = mulberry32(7);
    const W = 700;
    const H = 1000;
    const data = new Uint8ClampedArray(W * H * 4);
    for (let i = 0, p = 0; i < W * H; i++, p += 4) {
      const v = 150 + 90 * ((i % W) / W) + (rand() - 0.5) * 12;
      data[p] = v;
      data[p + 1] = v * 0.97;
      data[p + 2] = v * 0.85;
      data[p + 3] = 255;
    }
    expect(detectOrientation({ data, width: W, height: H })).toEqual({ rotation: 0, confidence: 0 });
  });

  it.each(['empty-wood', 'empty-wall'])('leaves a photo without text alone (%s)', (name) => {
    const photo = makeScene(SCENES.find((s) => s.name === name)!).photo;
    for (const p of [photo, downscale(photo, 1000)])
      for (const t of [0, 90] as const)
        expect(detectOrientation(turn(p, t))).toEqual({ rotation: 0, confidence: 0 });
  });
});
