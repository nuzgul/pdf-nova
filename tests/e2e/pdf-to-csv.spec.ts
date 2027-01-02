import { readFile } from 'node:fs/promises';
import { strFromU8, unzipSync } from 'fflate';
import { PDFDocument, StandardFonts, type PDFFont, type PDFPage } from 'pdf-lib';
import { expect, test, type Download, type Page } from '@playwright/test';

test.describe.configure({ timeout: 90_000 });

/** Page 1: an invoice with two tables a gap apart and tricky cells. Page 2: a receipt. Page 3: no text. */
async function reportPdf(): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const right = (page: PDFPage, text: string, x: number, y: number, f: PDFFont = font) =>
    page.drawText(text, { x: x - f.widthOfTextAtSize(text, 11), y, size: 11, font: f });

  const page = doc.addPage([595, 842]);
  page.drawText('Invoice March', { x: 50, y: 780, size: 18, font: bold });
  const rows = [
    ['Item', 'Note', 'Qty', 'Amount'],
    ['Coffee, large', 'He said "hello"', '2', '1,250.00'],
    ['Café crème', '=SUM(A1)', '10', '(84.20)'],
    ['Plain item', 'note', '3', '$1,200'],
  ];
  rows.forEach(([item, note, qty, amount], i) => {
    const y = 730 - i * 18;
    const f = i === 0 ? bold : font;
    page.drawText(item, { x: 50, y, size: 11, font: f });
    page.drawText(note, { x: 200, y, size: 11, font: f });
    right(page, qty, 380, y, f);
    right(page, amount, 480, y, f);
  });
  // A second table far below the first.
  const rows2 = [
    ['Region', 'Total'],
    ['North', '100.50'],
    ['South', '200.75'],
  ];
  rows2.forEach(([region, total], i) => {
    const y = 560 - i * 18;
    const f = i === 0 ? bold : font;
    page.drawText(region, { x: 50, y, size: 11, font: f });
    right(page, total, 300, y, f);
  });
  page.drawText('Thank you.', { x: 50, y: 440, size: 11, font });

  const receipt = doc.addPage([300, 400]);
  receipt.drawText('CORNER SHOP', { x: 90, y: 360, size: 14, font: bold });
  [
    ['Milk 1L', '1.99'],
    ['Bread', '2.50'],
    ['TOTAL', '4.49'],
  ].forEach(([name, price], i) => {
    const y = 320 - i * 16;
    receipt.drawText(name, { x: 30, y, size: 11, font });
    right(receipt, price, 270, y);
  });

  doc.addPage([595, 842]); // nothing on it
  return Buffer.from(await doc.save());
}

