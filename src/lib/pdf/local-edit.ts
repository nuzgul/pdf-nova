/**
 * Localized text edits: when a replaced paragraph only changes characters inside its original lines, every other
 * line keeps its original glyphs untouched, and only a changed line is written again: its unchanged characters
 * with their own glyph codes, fonts and positions (so they render exactly as before), the new characters after the
 * last kept one, and the rest of the line moved by the change in width. The line stays one piece of text in the
 * content, in reading order (search and copy work). Preview and export share this layout. Anything else (moved,
 * restyled, a line break added or removed) goes through the paragraph layout instead.
 */
import { visualLine, visualOrder } from './bidi';
import type { EmbeddedFont, SourceGlyph, TextObject, TextSource } from './editor-model';

/**
 * Arabic-script letters and marks: their glyph depends on their neighbours (joining forms), which the page's own
 * glyph codes cannot be picked for. Digits and punctuation of the script are not among them.
 */
const SHAPED =
  /[\u0610-\u061a\u0620-\u065f\u066e-\u06dc\u06df-\u06e8\u06ea-\u06ef\u06fa-\u06ff\u0750-\u077f\u08a0-\u08ff\ufb50-\ufdff\ufe70-\ufefc\p{M}]/u;

/** A point turned clockwise (y down) by `deg` about (cx, cy): how the editor turns rotated objects. */
export function turn(x: number, y: number, deg: number, cx: number, cy: number): [number, number] {
  const t = (deg * Math.PI) / 180;
  const [c, s, dx, dy] = [Math.cos(t), Math.sin(t), x - cx, y - cy];
  return [cx + dx * c - dy * s, cy + dx * s + dy * c];
}

/**
 * Rotated text: the move from the text object's frame to its cover's (the paragraph's), as each turns about its own
 * centre (lift.ts shifts the object so both put the text in the same place). Zero for upright text.
 */
export function coverShift(
  o: { x: number; y: number; w: number; h: number; rotation?: number },
  cover: { x: number; y: number; w: number; h: number },
): [number, number] {
  if (!o.rotation) return [0, 0];
  const [bx, by] = [o.x + o.w / 2, o.y + o.h / 2];
  const [px, py] = [cover.x + cover.w / 2, cover.y + cover.h / 2];
  const [rx, ry] = turn(px, py, -o.rotation, bx, by);
  return [rx - px, ry - py];
}

/** A glyph on a line of the page, in visual page points: its text, where it starts and where its advance ends. */
export interface LineGlyph {
  ch: string;
  x: number;
  end: number;
}

/**
 * Where each character of a line's text starts, from the line's glyphs sorted by x. Spaces may be gaps without a
 * glyph (they start where the previous glyph ends). A ligature ("ti" in Calibri) is one glyph for several
 * characters: they share its index and split its advance. Null when the text and the glyphs do not match (decomposed
 * accents, text pdf.js reads differently): such a line is never edited locally. For a right-to-left line `text` is
 * the line as seen (bidi.ts visualLine); a ligature of such a run holds its characters in reading order, so it is
 * matched backwards too.
 */
export function alignGlyphs(
  text: string,
  glyphs: readonly LineGlyph[],
): { xs: number[]; end: number; at: number[] } | null {
  if (!glyphs.length || /[\uD800-\uDFFF]/.test(text)) return null;
  const xs: number[] = [];
  /** The glyph index of each character, -1 for a space that is only a gap. */
  const at: number[] = [];
  let g = 0;
  let end = glyphs[0].x;
  const skipBlank = () => {
    while (g < glyphs.length && !glyphs[g].ch.trim()) g++;
  };
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === ' ') {
      // The space glyph (fonts often give it no Unicode value), or only a gap.
      if (glyphs[g] && !glyphs[g].ch.trim()) {
        xs.push(glyphs[g].x);
        at.push(g);
        end = glyphs[g++].end;
      } else {
        xs.push(end);
        at.push(-1);
      }
      continue;
    }
    skipBlank();
    const glyph = glyphs[g];
    const n = glyph?.ch.length ?? 0;
    const backwards = n > 1 ? [...glyph.ch].reverse().join('') : '';
    if (
      !glyph ||
      (glyph.ch !== ch && !(n > 1 && (text.startsWith(glyph.ch, i) || text.startsWith(backwards, i))))
    )
      return null;
    for (let j = 0; j < Math.max(1, n); j++) {
      xs.push(glyph.x + ((glyph.end - glyph.x) * j) / Math.max(1, n));
      at.push(g);
    }
    i += Math.max(1, n) - 1;
    end = glyph.end;
    g++;
  }
  skipBlank();
  return g === glyphs.length ? { xs, end, at } : null;
}

/** What must stay as lifted for a text to be edited locally: everything that places or styles its glyphs. */
export function styleKey(o: TextObject): string {
  return JSON.stringify([
    o.page,
    o.x,
    o.y,
    o.w,
    o.size,
    o.font,
    o.bold,
    o.italic,
    o.weight,
    o.color,
    o.fill,
    o.outline,
    o.skew,
    o.opacity,
    o.letterSpacing,
    o.wordSpacing,
    o.hScale,
    o.rotation,
    o.align,
    o.lineHeight,
    o.underline,
    o.overflow,
    o.embeddedFont?.id,
  ]);
}

