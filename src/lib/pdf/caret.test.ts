/**
 * Where the cursor goes in a text typed in its original lines (local-edit.ts): the cursor, a click, a selection and
 * the cursor keys all go by the glyphs' own places on the page, and an edit lands on the line the cursor was on.
 * Regression for a two-line centred heading whose typing box wrapped the same words differently: a click on line
 * one put the cursor at the start of line two ("Od'achat").
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { loadBidi, visualLine } from './bidi';
import type { TextObject, TextSource } from './editor-model';
import {
  caretAt,
  caretMove,
  caretPlace,
  editedLines,
  lineStarts,
  localLayout,
  selectionSpans,
  styleKey,
  typedText,
  wordAt,
  type LocalLayout,
} from './local-edit';

/** A deterministic random source (mulberry32): a failing case is reproduced from its seed. */
function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A character's advance: by its code, so letters differ in width like a proportional font's. */
const advance = (ch: string) => (ch === ' ' ? 3 : 4 + (ch.charCodeAt(0) % 5));
const SIZE = 12;
const fonts: TextSource['fonts'] = [
  { ref: { descriptorId: 'F', resourceName: 'F', objectRef: '1 0 R', path: [] }, size: SIZE, hScale: 100 },
];

/** Lines of text as a centred (or left-aligned) paragraph around x = 300, 15 pt apart, every space a real glyph. */
function paragraph(texts: string[], anchor: TextSource['anchor'] = 'center', over: Partial<TextObject> = {}) {
  const lines = texts.map((text, i) => {
    const width = [...text].reduce((w, ch) => w + advance(ch), 0);
    let x = anchor === 'center' ? 300 - width / 2 : 100;
    const xs = [...text].map((ch) => {
      const at = x;
      x += advance(ch);
      return at;
    });
    return {
      text,
      baseline: 200 + i * 15,
      xs,
      end: x,
      glyphs: [...text].map((ch) => [0, ch.charCodeAt(0), advance(ch)] as const),
    };
  });
  const base = {
    id: 't',
    type: 'text',
    page: 0,
    x: 90,
    y: 188,
    w: 420,
    h: texts.length * 15 + 4,
    size: SIZE,
    font: 'Helvetica',
    ...over,
  } as TextObject;
  const source: TextSource = {
    text: texts.join(' '),
    lines,
    fonts,
    style: styleKey(base),
    limit: 590,
    limitLeft: 10,
    anchor,
  };
  const make = (text: string, lineTexts?: string[]): TextObject => ({
    ...base,
    text,
    source,
    ...(lineTexts ? { lineTexts } : {}),
  });
  return { make, source, lines };
}
const layoutOf = (o: TextObject): LocalLayout => {
  const l = localLayout(o, advance);
  if (!l) throw new Error('not typed in place');
  return l;
};
/** A point on the letters of line i at x. */
const on = (l: LocalLayout, i: number) => l.lines[i].baseline - SIZE / 3;

/** What typing does to a text and its cursor: the new value and where the cursor is left. */
type Typed = { value: string; caret: number };
const insert = (text: string, at: number, what: string): Typed => ({
  value: text.slice(0, at) + what + text.slice(at),
  caret: at + what.length,
});
const backspace = (text: string, at: number): Typed => ({
  value: text.slice(0, at - 1) + text.slice(at),
  caret: at - 1,
});
const del = (text: string, at: number): Typed => ({
  value: text.slice(0, at) + text.slice(at + 1),
  caret: at,
});
/** The object after an edit made with the keyboard, as the editor stores it. */
const typed = (o: TextObject, edit: Typed): TextObject =>
  typedText(o, localLayout(o, advance), edit.value, edit.caret);

const HEADING = ["Avis d'Opéré", "d'achat de Titres en Bourse"];

