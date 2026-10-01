import { describe, expect, it } from 'vitest';
import { alignPages, diffSequences, diffWords, similarity } from './diff';

const chars = (s: string) => [...s];
const eq = (a: string, b: string) => a === b;

/** Apply an edit script to rebuild `b` from `a` (checks the script is complete and consistent). */
function rebuild(a: string[], b: string[]) {
  const edits = diffSequences(a, b, eq);
  const out: string[] = [];
  let ai = 0;
  let bi = 0;
  for (const e of edits) {
    expect(e.aStart).toBe(ai);
    expect(e.bStart).toBe(bi);
    if (e.op === 'equal') {
      expect(a.slice(e.aStart, e.aEnd)).toEqual(b.slice(e.bStart, e.bEnd));
      out.push(...a.slice(e.aStart, e.aEnd));
    } else if (e.op === 'insert') out.push(...b.slice(e.bStart, e.bEnd));
    ai = e.aEnd;
    bi = e.bEnd;
  }
  expect(ai).toBe(a.length);
  expect(bi).toBe(b.length);
  return { out, edits };
}

describe('diffSequences', () => {
  it('produces a minimal, complete edit script', () => {
    const { out, edits } = rebuild(chars('ABCABBA'), chars('CBABAC'));
    expect(out.join('')).toBe('CBABAC');
    // Myers' classic example: the shortest script has 5 edits (D = 5).
    const changed = edits
      .filter((e) => e.op !== 'equal')
      .reduce((n, e) => n + (e.aEnd - e.aStart) + (e.bEnd - e.bStart), 0);
    expect(changed).toBe(5);
  });

  it('handles empty, identical and disjoint inputs', () => {
    expect(diffSequences([], [], eq)).toEqual([]);
    expect(diffSequences(['a'], ['a'], eq)).toEqual([
      { op: 'equal', aStart: 0, aEnd: 1, bStart: 0, bEnd: 1 },
    ]);
    expect(rebuild([], chars('xyz')).out.join('')).toBe('xyz');
    expect(rebuild(chars('abc'), []).out.join('')).toBe('');
    expect(rebuild(chars('abc'), chars('xyz')).out.join('')).toBe('xyz');
  });

  it('stays correct on random inputs and when the work limit is hit', () => {
    let seed = 7;
    const rand = () => (seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31;
    for (let t = 0; t < 200; t++) {
      const a = Array.from({ length: Math.floor(rand() * 30) }, () => 'abcd'[Math.floor(rand() * 4)]);
      const b = Array.from({ length: Math.floor(rand() * 30) }, () => 'abcd'[Math.floor(rand() * 4)]);
      expect(rebuild(a, b).out).toEqual(b);
    }
    const big = Array.from({ length: 300 }, (_, i) => String(i));
    const other = big.map((x, i) => (i % 2 ? x : `${x}!`));
    const edits = diffSequences(big, other, eq, 10);
    expect(edits.length).toBeGreaterThan(0); // bounded: falls back to a coarse script
  });
});

describe('diffWords', () => {
  it('finds changed words with their character ranges', () => {
    const { a, b, edits } = diffWords('The fee is 100 euros per month.', 'The fee is 120 euros per year.');
    const deleted = edits
      .filter((e) => e.op === 'delete')
      .flatMap((e) => a.slice(e.aStart, e.aEnd).map((w) => w.text));
    const inserted = edits
      .filter((e) => e.op === 'insert')
      .flatMap((e) => b.slice(e.bStart, e.bEnd).map((w) => w.text));
    expect(deleted).toEqual(['100', 'month.']);
    expect(inserted).toEqual(['120', 'year.']);
    expect(a[3]).toMatchObject({ text: '100', start: 11, end: 14 });
  });

  it('ignores whitespace and Unicode-composition differences', () => {
    const { edits } = diffWords('Café  au\nlait', 'Café au lait');
    expect(edits.every((e) => e.op === 'equal')).toBe(true);
  });
});

describe('alignPages', () => {
  const p = (n: number) => `This is page ${n} with some distinctive words number${n} alpha${n} beta${n}`;

  it('pairs identical pages and reports inserted and removed pages', () => {
    const a = [p(1), p(2), p(3), p(4)];
    const b = [p(1), 'A completely new page about something else entirely', p(2), p(4)];
    expect(alignPages(a, b)).toEqual([
      { kind: 'same', a: 0, b: 0 },
      { kind: 'added', b: 1 },
      { kind: 'same', a: 1, b: 2 },
      { kind: 'removed', a: 2 },
      { kind: 'same', a: 3, b: 3 },
    ]);
  });

  it('pairs a lightly edited page as changed', () => {
    const edited = p(2).replace('distinctive', 'unusual');
    expect(alignPages([p(1), p(2)], [p(1), edited])).toEqual([
      { kind: 'same', a: 0, b: 0 },
      { kind: 'changed', a: 1, b: 1 },
    ]);
    expect(similarity(p(2), edited)).toBeGreaterThan(0.6);
  });
});
