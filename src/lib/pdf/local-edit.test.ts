import { describe, expect, it } from 'vitest';
import { loadBidi, visualLine } from './bidi';
import type { TextObject } from './editor-model';
import { alignGlyphs, layoutOverflow, localLayout, styleKey } from './local-edit';

const g = (ch: string, x: number, w = 5) => ({ ch, x, end: x + w });

describe('alignGlyphs', () => {
  it('matches characters to glyphs; a space without a glyph starts where the previous glyph ends', () => {
    // "Tel: +2" drawn as Tel | gap | : | + | 2, with no space glyphs.
    const glyphs = [g('T', 0), g('e', 5), g('l', 10), g(':', 17), g('+', 25), g('2', 30)];
    expect(alignGlyphs('Tel: +2', glyphs)).toEqual({
      xs: [0, 5, 10, 17, 22, 25, 30],
      end: 35,
      at: [0, 1, 2, 3, -1, 4, 5],
    });
    expect(alignGlyphs('Tel: +3', glyphs)).toBeNull();
    expect(alignGlyphs('Tel:', glyphs)).toBeNull();
  });
});

describe('localLayout', () => {
  /** Glyph refs [font 0, code = character code, advance 7], null for the gaps. */
  const refs = (text: string) =>
    [...text].map((ch) => (ch === ' ' ? null : ([0, ch.charCodeAt(0), 7] as const)));
  const fonts = [
    { ref: { descriptorId: 'F', resourceName: 'F', objectRef: '1 0 R', path: [] }, size: 12, hScale: 100 },
  ];
  const lines = [
    {
      text: 'N Facture: 0198',
      baseline: 82,
      // "F" to "a" is 6 (kerned), every other glyph 7 apart.
      xs: [0, 8, 17, 23, 31, 38, 43, 50, 57, 60, 63, 70, 77, 84, 91],
      end: 98,
      glyphs: refs('N Facture: 0198'),
    },
    {
      text: 'DATE : 12',
      baseline: 104,
      xs: [0, 9, 17, 25, 33, 36, 40, 44, 51],
      end: 58,
      glyphs: refs('DATE : 12'),
    },
  ];
  const base = {
    id: 't',
    type: 'text',
    page: 0,
    x: 0,
    y: 70,
    w: 120,
    h: 40,
    size: 12,
    font: 'Helvetica',
  } as TextObject;
  const o = (text: string, over: Partial<TextObject> = {}): TextObject => ({
    ...base,
    text,
    source: { text: 'N Facture: 0198 DATE : 12', lines, fonts, style: styleKey(base), limit: 200 },
    ...over,
  });
  const advance = () => 7;

  it('keeps every glyph before the change; the rest of the line keeps its glyphs, moved by the change in width', () => {
    const l = localLayout(o('N Facture: 0199 DATE : 12'), advance)!;
    expect(l.edits).toEqual([
      { line: 0, start: 14, from: 14, replaced: 15, added: 1, to: 15, cut: { x: 91, end: 98 } },
    ]);
    expect(l.lines[0].xs).toEqual(lines[0].xs);
    // Kept characters are their original glyphs; the new "9" is the paragraph's own "9" glyph (from "0198").
    expect(l.lines[0].glyphs.slice(0, 14)).toEqual(lines[0].glyphs.slice(0, 14));
    expect(l.lines[0].glyphs[14]).toEqual([0, 57, 7]);
    expect(l.lines[1]).toBe(lines[1]);
    const longer = localLayout(o('N Facture: 0198-2 DATE : 12'), advance)!;
    expect(longer.lines[0].text).toBe('N Facture: 0198-2');
    expect(longer.lines[0].xs.slice(15)).toEqual([98, 105]);
    // A wider character mid-line: the "2" after it keeps its glyph and moves right by the difference (1).
    const wider = localLayout(o('N Facture: 0198 DATE : W2'), (ch) => (ch === 'W' ? 8 : 7))!;
    expect(wider.lines[1].xs.slice(7)).toEqual([44, 52]);
    // "W" is not in the paragraph: written in the text's font (undefined).
    expect(wider.lines[1].glyphs.slice(7)).toEqual([undefined, [0, 50, 7]]);
    // A new pair the paragraph already has ("Fa") keeps its distance (6), not the glyph's advance (7).
    const kerned = localLayout(o('N Facture: 0198 DATE : Fa'), advance)!;
    expect(kerned.lines[1].xs.slice(7)).toEqual([44, 50]);
    // Two fields of the block in one edit: each line changes on its own.
    const both = localLayout(o('N Facture: 0199 DATE : 13'), advance)!;
    expect(both.edits.map((e) => [e.line, e.from])).toEqual([
      [0, 14],
      [1, 8],
    ]);
  });

  it('is the original when nothing changed, and null for a line break, a move or a restyle', () => {
    expect(localLayout(o('N Facture: 0198 DATE : 12'), advance)?.edits).toEqual([]);
    // Deleting "0198 " is deleting " 0198": inside the first line.
    expect(localLayout(o('N Facture: DATE : 12'), advance)?.lines[0].text).toBe('N Facture:');
    // The space joining the lines deleted: the joined word starts the second line, as re-wrapping would put it.
    expect(localLayout(o('N Facture: 0198DATE : 12'), advance)?.lines.map((l) => l.text)).toEqual([
      'N Facture:',
      '0198DATE : 12',
    ]);
    expect(localLayout(o('N Facture: 0199 DATE : 12', { x: 5 }), advance)).toBeNull();
    expect(localLayout(o('N Facture: 0199 DATE : 12', { size: 13 }), advance)).toBeNull();
    expect(localLayout(o('N Facture: 0199\nDATE : 12'), advance)).toBeNull();
    // Reflow mode: the paragraph is always laid out again.
    expect(localLayout(o('N Facture: 0199 DATE : 12', { layoutMode: 'reflow' }), advance)).toBeNull();
  });

  it('a word typed at the end of a line stays on that line (fewer changed lines win a tie)', () => {
    // "0198" replaced by "01 98": as many characters change whether "98" ends line 1 or starts line 2.
    const l = localLayout(o('N Facture: 01 98 DATE : 12'), advance)!;
    expect(l.lines.map((x) => x.text)).toEqual(['N Facture: 01 98', 'DATE : 12']);
    expect(l.edits.map((e) => e.line)).toEqual([0]);
  });

  it('Layout Lock: a line growing past its room stays in place and reports by how much', () => {
    // The next text on its rows is at 200 (limit): 15 dashes end at 203, 14 at 196.
    const over = localLayout(o(`N Facture: 0198${'-'.repeat(15)} DATE : 12`), advance)!;
    expect(over.edits[0].overflow).toBeCloseTo(3);
    expect(layoutOverflow(over)).toBeCloseTo(3);
    expect(over.lines[0].text).toBe(`N Facture: 0198${'-'.repeat(15)}`);
    const fits = localLayout(o(`N Facture: 0198${'-'.repeat(14)} DATE : 12`), advance)!;
    expect(fits.edits[0].overflow).toBeUndefined();
    expect(layoutOverflow(fits)).toBe(0);
  });

  it('a right-aligned line keeps its right edge: the text before the change gives way', () => {
    const right = (text: string) => {
      const base = o(text);
      return { ...base, source: { ...base.source!, anchor: 'end' as const, limitLeft: -20 } };
    };
    // "0198" → "01198" (one more 7 pt digit): "98" stays, and the 3 pt gap before the number cannot take 7 pt, so
    // all the text before the new digit moves left.
    const l = localLayout(right('N Facture: 01198 DATE : 12'), advance)!;
    const e = l.edits[0];
    expect([e.start, e.from, e.replaced, e.added, e.to]).toEqual([0, 13, 13, 1, 13]);
    expect(l.lines[0].xs[0]).toBe(lines[0].xs[0] - 7);
    expect(l.lines[0].xs.at(-1)).toBe(lines[0].xs.at(-1));
    // A change the gap can take (1 of 3 pt): only the start of the edited word moves.
    const narrow = localLayout(right('N Facture: 0W98 DATE : 12'), (ch) => (ch === 'W' ? 8 : 7))!;
    expect(narrow.edits[0].start).toBe(11);
    expect(narrow.lines[0].xs[11]).toBe(lines[0].xs[11] - 1);
    expect(narrow.lines[0].xs[10]).toBe(lines[0].xs[10]);
    expect(narrow.lines[0].xs.slice(13)).toEqual(lines[0].xs.slice(13));
    // Past the room on the left: reported.
    expect(
      layoutOverflow(localLayout(right(`N Facture: ${'0'.repeat(9)}0198 DATE : 12`), advance)!),
    ).toBeCloseTo(43);
  });

  it('a centred line keeps its centre: both sides give way by half the change', () => {
    const base = o('N Facture: 01198 DATE : 12');
    const l = localLayout(
      { ...base, source: { ...base.source!, anchor: 'center', limitLeft: -50 } },
      advance,
    )!;
    expect(l.lines[0].xs[0]).toBe(lines[0].xs[0] - 3.5);
    expect(l.lines[0].xs.at(-1)).toBe(lines[0].xs.at(-1)! + 3.5);
    expect([l.edits[0].start, l.edits[0].to]).toEqual([0, lines[0].text.length]);
  });
});

describe('right-to-left lines', () => {
  it('visualLine gives a line as it is seen, left to right, once the bidi algorithm is loaded', async () => {
    await loadBidi();
    // Digits keep their order; the Arabic word reads right to left, so its letters come reversed.
    expect(visualLine('رقم 2024')).toBe('2024 مقر');
    expect(visualLine('Total 12')).toBe('Total 12');
    // Brackets of a right-to-left run are mirrored.
    expect(visualLine('(رقم)')).toBe('(مقر)');
  });
});
