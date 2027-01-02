import { PDFDocument, StandardFonts } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import { csvBytes, DEFAULT_CSV_OPTIONS } from './csv';
import { analyzeDocument } from './pdf-to-csv';

/** A real PDF read by pdf.js: two stacked tables and a line of text on page 1, nothing on page 2. */
async function analyze() {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const page = doc.addPage([595, 842]);
  const put = (text: string, x: number, y: number) => page.drawText(text, { x, y, size: 11, font });
  const rightAt = (text: string, right: number, y: number) =>
    put(text, right - font.widthOfTextAtSize(text, 11), y);
  put('Statement', 50, 780);
  [
    ['Item', 'Price'],
    ['Tea', '3.50'],
    ['Cake, large', '4.25'],
  ].forEach(([name, price], i) => {
    put(name, 50, 740 - i * 18);
    rightAt(price, 300, 740 - i * 18);
  });
  [
    ['Month', 'Paid'],
    ['May', 'Yes'],
  ].forEach(([month, paid], i) => {
    put(month, 50, 600 - i * 18);
    rightAt(paid, 300, 600 - i * 18);
  });
  put('Thank you.', 50, 500);
  doc.addPage([595, 842]);
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const pdf = await pdfjs.getDocument({ data: await doc.save() }).promise;
  const progress: number[] = [];
  const result = await analyzeDocument(pdf, { onProgress: (done) => progress.push(done) });
  await pdf.loadingTask.destroy();
  return { result, progress };
}

describe('analyzeDocument', () => {
  it('finds the tables of each page, the page lines, and the pages without text', async () => {
    const { result, progress } = await analyze();
    expect(result.pageCount).toBe(2);
    expect(progress).toEqual([1, 2]);
    expect(result.emptyPages).toEqual([2]);
    expect(result.tables.map((t) => [t.id, t.page, t.index, t.rows.length, t.columns])).toEqual([
      ['p1t1', 1, 1, 3, 2],
      ['p1t2', 1, 2, 2, 2],
    ]);
    expect(result.tables[0].rows[2]).toEqual(['Cake, large', '4.25']);
    // Page mode keeps every line in order.
    expect(result.pages).toHaveLength(1);
    expect(result.pages[0].rows.map((r) => r[0])).toEqual([
      'Statement',
      'Item',
      'Tea',
      'Cake, large',
      'Month',
      'May',
      'Thank you.',
    ]);
  });

  it('turns a found table into the CSV that is downloaded', async () => {
    const { result } = await analyze();
    const text = new TextDecoder().decode(
      csvBytes(result.tables[0].rows, { ...DEFAULT_CSV_OPTIONS, bom: false }),
    );
    expect(text).toBe('Item,Price\r\nTea,3.5\r\n"Cake, large",4.25\r\n');
  });
});
