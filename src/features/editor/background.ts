import type { Box } from '@/lib/pdf/editor-model';

/**
 * The page colour around a box on the rendered canvas (most common colour in a thin ring outside it), so covered
 * text blends into tinted backgrounds. Transparent pixels (a canvas cleared for a new render) are not page colour:
 * when nothing opaque is found the cover is white.
 */
export function backgroundAround(canvas: HTMLCanvasElement | null, box: Box, scale: number): string {
  const ctx = canvas?.getContext('2d', { willReadFrequently: true });
  if (!canvas || !ctx || !canvas.width) return '#ffffff';
  const pad = Math.max(2, Math.round(3 * scale));
  const x0 = Math.max(0, Math.floor(box.x * scale) - pad);
  const y0 = Math.max(0, Math.floor(box.y * scale) - pad);
  const x1 = Math.min(canvas.width, Math.ceil((box.x + box.w) * scale) + pad);
  const y1 = Math.min(canvas.height, Math.ceil((box.y + box.h) * scale) + pad);
  if (x1 <= x0 || y1 <= y0) return '#ffffff';
  const { data } = ctx.getImageData(x0, y0, x1 - x0, y1 - y0);
  const width = x1 - x0;
  const counts = new Map<number, { n: number; r: number; g: number; b: number }>();
  for (let y = 0; y < y1 - y0; y++) {
    for (let x = 0; x < width; x++) {
      // Only the ring outside the box.
      if (x >= pad && x < width - pad && y >= pad && y < y1 - y0 - pad) continue;
      const i = (y * width + x) * 4;
      if (data[i + 3] === 0) continue;
      const key = ((data[i] >> 4) << 8) | ((data[i + 1] >> 4) << 4) | (data[i + 2] >> 4);
      const c = counts.get(key) ?? { n: 0, r: 0, g: 0, b: 0 };
      c.n++;
      c.r += data[i];
      c.g += data[i + 1];
      c.b += data[i + 2];
      counts.set(key, c);
    }
  }
  const best = [...counts.values()].sort((a, b) => b.n - a.n)[0];
  if (!best) return '#ffffff';
  const hex = (v: number) =>
    Math.round(v / best.n)
      .toString(16)
      .padStart(2, '0');
  return `#${hex(best.r)}${hex(best.g)}${hex(best.b)}`;
}
