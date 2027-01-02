import { readFile } from 'node:fs/promises';
import { strFromU8, unzipSync } from 'fflate';
import { PDFDocument, StandardFonts, type PDFFont, type PDFPage } from 'pdf-lib';
import { expect, test } from '@playwright/test';

test.describe.configure({ timeout: 90_000 });

/** A bank-statement style page: title, a table with right-aligned amounts, a footnote. */
async function statementPdf(): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const right = (page: PDFPage, text: string, x: number, y: number, f: PDFFont = font) =>
    page.drawText(text, { x: x - f.widthOfTextAtSize(text, 11), y, size: 11, font: f });
  const page = doc.addPage([595, 842]);
  page.drawText('Account statement — March 2026', { x: 50, y: 780, size: 18, font: bold });
  const rows = [
    ['Date', 'Description', 'Amount', 'Balance'],
    ['03/01', 'Opening balance', '', '2,500.00'],
    ['03/04', 'Grocery store', '(84.20)', '2,415.80'],
    ['03/15', 'Salary', '3,100.00', '5,515.80'],
    ['03/21', 'Rent', '(1,250.00)', '4,265.80'],
  ];
  rows.forEach(([date, desc, amount, balance], i) => {
    const y = 730 - i * 20;
    const f = i === 0 ? bold : font;
    page.drawText(date, { x: 50, y, size: 11, font: f });
    page.drawText(desc, { x: 110, y, size: 11, font: f });
    if (amount) right(page, amount, 420, y, f);
    right(page, balance, 520, y, f);
  });
  page.drawText('Amounts in brackets are payments out.', { x: 50, y: 600, size: 9, font });
  doc.addPage([595, 842]).drawText('Page two notes', { x: 50, y: 780, size: 12, font });
  return Buffer.from(await doc.save());
}

const cellsOf = (xml: string) =>
  Object.fromEntries(
    [...xml.matchAll(/<c r="([A-Z]+\d+)"[^>]*>(?:<is><t[^>]*>([^<]*)<\/t><\/is>|<v>([^<]*)<\/v>)<\/c>/g)].map(
      (m) => [m[1], m[2] !== undefined ? m[2] : Number(m[3])],
    ),
  );

test('PDF to Excel turns a statement table into real rows, columns and numbers', async ({ page }) => {
  await page.goto('/pdf-to-excel');
  const tool = page.getByRole('region', { name: 'PDF to Excel tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'statement.pdf', mimeType: 'application/pdf', buffer: await statementPdf() });
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: /^Convert 2 pages to Excel/ }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('statement.xlsx');
  const files = unzipSync(new Uint8Array(await readFile((await download.path())!)));
  expect(strFromU8(files['xl/workbook.xml'])).toContain('<sheet name="Page 2"');
  const sheet = cellsOf(strFromU8(files['xl/worksheets/sheet1.xml']));

  expect(sheet.A1).toBe('Account statement — March 2026');
  expect([sheet.A2, sheet.B2, sheet.C2, sheet.D2]).toEqual(['Date', 'Description', 'Amount', 'Balance']);
  expect([sheet.A3, sheet.B3, sheet.C3, sheet.D3]).toEqual(['03/01', 'Opening balance', undefined, 2500]);
  expect([sheet.B4, sheet.C4, sheet.D4]).toEqual(['Grocery store', -84.2, 2415.8]);
  expect([sheet.C5, sheet.D5]).toEqual([3100, 5515.8]);
  expect([sheet.C6, sheet.D6]).toEqual([-1250, 4265.8]);
  expect(sheet.A7).toBe('Amounts in brackets are payments out.');

  const preview = tool.getByRole('table', { name: 'First sheet preview' });
  await expect(preview).toContainText('Grocery store');
  await expect(preview).toContainText('5515.8');
});

test('PDF to Excel can put every page on one sheet', async ({ page }) => {
  await page.goto('/pdf-to-excel');
  const tool = page.getByRole('region', { name: 'PDF to Excel tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'statement.pdf', mimeType: 'application/pdf', buffer: await statementPdf() });
  await tool.getByRole('radio', { name: 'One sheet' }).click();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: /^Convert 2 pages to Excel/ }).click(),
  ]);
  const files = unzipSync(new Uint8Array(await readFile((await download.path())!)));
  expect(Object.keys(files).filter((n) => n.startsWith('xl/worksheets/'))).toEqual([
    'xl/worksheets/sheet1.xml',
  ]);
  const xml = strFromU8(files['xl/worksheets/sheet1.xml']);
  expect(xml).toContain('>Page 1<');
  expect(xml).toContain('>Page 2<');
  expect(xml).toContain('Page two notes');
});

test('PDF to Excel explains that scans need OCR', async ({ page }) => {
  const doc = await PDFDocument.create();
  doc.addPage([595, 842]);
  await page.goto('/pdf-to-excel');
  const tool = page.getByRole('region', { name: 'PDF to Excel tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'scan.pdf', mimeType: 'application/pdf', buffer: Buffer.from(await doc.save()) });
  await tool.getByRole('button', { name: /^Convert 1 page to Excel/ }).click();
  await expect(tool.getByRole('alert')).toContainText('Run OCR PDF first');
});
