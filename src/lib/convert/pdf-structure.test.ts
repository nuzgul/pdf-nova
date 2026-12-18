import { describe, expect, it } from 'vitest';
import { buildBlocks, buildLines, cleanFontName, runGeometry, type TextPiece } from './pdf-structure';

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

  it('does not let whitespace runs bridge column gaps', () => {
    // pdf.js reports wide gaps as whitespace items spanning the gap.
    const lines = buildLines([
      piece('Q1', 100, 400),
      piece(' ', 110, 400, { width: 180 }),
      piece('Q2', 290, 400),
    ]);
    expect(lines.map((l) => [l.x0, l.runs.map((r) => r.text).join('')])).toEqual([
      [100, 'Q1'],
      [290, 'Q2'],
    ]);
  });

  it('reads size, direction and synthetic italics from the run transform', () => {
    expect(runGeometry([12, 0, 0, -12, 50, 100])).toEqual({ size: 12, angle: 0, oblique: false });
    // Slanted by LibreOffice to fake an italic: the size stays 12, not the slanted 12.7.
    const slanted = runGeometry([11.99, 0, -4.15, -11.99, 50, 100]);
    expect(slanted.size).toBeCloseTo(11.99);
    expect(slanted.oblique).toBe(true);
    // Rotated a quarter turn counter-clockwise (reads bottom to top).
    expect(runGeometry([0, -10, -10, 0, 0, 0]).angle).toBeCloseTo(-90);
    // Horizontally condensed text keeps its height as the size.
    expect(runGeometry([8, 0, 0, -12, 0, 0])).toEqual({ size: 12, angle: 0, oblique: false });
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
    expect(cleanFontName('BAAAAA+DejaVuSans-Oblique', 'sans')).toBe('DejaVu Sans');
  });
});

describe('right-to-left structure', () => {
  const text = (l: { runs: { text: string }[] }) => l.runs.map((r) => r.text).join('');

  it('orders the runs of an Arabic line from right to left and keeps Latin lines as they were', () => {
    const lines = buildLines([
      piece('مرحبا', 500, 100, { width: 30 }),
      piece('بالعالم', 440, 100, { width: 40 }),
      piece('اليوم', 400, 100, { width: 25 }),
      piece('Hello', 72, 140, { width: 25 }),
      piece('world', 102, 140, { width: 25 }),
    ]);
    expect(lines.map((l) => [text(l), l.rtl])).toEqual([
      ['مرحبا بالعالم اليوم', true],
      ['Hello world', false],
    ]);
  });

  it('keeps a Latin run in order inside an Arabic line', () => {
    const [line] = buildLines([
      piece('Total', 100, 100, { width: 25 }),
      piece('amount', 130, 100, { width: 30 }),
      piece('المجموع الكلي للفاتورة', 165, 100, { width: 110 }),
    ]);
    expect(text(line)).toBe('المجموع الكلي للفاتورة Total amount');
  });

  it('makes right-to-left paragraphs from ragged right-aligned lines', () => {
    // Flush with the right margin (x1 = 523), ragged on the left.
    const lines = buildLines([
      piece('هذا هو السطر الأول من الفقرة الطويلة جدا', 72, 100, { width: 451 }),
      piece('وهذا هو السطر الثاني منها', 303, 112, { width: 220 }),
      piece('فقرة جديدة', 423, 140, { width: 100 }),
    ]);
    const blocks = buildBlocks(lines, 595);
    expect(blocks.map((b) => [b.rtl, b.align, text(b)])).toEqual([
      [true, 'right', 'هذا هو السطر الأول من الفقرة الطويلة جدا وهذا هو السطر الثاني منها'],
      [true, 'right', 'فقرة جديدة'],
    ]);
  });
});
