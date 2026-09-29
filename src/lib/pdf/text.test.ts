import { describe, expect, it } from 'vitest';
import { itemsToLines, toMarkdown, toPlainText } from './text';

const item = (str: string, x: number, y: number, size = 10) => ({ str, transform: [size, 0, 0, size, x, y] });

describe('text extraction helpers', () => {
  it('groups items into lines in reading order', () => {
    const lines = itemsToLines([
      item('world', 50, 700),
      item('Hello ', 10, 700),
      item('Second line', 10, 680),
    ]);
    expect(lines.map((l) => l.text)).toEqual(['Hello world', 'Second line']);
  });

  it('builds plain text with optional page separators', () => {
    const pages = [
      { page: 1, lines: [{ text: 'A', size: 10 }] },
      { page: 2, lines: [{ text: 'B', size: 10 }] },
    ];
    expect(toPlainText(pages, false)).toBe('A\n\nB');
    expect(toPlainText(pages, true)).toContain('--- Page 2 ---');
  });

  it('infers Markdown headings and bullets from font size', () => {
    const md = toMarkdown(
      [
        {
          page: 1,
          lines: [
            { text: 'Title', size: 24 },
            { text: 'Section', size: 14 },
            { text: 'Body text here', size: 10 },
            { text: 'Body text again', size: 10 },
            { text: '• point', size: 10 },
          ],
        },
      ],
      false,
    );
    expect(md).toContain('# Title');
    expect(md).toContain('## Section');
    expect(md).toContain('- point');
  });
});
