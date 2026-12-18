/** A4's long side in PDF points (297 mm). */
export const A4_LONG_SIDE_PT = 841.89;

/**
 * The resolution to lay a picture out at so that it fills a page of its own shape whose long side is at most
 * `maxLongSidePt`: a phone photo (4000 px) becomes an A4-sized page instead of a poster, and the editor's
 * text sizes mean what they say on it. A small picture keeps its natural size at 96 pixels per inch.
 */
export function imagePageDpi(width: number, height: number, maxLongSidePt: number): number {
  return Math.max(96, (Math.max(width, height) * 72) / maxLongSidePt);
}