describe('the cursor of a text typed in place', () => {
  it('stands on the glyphs of the line it is in, for every place in a two-line centred heading', () => {
    const { make, lines } = paragraph(HEADING);
    const o = make(HEADING.join(' '));
    const l = layoutOf(o);
    expect(lineStarts(l)).toEqual([0, 13]);
    // Every place of line one, its end included (before the joining space).
    for (let k = 0; k <= 12; k++)
      expect(caretPlace(o, l, k)).toMatchObject({
        line: 0,
        col: k,
        x: k < 12 ? lines[0].xs[k] : lines[0].end,
      });
    // The start of line two is after the joining space.
    for (let k = 13; k <= 40; k++) {
      const col = k - 13;
      expect(caretPlace(o, l, k)).toMatchObject({
        line: 1,
        col,
        x: col < 27 ? lines[1].xs[col] : lines[1].end,
        baseline: 215,
      });
    }
  });

  it('a click goes to the character under it on the line under it (the reported bug: never the other line)', () => {
    const { make, lines } = paragraph(HEADING);
    const o = make(HEADING.join(' '));
    const l = layoutOf(o);
    // On the "O" of "Opéré" (line one): before it on its left half, after it on its right half.
    const [x0, x1] = [lines[0].xs[7], lines[0].xs[8]];
    expect(caretAt(o, l, x0 + (x1 - x0) * 0.25, on(l, 0))).toBe(7);
    expect(caretAt(o, l, x0 + (x1 - x0) * 0.75, on(l, 0))).toBe(8);
    // The same x on line two is another character of another word.
    expect(caretPlace(o, l, caretAt(o, l, x0 + 1, on(l, 1))).line).toBe(1);
    // Left and right of a line: its start and its end, not the neighbouring line's.
    expect(caretAt(o, l, 0, on(l, 0))).toBe(0);
    expect(caretAt(o, l, 1000, on(l, 0))).toBe(12);
    expect(caretAt(o, l, 0, on(l, 1))).toBe(13);
    expect(caretAt(o, l, 1000, on(l, 1))).toBe(40);
  });

  it('click and cursor agree for every place of every line (round trip), whatever the paragraph', () => {
    const rand = random(20261230);
    const words = [
      'Avis',
      "d'Opéré",
      'Total',
      '1 250,00',
      'TND',
      'été',
      'Œuvre',
      'A',
      'OO',
      'll',
      'WWW',
      '–',
      '(x)',
    ];
    for (let run = 0; run < 200; run++) {
      const texts = Array.from({ length: 1 + Math.floor(rand() * 4) }, () =>
        Array.from(
          { length: 1 + Math.floor(rand() * 5) },
          () => words[Math.floor(rand() * words.length)],
        ).join(' '),
      );
      const { make } = paragraph(texts, rand() < 0.5 ? 'center' : 'start');
      const o = make(texts.join(' '));
      const l = layoutOf(o);
      for (let k = 0; k <= o.text.length; k++) {
        const at = caretPlace(o, l, k);
        expect(
          caretAt(o, l, at.x, on(l, at.line)),
          `seed run ${run}, place ${k} of ${JSON.stringify(texts)}`,
        ).toBe(k);
      }
    }
  });

  it('follows a rotated text: the click is turned back into the text’s own frame', () => {
    const { make, lines } = paragraph(HEADING, 'center', { rotation: 90 });
    const o = make(HEADING.join(' '));
    const l = layoutOf(o);
    const [cx, cy] = [o.x + o.w / 2, o.y + o.h / 2];
    // The point of the "O" as seen after a quarter turn clockwise about the box's centre.
    const [px, py] = [lines[0].xs[7] + 1, on(l, 0)];
    const seen: [number, number] = [cx - (py - cy), cy + (px - cx)];
    expect(caretAt(o, l, seen[0], seen[1])).toBe(7);
  });

  it('cursor keys move by the page’s lines: up and down keep the horizontal place, Home and End the line', () => {
    const { make, lines } = paragraph(HEADING);
    const o = make(HEADING.join(' '));
    const l = layoutOf(o);
    // From the "O" of line one, down: the character of line two under it; up again: back on the "O".
    const down = caretMove(o, l, 7, 'down');
    expect(caretPlace(o, l, down).line).toBe(1);
    expect(Math.abs(caretPlace(o, l, down).x - lines[0].xs[7])).toBeLessThan(5);
    expect(caretMove(o, l, down, 'up', lines[0].xs[7])).toBe(7);
    // The first and last lines: up goes to the text's start, down to its end.
    expect(caretMove(o, l, 7, 'up')).toBe(0);
    expect(caretMove(o, l, 20, 'down')).toBe(40);
    expect(caretMove(o, l, 7, 'home')).toBe(0);
    expect(caretMove(o, l, 7, 'end')).toBe(12);
    expect(caretMove(o, l, 20, 'home')).toBe(13);
    expect(caretMove(o, l, 20, 'end')).toBe(40);
    // The end of line one and the start of line two are different places.
    expect(caretMove(o, l, 12, 'home')).toBe(0);
    expect(caretMove(o, l, 13, 'end')).toBe(40);
  });

  it('a selection covers its own characters on each line, and nothing of the space between two lines', () => {
    const { make, lines } = paragraph(HEADING);
    const o = make(HEADING.join(' '));
    const l = layoutOf(o);
    // "Opéré" alone.
    expect(selectionSpans(o, l, 7, 12)).toEqual([
      { line: 0, x: lines[0].xs[7], w: lines[0].end - lines[0].xs[7], baseline: 200 },
    ]);
    // From "Opéré" to "d'achat": the end of line one and the start of line two.
    const spans = selectionSpans(o, l, 7, 20);
    expect(spans.map((s) => s.line)).toEqual([0, 1]);
    expect(spans[1].x).toBe(lines[1].xs[0]);
    expect(spans[1].x + spans[1].w).toBeCloseTo(lines[1].xs[7], 6);
    expect(selectionSpans(o, l, 12, 13)).toEqual([]);
    expect(selectionSpans(o, l, 5, 5)).toEqual([]);
  });

  it('a double click takes the word under it', () => {
    const text = HEADING.join(' ');
    expect(text.slice(...wordAt(text, 8))).toBe('Opéré');
    expect(text.slice(...wordAt(text, 12))).toBe('Opéré');
    expect(text.slice(...wordAt(text, 0))).toBe('Avis');
    // Between a word and a mark: the word.
    expect(text.slice(...wordAt(text, 6))).toBe('d');
    expect('a , b'.slice(...wordAt('a , b', 2))).toBe(',');
    expect('1 250,00 TND'.slice(...wordAt('1 250,00 TND', 3))).toBe('250');
    expect(wordAt('', 0)).toEqual([0, 0]);
  });
});

