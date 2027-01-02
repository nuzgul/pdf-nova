import { describe, expect, it } from 'vitest';
import { csvBytes, toCsv, type CsvOptions } from './csv';
import { pageBlocks, type TextBox } from './pdf-tables';

const plain: CsvOptions = { delimiter: ',', bom: false, numbers: false, decimal: '.' };

/** Minimal RFC 4180 reader, so the tests check what a spreadsheet would read back. */
function parseCsv(text: string, delimiter = ','): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === delimiter) {
      row.push(field);
      field = '';
    } else if (c === '\r' && text[i + 1] === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
      i++;
    } else field += c;
  }
  if (field || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

describe('toCsv', () => {
  it('quotes fields with delimiters, quotes and line breaks, and reads back unchanged', () => {
    const rows = [
      ['Item', 'Note', 'Price'],
      ['Coffee, large', 'He said "hello"', '3.50'],
      ['Two\nlines', ' padded ', ''],
    ];
    const csv = toCsv(rows, plain);
    expect(csv).toContain('"Coffee, large","He said ""hello""",3.50\r\n');
    expect(csv).toContain('"Two\nlines"," padded ",\r\n');
    expect(parseCsv(csv)).toEqual(rows);
  });

  it('uses semicolons when asked and does not quote commas then', () => {
    const csv = toCsv([['a,b', 'c;d', 'e']], { ...plain, delimiter: ';' });
    expect(csv).toBe('a,b;"c;d";e\r\n');
    expect(parseCsv(csv, ';')).toEqual([['a,b', 'c;d', 'e']]);
  });

  it('adds a UTF-8 BOM only when requested, and keeps accented and non-Latin text', () => {
    const rows = [['Café', 'Zürich', 'مرحبا', '東京']];
    const withBom = csvBytes(rows, { ...plain, bom: true });
    expect([...withBom.slice(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
    expect(new TextDecoder().decode(withBom.slice(3))).toBe('Café,Zürich,مرحبا,東京\r\n');
    expect([...csvBytes(rows, plain).slice(0, 3)]).not.toEqual([0xef, 0xbb, 0xbf]);
  });

  it('pads ragged rows to a rectangle', () => {
    expect(toCsv([['Title'], ['a', 'b', 'c']], plain)).toBe('Title,,\r\na,b,c\r\n');
  });

  it('turns printed numbers into plain numbers in table rows only, with the chosen decimal mark', () => {
    const rows = [
      ['Date', 'Amount', 'Balance', 'Rate'],
      ['03/04', '(84.20)', '2,415.80', '12.5%'],
      ['Total due 1,250.00'],
    ];
    const on: CsvOptions = { ...plain, numbers: true };
    expect(parseCsv(toCsv(rows, on))).toEqual([
      ['Date', 'Amount', 'Balance', 'Rate'],
      ['03/04', '-84.2', '2415.8', '12.5%'],
      ['Total due 1,250.00', '', '', ''],
    ]);
    expect(toCsv([['x', '1 250,50 €']], { ...on, delimiter: ';', decimal: ',' })).toBe('x;1250,5\r\n');
    expect(toCsv([['x', '(84.20)']], plain)).toBe('x,(84.20)\r\n');
  });

  it('keeps codes with leading zeros as text', () => {
    expect(toCsv([['id', '007']], { ...plain, numbers: true })).toBe('id,007\r\n');
  });

  it('keeps long account numbers whole and reads "1.250" by the chosen decimal mark', () => {
    const on: CsvOptions = { ...plain, numbers: true };
    expect(toCsv([['acct', '1234567890123456789']], on)).toBe('acct,1234567890123456789\r\n');
    expect(toCsv([['x', '1.250']], on)).toBe('x,1.25\r\n');
    expect(toCsv([['x', '1.250']], { ...on, delimiter: ';', decimal: ',' })).toBe('x;1.250\r\n');
  });

  it('defuses cells a spreadsheet would run as formulas, but not plain negative numbers', () => {
    const rows = [
      ['=HYPERLINK("http://x","click")', '@SUM(1)', '+cmd|calc', '-5.00', '- item', '+12', '\tfoo'],
    ];
    const [cells] = parseCsv(toCsv(rows, plain));
    expect(cells).toEqual([
      '\'=HYPERLINK("http://x","click")',
      "'@SUM(1)",
      "'+cmd|calc",
      '-5.00',
      "'- item",
      '+12',
      "'\tfoo",
    ]);
  });
});

describe('pageBlocks', () => {
  const t = (str: string, x: number, y: number, size = 10): TextBox => ({
    str,
    x,
    y,
    width: str.length * size * 0.5,
    size,
  });
  const r = (str: string, right: number, y: number, size = 10): TextBox =>
    t(str, right - str.length * size * 0.5, y, size);

  const page = [
    t('Invoice 2026-017', 50, 60, 16),
    t('Item', 50, 100),
    r('Qty', 300, 100),
    r('Price', 400, 100),
    t('Paper', 50, 115),
    r('2', 300, 115),
    r('9.00', 400, 115),
    // a gap of 85 pt, far more than a line
    t('Month', 50, 200),
    r('Paid', 300, 200),
    t('March', 50, 215),
    r('Yes', 300, 215),
    t('Thank you.', 50, 260),
  ];

  it('keeps one table together without a gap limit (what PDF to Excel uses)', () => {
    const blocks = pageBlocks(page);
    expect(blocks.map((b) => b.table)).toEqual([false, true, false]);
    expect(blocks[1].rows).toHaveLength(4);
  });

  it('splits tables at a large vertical gap', () => {
    const blocks = pageBlocks(page, 2.6);
    expect(blocks.map((b) => b.table)).toEqual([false, true, true, false]);
    expect(blocks[1].rows).toEqual([
      ['Item', 'Qty', 'Price'],
      ['Paper', '2', '9.00'],
    ]);
    expect(blocks[2].rows).toEqual([
      ['Month', 'Paid'],
      ['March', 'Yes'],
    ]);
  });
});
