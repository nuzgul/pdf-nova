/**
 * Localized text edits: when a replaced paragraph only changes characters inside its original lines, every other
 * line keeps its original glyphs untouched, and only a changed line is written again: its unchanged characters
 * with their own glyph codes, fonts and positions (so they render exactly as before), the new characters after the
 * last kept one, and the rest of the line moved by the change in width. The line stays one piece of text in the
 * content, in reading order (search and copy work). Preview and export share this layout. Anything else (moved,
 * restyled, a line break added or removed) goes through the paragraph layout instead.
 */
import type { SourceGlyph, TextObject, TextSource } from './editor-model';

/** A glyph on a line of the page, in visual page points: its text, where it starts and where its advance ends. */
export interface LineGlyph {
  ch: string;
  x: number;
  end: number;
}

/**
 * Where each character of a line's text starts, from the line's glyphs sorted by x. Spaces may be gaps without a
 * glyph (they start where the previous glyph ends). Null when the text and the glyphs do not match one to one
 * (ligatures, decomposed accents, text pdf.js reads differently): such a line is never edited locally.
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
  for (const ch of text) {
    if (ch === ' ') {
      if (glyphs[g]?.ch === ' ') {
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
    if (glyph?.ch !== ch) return null;
    xs.push(glyph.x);
    at.push(g);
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
  /** Each character's original glyph; null for a kept gap (a space with no glyph), undefined for a new character. */
  glyphs: (SourceGlyph | undefined)[];
}

/**
 * A changed line: its first changed character, and the span of the page it changes from there (visual x): the
 * original glyphs from that character on, which the editor covers and draws again.
 */
interface LocalEditLine {
  line: number;
  from: number;
  cut: { x: number; end: number };
}

export interface LocalLayout {
  /** Every line as drawn: unchanged lines at their original positions. */
  lines: LocalLine[];
  /** The lines that changed (none when the text is as it was). */
  edits: LocalEditLine[];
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
  // best maps where the next line starts in `after` to the cheapest cut of the lines before it.
  let best = new Map<number, { total: number; cut: string[] }>([[0, { total: 0, cut: [] }]]);
  lines.forEach((line, k) => {
    const next = new Map<number, { total: number; cut: string[] }>();
    for (const [at, prev] of best) {
      const ends = k === lines.length - 1 ? [after.length + 1] : starts.filter((s) => s > at);
      for (const end of ends) {
        const text = after.slice(at, end - 1);
        const total = prev.total + cost(line, text);
        const known = next.get(end);
        if (!known || total < known.total) next.set(end, { total, cut: [...prev.cut, text] });
      }
    }
    best = next;
  });
  return best.get(after.length + 1)?.cut ?? null;
}

/**
 * The layout of a replaced paragraph whose changes each stay inside one original line, or null when it must be laid
 * out as a paragraph. In a changed line the characters before the first change keep their glyphs and places, the
 * new characters follow at the text's widths and spacing, and the rest of the line keeps its glyphs and spacing,
 * moved by the difference in width. `advance` is a character's width at the text's size, before Tc, Tw and Tz (the
 * measure the preview and the export share).
 */
export function localLayout(o: TextObject, advance: (ch: string) => number): LocalLayout | null {
  const src: TextSource | undefined = o.source;
  if (!src || o.text.includes('\n') || styleKey(o) !== src.style || /[\uD800-\uDFFF]/.test(o.text))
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
  // A new character the paragraph already draws (at the text's size) reuses that very glyph: same code, font and
  // advance. Fonts converted from scans often hold several glyphs per letter, and the font's first is not always it.
  const own = new Map<string, NonNullable<SourceGlyph>>();
  // And from a character to the next, the distance the paragraph uses for that very pair (kerning, placed glyphs).
  const pairs = new Map<string, number>();
  for (const l of src.lines)
    [...l.text].forEach((ch, k) => {
      const g = l.glyphs[k];
      if (!g || Math.abs(src.fonts[g[0]].size - o.size) >= 0.5) return;
      if (!own.has(ch)) own.set(ch, g);
      if (l.glyphs[k + 1] && !pairs.has(ch + l.text[k + 1]))
        pairs.set(ch + l.text[k + 1], l.xs[k + 1] - l.xs[k]);
    });
  const edits: LocalEditLine[] = [];
  const lines: LocalLine[] = [];
  for (const [i, line] of src.lines.entries()) {
    const now = cut[i];
    if (now === line.text) {
      lines.push(line);
      continue;
    }
    const [c, s] = common(line.text, now);
    const d = line.text.length - s;
    const at = (k: number) => (k < line.xs.length ? line.xs[k] : line.end);
    const xs = line.xs.slice(0, c);
    const glyphs: (SourceGlyph | undefined)[] = line.glyphs.slice(0, c);
    let x = at(c);
    for (let k = c; k < now.length - s; k++) {
      const ch = now[k];
      const same = own.get(ch);
      xs.push(x);
      glyphs.push(same);
      x +=
        pairs.get(ch + now[k + 1]) ?? (same ? same[2] : (advance(ch) + tc + (ch === ' ' ? tw : 0)) * scale);
    }
    // The rest of the line keeps its glyphs and spacing, moved by the difference in width.
    const shift = x - at(d);
    for (let k = d; k < line.text.length; k++) {
      xs.push(line.xs[k] + shift);
      glyphs.push(line.glyphs[k]);
    }
    // Growing past the next text on its rows (or the page margin): the paragraph re-wraps instead.
    if (Math.max(x, line.end + shift) > src.limit + 0.5) return null;
    lines.push({ text: now, baseline: line.baseline, xs, glyphs });
    edits.push({ line: i, from: c, cut: { x: at(c), end: line.end } });
  }
  return { lines, edits };
}

/**
 * Where the editor covers the page for a local edit: per changed line, its original glyphs from the first change to
 * the end of the line (visual page points); nothing when text is only added at a line's end.
 */
export function cutBoxes(o: TextObject, l: LocalLayout): { x: number; y: number; w: number; h: number }[] {
  return l.edits.flatMap((e) => {
    if (e.cut.end - e.cut.x < 0.01) return [];
    const y = l.lines[e.line].baseline - o.size;
    return [{ x: e.cut.x, y, w: e.cut.end - e.cut.x + o.size * 0.05, h: o.size * 1.3 }];
  });
}
