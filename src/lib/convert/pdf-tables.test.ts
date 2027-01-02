import { describe, expect, it } from 'vitest';
import { buildLines, cellValue, pageRows, type TextBox } from './pdf-tables';

/** 10 pt Helvetica-ish run: 5 pt per character. */
const t = (str: string, x: number, y: number, size = 10): TextBox => ({
  str,
  x,
  y,
  width: str.length * size * 0.5,
  size,
});
/** Right-aligned run ending at `right`. */
const r = (str: string, right: number, y: number, size = 10): TextBox =>
  t(str, right - str.length * size * 0.5, y, size);

describe('PDF table reconstruction', () => {
  it('splits a line into cells at column gaps but keeps words together', () => {
    const [line] = buildLines([t('Office', 50, 100), t('supplies', 83, 100), t('1,250.00', 300, 100)]);
    expect(line.cells.map((c) => c.text)).toEqual(['Office supplies', '1,250.00']);
  });

  it('lines up left-, right- and centre-aligned columns and keeps other text in column A', () => {
    const rows = pageRows([
      t('Quarterly expenses', 50, 60, 16),
      t('Category', 50, 100),
      r('Q1', 300, 100),
      r('Q2', 400, 100),
      t('Rent', 50, 115),
      r('12,000', 300, 115),
      r('12,500', 400, 115),
      t('Office supplies', 50, 130),
      r('950.50', 300, 130),
      r('1,020.75', 400, 130),
      t('Prepared by the finance team.', 50, 170),
    ]);
    expect(rows).toEqual([
      ['Quarterly expenses'],
      ['Category', 'Q1', 'Q2'],
      ['Rent', '12,000', '12,500'],
      ['Office supplies', '950.50', '1,020.75'],
      ['Prepared by the finance team.'],
    ]);
  });

  it('leaves an empty cell where a row has no value in a column', () => {
    const rows = pageRows([
      t('Item', 50, 100),
      r('Qty', 300, 100),
      r('Price', 400, 100),
      t('Discount', 50, 115),
      r('-5.00', 400, 115),
    ]);
    expect(rows).toEqual([
      ['Item', 'Qty', 'Price'],
      ['Discount', '', '-5.00'],
    ]);
  });

  it('splits runs that use spaces as column separators', () => {
    expect(pageRows([t('Name     Total', 50, 100)])).toEqual([['Name', 'Total']]);
  });

  it('turns numbers into numbers and leaves codes and dates as text', () => {
    expect(cellValue('1,250.50')).toEqual({ value: 1250.5, format: 'decimal' });
    expect(cellValue('(300)')).toEqual({ value: -300, format: 'integer' });
    expect(cellValue('$1,200')).toEqual({ value: 1200, format: 'integer' });
    expect(cellValue('1 200,50 €')).toEqual({ value: 1200.5, format: 'decimal' });
    expect(cellValue('12.5%')).toEqual({ value: 0.125, format: 'percent' });
    expect(cellValue('-42')).toEqual({ value: -42, format: 'integer' });
    for (const text of ['007', '2026-09-29', '+1 555 010 9999', 'INV-2041', 'Total'])
      expect(cellValue(text)).toBe(text);
  });

  it('keeps numbers a spreadsheet would round (over 15 digits) as text', () => {
    for (const text of [
      '1234567890123456789',
      '4111111111111111',
      '1,234,567,890,123,456',
      '12345678901234.56',
    ])
      expect(cellValue(text)).toBe(text);
    expect(cellValue('123456789012345')).toEqual({ value: 123456789012345, format: 'integer' });
    expect(cellValue('0.000000000000001')).toEqual({ value: 1e-15, format: 'decimal' });
  });

  it('reads "1.250" as a number only when the decimal mark is known', () => {
    expect(cellValue('1.250')).toBe('1.250');
    expect(cellValue('1.250', ',')).toBe('1.250');
    expect(cellValue('1.250', '.')).toEqual({ value: 1.25, format: 'decimal' });
    // Not ambiguous: two groups, or a decimal comma.
    expect(cellValue('1.250.000')).toEqual({ value: 1250000, format: 'integer' });
    expect(cellValue('1.250,50')).toEqual({ value: 1250.5, format: 'decimal' });
    expect(cellValue('1.25')).toEqual({ value: 1.25, format: 'decimal' });
  });
});
