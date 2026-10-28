import { describe, expect, it } from 'vitest';
import { inkCoverage } from './ink';

function page(width: number, height: number, dark: [number, number][]) {
  const data = new Uint8ClampedArray(width * height * 4).fill(255);
  for (const [x, y] of dark) data.fill(0, (y * width + x) * 4, (y * width + x) * 4 + 3);
  return data;
}

describe('inkCoverage', () => {
  it('is zero for a white page and counts dark pixels', () => {
    expect(inkCoverage(page(10, 10, []), 10, 10)).toBe(0);
    expect(inkCoverage(page(10, 10, [[5, 5]]), 10, 10)).toBeCloseTo(0.01);
  });

  it('can ignore scanner edges', () => {
    const edgeOnly = page(10, 10, [
      [0, 0],
      [9, 9],
    ]);
    expect(inkCoverage(edgeOnly, 10, 10)).toBeGreaterThan(0);
    expect(inkCoverage(edgeOnly, 10, 10, { ignoreEdges: 0.1 })).toBe(0);
  });
});
