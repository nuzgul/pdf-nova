import { describe, expect, it } from 'vitest';
import { partName, planSplit } from './split-plan';

describe('planSplit', () => {
  it('creates one part per range', () => {
    expect(planSplit('ranges', 10, { ranges: '1-3, 5, 8-10' }).parts.map((p) => p.pages)).toEqual([
      [0, 1, 2],
      [4],
      [7, 8, 9],
    ]);
  });

  it('extracts all selected pages into one part', () => {
    expect(planSplit('extract', 10, { ranges: '2, 4-5' }).parts).toEqual([{ pages: [1, 3, 4] }]);
  });

  it('chunks every N pages and bursts single pages', () => {
    expect(planSplit('every', 5, { every: 2 }).parts).toHaveLength(3);
    expect(planSplit('single', 3, {}).parts).toEqual([{ pages: [0] }, { pages: [1] }, { pages: [2] }]);
  });

  it('separates odd and even pages', () => {
    expect(planSplit('odd-even', 5, {}).parts.map((p) => p.pages)).toEqual([
      [0, 2, 4],
      [1, 3],
    ]);
  });

  it('returns a readable error for bad ranges', () => {
    const plan = planSplit('ranges', 3, { ranges: '5' });
    expect(plan.parts).toEqual([]);
    expect(plan.error?.message).toMatch(/does not exist/);
    expect(plan.error?.key).toBe('ranges.pageMissing');
  });
});

describe('partName', () => {
  it('fills the pattern tokens', () => {
    expect(partName('{name}_part_{n}', 'report', 0, [0, 1, 2, 3, 4], 4)).toBe('report_part_01');
    expect(partName('{name}_pp{pages}', 'report', 1, [7], 4)).toBe('report_pp8');
    expect(partName('', 'report', 9, [0, 1], 12)).toBe('report_part_10');
    expect(partName('{name}_pages_{pages}', 'book', 0, [1, 3, 4], 1)).toBe('book_pages_2_4-5');
  });
});
