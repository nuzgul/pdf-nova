import { describe, expect, it } from 'vitest';
import { lineAnchor } from './lift';
import type { TextRun } from './text-runs';

/** A run of lines [x, width], with its text. */
const run = (text: string, lines: [number, number][], more: Partial<TextRun> = {}): TextRun =>
  ({
    text,
    x: Math.min(...lines.map(([x]) => x)),
    w: Math.max(...lines.map(([x, w]) => x + w)) - Math.min(...lines.map(([x]) => x)),
    lines: lines.map(([x, w], i) => ({ text, x, w, baseline: 100 + i * 14 })),
    dir: 'ltr',
    ...more,
  }) as TextRun;

describe('lineAnchor: the edge a line keeps when an edit changes its width', () => {
  it('amounts in a column keep their right edge, also next to one of the same width', () => {
    const a = run('950.00', [[326, 34]]);
    const same = run('120.50', [[326, 34]]);
    const total = run('1,070.50', [[317, 43]]);
    // "120.50" shares both edges (says nothing), "1,070.50" only the right one.
    expect(lineAnchor(a, [a, same, total], 400)).toBe('end');
    // Only lines of the same width: a money amount is still taken as right-aligned.
    expect(lineAnchor(a, [a, same], 400)).toBe('end');
    // The same for an invoice number, which is not an amount: it stays left-aligned.
    const id = run('2025-001', [[326, 34]]);
    expect(lineAnchor(id, [id, run('2025-002', [[326, 34]])], 400)).toBe('start');
  });

  it('a shared left edge always wins', () => {
    const a = run('950.00', [[220, 34]]);
    expect(lineAnchor(a, [a, run('1200.00', [[220, 40]]), run('87.50', [[220, 28]])], 400)).toBe('start');
    // Left with one line, right with another: left.
    expect(lineAnchor(a, [a, run('Total', [[220, 20]]), run('7.00', [[234, 20]])], 400)).toBe('start');
  });

  it('words need two lines flush right with them, or one exactly; one roughly is not enough', () => {
    const a = run('Paid', [[340, 20]]);
    const pending = run('Pending', [[320.4, 40]]);
    expect(lineAnchor(a, [a, pending], 400)).toBe('start');
    expect(lineAnchor(a, [a, pending, run('Overdue', [[318, 42]])], 400)).toBe('end');
    // Two lines a producer set flush right (Chromium: the same right edge to 1e-5 pt).
    const total = run('Total amount due: 1,284.50', [[388.5585813, 145.4413994]]);
    const ref = run('Reference QX-2291 dated Monday', [[347.882798, 186.1171788]]);
    expect(lineAnchor(total, [total, ref], 595)).toBe('end');
    expect(lineAnchor(ref, [total, ref], 595)).toBe('end');
  });

  it('a title on the page centre, or centred with two other lines or one exactly, keeps its centre', () => {
    const title = run('Annual Report', [[150, 100]]);
    expect(lineAnchor(title, [title, run('Body', [[40, 200]])], 400)).toBe('center');
    const off = run('Caption', [[100, 60]]);
    expect(lineAnchor(off, [off, run('One', [[120.4, 20]])], 400)).toBe('start');
    expect(lineAnchor(off, [off, run('One', [[120.4, 20]]), run('Three', [[110, 40]])], 400)).toBe(
      'center',
    );
    // Chromium's two centred lines (centres 293.9992 and 293.99999) on a 595 pt page.
    const a = run('Annual Report of the Board', [[189.5742146, 208.849981]]);
    const b = run('Prepared in Lyon on 14 March 2026', [[198.4921792, 191.0156164]]);
    expect(lineAnchor(a, [a, b], 595)).toBe('center');
  });

  it('several lines say it themselves; rotated text is never anchored; right-to-left keeps its right edge', () => {
    const right = run('a b', [
      [200, 160],
      [260, 100],
    ]);
    expect(lineAnchor(right)).toBe('end');
    const centred = run('a b', [
      [100, 200],
      [150, 100],
    ]);
    expect(lineAnchor(centred)).toBe('center');
    const justified = run('a b', [
      [40, 300],
      [40, 300],
    ]);
    expect(lineAnchor(justified)).toBe('start');
    expect(lineAnchor({ ...right, rotation: 90 })).toBe('start');
    expect(lineAnchor(run('نص', [[40, 80]], { dir: 'rtl' }))).toBe('end');
  });
});
