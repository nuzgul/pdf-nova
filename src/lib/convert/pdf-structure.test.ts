import { describe, expect, it } from 'vitest';
import { buildBlocks, buildLines, cleanFontName, type TextPiece } from './pdf-structure';

const piece = (str: string, x: number, y: number, over: Partial<TextPiece> = {}): TextPiece => ({
  str,
  x,
  y,
  width: str.length * 5,
  size: 10,
  bold: false,
  italic: false,
  font: 'Arial',
  ...over,
});

describe('PDF structure reconstruction', () => {
  it('joins runs on a baseline and splits distant columns', () => {
    const lines = buildLines([
      piece('Hello', 72, 100),
      piece('world', 102, 100),
      piece('Right column', 400, 100),
    ]);
    expect(lines.map((l) => l.runs.map((r) => r.text).join(''))).toEqual(['Hello world', 'Right column']);
  });

  it('builds headings, paragraphs (with de-hyphenation) and bullets', () => {
    const lines = buildLines([
      piece('Annual Report', 72, 80, { size: 24, bold: true, width: 170 }),
      piece('This is the first line of a long para-', 72, 120, { width: 400 }),
      piece('graph that continues on the next line.', 72, 132, { width: 380 }),
      piece('• First point', 72, 170, { width: 80 }),
      piece('• Second point', 72, 184, { width: 90 }),
    ]);
    const blocks = buildBlocks(lines, 595);
    expect(blocks.map((b) => b.kind)).toEqual(['heading1', 'paragraph', 'bullet', 'bullet']);
    expect(blocks[1].runs.map((r) => r.text).join('')).toBe(
      'This is the first line of a long paragraph that continues on the next line.',
    );
    expect(blocks[2].runs[0].text).toBe('First point');
  });

  it('keeps bold/italic runs and detects centred lines', () => {
    const lines = buildLines([
      piece('Plain ', 72, 100, { width: 30 }),
      piece('bold', 102, 100, { bold: true, width: 20 }),
      piece('Centred title line', 247, 200, { width: 100 }),
    ]);
    const blocks = buildBlocks(lines, 595);
    expect(blocks[0].runs.map((r) => [r.text, r.bold])).toEqual([
      ['Plain ', false],
      ['bold', true],
    ]);
    expect(blocks[1].align).toBe('center');
  });

  it('cleans embedded font names', () => {
    expect(cleanFontName('ABCDEF+Arial-BoldMT', 'sans')).toBe('Arial');
    expect(cleanFontName('TimesNewRomanPSMT', 'serif')).toBe('Times New Roman');
    expect(cleanFontName('g_d0_f1', 'mono')).toBe('Courier New');
  });
});
