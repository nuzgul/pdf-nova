import { readFileSync } from 'node:fs';
import fontkit from '@pdf-lib/fontkit';
import { degrees, PDFDocument, StandardFonts } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import { itemsToLines, toMarkdown, toPlainText, type TextItemLike } from './text';

/** Text items and viewport transform of every page, read by pdf.js as the app reads them. */
async function pdfItems(bytes: Uint8Array) {
  const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const task = getDocument({ data: bytes, verbosity: 0 });
  const doc = await task.promise;
  const pages = [];
  for (let n = 1; n <= doc.numPages; n++) {
    const page = await doc.getPage(n);
    const items = (await page.getTextContent()).items.filter((it) => 'str' in it) as TextItemLike[];
    pages.push({ items, viewport: page.getViewport({ scale: 1 }).transform });
  }
  await task.destroy();
  return pages;
}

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

describe('right-to-left lines', () => {
  const at = (str: string, x: number, width?: number) => ({ str, transform: [12, 0, 0, 12, x, 700], width });

  it('reads the pieces of an Arabic line from right to left', () => {
    const lines = itemsToLines([
      at('مرحبا', 500),
      at(' ', 495),
      at('بالعالم', 420),
      at(' ', 415),
      at('اليوم', 350),
    ]);
    expect(lines.map((l) => l.text)).toEqual(['مرحبا بالعالم اليوم']);
  });

  it('keeps the order of a Latin run inside an Arabic line, and of an Arabic run inside a Latin line', () => {
    const rtl = itemsToLines([
      at('Total', 100),
      at(' ', 130),
      at('amount', 135),
      at(' ', 170),
      at('المجموع الكلي للفاتورة', 175),
    ]);
    expect(rtl[0].text).toBe('المجموع الكلي للفاتورة Total amount');
    const ltr = itemsToLines([
      at('Customer invoice number:', 50),
      at(' ', 200),
      at('الفاتورة', 205),
      at(' ', 250),
      at('رقم', 255),
    ]);
    expect(ltr[0].text).toBe('Customer invoice number: رقم الفاتورة');
  });

  it('extracts an Arabic PDF written word by word in reading order (pdf.js 6: logical text per item)', async () => {
    const pdf = await PDFDocument.create();
    pdf.registerFontkit(fontkit);
    const ttf = readFileSync('tests/fixtures/fonts/noto-naskh-arabic/NotoNaskhArabic-Regular.subset.ttf');
    // ccmp off: precomposed glyphs, so every glyph maps back to its character (see tests/fixtures/edit-text).
    const arabic = await pdf.embedFont(ttf, { subset: true, features: { ccmp: false } });
    const latin = await pdf.embedFont(StandardFonts.Helvetica);
    const page = pdf.addPage([612, 792]);
    // Right-aligned lines, laid out right to left, one text show per word; pdf.js reports no space between them.
    const line = (y: number, words: [string, typeof latin][]) => {
      let right = 560;
      for (const [word, font] of words) {
        const width = font.widthOfTextAtSize(word, 14);
        page.drawText(word, { x: right - width, y, size: 14, font });
        right -= width + 5;
      }
    };
    line(700, [
      ['مرحبا', arabic],
      ['بالعالم', arabic],
      ['اليوم', arabic],
    ]);
    line(660, [
      ['رقم', arabic],
      ['2024', latin],
      ['الفاتورة', arabic],
    ]);
    const [{ items, viewport }] = await pdfItems(await pdf.save());
    expect(items.map((it) => it.str)).toEqual(['مرحبا', 'بالعالم', 'اليوم', 'رقم', '2024', 'الفاتورة']);
    expect(itemsToLines(items, viewport).map((l) => l.text)).toEqual([
      'مرحبا بالعالم اليوم',
      'رقم 2024 الفاتورة',
    ]);
  });
});

describe('rotated pages', () => {
  async function twoLines(rotate: number) {
    const pdf = await PDFDocument.create();
    const font = await pdf.embedFont(StandardFonts.Helvetica);
    const page = pdf.addPage([612, 792]);
    page.setRotation(degrees(rotate));
    // On a page shown a quarter turn clockwise (/Rotate 90), upright text is drawn turned anticlockwise.
    const draw = (text: string, x: number, y: number) =>
      rotate === 90
        ? page.drawText(text, { x: 792 - y, y: x, size: 12, font, rotate: degrees(90) })
        : page.drawText(text, { x, y, size: 12, font });
    draw('Hello', 100, 492);
    draw('world', 135, 492);
    draw('Second line', 100, 472);
    return (await pdfItems(await pdf.save()))[0];
  }

  it('groups the lines of a /Rotate 90 page as they are seen', async () => {
    const { items, viewport } = await twoLines(90);
    expect(itemsToLines(items, viewport)).toEqual([
      { text: 'Hello world', size: 12 },
      { text: 'Second line', size: 12 },
    ]);
  });

  it('reads an unrotated page as before', async () => {
    const { items, viewport } = await twoLines(0);
    const expected = [
      { text: 'Hello world', size: 12 },
      { text: 'Second line', size: 12 },
    ];
    expect(itemsToLines(items)).toEqual(expected);
    expect(itemsToLines(items, viewport)).toEqual(expected);
  });
});