export interface LocalLine {
  text: string;
  baseline: number;
  /** Where each character starts (visual page points). */
  xs: number[];
  /** Where the line's last character ends. */
  end: number;
  /**
   * Each character's glyph in one of the source fonts (kept, or new in the font of the text it lands in); null for a
   * gap (a space with no glyph) or a ligature's later characters; undefined for a new character in the text's font.
   */
  glyphs: (SourceGlyph | undefined)[];
  /**
   * For a new character a source font cannot show: the style of the text it lands in, when not the text object's own
   * (a letter typed in a bold 12 pt label of a regular 11 pt paragraph).
   */
  styles?: (Face | undefined)[];
  /**
   * For a new character not written in a source font: the source font (TextSource.fonts index) of the text it lands
   * in, whose paint (colour, outline) and rise it takes.
   */
  paints?: (number | undefined)[];
}

/** The style of the text a new character lands in: weight, slant, size, horizontal scaling, look-alike face. */
export interface Face {
  bold: boolean;
  italic: boolean;
  size: number;
  hScale: number;
  /** The library face that looks like that text's font (TextSource fonts), when loaded. */
  standIn?: EmbeddedFont;
}

/**
 * Whether a new character's face is another weight or slant than the text's: it is then set in that text's
 * look-alike face, else in a standard face of that weight.
 */
export const restyled = (o: Pick<TextObject, 'bold' | 'italic'>, face?: Face): face is Face =>
  !!face && (face.bold !== !!o.bold || face.italic !== !!o.italic);

/**
 * A changed line: its first changed character, where the replaced characters end and how many new ones take their
 * place, the first character that keeps its place, and the span of the page it changes (visual x): the original
 * glyphs from the first change up to that character, which the editor covers and draws again.
 */
interface LocalEditLine {
  line: number;
  /**
   * First original character that moves or changes: `from`, or earlier in a line that keeps its right edge or its
   * centre (the text before the change then moves left).
   */
  start: number;
  from: number;
  /** End of the replaced characters in the original line (the first kept one after them). */
  replaced: number;
  /** Number of new characters written from `from` on. */
  added: number;
  /** First original character from which on nothing moves (the line's length when the rest of it moves). */
  to: number;
  cut: { x: number; end: number };
  /** Points by which the edited line runs past the room it has (the next text on its row, or the page margin). */
  overflow?: number;
}

export interface LocalLayout {
  /** Every line as drawn: unchanged lines at their original positions. */
  lines: LocalLine[];
  /** The lines that changed (none when the text is as it was). */
  edits: LocalEditLine[];
}

/** The most an edited line runs past its room, in points (0 when every line fits). */
export const layoutOverflow = (l: LocalLayout) => Math.max(0, ...l.edits.map((e) => e.overflow ?? 0));

/** Where the glyph of character k ends (a ligature's from its first character), or where the next starts for a gap. */
function glyphEnd(line: TextSource['lines'][number], k: number): number {
  const g = line.glyphs[k];
  if (!g) return k + 1 < line.xs.length ? line.xs[k + 1] : line.end;
  let first = k;
  while (first > 0 && line.glyphs[first - 1] === g) first--;
  return line.xs[first] + g[2];
}

/** Characters two strings share at the start and, after that, at the end. */
function common(a: string, b: string): [number, number] {
  let p = 0;
  while (p < a.length && p < b.length && a[p] === b[p]) p++;
  let s = 0;
  while (s < a.length - p && s < b.length - p && a.at(-1 - s) === b.at(-1 - s)) s++;
  return [p, s];
}

/**
 * The new text cut into the original lines: each line's new text, the join spaces kept, so that the fewest
 * characters change (several fields of a block can be edited at once). Null when no such cut exists (a line break
 * removed) or the text is too large to try.
 */
function splitLines(lines: readonly string[], after: string): string[] | null {
  if (lines.length === 1) return [after];
  const starts = [0, ...[...after].flatMap((ch, i) => (ch === ' ' ? [i + 1] : []))];
  if (lines.length > 40 || starts.length > 400) return null;
  const cost = (a: string, b: string) => {
    const [p, s] = common(a, b);
    return a.length + b.length - 2 * (p + s);
  };
  // best maps where the next line starts in `after` to the cheapest cut of the lines before it. Of two cuts
  // changing as many characters, the one that changes fewer lines wins (half a character per changed line): a word
  // typed at the end of a line stays on that line instead of starting the next one.
  const CHANGED_LINE = 0.5;
  let best = new Map<number, { total: number; cut: string[] }>([[0, { total: 0, cut: [] }]]);
  lines.forEach((line, k) => {
    const next = new Map<number, { total: number; cut: string[] }>();
    for (const [at, prev] of best) {
      const ends = k === lines.length - 1 ? [after.length + 1] : starts.filter((s) => s > at);
      for (const end of ends) {
        const text = after.slice(at, end - 1);
        const changed = cost(line, text);
        const total = prev.total + changed + (changed ? CHANGED_LINE : 0);
        const known = next.get(end);
        if (!known || total < known.total) next.set(end, { total, cut: [...prev.cut, text] });
      }
    }
    best = next;
  });
  return best.get(after.length + 1)?.cut ?? null;
}

/** A word gap absorbs a change of width up to this share of the line's natural word gap. */
const GAP_ABSORB = 0.5;
/**
 * The space (em) a longer cell leaves to the next one on its row while the row has room for it: more than the gap
 * under which two numbers read as one text (paragraphs.ts CELL_GAP, 0.3 em), so the saved file opened again still
 * has two cells.
 */
const ROOM_MARGIN = 0.32;
/** A gap this many natural word gaps wide or more is positioned (a tab stop, a column), not a word gap. */
const POSITIONED = 2;