describe('right-to-left lines', () => {
  beforeAll(() => loadBidi());

  /** One line as the page holds it: glyphs in the order seen, 10 pt each, from x = 100. */
  function rtl(text: string) {
    const visual = visualLine(text)!;
    const base = {
      id: 't',
      type: 'text',
      page: 0,
      x: 90,
      y: 188,
      w: 300,
      h: 20,
      size: SIZE,
      font: 'Helvetica',
    };
    const o = {
      ...base,
      text,
      source: {
        text,
        lines: [
          {
            text,
            visual,
            baseline: 200,
            xs: [...visual].map((_, k) => 100 + k * 10),
            end: 100 + visual.length * 10,
            glyphs: [...visual].map((ch) => [0, ch.charCodeAt(0), 10] as const),
          },
        ],
        fonts,
        style: styleKey(base as TextObject),
        limit: 590,
      },
    } as TextObject;
    return { o, l: layoutOf(o) };
  }

  it('the cursor before a Hebrew letter stands on its right edge, and a click there finds it', () => {
    const { o, l } = rtl('אבג');
    // Seen from the left: ג ב א. The start of the text is the right end of the line.
    expect(caretPlace(o, l, 0).x).toBe(130);
    expect(caretPlace(o, l, 1).x).toBe(120);
    expect(caretPlace(o, l, 3).x).toBe(100);
    expect(caretAt(o, l, 128, 196)).toBe(0);
    expect(caretAt(o, l, 122, 196)).toBe(1);
    expect(caretAt(o, l, 101, 196)).toBe(3);
    for (let k = 0; k <= 3; k++) expect(caretAt(o, l, caretPlace(o, l, k).x, 196)).toBe(k);
  });

  it('numbers inside right-to-left text: a click on a digit lands beside that digit', () => {
    const text = 'אב 12 גד';
    const { o, l } = rtl(text);
    const visual = visualLine(text)!;
    // "12" keeps its order inside the line; find where the "1" is seen and click its left half.
    const v = visual.indexOf('1');
    expect(caretAt(o, l, 100 + v * 10 + 2, 196)).toBe(text.indexOf('1'));
    expect(caretAt(o, l, 100 + v * 10 + 8, 196)).toBe(text.indexOf('1') + 1);
    // A selection of the number is one span over its two digits.
    expect(selectionSpans(o, l, 3, 5)).toEqual([{ line: 0, x: 100 + v * 10, w: 20, baseline: 200 }]);
    // A selection across the direction change is two spans.
    expect(selectionSpans(o, l, 1, 4).length).toBe(2);
  });
});

