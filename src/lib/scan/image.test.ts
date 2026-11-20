import { describe, expect, it } from 'vitest';
import { boxBlur, downscale, otsu, rankFilter, resizeArea, sampleBilinear } from './image';
import { mulberry32 } from './testing/synth';

const rand = mulberry32(7);
const noise = (n: number) => Float32Array.from({ length: n }, () => Math.round(rand() * 255));

describe('image helpers', () => {
  it('area-averages when shrinking (mean kept, exact for whole factors)', () => {
    const src = noise(30 * 20);
    const out = resizeArea(src, 30, 20, 1, 10, 5);
    expect(out[0]).toBeCloseTo(
      (src[0] +
        src[1] +
        src[2] +
        src[30] +
        src[31] +
        src[32] +
        src[60] +
        src[61] +
        src[62] +
        src[90] +
        src[91] +
        src[92]) /
        12,
      3,
    );
    const odd = resizeArea(src, 30, 20, 1, 7, 9);
    const mean = (a: Float32Array) => a.reduce((s, v) => s + v, 0) / a.length;
    expect(mean(odd)).toBeCloseTo(mean(src), 1);
  });

  it('downscale keeps small images as they are', () => {
    const p = { data: new Uint8ClampedArray(4 * 4 * 4), width: 4, height: 4 };
    expect(downscale(p, 10)).toBe(p);
    expect(downscale(p, 2).width).toBe(2);
  });

  it('box blur keeps a constant image and the mean of a noisy one', () => {
    const c = new Float32Array(50 * 40).fill(77);
    boxBlur(c, 50, 40, 3, 2);
    expect(Math.max(...c)).toBeCloseTo(77, 3);
    expect(Math.min(...c)).toBeCloseTo(77, 3);
    const n = noise(50 * 40);
    const before = n.reduce((s, v) => s + v, 0) / n.length;
    boxBlur(n, 50, 40, 2, 1);
    expect(n.reduce((s, v) => s + v, 0) / n.length).toBeCloseTo(before, 0);
  });

  it('rank filter equals a naive window max/min', () => {
    const W = 37;
    const H = 23;
    const src = noise(W * H);
    for (const mode of ['max', 'min'] as const) {
      const fast = src.slice();
      rankFilter(fast, W, H, 3, mode);
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          let v = mode === 'max' ? -Infinity : Infinity;
          for (let j = Math.max(0, y - 3); j <= Math.min(H - 1, y + 3); j++) {
            for (let i = Math.max(0, x - 3); i <= Math.min(W - 1, x + 3); i++) {
              v = mode === 'max' ? Math.max(v, src[j * W + i]) : Math.min(v, src[j * W + i]);
            }
          }
          expect(fast[y * W + x]).toBe(v);
        }
      }
    }
  });

  it('splits a bimodal histogram with Otsu and samples bilinearly', () => {
    const v = Float32Array.from({ length: 1000 }, (_, i) => (i < 600 ? 40 + (i % 10) : 200 + (i % 10)));
    const t = otsu(v, 0, 255);
    expect(t).toBeGreaterThan(49); // any split between the two clusters is optimal
    expect(t).toBeLessThan(200);
    const g = Float32Array.from([0, 10, 20, 30]);
    expect(sampleBilinear(g, 2, 2, 1, 1)).toBeCloseTo(15, 6);
  });
});
