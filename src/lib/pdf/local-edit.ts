/**
 * Localized text edits: when a replaced paragraph only changes characters inside its original lines, every other
 * line keeps its original glyphs untouched, and only a changed line is written again: its unchanged characters
 * with their own glyph codes, fonts and positions (so they render exactly as before), the new characters after the
 * last kept one, and the rest of the line moved by the change in width. The line stays one piece of text in the
 * content, in reading order (search and copy work). Preview and export share this layout. Anything else (moved,
 * restyled, a line break added or removed) goes through the paragraph layout instead.
 */
import { visualLine } from './bidi';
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

/** The next word gap absorbs a change of width while it stays between these multiples of its own width. */
const GAP_ABSORB = [0.5, 2] as const;

/**
 * The layout of a replaced paragraph whose changes each stay inside one original line, or null when it must be laid
 * out as a paragraph. In a changed line the characters before the first change keep their glyphs and places, the
 * new characters follow at their font's widths and the spacing (Tc, Tw) of the text they land in, and the rest of
 * the word keeps its glyphs and spacing, moved by the difference in width. The next word gap absorbs that
 * difference while it stays between half and twice its width, so the rest of the line keeps its place; otherwise
 * the rest of the line moves with the word. `advance` is a character's width at the text's size, before Tc, Tw and
 * Tz (the measure the preview and the export share).
 *
 * A line keeps the edge it is aligned on (TextSource.anchor): right-aligned text (an amount in a column) keeps its
 * right edge, so the text BEFORE the change gives way instead (the gap before the edited word first, mirrored);
 * centred text keeps its centre. Layout Lock (the default): a line too wide for its room is still laid out in place
 * and reports by how much (`overflow`), it is never re-wrapped; null only in Reflow mode or for a change that is
 * not inside the original lines (a line break added or removed, a restyled text).
 */
export function localLayout(o: TextObject, advance: (ch: string, face?: Face) => number): LocalLayout | null {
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
  const cut = splitLines(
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
          : (advance(ch, face) + ctc + (ch === ' ' ? ctw : 0)) * (face ? face.hScale / 100 : scale));
    }
    // The change of width: measured from where the replaced characters' last glyph ended, so a gap after them (a
    // superscript on another baseline, a tab stop) keeps its width; a pair distance already holds the gap to the
    // next character.
    const shift =
      at(c) + width - (paired && d < line.text.length ? line.xs[d] : d > c ? glyphEnd(line, d - 1) : at(c));
    const len = line.text.length;
    const changes = Math.abs(shift) >= 1e-6;
    const anchor = changes ? (src.anchor ?? 'start') : 'start';
    // How far the text before the change and the text after it move, and which of it does: nothing when the width
    // is the same. A line gives way on the side it is not aligned on: only up to the next word gap when that gap
    // can take the difference, else to the end of the line on that side.
    const [pre, post] =
      anchor === 'end' ? [-shift, 0] : anchor === 'center' ? [-shift / 2, shift / 2] : [0, shift];
    let start = c;
    let to = d;
    if (changes && post) {
      to = len;
      const j = line.text.indexOf(' ', d);
      if (anchor === 'start' && j >= 0) {
        let m = j;
        while (m < len && line.text[m] === ' ') m++;
        const wordEnd = j > d ? glyphEnd(line, j - 1) : at(c) + width - shift;
        const gap = m < len ? line.xs[m] - wordEnd : 0;
        if (gap > 0 && gap - shift >= GAP_ABSORB[0] * gap && gap - shift <= GAP_ABSORB[1] * gap) to = j;
      }
    }
    if (changes && pre) {
      start = 0;
      const j = line.text.lastIndexOf(' ', c - 1);
      if (anchor === 'end' && j >= 0) {
        let m = j;
        while (m > 0 && line.text[m - 1] === ' ') m--;
        const gap = m > 0 ? at(j + 1) - glyphEnd(line, m - 1) : 0;
        if (gap > 0 && gap + pre >= GAP_ABSORB[0] * gap && gap + pre <= GAP_ABSORB[1] * gap) start = j + 1;
      }
    }
    const xs: number[] = [];
    const glyphs: (SourceGlyph | undefined)[] = [];
    for (let k = 0; k < c; k++) {
      xs.push(line.xs[k] + (k >= start ? pre : 0));
      glyphs.push(line.glyphs[k]);
    }
    for (const [n, glyph] of fresh.entries()) {
      xs.push(at(c) + pre + rel[n]);
      glyphs.push(glyph);
    }
    for (let k = d; k < len; k++) {
      xs.push(line.xs[k] + (k < to ? post : 0));
      glyphs.push(line.glyphs[k]);
    }
    // The room the line has: up to the next text on its rows (or the page margin) on the side it grows to.
    const right = Math.max(
      at(c) + pre + width,
      to === len ? line.end + post : to > d ? glyphEnd(line, to - 1) + post : -Infinity,
    );
    const left = start < c ? line.xs[start] + pre : at(c) + pre;
    const over = Math.max(right - src.limit, (src.limitLeft ?? -Infinity) - left);
    lines.push({
      text: now,
      baseline: line.baseline,
      xs,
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
