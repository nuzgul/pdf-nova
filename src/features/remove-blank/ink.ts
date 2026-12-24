/**
 * Ink coverage measurement for blank-page detection. Pure — unit tested.
 * `data` is RGBA pixel data (e.g. from a rendered page canvas).
 */
export function inkCoverage(
  data: Uint8ClampedArray | Uint8Array,
  width: number,
  height: number,
  opts: { threshold?: number; ignoreEdges?: number } = {},
): number {
  const threshold = opts.threshold ?? 200; // luminance below this counts as ink
  const edge = Math.floor(Math.min(width, height) * (opts.ignoreEdges ?? 0));
  let ink = 0;
  let total = 0;
  for (let y = edge; y < height - edge; y++) {
    for (let x = edge; x < width - edge; x++) {
      const i = (y * width + x) * 4;
      const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      if (lum < threshold) ink++;
      total++;
    }
  }
  return total ? ink / total : 0;
}
