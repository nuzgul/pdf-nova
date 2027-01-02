import { describe, expect, it } from 'vitest';
import { backgroundUnder } from './background';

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

describe('backgroundUnder', () => {
  it('reads the page colour under the box', () => {
    expect(backgroundUnder(canvas([250, 240, 200, 255]), box, 1)).toBe('#faf0c8');
  });

  it('covers in white, not black, while the canvas is blank for a new render', () => {
    expect(backgroundUnder(canvas([0, 0, 0, 0]), box, 1)).toBe('#ffffff');
  });

  it('keeps an opaque black page black', () => {
    expect(backgroundUnder(canvas([0, 0, 0, 255]), box, 1)).toBe('#000000');
  });

  it('reads a band no taller than the box, not the page around it', () => {
    // A white page with a yellow band exactly under the box, and dark ink on a fifth of it.
    const page = {
      width: 100,
      height: 100,
      getContext: () => ({
        getImageData: (x0: number, y0: number, w: number, h: number) => {
          const data = new Uint8ClampedArray(w * h * 4);
          for (let y = 0; y < h; y++)
            for (let x = 0; x < w; x++) {
              const [px, py] = [x0 + x, y0 + y];
              const band = py >= 20 && py < 30;
              const ink = band && px % 5 === 0;
              data.set(
                ink ? [20, 20, 20, 255] : band ? [255, 255, 0, 255] : [255, 255, 255, 255],
                (y * w + x) * 4,
              );
            }
          return { data };
        },
      }),
    } as unknown as HTMLCanvasElement;
    expect(backgroundUnder(page, box, 1)).toBe('#ffff00');
  });
});