async function open(page: Page, name: string, buffer: Buffer) {
  await page.goto('/pdf-to-csv');
  const tool = page.getByRole('region', { name: 'PDF to CSV tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name, mimeType: 'application/pdf', buffer });
  return tool;
}

const readDownload = async (download: Download) => new Uint8Array(await readFile((await download.path())!));
const BOM = [0xef, 0xbb, 0xbf];

test('PDF to CSV finds the tables, previews them and writes a correctly quoted Excel-ready CSV', async ({
  page,
}) => {
  const tool = await open(page, 'report.pdf', await reportPdf());
  await expect(tool.getByText('3 of 3 selected')).toBeVisible({ timeout: 30_000 });
  for (const label of ['Page 1, table 1', 'Page 1, table 2', 'Page 2, table 1'])
    await expect(tool.getByRole('button', { name: new RegExp(`^${label}`) })).toBeVisible();
  await expect(tool.getByText(/Page 3 had no selectable text/)).toBeVisible();

  const preview = tool.getByRole('table', { name: 'CSV preview' });
  await expect(preview).toContainText('Coffee, large');
  await expect(preview).toContainText('1250'); // numbers shown as they will be written

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: 'Download report_page-1_table-1.csv' }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('report_page-1_table-1.csv');
  const bytes = await readDownload(download);
  expect([...bytes.slice(0, 3)]).toEqual(BOM);
  expect(new TextDecoder().decode(bytes.slice(3))).toBe(
    [
      'Item,Note,Qty,Amount',
      '"Coffee, large","He said ""hello""",2,1250',
      "Café crème,'=SUM(A1),10,-84.2",
      'Plain item,note,3,1200',
      '',
    ].join('\r\n'),
  );
});

test('PDF to CSV supports semicolons, a decimal comma, no BOM and numbers as printed', async ({ page }) => {
  const tool = await open(page, 'report.pdf', await reportPdf());
  await expect(tool.getByText('3 of 3 selected')).toBeVisible({ timeout: 30_000 });
  await tool.getByLabel('Delimiter').selectOption(';');
  await tool.getByRole('checkbox', { name: /UTF-8 byte order mark/ }).uncheck();
  let [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: 'Download report_page-1_table-1.csv' }).click(),
  ]);
  let bytes = await readDownload(download);
  expect([...bytes.slice(0, 3)]).not.toEqual(BOM);
  // Choosing a semicolon switches the decimal mark to a comma; commas in text need no quotes now.
  expect(new TextDecoder().decode(bytes)).toBe(
    [
      'Item;Note;Qty;Amount',
      'Coffee, large;"He said ""hello""";2;1250',
      "Café crème;'=SUM(A1);10;-84,2",
      'Plain item;note;3;1200',
      '',
    ].join('\r\n'),
  );

  await tool.getByRole('checkbox', { name: /Write numbers as plain numbers/ }).uncheck();
  [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: 'Download report_page-1_table-1.csv' }).click(),
  ]);
  bytes = await readDownload(download);
  expect(new TextDecoder().decode(bytes)).toContain('Coffee, large;"He said ""hello""";2;1,250.00');
  expect(new TextDecoder().decode(bytes)).toContain("Café crème;'=SUM(A1);10;(84.20)");
});

test('PDF to CSV zips the selected tables, or one file per page', async ({ page }) => {
  const tool = await open(page, 'report.pdf', await reportPdf());
  await expect(tool.getByText('3 of 3 selected')).toBeVisible({ timeout: 30_000 });

  await tool.getByRole('checkbox', { name: 'Include Page 1, table 2' }).uncheck();
  let [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: 'Download 2 CSV files (ZIP)' }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('report_csv.zip');
  let zip = unzipSync(await readDownload(download));
  expect(Object.keys(zip).sort()).toEqual(['report_page-1_table-1.csv', 'report_page-2_table-1.csv']);
  expect(strFromU8(zip['report_page-2_table-1.csv']).replace('﻿', '')).toBe(
    ['Milk 1L,1.99', 'Bread,2.5', 'TOTAL,4.49', ''].join('\r\n'),
  );

  await tool.getByRole('radio', { name: 'Page' }).click();
  await expect(tool.getByText('2 of 2 selected')).toBeVisible();
  [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: 'Download 2 CSV files (ZIP)' }).click(),
  ]);
  zip = unzipSync(await readDownload(download));
  expect(Object.keys(zip).sort()).toEqual(['report_page-1.csv', 'report_page-2.csv']);
  const firstPage = strFromU8(zip['report_page-1.csv']).replace('﻿', '').split('\r\n');
  // Every line of the page, in order, padded to the table's four columns.
  expect(firstPage[0]).toBe('Invoice March,,,');
  expect(firstPage[1]).toBe('Item,Note,Qty,Amount');
  expect(firstPage).toContain('Thank you.,,,');
  expect(firstPage.indexOf('Region,Total,,')).toBeGreaterThan(firstPage.indexOf('Plain item,note,3,1200'));
});

test('PDF to CSV sends scanned PDFs to OCR first', async ({ page }) => {
  const doc = await PDFDocument.create();
  doc.addPage([595, 842]);
  const tool = await open(page, 'scan.pdf', Buffer.from(await doc.save()));
  await expect(tool.getByText('No text found')).toBeVisible({ timeout: 30_000 });
  await expect(tool.getByRole('link', { name: 'Go to OCR PDF' })).toHaveAttribute('href', '/ocr-pdf');
});
