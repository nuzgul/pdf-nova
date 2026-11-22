import { describe, expect, it } from 'vitest';
import { backgroundAround } from './background';

/** A canvas of one colour (RGBA), as getImageData reads it. */
function canvas(rgba: [number, number, number, number], width = 100, height = 100) {
  return {
    width,
    height,
    getContext: () => ({
      getImageData: (_x: number, _y: number, w: number, h: number) => ({
        data: Uint8ClampedArray.from({ length: w * h * 4 }, (_, i) => rgba[i % 4]),
      }),
    }),
  } as unknown as HTMLCanvasElement;
}
const box = { x: 20, y: 20, w: 30, h: 10 };

describe('backgroundAround', () => {
  it('reads the page colour around the box', () => {
    expect(backgroundAround(canvas([250, 240, 200, 255]), box, 1)).toBe('#faf0c8');
  });

  it('covers in white, not black, while the canvas is blank for a new render', () => {
    expect(backgroundAround(canvas([0, 0, 0, 0]), box, 1)).toBe('#ffffff');
  });

  it('keeps an opaque black page black', () => {
    expect(backgroundAround(canvas([0, 0, 0, 255]), box, 1)).toBe('#000000');
  });
});
