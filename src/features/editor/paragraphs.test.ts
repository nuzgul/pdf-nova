import { describe, expect, it } from 'vitest';
import { toParagraphs, type TextSegment } from './paragraphs';

/** Helvetica-ish: half an em per character. */
const seg = (text: string, x: number, baseline: number, over: Partial<TextSegment> = {}): TextSegment => ({
  text,
  x,
  baseline,
  w: text.length * (over.size ?? 11) * 0.5,
  size: 11,
  font: 'Helvetica',
  bold: false,
  italic: false,
  color: '#000000',
  sourceFont: 'Helvetica',
  letterSpacing: 0,
  ...over,
});

describe('editor paragraphs', () => {
  it('joins the lines of a paragraph, re-joining hyphenated words, and keeps the heading apart', () => {
    const paragraphs = toParagraphs([
      seg('Terms of service', 72, 100, { size: 18, bold: true }),
      seg('This agreement starts on the first day of the month and con-', 72, 130),
      seg('tinues for twelve months unless either party ends it in', 72, 144),
      seg('writing.', 72, 158),
      seg('A new paragraph begins after the short line.', 72, 186),
    ]);
    expect(paragraphs.map((p) => p.text)).toEqual([
      'Terms of service',
      'This agreement starts on the first day of the month and continues for twelve months unless either party ends it in writing.',
      'A new paragraph begins after the short line.',
    ]);
    const body = paragraphs[1];
    expect(body).toMatchObject({ x: 72, baseline: 130, size: 11, align: 'left', mixed: false });
    expect(body.lineHeight).toBeCloseTo(14 / 11);
    expect(body.lines.map((l) => l.baseline)).toEqual([130, 144, 158]);
    expect(body.h).toBeCloseTo(28 + 11 * 1.18);
  });

  it('keeps a bold word inside its line and edits the line in its main style', () => {
    const [p] = toParagraphs([
      seg('Total due is', 72, 100),
      seg('1,250.00', 72 + 12 * 5.5 + 3, 100, { bold: true }),
      seg('by Friday.', 72 + 20 * 5.5 + 6, 100),
    ]);
    expect(p.text).toBe('Total due is 1,250.00 by Friday.');
    expect(p).toMatchObject({ bold: false, mixed: true });
  });

  it('separates columns, list items, other colours and uneven spacing', () => {
    const texts = toParagraphs([
      seg('Left column first line', 50, 100),
      seg('Right column first line', 320, 100),
      seg('Left column second line', 50, 114),
      seg('Right column second line', 320, 114),
      seg('• First item', 50, 160),
      seg('• Second item', 50, 174),
      seg('Red note', 50, 220, { color: '#cc0000' }),
      seg('Black line', 50, 234),
      seg('Far below', 50, 300),
    ]).map((p) => p.text);
    expect(texts).toEqual([
      'Left column first line Left column second line',
      'Right column first line Right column second line',
      '• First item',
      '• Second item',
      'Red note',
      'Black line',
      'Far below',
    ]);
  });

  it('recognises centred paragraphs', () => {
    const mid = (text: string, baseline: number) => seg(text, 300 - (text.length * 5.5) / 2, baseline);
    const [p] = toParagraphs([mid('Thank you for your business', 400), mid('See you next year', 414)]);
    expect(p).toMatchObject({ align: 'center', text: 'Thank you for your business See you next year' });
  });
});
