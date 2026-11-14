/**
 * Editing the text of a scanned page (a picture of a page): the pixel work, pure and without the DOM.
 *
 * A scanned line is read by OCR and offered like page text (features/editor/scan-text.ts). What a change does to
 * the picture is planned word by word (scanPlan): words left alone keep their own pixels; changed words are cleared
 * to the paper around them and drawn again in a look-alike font, blurred and grained like the scan; the words after
 * them slide along the line as their own pixels. composePatch turns a plan into the picture laid over the scan,
 * transparent wherever nothing changes.
 */
import {
  BASELINE,
  isRtlText,
  LINE_HEIGHT,
  lineLayout,
  paragraphEnds,
  TEXT_PADDING,
  wrapText,
  type Box,
  type TextObject,
} from './editor-model';

export type Rgb = [number, number, number];
/** RGBA pixels, row by row (the shape of a canvas ImageData). */
export interface Raster {
  data: Uint8ClampedArray | Uint8Array;
  width: number;
  height: number;
}

const luminance = (r: number, g: number, b: number) => 0.299 * r + 0.587 * g + 0.114 * b;
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

export function rgbOf(hex: string): Rgb {
  const n = parseInt(hex.replace('#', ''), 16) || 0;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export const hexOf = (c: readonly number[]) =>
  `#${c
    .map((v) =>
      Math.max(0, Math.min(255, Math.round(v)))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;

// ---------------------------------------------------------------------------
// Measuring a scanned line
// ---------------------------------------------------------------------------

export interface Levels {
  paper: Rgb;
  /** The ink where it is fullest in the picture (thin or blurred strokes never reach the real ink). */
  ink: Rgb;
  paperL: number;
  inkL: number;
}

/** A line's contrast must be at least this many grey levels to be read as text. */
const MIN_CONTRAST = 30;

/**
 * Paper and ink of a picture of text: the paper is its most common grey, the ink the fullest of the pixels far from
 * it (darker, or lighter for white text on a dark ground). Null when the picture holds no ink.
 */
export function levels(img: Raster): Levels | null {
  const n = img.width * img.height;
  const hist = new Float64Array(256);
  const lum = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    lum[i] = Math.round(luminance(img.data[4 * i], img.data[4 * i + 1], img.data[4 * i + 2]));
    hist[lum[i]]++;
  }
  let paperL = 0;
  let most = -1;
  for (let v = 0; v < 256; v++) {
    let sum = 0;
    for (let k = -2; k <= 2; k++) sum += hist[v + k] ?? 0;
    if (sum > most) [most, paperL] = [sum, v];
  }
  // The exact grey inside that peak.
  for (let v = paperL - 2, peak = paperL; v <= peak + 2; v++) if ((hist[v] ?? 0) > hist[paperL]) paperL = v;
  let [below, above] = [0, 0];
  for (let v = 0; v < 256; v++) {
    if (v < paperL - MIN_CONTRAST) below += hist[v];
    else if (v > paperL + MIN_CONTRAST) above += hist[v];
  }
  const dark = below >= above;
  const count = dark ? below : above;
  if (count < Math.max(8, n * 0.004)) return null;
  // The fullest ink: the 15th percentile of the ink pixels, from their far end.
  let inkL = dark ? 0 : 255;
  for (let v = inkL, seen = 0; dark ? v < paperL : v > paperL; v += dark ? 1 : -1) {
    seen += hist[v];
    if (seen >= count * 0.15) {
      inkL = v;
      break;
    }
  }
  if (Math.abs(paperL - inkL) < MIN_CONTRAST) return null;
  const mean = (keep: (v: number) => boolean, fallback: number): Rgb => {
    let [r, g, b, k] = [0, 0, 0, 0];
    for (let i = 0; i < n; i++) {
      if (!keep(lum[i])) continue;
      r += img.data[4 * i];
      g += img.data[4 * i + 1];
      b += img.data[4 * i + 2];
      k++;
    }
    return k ? [r / k, g / k, b / k] : [fallback, fallback, fallback];
  };
  return {
    paper: mean((v) => Math.abs(v - paperL) <= 6, paperL),
    ink: mean((v) => (dark ? v <= inkL + 3 : v >= inkL - 3), inkL),
    paperL,
    inkL,
  };
}

/** How much ink each pixel holds: 0 on paper, 1 at `inkL`. */
export function darkness(img: Raster, paperL: number, inkL: number): Float32Array {
  const out = new Float32Array(img.width * img.height);
  const span = paperL - inkL || 1;
  for (let i = 0; i < out.length; i++)
    out[i] = clamp01((paperL - luminance(img.data[4 * i], img.data[4 * i + 1], img.data[4 * i + 2])) / span);
  return out;
}

/** The grain of the paper: the standard deviation of paper pixels about their four neighbours, in grey levels. */
export function grain(img: Raster, paperL: number): number {
  const { width: w, height: h, data } = img;
  const at = (x: number, y: number) => {
    const i = 4 * (y * w + x);
    return luminance(data[i], data[i + 1], data[i + 2]);
  };
  let [sum, n] = [0, 0];
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      const around = [at(x - 1, y), at(x + 1, y), at(x, y - 1), at(x, y + 1), at(x, y)];
      if (around.some((v) => Math.abs(v - paperL) > 24)) continue;
      const diff = around[4] - (around[0] + around[1] + around[2] + around[3]) / 4;
      sum += diff * diff;
      n++;
    }
  // The difference of a pixel and the mean of four others has 1.25 times the variance of one pixel.
  return n < 50 ? 0 : Math.sqrt(sum / n / 1.25);
}

/** How crisp the edges of an ink map are: the mean of its steepest tenth of steps between neighbours. */
export function sharpness(d: Float32Array, w: number, h: number): number {
  const steps: number[] = [];
  for (let y = 0; y < h - 1; y++)
    for (let x = 0; x < w - 1; x++) {
      const i = y * w + x;
      const g = Math.max(Math.abs(d[i + 1] - d[i]), Math.abs(d[i + w] - d[i]));
      if (g > 0.08) steps.push(g);
    }
  if (steps.length < 5) return 0;
  steps.sort((a, b) => b - a);
  const top = Math.max(5, Math.floor(steps.length / 10));
  return steps.slice(0, top).reduce((s, v) => s + v, 0) / top;
}

/**
 * The fullest ink of a map: the mean of the top quarter of its inked pixels (those holding at least 0.3 of its
 * darkest). 1 for crisp, thick strokes drawn at full strength.
 */
export function core(d: Float32Array): number {
  const peak = d.reduce((most, v) => Math.max(most, v), 0);
  const inked = Array.from(d).filter((v) => v > 0.3 * peak);
  if (inked.length < 4) return 0;
  inked.sort((a, b) => b - a);
  const top = Math.max(1, Math.floor(inked.length / 4));
  return inked.slice(0, top).reduce((s, v) => s + v, 0) / top;
}

/** Gaussian blur of a map (nothing beyond its edges). */
export function gaussian(src: Float32Array, w: number, h: number, sigma: number): Float32Array {
  if (!(sigma > 0.15)) return src.slice();
  const radius = Math.ceil(sigma * 3);
  const kernel = new Float32Array(2 * radius + 1);
  let total = 0;
  for (let k = -radius; k <= radius; k++)
    total += kernel[k + radius] = Math.exp(-(k * k) / (2 * sigma * sigma));
  for (let k = 0; k < kernel.length; k++) kernel[k] /= total;
  const pass = (from: Float32Array, step: number, count: number, lines: number, stride: number) => {
    const to = new Float32Array(from.length);
    for (let l = 0; l < lines; l++)
      for (let p = 0; p < count; p++) {
        let sum = 0;
        for (let k = -radius; k <= radius; k++) {
          const q = p + k;
          if (q >= 0 && q < count) sum += from[l * stride + q * step] * kernel[k + radius];
        }
        to[l * stride + p * step] = sum;
      }
    return to;
  };
  return pass(pass(src, 1, w, h, w), w, h, w, 1);
}

/** A map `k` times smaller, each pixel the mean of a k × k block. */
export function shrink(src: Float32Array, w: number, h: number, k: number): Float32Array {
  if (k === 1) return src;
  const [ow, oh] = [Math.floor(w / k), Math.floor(h / k)];
  const out = new Float32Array(ow * oh);
  for (let y = 0; y < oh; y++)
    for (let x = 0; x < ow; x++) {
      let sum = 0;
      for (let dy = 0; dy < k; dy++) for (let dx = 0; dx < k; dx++) sum += src[(y * k + dy) * w + x * k + dx];
      out[y * ow + x] = sum / (k * k);
    }
  return out;
}

/**
 * The length of the edges of an ink map, in pixels (its total variation: an edge of full ink counts its length,
 * however blurred). Ink spread evenly by `s` pixels beyond its edges adds about `s` times this much ink.
 */
export function outline(d: Float32Array, w: number, h: number): number {
  return outlineColumns(d, w, h).reduce((sum, v) => sum + v, 0);
}

/** `outline`, column by column (what each column of the picture holds of it). */
export function outlineColumns(d: Float32Array, w: number, h: number): Float32Array {
  const columns = new Float32Array(w);
  for (let y = 0; y < h - 1; y++)
    for (let x = 0; x < w - 1; x++) {
      const i = y * w + x;
      columns[x] += Math.hypot(d[i + 1] - d[i], d[i + w] - d[i]);
    }
  return columns;
}

/** The ink of each column of a map. */
export function inkColumns(d: Float32Array, w: number, h: number): Float32Array {
  const columns = new Float32Array(w);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) columns[x] += d[y * w + x];
  return columns;
}

/**
 * How much larger (or smaller) drawn text has to be to stand like the scanned line: the scale about the row
 * `base` (the baseline) at which the ink of its rows lies most like the scan's (both as inkRows gives them). The
 * body of the letters decides, where most of the ink is; a tall accent or bracket the engine misread does not.
 */
export function profileScale(scan: Float32Array, drawn: Float32Array, base: number): number {
  let [best, most] = [1, -Infinity];
  for (let f = 0.8; f <= 1.2501; f += 0.01) {
    let [both, a2, b2] = [0, 0, 0];
    for (let y = 0; y < scan.length; y++) {
      // The drawn row that lands on row y once scaled about the baseline (rows hold f times the ink, too).
      const from = base + (y - base) / f;
      const low = Math.floor(from);
      const part = from - low;
      const value =
        low >= 0 && low + 1 < drawn.length ? (drawn[low] * (1 - part) + drawn[low + 1] * part) * f : 0;
      both += scan[y] * value;
      a2 += scan[y] * scan[y];
      b2 += value * value;
    }
    const like = a2 && b2 ? both / Math.sqrt(a2 * b2) : 0;
    if (like > most) [most, best] = [like, f];
  }
  return Math.round(best * 100) / 100;
}

/** How alike two ink maps are, 0–1 (the shared ink over the ink of either). */
export function alike(a: Float32Array, b: Float32Array): number {
  let [shared, either] = [0, 0];
  for (let i = 0; i < a.length; i++) {
    shared += Math.min(a[i], b[i]);
    either += Math.max(a[i], b[i]);
  }
  return either ? shared / either : 0;
}

/**
 * Whether the letters of an ink map lean like italics: the lean (to the right per unit of height) that makes their
 * upright strokes fall into the sharpest columns, and how much sharper than standing straight.
 */
export function lean(d: Float32Array, w: number, h: number): { lean: number; gain: number } {
  const upright = upstanding(d, w, h, 0);
  let best = { lean: 0, gain: 1 };
  for (const s of [0.1, 0.2, 0.3]) {
    const gain = upright ? upstanding(d, w, h, s) / upright : 1;
    if (gain > best.gain) best = { lean: s, gain };
  }
  return best;
}

/** How sharply the strokes of a map fall into columns once leaned back by `s` (the sum of its squared columns). */
function upstanding(d: Float32Array, w: number, h: number, s: number): number {
  const pad = Math.ceil(Math.abs(s) * h) + 1;
  const columns = new Float32Array(w + 2 * pad);
  for (let y = 0; y < h; y++) {
    const shift = Math.round(s * (y - h / 2)) + pad;
    for (let x = 0; x < w; x++) columns[x + shift] += d[y * w + x];
  }
  return columns.reduce((sum, v) => sum + v * v, 0);
}

/**
 * The lean of italic letters, to a hundredth: to the right per unit of height. One italic leans more than another
 * (Calibri's more than its look-alike's), and drawn text is leaned by what it lacks.
 */
export function slant(d: Float32Array, w: number, h: number): number {
  let [best, most] = [0, -Infinity];
  for (let s = -0.1; s <= 0.5001; s += 0.02) {
    const score = upstanding(d, w, h, s);
    if (score > most) [most, best] = [score, s];
  }
  // Between the two steps beside the best one, where a parabola through the three peaks.
  const [before, after] = [upstanding(d, w, h, best - 0.02), upstanding(d, w, h, best + 0.02)];
  const bend = before - 2 * most + after;
  return Math.round((best + (bend < 0 ? (0.01 * (before - after)) / bend : 0)) * 100) / 100;
}

/**
 * The first and last row holding ink between two columns, on a baseline dropping `slope` per pixel, and the ink of
 * every row. A pixel counts from half the line's full ink (`d` with its fullest strokes at 1): blur moves an edge
 * no further than that, so the rows are those of the letters' outlines.
 */
export function inkRows(
  d: Float32Array,
  w: number,
  h: number,
  x0: number,
  x1: number,
  slope = 0,
): { top: number; bottom: number; rows: Float32Array } | null {
  const rows = new Float32Array(h);
  const mid = (x0 + x1) / 2;
  for (let y = 0; y < h; y++)
    for (let x = Math.max(0, x0); x < Math.min(w, x1); x++) {
      const row = Math.round(y - slope * (x - mid));
      if (row >= 0 && row < h && d[y * w + x] > 0.5) rows[row] += d[y * w + x];
    }
  // A row holds ink from about one full pixel of it (the tail of a comma is the bottom of its line).
  const least = 0.9;
  let [top, bottom] = [-1, -1];
  for (let y = 0; y < h; y++)
    if (rows[y] > least) {
      if (top < 0) top = y;
      bottom = y;
    }
  return top < 0 ? null : { top, bottom, rows };
}

/**
 * The row a line stands on: where, within `reach` rows of `near`, the ink of the rows (inkRows) ends most
 * abruptly. The bottom edge of the letters without tails, whatever tails the line has.
 */
export function baselineRow(rows: Float32Array, near: number, reach: number): number {
  let [best, fall] = [Math.round(near), -Infinity];
  const last = Math.min(rows.length - 2, Math.ceil(near + reach));
  for (let r = Math.max(0, Math.floor(near - reach)); r <= last; r++)
    if (rows[r] - rows[r + 1] > fall) [fall, best] = [rows[r] - rows[r + 1], r + 1];
  return best;
}

/**
 * The ruled lines of a picture of text: every pixel of a row of ink longer than `longer` pixels (an underline, the
 * border of a table). No letter is that wide; `least` is the ink a pixel needs to count.
 */
export function rules(d: Float32Array, w: number, h: number, least: number, longer: number): Uint8Array {
  const ruled = new Uint8Array(w * h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      if (!(d[y * w + x] > least)) continue;
      let last = x;
      while (last + 1 < w && d[y * w + last + 1] > least) last++;
      if (last - x + 1 > longer) ruled.fill(1, y * w + x, y * w + last + 1);
      x = last;
    }
  return ruled;
}

/**
 * Word boxes set on the ink they hold (`d` with the fullest strokes at 1, columns of the picture): an OCR engine's
 * boxes are a pixel or two off, and new words are set by their ink. An edge moves by `reach` at most, and never
 * past the middle of the gap to the next word.
 */
export function inkEdges(
  d: Float32Array,
  w: number,
  h: number,
  words: readonly { x0: number; x1: number }[],
  reach: number,
): { x0: number; x1: number }[] {
  const columns = new Float32Array(w);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[y * w + x] > 0.5) columns[x] += d[y * w + x];
  const inked = (x: number) => x >= 0 && x < w && columns[x] > 0.9;
  return words.map((word, i) => {
    const low = Math.max(word.x0 - reach, i ? (words[i - 1].x1 + word.x0) / 2 : -Infinity);
    const high = Math.min(word.x1 + reach, i + 1 < words.length ? (word.x1 + words[i + 1].x0) / 2 : Infinity);
    // First and last inked column: outward while the ink goes on, else inward to where it starts.
    let first = Math.round(word.x0);
    if (inked(first)) while (inked(first - 1) && first - 1 >= low) first--;
    else while (!inked(first) && first < word.x0 + reach && first < word.x1) first++;
    let last = Math.round(word.x1) - 1;
    if (inked(last)) while (inked(last + 1) && last + 2 <= high) last++;
    else while (!inked(last) && last > word.x1 - 1 - reach && last > first) last--;
    return inked(first) && inked(last) && last > first
      ? { x0: first, x1: last + 1 }
      : { x0: word.x0, x1: word.x1 };
  });
}

// ---------------------------------------------------------------------------
// What a change does to the picture
// ---------------------------------------------------------------------------

/** What makes replaced words look as they do: while it is unchanged, words left alone keep their own pixels. */
export function scanStyle(o: TextObject): string {
  return JSON.stringify([
    o.size,
    o.font,
    o.bold,
    o.italic,
    o.weight,
    o.color,
    o.opacity,
    o.letterSpacing,
    o.wordSpacing,
    o.hScale,
    o.skew,
    o.underline,
    o.embeddedFont?.id,
    o.align,
  ]);
}

export interface ScanPlan {
  /** Parts of the picture cleared to paper. */
  erase: Box[];
  /** Words of the picture drawn again elsewhere, as their own pixels. */
  moved: (Box & { dx: number; dy: number })[];
  /**
   * New text: its left edge and baseline there, the space added to each of its spaces (justified lines), and
   * `other` when it stands for words in the other weight than the text's own (ScanSource.words).
   */
  drawn: { text: string; x: number; baseline: number; gap?: number; other?: boolean }[];
  /** How much the baselines of `drawn` drop per point to the right. */
  slope: number;
}

/** Around a word of the picture: its ink ends within this of its box (points). */
const WORD_PAD = 0.5;

/**
 * Plan the pixels of a text that replaces a scanned line. `o` is the text as drawn (fittedText) and `measure` its
 * styled measure; `cover` the box hiding the original line. A change inside one line, in the style the line was
 * opened with, touches only the words that changed and slides the rest; anything else draws the whole text again.
 */
export function scanPlan(
  o: TextObject,
  /** The text's styled measure; with `other`, in the other weight of its face. */
  measure: (text: string, size: number, other?: boolean) => number,
  cover?: Box,
  /** The blank before the first and after the last letter of a text, in points: words stand by their ink. */
  bearings: (text: string, other?: boolean) => [number, number] = () => [0, 0],
): ScanPlan {
  const s = o.scan;
  const line: Box | undefined = cover ?? (s && { x: s.x - 1, y: s.y - 1, w: s.w + 2, h: s.h + 2 });
  const local =
    s &&
    s.words.length > 0 &&
    !o.rotation &&
    s.style === scanStyle(o) &&
    !o.text.includes('\n') &&
    !isRtlText(o.text) &&
    !s.words.some((w) => isRtlText(w.text)) &&
    wrapText(o.text, o.w, o.size, measure).length === 1;
  if (!s || !line || !local) {
    const lines = wrapText(o.text, o.w, o.size, measure);
    const inner = o.w - TEXT_PADDING * 2;
    const ends = o.align === 'justify' ? paragraphEnds(o.text, o.w, o.size, measure) : [];
    return {
      erase: line ? [line] : [],
      moved: [],
      drawn: lines.flatMap((text, i) => {
        if (!text) return [];
        const { dx, gap } = lineLayout(o.align, inner, measure(text, o.size), text, ends[i] ?? true);
        const baseline = o.y + TEXT_PADDING + i * o.size * (o.lineHeight ?? LINE_HEIGHT) + o.size * BASELINE;
        return [{ text, x: o.x + TEXT_PADDING + dx, baseline, ...(gap ? { gap } : {}) }];
      }),
      slope: s && !o.rotation ? s.slope : 0,
    };
  }

  const old = s.words;
  const now = o.text.split(' ').filter(Boolean);
  const end = (w: { x: number; w: number }) => w.x + w.w;
  const space = measure(' ', o.size) || o.size * SPACE;
  // Walk the line: between the words that stay (sameWords), old words give way to new text, and each word that
  // stays slides by what the changes before it added or took.
  const slide: (number | null)[] = old.map(() => null);
  const added: { text: string; x: number; other: boolean }[] = [];
  let [i, k, shift, tail] = [0, 0, 0, old[0].x];
  for (const [oi, ni] of [
    ...sameWords(
      old.map((w) => w.text),
      now,
    ),
    [old.length, now.length],
  ]) {
    if (oi > i || ni > k) {
      const text = now.slice(k, ni).join(' ');
      // New words start where the first word they replace stood, or a space after the last word of the line.
      const cx = i < old.length ? old[i].x + shift : end(old[old.length - 1]) + shift + space;
      // The words of the picture are boxes of ink: new text is set by its ink too, not by its blank sides.
      // New words take the weight of the words they replace (of the word before, when they replace none).
      const other = !!old[Math.min(i < oi ? i : Math.max(0, i - 1), old.length - 1)].other;
      const [before, after] = text ? bearings(text, other) : [0, 0];
      const width = text ? measure(text, o.size, other) - before - after : 0;
      if (text) {
        added.push({ text, x: cx - before, other });
        tail = cx + width;
      }
      if (oi < old.length)
        shift = (text ? cx + width + (oi > 0 ? old[oi].x - end(old[oi - 1]) : space) : cx) - old[oi].x;
    }
    if (oi < old.length) {
      slide[oi] = shift;
      tail = end(old[oi]) + shift;
    }
    [i, k] = [oi + 1, ni + 1];
  }
  // A right-aligned line keeps its right edge and a centred one its centre: everything slides the other way.
  const grown = tail - end(old[old.length - 1]);
  const anchor = o.align === 'right' ? -grown : o.align === 'center' ? -grown / 2 : 0;
  const [dx, dy] = [o.x - s.at.x, o.y - s.at.y];
  const px = (v: number) => Math.round(v * s.ppp) / s.ppp;

  const moved: ScanPlan['moved'] = [];
  const cleared = slide.map((along) => along === null);
  old.forEach((w, at) => {
    const along = slide[at];
    if (along === null) return;
    const [mx, my] = [px(along + anchor + dx), px(s.slope * (along + anchor) + dy)];
    if (!mx && !my) return;
    cleared[at] = true;
    moved.push({ x: w.x - WORD_PAD, y: line.y, w: w.w + 2 * WORD_PAD, h: line.h, dx: mx, dy: my });
  });
  const erase: Box[] = [];
  for (let at = 0; at < old.length; at++) {
    if (!cleared[at]) continue;
    let last = at;
    while (cleared[last + 1]) last++;
    erase.push({
      x: old[at].x - WORD_PAD,
      y: line.y,
      w: end(old[last]) - old[at].x + 2 * WORD_PAD,
      h: line.h,
    });
    at = last;
  }
  return {
    erase,
    moved,
    drawn: added.map(({ text, x, other }) => ({
      text,
      x: x + anchor + dx,
      baseline: s.baseline + s.slope * (x + anchor - s.x) + dy,
      ...(other ? { other } : {}),
    })),
    slope: s.slope,
  };
}

/** The words two lines share, in order (a longest common subsequence): pairs of their places in each. */
function sameWords(a: readonly string[], b: readonly string[]): [number, number][] {
  const longest = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1));
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      longest[i][j] =
        a[i] === b[j] ? longest[i + 1][j + 1] + 1 : Math.max(longest[i + 1][j], longest[i][j + 1]);
  const pairs: [number, number][] = [];
  for (let i = 0, j = 0; i < a.length && j < b.length;) {
    if (a[i] === b[j]) pairs.push([i++, j++]);
    else if (longest[i + 1][j] >= longest[i][j + 1]) i++;
    else j++;
  }
  return pairs;
}

/** The width of a space where a font does not say, as a share of the size. */
const SPACE = 0.25;

// ---------------------------------------------------------------------------
// The picture laid over the scan
// ---------------------------------------------------------------------------

/** A small repeatable random source (mulberry32): the same patch gives the same grain in preview and file. */
export function randomSource(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A whole number from a text (FNV-1a), to seed randomSource. */
export function seedOf(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  return h >>> 0;
}

/** A value of the normal distribution (mean 0, deviation 1). */
export const normal = (random: () => number) =>
  Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());

/** A rectangle of whole pixels inside a picture. */
export interface PxRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Grow a mask by `r` pixels in every direction. */
function grow(mask: Uint8Array, w: number, h: number, r: number): Uint8Array {
  const pass = (from: Uint8Array, step: number, count: number, lines: number, stride: number) => {
    const to = new Uint8Array(from.length);
    for (let l = 0; l < lines; l++)
      for (let p = 0; p < count; p++) {
        if (!from[l * stride + p * step]) continue;
        for (let k = Math.max(0, p - r); k <= Math.min(count - 1, p + r); k++) to[l * stride + k * step] = 1;
      }
    return to;
  };
  return pass(pass(mask, 1, w, h, w), w, h, w, 1);
}

export interface PatchInput {
  /** The scan under the patch. */
  crop: Raster;
  /** Parts cleared to paper, and words set down again `dx`, `dy` pixels away, in the crop's pixels. */
  erase: PxRect[];
  moved: (PxRect & { dx: number; dy: number })[];
  /** How much new ink each pixel takes (0–1), already blurred like the scan; null without new text. */
  synth: Float32Array | null;
  /** The colour new ink is drawn in, and its opacity. */
  ink: Rgb;
  opacity?: number;
  /** The line as it was read: its paper, its ink (for what counts as ink), its grain and blur. */
  paper: Rgb;
  inkWas: Rgb;
  noise: number;
  blur: number;
  bitonal?: boolean;
  seed: number;
}

/**
 * The RGBA picture laid over the scan for one change. Cleared ink is filled with the paper around it (each row
 * from the paper at both its ends, grained like the page); moved words are set down as the very pixels they are in
 * the scan (their ink and the soft edge around it); new text is drawn in the ink over that. Every other pixel is
 * transparent, in the paper's colour so that a viewer smoothing the patch adds no dark fringe. Null when nothing
 * changes.
 */
export function composePatch(p: PatchInput): Uint8ClampedArray | null {
  const { width: w, height: h, data } = p.crop;
  const n = w * h;
  const out = new Uint8ClampedArray(n * 4);
  for (let i = 0; i < n; i++) out.set(p.paper, 4 * i);
  const [paperL, inkL] = [luminance(...p.paper), luminance(...p.inkWas)];
  const d = darkness(p.crop, paperL, inkL);
  const random = randomSource(p.seed);
  const inside = (r: PxRect) => ({
    x0: Math.max(0, r.x),
    y0: Math.max(0, r.y),
    x1: Math.min(w, r.x + r.w),
    y1: Math.min(h, r.y + r.h),
  });

  // 1. What is ink: clearly off the paper, and the soft edge around it (wider on taller lines, whose picture
  //    format rings further from the letters).
  const least = Math.max(0.06, (3 * p.noise + 4) / Math.max(1, Math.abs(paperL - inkL)));
  const tall = Math.min(...[...p.erase, ...p.moved].map((r) => r.h), Infinity);
  const reach = Math.max(Math.round(p.blur * 1.5) + 1, Math.min(6, Math.round(tall * 0.08)));
  // Ruled lines (an underline, the border of a table) are not letters: they stay where they are.
  const ruled = rules(d, w, h, least, Math.max(24, (Number.isFinite(tall) ? tall : 24) * 2.5));
  const inked = new Uint8Array(n);
  for (let i = 0; i < n; i++) if (d[i] > least && !ruled[i]) inked[i] = 1;
  const near = grow(inked, w, h, Number.isFinite(reach) ? reach : 2);
  for (let i = 0; i < n; i++) if (ruled[i]) near[i] = 0;
  const mask = new Uint8Array(n);
  for (const r of p.erase) {
    const b = inside(r);
    for (let y = b.y0; y < b.y1; y++) for (let x = b.x0; x < b.x1; x++) mask[y * w + x] = near[y * w + x];
  }

  // 2. Fill it row by row from the paper at both ends of each inked stretch, then even the rows out.
  const fill = new Float32Array(n * 3);
  const middle = (values: number[]) => values.sort((x, y) => x - y)[values.length >> 1];
  /** The paper next to an inked stretch: the middle of the five pixels beside it (a stray dark one does not count). */
  const paperAt = (x: number, y: number, step: number): Rgb | null => {
    const found: number[][] = [[], [], []];
    // Past ink that stays (a cleared part ends inside a word's soft edge), no further than a few letters.
    let q = x;
    for (let far = 0; far < 24 && q >= 0 && q < w && near[y * w + q]; far++) q += step;
    for (; found[0].length < 5 && q >= 0 && q < w && !near[y * w + q]; q += step)
      for (let c = 0; c < 3; c++) found[c].push(data[4 * (y * w + q) + c]);
    return found[0].length ? [middle(found[0]), middle(found[1]), middle(found[2])] : null;
  };
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      if (!mask[y * w + x]) continue;
      let last = x;
      while (last + 1 < w && mask[y * w + last + 1]) last++;
      const left = paperAt(x - 1, y, -1);
      const right = paperAt(last + 1, y, 1);
      const [from, to] = [left ?? right ?? p.paper, right ?? left ?? p.paper];
      for (let q = x; q <= last; q++) {
        const t = (q - x + 1) / (last - x + 2);
        for (let c = 0; c < 3; c++) fill[3 * (y * w + q) + c] = from[c] + (to[c] - from[c]) * t;
      }
      x = last;
    }
  // A row above or below: filled paper, the page's own paper, or (ink that stays) the line's paper.
  const value = (x: number, y: number, c: number) => {
    const i = y * w + x;
    return mask[i] ? fill[3 * i + c] : near[i] || ruled[i] ? p.paper[c] : data[4 * i + c];
  };
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (!mask[i]) continue;
      const speck = p.bitonal ? 0 : normal(random) * p.noise;
      for (let c = 0; c < 3; c++) {
        const above = y > 0 ? value(x, y - 1, c) : fill[3 * i + c];
        const below = y < h - 1 ? value(x, y + 1, c) : fill[3 * i + c];
        out[4 * i + c] = (above + 2 * fill[3 * i + c] + below) / 4 + speck;
      }
      out[4 * i + 3] = 255;
    }

  // 3. The moved words, as they are in the picture.
  for (const m of p.moved) {
    const b = inside(m);
    for (let y = b.y0; y < b.y1; y++)
      for (let x = b.x0; x < b.x1; x++) {
        const [tx, ty] = [x + m.dx, y + m.dy];
        if (!near[y * w + x] || tx < 0 || ty < 0 || tx >= w || ty >= h) continue;
        out.set(data.subarray(4 * (y * w + x), 4 * (y * w + x) + 3), 4 * (ty * w + tx));
        out[4 * (ty * w + tx) + 3] = 255;
      }
  }

  // 4. The new text, in the ink.
  const opacity = p.opacity ?? 1;
  let any = false;
  for (let i = 0; i < n; i++) {
    const cover = p.synth ? p.synth[i] * opacity : 0;
    const a = p.bitonal ? (cover >= 0.5 ? 1 : 0) : cover;
    if (a > 0.01) {
      const speck = p.bitonal ? 0 : normal(random) * p.noise * a;
      const opaque = out[4 * i + 3] === 255;
      for (let c = 0; c < 3; c++)
        out[4 * i + c] = (opaque ? out[4 * i + c] * (1 - a) + p.ink[c] * a : p.ink[c]) + speck;
      if (!opaque) out[4 * i + 3] = Math.round(a * 255);
    }
    any ||= out[4 * i + 3] > 0;
  }
  return any ? out : null;
}

// ---------------------------------------------------------------------------
// PNG
// ---------------------------------------------------------------------------

let crcTable: Uint32Array | undefined;
function crc32(bytes: Uint8Array): number {
  crcTable ??= Uint32Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  let crc = 0xffffffff;
  for (const b of bytes) crc = crcTable[(crc ^ b) & 255] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

/**
 * RGBA pixels as a PNG file. A canvas cannot write this one: it stores colours multiplied by their alpha, so the
 * paper colour under the transparent pixels (see composePatch) would come out black.
 */
export async function encodePng(rgba: Uint8ClampedArray, w: number, h: number): Promise<Uint8Array> {
  const raw = new Uint8Array((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) raw.set(rgba.subarray(y * w * 4, (y + 1) * w * 4), y * (w * 4 + 1) + 1);
  const packed = new Uint8Array(
    await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer(),
  );
  const chunk = (type: string, body: Uint8Array) => {
    const bytes = new Uint8Array(12 + body.length);
    const view = new DataView(bytes.buffer);
    view.setUint32(0, body.length);
    for (let i = 0; i < 4; i++) bytes[4 + i] = type.charCodeAt(i);
    bytes.set(body, 8);
    view.setUint32(8 + body.length, crc32(bytes.subarray(4, 8 + body.length)));
    return bytes;
  };
  const header = new Uint8Array(13);
  const view = new DataView(header.buffer);
  view.setUint32(0, w);
  view.setUint32(4, h);
  header.set([8, 6, 0, 0, 0], 8); // 8 bits per channel, RGBA
  const parts = [
    Uint8Array.of(137, 80, 78, 71, 13, 10, 26, 10),
    chunk('IHDR', header),
    chunk('IDAT', packed),
    chunk('IEND', new Uint8Array(0)),
  ];
  const out = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let at = 0;
  for (const part of parts) {
    out.set(part, at);
    at += part.length;
  }
  return out;
}
