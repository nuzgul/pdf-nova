import { describe, expect, it } from 'vitest';
import { A4_LONG_SIDE_PT, imagePageDpi } from './image-page';

/** Page size in points of a picture laid out at `dpi` (what imagesToPdf does with `pageSize: 'fit'`). */
const page = (px: number, dpi: number) => (px * 72) / dpi;

describe('imagePageDpi', () => {
  it('fits a phone photo on a page whose long side is A4, keeping its shape', () => {
    const dpi = imagePageDpi(3000, 4000, A4_LONG_SIDE_PT);
    expect(page(4000, dpi)).toBeCloseTo(A4_LONG_SIDE_PT, 2);
    expect(page(3000, dpi)).toBeCloseTo(A4_LONG_SIDE_PT * 0.75, 2);
  });

  it('uses the long side whichever way the picture is turned', () => {
    expect(imagePageDpi(4000, 3000, A4_LONG_SIDE_PT)).toBe(imagePageDpi(3000, 4000, A4_LONG_SIDE_PT));
  });

  it('leaves a small picture at its natural size (96 pixels per inch)', () => {
    expect(imagePageDpi(800, 600, A4_LONG_SIDE_PT)).toBe(96);
    expect(page(800, 96)).toBe(600);
  });
});