describe('an edit lands on the line the cursor is on', () => {
  it('"O" typed beside the "O" of line one stays in line one; line two keeps every glyph where it was', () => {
    const { make, lines } = paragraph(HEADING);
    const o = make(HEADING.join(' '));
    for (const at of [7, 8]) {
      const after = typed(o, insert(o.text, at, 'O'));
      const l = layoutOf(after);
      expect(l.lines.map((line) => line.text)).toEqual(["Avis d'OOpéré", HEADING[1]]);
      expect(l.lines[1]).toBe(lines[1]);
      expect(l.edits.map((e) => e.line)).toEqual([0]);
      // The cursor is right after the new letter, on line one.
      expect(caretPlace(after, l, at + 1)).toMatchObject({ line: 0, col: at + 1 });
    }
  });

  it('where two lines meet: typing at the end of line one or at the start of line two picks the line', () => {
    const { make } = paragraph(HEADING);
    const o = make(HEADING.join(' '));
    const lineTexts = (x: TextObject) => layoutOf(x).lines.map((line) => line.text);
    // A space, then a word, typed at the end of line one (after "Opéré"): the cut that changes the fewest characters
    // cannot tell the lines apart, the cursor can.
    let a = typed(o, insert(o.text, 12, ' '));
    expect(lineTexts(a)).toEqual(["Avis d'Opéré ", HEADING[1]]);
    a = typed(a, insert(a.text, 13, 'X'));
    expect(lineTexts(a)).toEqual(["Avis d'Opéré X", HEADING[1]]);
    // The same characters typed at the start of line two belong to line two.
    let b = typed(o, insert(o.text, 13, 'X'));
    expect(lineTexts(b)).toEqual([HEADING[0], "Xd'achat de Titres en Bourse"]);
    b = typed(b, insert(b.text, 14, ' '));
    expect(lineTexts(b)).toEqual([HEADING[0], "X d'achat de Titres en Bourse"]);
    // Both texts read the same: only the cursor told them apart.
    expect(a.text).toBe(b.text);
    // Backspace takes them out of the line they are in, and the heading is exactly as it was.
    a = typed(a, backspace(a.text, 14));
    a = typed(a, backspace(a.text, 13));
    expect(a.text).toBe(o.text);
    expect(layoutOf(a).edits).toEqual([]);
  });

  it('Backspace and Delete take the character at the cursor, also among characters like it', () => {
    const { make } = paragraph(['OOO OOO', 'OOO']);
    const o = make('OOO OOO OOO');
    const lineTexts = (x: TextObject) => layoutOf(x).lines.map((line) => line.text);
    expect(lineTexts(typed(o, backspace(o.text, 7)))).toEqual(['OOO OO', 'OOO']);
    expect(lineTexts(typed(o, del(o.text, 8)))).toEqual(['OOO OOO', 'OO']);
    expect(lineTexts(typed(o, insert(o.text, 7, 'O')))).toEqual(['OOO OOOO', 'OOO']);
    expect(lineTexts(typed(o, insert(o.text, 8, 'O')))).toEqual(['OOO OOO', 'OOOO']);
  });

  it('taking out the space between two lines hands the lines back to be cut by content', () => {
    const { make } = paragraph(HEADING);
    const o = make(HEADING.join(' '));
    expect(
      editedLines(o, layoutOf(o), ...(Object.values(backspace(o.text, 13)) as [string, number])),
    ).toBeUndefined();
    // A selection across the two lines replaced by a letter.
    const value = o.text.slice(0, 9) + 'X' + o.text.slice(16);
    expect(editedLines(o, layoutOf(o), value, 10)).toBeUndefined();
  });

  it('a text changed any other way (the Inspector, a paste of the whole text) ignores the typed lines', () => {
    const { make } = paragraph(HEADING);
    const stale = make("Avis d'Opéré d'achat de Titres en Banque", ['x', 'y']);
    expect(layoutOf(stale).lines.map((line) => line.text)).toEqual([
      HEADING[0],
      "d'achat de Titres en Banque",
    ]);
  });

  it('random typing: every edit changes only the line the cursor was on (2,000 edits, seeded)', () => {
    const rand = random(7);
    const pick = <T>(list: readonly T[]) => list[Math.floor(rand() * list.length)];
    const chars = ['O', 'e', ' ', "'", 'é', '1', 'W', 'i', ',', 'OO', 'de '];
    for (let run = 0; run < 100; run++) {
      const texts = Array.from({ length: 2 + Math.floor(rand() * 3) }, () =>
        Array.from({ length: 1 + Math.floor(rand() * 4) }, () =>
          pick(['Avis', "d'Opéré", 'OO', 'de', 'Titres', '12']),
        ).join(' '),
      );
      const { make } = paragraph(texts, pick(['center', 'start', 'end'] as const));
      let o = make(texts.join(' '));
      for (let step = 0; step < 20; step++) {
        const l = layoutOf(o);
        const before = l.lines.map((line) => line.text);
        const at = Math.floor(rand() * (o.text.length + 1));
        const place = caretPlace(o, l, at);
        const kind = pick(['insert', 'insert', 'backspace', 'delete'] as const);
        // Keys that would take out the space between two lines are another case (tested above).
        if (kind === 'backspace' && place.col === 0) continue;
        if (kind === 'delete' && place.col === before[place.line].length) continue;
        const what = pick(chars);
        const edit =
          kind === 'insert'
            ? insert(o.text, at, what)
            : kind === 'backspace'
              ? backspace(o.text, at)
              : del(o.text, at);
        const want = [...before];
        const line = before[place.line];
        want[place.line] =
          kind === 'insert'
            ? line.slice(0, place.col) + what + line.slice(place.col)
            : kind === 'backspace'
              ? line.slice(0, place.col - 1) + line.slice(place.col)
              : line.slice(0, place.col) + line.slice(place.col + 1);
        o = typed(o, edit);
        const label = `run ${run} step ${step}: ${kind} ${JSON.stringify(what)} at ${at} of ${JSON.stringify(before)}`;
        expect(o.lineTexts, label).toEqual(want);
        const now = localLayout(o, advance);
        expect(
          now?.lines.map((x) => x.text),
          label,
        ).toEqual(want);
        // Lines the edit did not touch are the very same glyphs at the very same places.
        now!.lines.forEach((x, i) => i !== place.line && expect(x, label).toEqual(l.lines[i]));
        // The cursor after the edit is on the line that was edited.
        expect(caretPlace(o, now!, edit.caret).line, label).toBe(place.line);
      }
    }
  });
});
