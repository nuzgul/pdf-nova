import { describe, expect, it } from 'vitest';
import { chunkPages, formatIndices, parsePageSelection, parseRanges, rangesToIndices } from './ranges';

describe('parseRanges with non-ASCII input', () => {
  it('accepts Arabic-Indic, Persian and fullwidth digits and Arabic separators', () => {
    const expected = [
      { start: 0, end: 2 },
      { start: 4, end: 4 },
    ];
    expect(parseRanges('١-٣، ٥', 10)).toEqual(expected);
    expect(parseRanges('۱-۳؛ ۵', 10)).toEqual(expected);
    expect(parseRanges('１−３、５', 10)).toEqual(expected);
    expect(parseRanges('1—3, 5', 10)).toEqual(expected);
  });
});

describe('parseRanges', () => {
  it('parses single pages and ranges', () => {
    expect(parseRanges('1-3, 5', 10)).toEqual([
      { start: 0, end: 2 },
      { start: 4, end: 4 },
    ]);
  });

  it('supports open ranges and "last"', () => {
    expect(parseRanges('8-', 10)).toEqual([{ start: 7, end: 9 }]);
    expect(parseRanges('-2', 10)).toEqual([{ start: 0, end: 1 }]);
    expect(parseRanges('last', 10)).toEqual([{ start: 9, end: 9 }]);
    expect(parseRanges('5-end', 6)).toEqual([{ start: 4, end: 5 }]);
  });

  it('accepts en dashes and semicolons', () => {
    expect(parseRanges('1–2; 4', 5)).toEqual([
      { start: 0, end: 1 },
      { start: 3, end: 3 },
    ]);
  });

  it('rejects invalid input with helpful messages', () => {
    expect(() => parseRanges('', 5)).toThrow(/at least one/);
    expect(() => parseRanges('abc', 5)).toThrow(/not a valid/);
    expect(() => parseRanges('0', 5)).toThrow(/start at 1/);
    expect(() => parseRanges('7', 5)).toThrow(/does not exist/);
    expect(() => parseRanges('4-2', 5)).toThrow(/backwards/);
  });
});

describe('selection helpers', () => {
  it('flattens, de-duplicates and sorts', () => {
    expect(rangesToIndices(parseRanges('3, 1-2, 2', 5))).toEqual([2, 0, 1, 1]);
    expect(parsePageSelection('3, 1-2, 2', 5)).toEqual([0, 1, 2]);
  });

  it('formats indices compactly', () => {
    expect(formatIndices([0, 1, 2, 4, 6, 7])).toBe('1-3, 5, 7-8');
    expect(formatIndices([])).toBe('');
  });

  it('chunks pages', () => {
    expect(chunkPages(5, 2)).toEqual([[0, 1], [2, 3], [4]]);
    expect(() => chunkPages(5, 0)).toThrow();
  });
});
