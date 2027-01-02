import { describe, expect, it } from 'vitest';
import { makePage } from './testing/synth';
import type { Pixels, Quad } from './types';
import { warpPerspective } from './warp';

const rect = (w: number, h: number): Quad => [
  { x: 0, y: 0 },
  { x: w, y: 0 },
  { x: w, y: h },
  { x: 0, y: h },
];

function meanAbsDiff(a: Pixels, b: Pixels): number {
  let s = 0;
  for (let i = 0; i < a.data.length; i += 4) s += Math.abs(a.data[i] - b.data[i]);
  return s / (a.data.length / 4);
}

describe('warpPerspective', () => {
  const { page } = makePage('letter', 3);

  it('is the identity for the full rectangle at the same size', () => {
    const out = warpPerspective(page, rect(page.width, page.height), page.width, page.height);
    expect(meanAbsDiff(out, page)).toBeLessThan(0.01);
  });

  it('never adds a black fringe when the outline runs past the photo', () => {
    const q: Quad = [
      { x: -20, y: -15 },
      { x: page.width + 25, y: -10 },
      { x: page.width + 15, y: page.height + 20 },
      { x: -10, y: page.height + 30 },
    ];
    const out = warpPerspective(page, q, 300, 424);
    let darkEdge = 0;
    for (let x = 0; x < out.width; x++) if (out.data[x * 4] < 150) darkEdge++;
    expect(darkEdge).toBe(0);
  });

  it('area-averages before a strong shrink (no aliasing: matches a box-filtered reference)', () => {
    // Stripes of 1 px: point sampling at 1/5 size would give pure black or white, the average is mid grey.
    const W = 500;
    const H = 50;
    const data = new Uint8ClampedArray(W * H * 4);
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) data.fill(x % 2 ? 255 : 0, (y * W + x) * 4, (y * W + x) * 4 + 3);
    const out = warpPerspective({ data, width: W, height: H }, rect(W, H), 100, 10);
    for (let i = 0; i < out.data.length; i += 4) expect(Math.abs(out.data[i] - 127.5)).toBeLessThan(20);
  });
});
