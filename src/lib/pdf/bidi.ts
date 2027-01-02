/**
 * Right-to-left text for the PDF writer (S23). A PDF shows glyphs left to right in the order they are written,
 * so a line is cut into bidi runs in VISUAL order (the Unicode Bidirectional Algorithm, bidi-js, loaded only when
 * a line has right-to-left characters). fontkit shapes each run on its own and reverses the glyphs of a
 * right-to-left script by itself; any other run whose direction differs from that is reversed (and mirrored,
 * for brackets) here first, so fontkit's output is always the visual order.
 */
import type { Bidi } from 'bidi-js';
import { isRtlText } from './editor-model';

let loading: Promise<Bidi> | undefined;
let ready: Bidi | undefined;
/** bidi-js, fetched the first time right-to-left text is read or written. */
export const loadBidi = () => (loading ??= import('bidi-js').then((m) => (ready = m.default())));

/** A line's base direction: that of its first letter (like dir="auto"). Shared by the preview and the writer. */
export function rtlLine(line: string): boolean {
  const letter = /\p{L}/u.exec(line)?.[0];
  return !!letter && isRtlText(letter);
}

/**
 * A line as it is seen, left to right (the order its glyphs lie in on the page), with brackets of right-to-left
 * runs mirrored: character k of the result is the k-th character from the left. Null until bidi-js is loaded
 * (loadBidi: the editor loads it when a page has right-to-left text, the export when a text has).
 */
export function visualLine(line: string): string | null {
  if (!ready) return null;
  const bidi = ready;
  const embedding = bidi.getEmbeddingLevels(line, rtlLine(line) ? 'rtl' : 'ltr');
  return bidi
    .getReorderedIndices(line, embedding)
    .map((i) => (embedding.levels[i] % 2 ? (bidi.getMirroredCharacter(line[i]) ?? line[i]) : line[i]))
    .join('');
}

/**
 * How a line's characters lie on the page: `order[v]` is the character (place in the text) seen v-th from the left,
 * `levels[k]` the direction of character k (odd: right to left). Null until bidi-js is loaded.
 */
export function visualOrder(line: string): { order: number[]; levels: Uint8Array } | null {
  if (!ready) return null;
  const embedding = ready.getEmbeddingLevels(line, rtlLine(line) ? 'rtl' : 'ltr');
  return { order: ready.getReorderedIndices(line, embedding), levels: embedding.levels };
}

/**
 * The line's runs in visual (left-to-right) order, each as the string to hand to fontkit so that its shaped
 * glyphs come out in visual order.
 */
export function visualRuns(bidi: Bidi, line: string): string[] {
  const levels = bidi.getEmbeddingLevels(line, rtlLine(line) ? 'rtl' : 'ltr');
  const runs: { start: number; end: number; level: number }[] = [];
  for (const i of bidi.getReorderedIndices(line, levels)) {
    const level = levels.levels[i];
    const last = runs.at(-1);
    if (last && last.level === level && (level % 2 ? i === last.start - 1 : i === last.end + 1)) {
      if (level % 2) last.start = i;
      else last.end = i;
    } else runs.push({ start: i, end: i, level });
  }
  return runs.map(({ start, end, level }) => {
    const text = line.slice(start, end + 1);
    const odd = level % 2 === 1;
    // Right-to-left runs show mirrored brackets; fontkit reverses runs of a right-to-left script itself.
    const chars = [...text].map((ch) => (odd ? (bidi.getMirroredCharacter(ch) ?? ch) : ch));
    return (odd === isRtlText(text) ? chars : chars.reverse()).join('');
  });
}

/**
 * OpenType features for laying out text in a font, shared by the editor's measuring and the PDF embedding.
 * Arabic fonts keep ccmp off: it splits letters into a dotless base and a dot mark that pdf-lib writes without
 * its GPOS offset and without Unicode (readers then extract control characters); the precomposed glyphs are
 * the same width.
 */
export function shapingFeatures(font: {
  hasGlyphForCodePoint(codePoint: number): boolean;
}): Record<string, boolean> | undefined {
  return font.hasGlyphForCodePoint(0x0628) ? { ccmp: false } : undefined;
}