const median = (v: readonly number[]) => {
  if (!v.length) return 0;
  const s = [...v].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

type SourceLine = TextSource['lines'][number];
/**
 * The spacing a line's producer put between glyphs beyond their advances (Skia writes CSS letter-spacing and
 * word-spacing into the glyph positions, with no Tc or Tw): after a letter, and after a space glyph. The median, so
 * kerned pairs do not count; 0 for a line set by its advances (Tc and Tw are in the advances already).
 */
function lineSpacing(line: SourceLine, kerned: (pair: string) => boolean): { letter: number; word: number } {
  const [letter, word]: number[][] = [[], []];
  for (let k = 0; k + 1 < line.text.length; k++) {
    const [g, h] = [line.glyphs[k], line.glyphs[k + 1]];
    // Pairs a font kerns say nothing of the spacing (a line of capitals can have more kerned pairs than not).
    if (!g || !h || g === h || line.text[k + 1] === ' ' || kerned(line.text.slice(k, k + 2))) continue;
    (line.text[k] === ' ' ? word : letter).push(line.xs[k + 1] - glyphEnd(line, k));
  }
  // Not rounded to 0 when tiny: Skia's positions sit about 1e-5 pt off the PDF's widths, glyph after glyph, and
  // new glyphs placed with that median come back closer to where Chromium put them (measured: fewer pixels).
  return { letter: median(letter), word: median(word) };
}

/**
 * The line's natural word gap: from the end of a letter to the next word, as its producer sets it (the space glyph's
 * advance, or the font's, with the line's spacing). It does not change when an edit moves words, unlike the gaps.
 */
function naturalGap(line: SourceLine, sp: { letter: number; word: number }, font: () => number): number {
  const k = [...line.text].findIndex((ch, j) => ch === ' ' && !!line.glyphs[j]);
  return sp.letter + (k >= 0 ? line.glyphs[k]![2] : font()) + sp.word;
}

/**
 * The word gaps (index of the first space of each) of line `i` of a justified paragraph when the edit keeps them
 * (the paragraph's last line is not justified): none otherwise.
 */
function justifiedGaps(
  o: TextObject,
  src: TextSource,
  i: number,
  before: string,
  after: string,
  anchor: string,
): number[] {
  const spaces = (t: string) => t.trim().split(/ +/).length;
  if (
    o.align !== 'justify' ||
    anchor !== 'start' ||
    i >= src.lines.length - 1 ||
    spaces(before) !== spaces(after)
  )
    return [];
  const out: number[] = [];
  const first = before.search(/\S/);
  for (let k = first; k < before.trimEnd().length; k++)
    if (before[k] === ' ' && before[k - 1] !== ' ') out.push(k);
  return out;
}

/**
 * Whether a paragraph's producer kerned it like the look-alike face kerns (Chromium kerns Arial as Arimo does): at
 * least one of the paragraph's own pairs in font `ctx` is kerned as the face says, and none contradicts it. Never for a
 * producer that does not kern (its kerned pairs sit at their advances) or kerns otherwise.
 */
function kernsLike(src: TextSource, ctx: number, kern: (pair: string) => number): boolean {
  const font = src.fonts[ctx];
  if (!font) return false;
  // The same font program at the same size, whichever entry holds it.
  const same = (i: number) =>
    src.fonts[i]?.ref.descriptorId === font.ref.descriptorId &&
    Math.abs(src.fonts[i].size - font.size) < 1e-3;
  const kerned = (pair: string) => Math.abs(kern(pair)) > KERN_TOLERANCE;
  let agree = 0;
  for (const line of src.lines) {
    if (line.visual !== undefined) continue;
    const sp = lineSpacing(line, kerned);
    for (let k = 0; k + 1 < line.text.length; k++) {
      const [g, h] = [line.glyphs[k], line.glyphs[k + 1]];
      const pair = line.text.slice(k, k + 2);
      if (!g || !h || g === h || !same(g[0]) || !same(h[0]) || !/^\S\S$/.test(pair)) continue;
      if ((k > 0 && line.glyphs[k - 1] === g) || (k + 2 < line.text.length && line.glyphs[k + 2] === h))
        continue;
      const seen = line.xs[k + 1] - glyphEnd(line, k) - sp.letter;
      const want = kern(pair);
      if (Math.abs(want) <= KERN_TOLERANCE && Math.abs(seen) <= KERN_TOLERANCE) continue;
      if (Math.abs(seen - want) > KERN_TOLERANCE) return false;
      agree++;
    }
  }
  return agree > 0;
}

/** Points within which a pair's kerning on the page counts as the face's (Chromium positions to 1/64 pt or better). */
const KERN_TOLERANCE = 0.02;

/** What faceKern needs of a fontkit font. */
interface KernFace {
  unitsPerEm: number;
  layout(
    text: string,
    features?: Record<string, boolean>,
  ): { glyphs: { advanceWidth: number }[]; positions: { xAdvance: number }[] };
}
const kernCache = new WeakMap<object, Map<string, number>>();

/**
 * A face's kerning of two characters at size 1 (em fraction), from its own pair adjustment (GPOS or kern table): 0
 * when it has none, or when the face writes the pair as one glyph.
 */
export function faceKern(font: KernFace, pair: string): number {
  let cache = kernCache.get(font);
  if (!cache) kernCache.set(font, (cache = new Map()));
  let k = cache.get(pair);
  if (k === undefined) {
    try {
      const run = font.layout(pair, { liga: false, clig: false, dlig: false, calt: false });
      k =
        run.glyphs.length === 2
          ? (run.positions[0].xAdvance - run.glyphs[0].advanceWidth) / font.unitsPerEm
          : 0;
    } catch {
      k = 0;
    }
    cache.set(pair, k);
  }
  return k;
}

/**
 * The layout of a replaced paragraph whose changes each stay inside one original line, or null when it must be laid
 * out as a paragraph. In a changed line the characters before the first change keep their glyphs and places, the
 * new characters follow at their font's widths and the spacing (Tc, Tw, and the letter- and word-spacing the producer
 * wrote into the positions) of the text they land in, kerned as the line's own pairs or, where the line shows its
 * producer kerned like the look-alike face, as that face kerns (`kern`); a removed character takes its spacing with
 * it. The rest of the word keeps its glyphs and spacing, moved by the difference in width. The next word gap absorbs
 * that difference while it is at most half the line's natural word gap, so the rest of the line keeps its place;
 * otherwise the rest of the line moves with the word. The rule does not depend on the gap as it is now, so editing
 * back takes the same way and restores the original positions. A justified line shares the difference among its word
 * gaps. `advance` is a character's width at the text's size, before Tc, Tw and Tz (the measure the preview and the
 * export share).
 *
 * A line keeps the edge it is aligned on (TextSource.anchor): right-aligned text (an amount in a column) keeps its
 * right edge, so the text BEFORE the change gives way instead (the gap before the edited word first, mirrored);
 * centred text keeps its centre. Layout Lock (the default): a line too wide for its room is still laid out in place
 * and reports by how much (`overflow`), it is never re-wrapped; null only in Reflow mode or for a change that is
 * not inside the original lines (a line break added or removed, a restyled text).
 */
export function localLayout(
  o: TextObject,
  advance: (ch: string, face?: Face) => number,
  /** The look-alike face's kerning of a pair of characters, in points at the text's (or `face`'s) size. */
  kern?: (pair: string, face?: Face) => number,
): LocalLayout | null {
  const src: TextSource | undefined = o.source;
  if (
    !src ||
    o.layoutMode === 'reflow' ||
    o.text.includes('\n') ||
    styleKey(o) !== src.style ||
    /[\uD800-\uDFFF]/.test(o.text)
  )
    return null;
  if (src.text === o.text) return { lines: src.lines, edits: [] };
  // The lines as they were typed in (which line a character typed where two lines meet belongs to), else the cut
  // that changes the fewest characters.
  const typedLines =
    o.lineTexts?.length === src.lines.length && o.lineTexts.join(' ') === o.text ? o.lineTexts : null;
  const cut =
    typedLines ??
    splitLines(
      src.lines.map((l) => l.text),
      o.text,
    );
  if (!cut) return null;
  const scale = (o.hScale ?? 100) / 100;
  const tc = o.letterSpacing ?? 0;
  const tw = o.wordSpacing ?? 0;
  // New characters take the font of the text they land in (a regular value after a bold label stays regular): in
  // it they reuse the paragraph's own glyph and its distance to the next character when the paragraph has that pair
  // (fonts converted from scans hold several glyphs per letter, and kern), else the font's own code; a character
  // the font lacks is written in its look-alike face (or a standard face) of the same weight and slant.
  const own = new Map<string, NonNullable<SourceGlyph>>();
  const pairs = new Map<string, number>();
  for (const l of src.lines) {
    const seen = l.visual ?? l.text;
    [...seen].forEach((ch, k) => {
      const g = l.glyphs[k];
      // A ligature's characters share one glyph: it is not the glyph of any one of them. A letter whose shape
      // depends on its neighbours has no glyph of its own either.
      if (!g || g === l.glyphs[k - 1] || g === l.glyphs[k + 1] || SHAPED.test(ch)) return;
      const key = `${g[0]}|${ch}`;
      if (!own.has(key)) own.set(key, g);
      if (l.glyphs[k + 1] && !pairs.has(key + seen[k + 1]))
        pairs.set(key + seen[k + 1], l.xs[k + 1] - l.xs[k]);
    });
  }
  const edits: LocalEditLine[] = [];
  const lines: LocalLine[] = [];
  for (const [i, source] of src.lines.entries()) {
    if (cut[i] === source.text) {
      lines.push(source);
      continue;
    }
    // A line with right-to-left text is edited as it is seen, left to right: its glyphs lie in that order.
    const now = source.visual === undefined ? cut[i] : visualLine(cut[i]);
    if (now === null) return null;
    const line = source.visual === undefined ? source : { ...source, text: source.visual };
    let [c, s] = common(line.text, now);
    // A change inside a ligature writes the whole ligature again.
    while (c > 0 && line.glyphs[c] && line.glyphs[c] === line.glyphs[c - 1]) c--;
    let d = line.text.length - s;
    while (d < line.text.length && line.glyphs[d] && line.glyphs[d] === line.glyphs[d - 1]) d++;
    s = line.text.length - d;
    if (source.visual !== undefined) {
      // In place only what needs no shaping: digits, Latin, punctuation, Hebrew. Arabic letters taken out or put
      // in, or two of them parted or brought together, change the forms of their neighbours: the paragraph is
      // laid out again (shaped) instead.
      const [gone, come] = [line.text.slice(c, d), now.slice(c, now.length - s)];
      if (SHAPED.test(gone) || SHAPED.test(come)) return null;
      if ((!gone || !come) && SHAPED.test(line.text[c - 1] ?? '') && SHAPED.test(line.text[d] ?? ''))
        return null;
    }
    const at = (k: number) => (k < line.xs.length ? line.xs[k] : line.end);
    // The font of the text the new characters land in: the replaced glyph's, else its neighbours'. Of those, the one
    // that has the most of the new characters (itself or another subset of its typeface): a letter typed over a
    // look-alike letter of an earlier edit is written in the line's own font again when that font has it.
    const typed = [...now.slice(c, now.length - s)];
    const has = (f: number) =>
      typed.filter((ch) => [f, ...(src.fonts[f]?.siblings ?? [])].some((i) => src.fonts[i]?.ref.glyphs?.[ch]))
        .length;
    const near = [line.glyphs[c], line.glyphs[c - 1], line.glyphs[d]].flatMap((g) => (g ? [g[0]] : []));
    const ctx = near.reduce((best, f) => (has(f) > has(best) ? f : best), near[0] ?? -1);
    const font = src.fonts[ctx];
    const face: Face | undefined =
      font &&
      (!!font.bold !== !!o.bold ||
        !!font.italic !== !!o.italic ||
        Math.abs(font.size - o.size) > 0.01 ||
        font.hScale !== (o.hScale ?? 100))
        ? {
            bold: !!font.bold,
            italic: !!font.italic,
            size: font.size,
            hScale: font.hScale,
            standIn: font.standIn,
          }
        : undefined;
    const styles: (Face | undefined)[] = [];
    const paints: (number | undefined)[] = [];
    // The spacing of the text the new characters land in: its own Tc and Tw when known (not the paragraph's
    // estimated tracking, which positioned gaps inflate).
    const [ctc, ctw] = font ? [font.tc ?? 0, font.tw ?? 0] : [tc, tw];
    const len = line.text.length;
    // The spacing the producer wrote into the glyph positions (Skia: CSS letter- and word-spacing), which new
    // characters take and removed ones take with them.
    const sp = lineSpacing(line, (pair) => !!kern && Math.abs(kern(pair, face)) > KERN_TOLERANCE);
    const after = (ch: string) => (ch === ' ' ? sp.word : sp.letter);
    // Kerning of new pairs (the look-alike face's), only where the line's own pairs show the producer kerned like it.
    const kerns = source.visual === undefined && kern && kernsLike(src, ctx, (pair) => kern(pair, face));
    const K = (a: string | undefined, b: string | undefined) =>
      kerns && a && b && a.trim() && b.trim() ? kern!(a + b, face) : 0;
    // Where the new characters start: where the replaced ones started, the kerning with the glyph before them
    // changed to the new pair's; after a line's last glyph, past its spacing.
    const begin =
      c < len
        ? at(c) +
          (c > 0 && line.glyphs[c - 1] && line.glyphs[c]
            ? K(line.text[c - 1], now[c]) - K(line.text[c - 1], line.text[c])
            : 0) +
          (c > 0 && line.glyphs[c - 1] && !line.glyphs[c] ? after(line.text[c - 1]) : 0)
        : line.end +
          (c > 0 && line.glyphs[c - 1] ? after(line.text[c - 1]) + K(line.text[c - 1], now[c]) : 0);
    // The new characters: their glyphs and where each starts, measured from the first one.
    const fresh: (SourceGlyph | undefined)[] = [];
    const rel: number[] = [];
    let width = 0;
    /** Whether the last new character is placed by the paragraph's own distance to the next one (kerning kept). */
    let paired = false;
    for (let k = c; k < now.length - s; k++) {
      const ch = now[k];
      // The font of the text it lands in, else another subset of the same typeface on the page.
      let [index, code] = [ctx, font?.ref.glyphs?.[ch]];
      for (const sibling of code ? [] : (font?.siblings ?? [])) {
        code = src.fonts[sibling]?.ref.glyphs?.[ch];
        if (code) {
          index = sibling;
          break;
        }
      }
      const reused = own.get(`${ctx}|${ch}`);
      // A copy: the same array next to its original would read as one ligature (writeLine writes it once).
      const glyph: SourceGlyph | undefined = reused
        ? [...reused]
        : font && code
          ? [index, code[0], ((code[1] * font.size + ctc + (ch === ' ' ? ctw : 0)) * font.hScale) / 100]
          : undefined;
      rel.push(width);
      fresh.push(glyph);
      styles[k] = glyph ? undefined : face;
      if (!glyph && ctx >= 0) paints[k] = ctx;
      const pair = pairs.get(`${ctx}|${ch}${now[k + 1]}`);
      paired = pair !== undefined;
      width +=
        pair ??
        (glyph
          ? glyph[2]
          : (advance(ch, face) + ctc + (ch === ' ' ? ctw : 0)) * (face ? face.hScale / 100 : scale)) +
          // A space with no glyph after it is a gap that starts where the glyph before it ends.
          (k + 1 === now.length - s && d < len && !line.glyphs[d] ? 0 : after(ch)) +
          K(ch, now[k + 1]);
    }
    // The change of width: measured from where the replaced characters' last glyph ended (and its spacing), so a
    // gap after them (a superscript on another baseline, a tab stop) keeps its width; a pair distance already holds
    // the gap to the next character.
    const removedEnd =
      paired && d < len
        ? line.xs[d]
        : d > c
          ? glyphEnd(line, d - 1) +
            (line.glyphs[d - 1] && (d >= len || line.glyphs[d])
              ? after(line.text[d - 1]) + (d < len ? K(line.text[d - 1], line.text[d]) : 0)
              : 0)
          : c < len
            ? at(c)
            : begin;
    const shift = begin + width - removedEnd;
    const changes = Math.abs(shift) >= 1e-6;
    let anchor = changes ? src.anchor || 'start' : 'start';
    // How far the text before the change and the text after it move, and which of it does: nothing when the width
    // is the same. A line gives way on the side it is not aligned on: only up to the next word gap when that gap
    // can take the difference, else to the end of the line on that side.
    let [pre, post] =
      anchor === 'end' ? [-shift, 0] : anchor === 'center' ? [-shift / 2, shift / 2] : [0, shift];
    // A longer cell of a row whose cells nearly touch: it grows where the row has room, as near to its own edge
    // as that allows; with no room left on either side it runs over both by the same amount.
    if (shift > 0 && src.room) {
      const spare = o.size * ROOM_MARGIN;
      const [lo, hi] = [shift - src.room[0] + spare, src.room[1] - spare];
      post = Math.min(shift, Math.max(0, lo <= hi ? Math.min(hi, Math.max(lo, post)) : (lo + hi) / 2));
      pre = post - shift;
      anchor = !post ? 'end' : !pre ? 'start' : 'center';
    }
    let start = c;
    let to = d;
    // A word gap takes the difference while it is at most half the line's natural word gap (its space glyph and
    // spacing), whatever the gap is now: so editing back takes the same way and restores the line exactly.
    const natural = naturalGap(line, sp, () =>
      font?.ref.glyphs?.[' ']
        ? ((font.ref.glyphs[' '][1] * font.size + ctc + ctw) * font.hScale) / 100
        : (advance(' ') + tc + tw) * scale,
    );
    // A positioned gap (a tab stop, a column: twice the natural one or more) is layout, not spacing: it takes the
    // change while it stays between half and twice its width (an amount grows into it, its label stays).
    const absorbs = (gap: number, change: number) =>
      gap > 0 &&
      (gap < POSITIONED * natural
        ? gap - change > 0 && Math.abs(change) <= natural * GAP_ABSORB
        : gap - change >= 0.5 * gap && gap - change <= 2 * gap);
    if (changes && post) {
      to = len;
      const j = line.text.indexOf(' ', d);
      if (anchor === 'start' && j >= 0) {
        let m = j;
        while (m < len && line.text[m] === ' ') m++;
        const wordEnd = j > d ? glyphEnd(line, j - 1) : removedEnd;
        const gap = m < len ? line.xs[m] - wordEnd : 0;
        if (absorbs(gap, shift)) to = j;
      }
    }
    if (changes && pre) {
      start = 0;
      const j = line.text.lastIndexOf(' ', c - 1);
      if (anchor === 'end' && j >= 0) {
        let m = j;
        while (m > 0 && line.text[m - 1] === ' ') m--;
        const gap = m > 0 ? at(j + 1) - glyphEnd(line, m - 1) : 0;
        if (absorbs(gap, -pre)) start = j + 1;
      }
    }
    // Where each original character moves (before the change, and from the replaced ones on), and the new ones.
    let moveBefore = (k: number) => (k >= start ? pre : 0);
    let moveAfter = (k: number) => (k < to ? post : 0);
    let moveNew = pre;
    // A justified line (not a paragraph's last) keeps both edges: its word gaps share the difference, as a
    // justifying layout does, while each gives at most half a natural gap (the same both ways, so it reverses).
    const gaps = justifiedGaps(o, src, i, line.text, now, anchor);
    if (changes && gaps.length && Math.abs(shift) <= gaps.length * natural * GAP_ABSORB) {
      const share = shift / gaps.length;
      const before = (k: number) => gaps.filter((j) => j < k).length * share;
      moveBefore = (k) => -before(k);
      moveAfter = (k) => shift - before(k);
      moveNew = -before(c);
      start = Math.min(c, gaps[0] + 1);
      to = len;
    }
    const xs: number[] = [];
    const glyphs: (SourceGlyph | undefined)[] = [];
    for (let k = 0; k < c; k++) {
      xs.push(line.xs[k] + moveBefore(k));
      glyphs.push(line.glyphs[k]);
    }
    for (const [n, glyph] of fresh.entries()) {
      xs.push(begin + moveNew + rel[n]);
      glyphs.push(glyph);
    }
    for (let k = d; k < len; k++) {
      xs.push(line.xs[k] + moveAfter(k));
      glyphs.push(line.glyphs[k]);
    }
    // The room the line has: up to the next text on its rows (or the page margin) on the side it grows to.
    const right = Math.max(
      begin + moveNew + width,
      to === len ? line.end + moveAfter(len - 1) : to > d ? glyphEnd(line, to - 1) + post : -Infinity,
    );
    const left = start < c ? line.xs[start] + moveBefore(start) : begin + moveNew;
    const over = Math.max(right - src.limit, (src.limitLeft ?? -Infinity) - left);
    lines.push({
      text: now,
      baseline: line.baseline,
      xs,
      end:
        d < len
          ? line.end + moveAfter(len - 1)
          : fresh.length
            ? begin + moveNew + width
            : c > 0
              ? glyphEnd(line, c - 1) + moveBefore(c - 1)
              : begin + moveNew,
      glyphs,
      ...(styles.some(Boolean) ? { styles } : {}),
      ...(paints.some((p) => p !== undefined) ? { paints } : {}),
    });
    const end = to === len ? line.end : to > c ? glyphEnd(line, to - 1) : at(c);
    edits.push({
      line: i,
      start,
      from: c,
      replaced: d,
      added: now.length - s - c,
      to,
      cut: { x: at(start), end },
      ...(over > 0.5 ? { overflow: over } : {}),
    });
  }
  return { lines, edits };
}

/**
 * Where the cursor is in a text typed in place. The text is its lines joined by one space, so every place in it is
 * on exactly one line: the end of a line is before the space that joins it to the next, whose start is after it.
 * The geometry is the layout's (the glyphs' own places on the page), never a text box's: a browser wraps, centres
 * and measures the same characters differently.
 */
export interface CaretPlace {
  line: number;
  /** Characters of that line before the cursor. */
  col: number;
  x: number;
  baseline: number;
}

/** Where each line of the layout starts in the text. */
export function lineStarts(l: LocalLayout): number[] {
  let at = 0;
  return l.lines.map(({ text }) => {
    const start = at;
    at += text.length + 1;
    return start;
  });
}

/**
 * One line's characters in reading order with the places they are seen at: for a left-to-right line the glyphs'
 * own order; for a line with right-to-left text (its glyphs lie as seen) the order and directions the Unicode
 * bidirectional algorithm gives its text.
 */
function lineGeometry(o: TextObject, l: LocalLayout, i: number) {
  const { xs, end, text } = l.lines[i];
  const n = text.length;
  const start = lineStarts(l)[i];
  const bidi = o.source?.lines[i]?.visual === undefined ? null : visualOrder(o.text.slice(start, start + n));
  /** The place (from the left) of each character in reading order, and whether it runs right to left. */
  const pos = bidi ? bidi.order.map((_, k) => bidi.order.indexOf(k)) : null;
  const odd = (k: number) => !!bidi && bidi.levels[k] % 2 === 1;
  const left = (v: number) => xs[v];
  const right = (v: number) => (v + 1 < n ? xs[v + 1] : end);
  const at = (k: number) => (pos ? pos[k] : k);
  return {
    n,
    start,
    /** The edges of character k (reading order) as seen. */
    span: (k: number): [number, number] => [left(at(k)), right(at(k))],
    /** Where the cursor stands before character `col`: on that character's leading edge, or after the last one. */
    x(col: number): number {
      if (!n) return end;
      if (col < n) return odd(col) ? right(at(col)) : left(at(col));
      return odd(n - 1) ? left(at(n - 1)) : right(at(n - 1));
    },
    /** The cursor place nearest x: before a character when x is on its leading half, after it otherwise. */
    col(x: number): number {
      if (!n) return 0;
      let v = xs.findIndex((_, k) => x < right(k));
      if (v < 0) v = n - 1;
      const k = bidi ? bidi.order[v] : v;
      const leading = x < (left(v) + right(v)) / 2 !== odd(k);
      return leading ? k : k + 1;
    },
  };
}

/** The line and place of a cursor at `offset` of the text. */
export function caretPlace(o: TextObject, l: LocalLayout, offset: number): CaretPlace {
  const starts = lineStarts(l);
  let line = starts.findLastIndex((s) => s <= offset);
  if (line < 0) line = 0;
  const g = lineGeometry(o, l, line);
  const col = Math.max(0, Math.min(g.n, offset - g.start));
  return { line, col, x: g.x(col), baseline: l.lines[line].baseline };
}

/**
 * The place in a text's characters nearest a point of the page (visual points): where a click on it puts the cursor.
 * The line is the one whose letters the point is nearest to; the place in it comes from its glyphs' own positions.
 */
export function caretAt(o: TextObject, l: LocalLayout | null, x: number, y: number): number {
  const lines = l?.lines;
  if (!l || !lines?.length) return o.text.length;
  if (o.rotation) [x, y] = turn(x, y, -o.rotation, o.x + o.w / 2, o.y + o.h / 2);
  // The middle of the letters, a third of an em above the baseline.
  const off = (i: number) => Math.abs(lines[i].baseline - o.size / 3 - y);
  const i = lines.reduce((best, _, k) => (off(k) < off(best) ? k : best), 0);
  const g = lineGeometry(o, l, i);
  return Math.min(o.text.length, g.start + g.col(x));
}

/**
 * Where a cursor key takes the cursor: a line up or down keeps the horizontal place (`goalX`, the place the move
 * began at, kept over several lines), Home and End go to the ends of the line the cursor is on. Lines are the
 * page's, not a text box's.
 */
export function caretMove(
  o: TextObject,
  l: LocalLayout,
  offset: number,
  key: 'up' | 'down' | 'home' | 'end',
  goalX?: number,
): number {
  const at = caretPlace(o, l, offset);
  const g = lineGeometry(o, l, at.line);
  if (key === 'home') return g.start;
  if (key === 'end') return g.start + g.n;
  const to = at.line + (key === 'up' ? -1 : 1);
  if (to < 0) return 0;
  if (to >= l.lines.length) return o.text.length;
  const next = lineGeometry(o, l, to);
  return next.start + next.col(goalX ?? at.x);
}

/**
 * What a selection from `from` to `to` covers on the page: per line, the spans of its characters (several on a line
 * that mixes directions). The space that joins two lines has no place of its own.
 */
export function selectionSpans(
  o: TextObject,
  l: LocalLayout,
  from: number,
  to: number,
): { line: number; x: number; w: number; baseline: number }[] {
  const out: { line: number; x: number; w: number; baseline: number }[] = [];
  l.lines.forEach((line, i) => {
    const g = lineGeometry(o, l, i);
    const spans: [number, number][] = [];
    for (let k = Math.max(0, from - g.start); k < Math.min(g.n, to - g.start); k++) spans.push(g.span(k));
    spans.sort((a, b) => a[0] - b[0]);
    const joined: [number, number][] = [];
    for (const [x0, x1] of spans) {
      const last = joined.at(-1);
      if (last && x0 <= last[1] + 0.01) last[1] = Math.max(last[1], x1);
      else joined.push([x0, x1]);
    }
    for (const [x0, x1] of joined) out.push({ line: i, x: x0, w: x1 - x0, baseline: line.baseline });
  });
  return out;
}

/** The word (letters, digits and the marks inside them) around a place in a text, or the one character there. */
export function wordAt(text: string, offset: number): [number, number] {
  const word = (k: number) => /[\p{L}\p{N}\p{M}_]/u.test(text[k] ?? '');
  let k = Math.min(offset, text.length - 1);
  if (k < 0) return [0, 0];
  // A click after a word's last letter still means that word.
  if (!word(k) && k > 0 && word(k - 1) && k === offset) k--;
  if (!word(k)) return [k, k + 1];
  let [a, b] = [k, k + 1];
  while (a > 0 && word(a - 1)) a--;
  while (b < text.length && word(b)) b++;
  return [a, b];
}

/**
 * The lines of a text typed in place after an edit that leaves the cursor at `caret` of `next`: the edit is what
 * lies before the cursor (typed or pasted text ends there, a deletion happened there), so it lands on the line the
 * cursor was on, also where two lines meet or next to a character like it ("O" typed beside an "O", a space typed
 * at a line's end). Undefined when the edit took out the space between two lines (they are cut again by content)
 * or the text is not typed in place.
 */
export function editedLines(
  o: TextObject,
  l: LocalLayout | null,
  next: string,
  caret: number,
): string[] | undefined {
  if (!l || l.lines.length < 2 || next.includes('\n')) return undefined;
  const old = o.text;
  let tail = next.length - caret;
  let head: number;
  if (tail >= 0 && tail <= old.length && old.endsWith(next.slice(caret))) {
    const limit = Math.min(caret, old.length - tail);
    head = 0;
    while (head < limit && old[head] === next[head]) head++;
  } else [head, tail] = common(old, next);
  const [gone, grown] = [old.length - tail, next.length - old.length];
  // Each line's start moves with the text before it; a start whose joining space the edit removed is gone.
  const starts: number[] = [];
  for (const s of lineStarts(l).slice(1)) {
    if (s - 1 >= gone) starts.push(s + grown);
    else if (s - 1 < head) starts.push(s);
  }
  if (starts.length !== l.lines.length - 1) return undefined;
  return [0, ...starts].map((s, i) => next.slice(s, i < starts.length ? starts[i] - 1 : next.length));
}

/** A text object after typing changed its text to `text`, the cursor left at `caret`: its lines kept as typed. */
export function typedText(o: TextObject, l: LocalLayout | null, text: string, caret?: number): TextObject {
  const next = { ...o, text };
  const lines = caret === undefined ? undefined : editedLines(o, l, text, caret);
  if (lines) next.lineTexts = lines;
  else delete next.lineTexts;
  return next;
}

/**
 * Where the editor covers the page for a local edit: per changed line, its original glyphs from the first change to
 * the end of the line (visual page points); nothing when text is only added at a line's end.
 */
export function cutBoxes(o: TextObject, l: LocalLayout): CutBox[] {
  return l.edits.flatMap((e) => {
    if (e.cut.end - e.cut.x < 0.01) return [];
    const src = o.source?.lines[e.line];
    const baseline = l.lines[e.line].baseline;
    // The line's own glyphs from the change on, joined where they touch: a gap between them (a superscript of
    // another line, a tab stop) is not hidden, as the export does not remove what is there.
    const spans: [number, number][] = [];
    if (src)
      for (let k = e.start; k < e.to; k++) {
        const g = src.glyphs[k];
        if (!g || g === src.glyphs[k - 1]) continue;
        const [x0, x1] = [src.xs[k], src.xs[k] + Math.max(0, g[2])];
        const last = spans.at(-1);
        if (last && x0 <= last[1] + o.size * 0.05) last[1] = Math.max(last[1], x1);
        else spans.push([x0, x1]);
      }
    if (!spans.length) spans.push([e.cut.x, e.cut.end]);
    spans[0][0] = Math.min(spans[0][0], e.cut.x);
    return spans.map(([x0, x1]) => {
      const box = { x: x0, y: baseline - o.size, w: x1 - x0 + o.size * 0.05, h: o.size * 1.3 };
      return o.skew ? { ...box, skew: o.skew, baseline } : box;
    });
  });
}

/** A cut of the page; slanted text is cut along its slant (about its baseline) so the glyph before keeps its top. */
export interface CutBox {
  x: number;
  y: number;
  w: number;
  h: number;
  skew?: number;
  baseline?: number;
}

/** The corners of a cut box (visual page points), slanted when the text is. */
export function cutCorners(b: CutBox): [number, number][] {
  const lean = (y: number) => (b.skew ?? 0) * ((b.baseline ?? y) - y);
  const [top, bottom] = [b.y, b.y + b.h];
  return [
    [b.x + lean(top), top],
    [b.x + b.w + lean(top), top],
    [b.x + b.w + lean(bottom), bottom],
    [b.x + lean(bottom), bottom],
  ];
}
