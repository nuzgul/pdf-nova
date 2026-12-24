import { readFile } from 'node:fs/promises';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { expect, test } from '@playwright/test';
import { makePdf } from './fixtures';

const pdfFile = async (name: string, buffer: Buffer) => ({ name, mimeType: 'application/pdf', buffer });

test('Crop PDF trims a preset margin from every page', async ({ page }) => {
  await page.goto('/crop-pdf');
  const tool = page.getByRole('region', { name: 'Crop PDF tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles(await pdfFile('report.pdf', await makePdf(2)));
  await tool.getByRole('button', { name: 'Trim 10 mm from every edge' }).click();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: /Apply Crop & Download/ }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('report_cropped.pdf');
  const doc = await PDFDocument.load(await readFile((await download.path())!));
  expect(doc.getPageCount()).toBe(2);
  const box = doc.getPage(1).getCropBox();
  expect(Math.round(box.width)).toBe(Math.round(595 - 2 * 10 * (72 / 25.4)));
});

test('Crop PDF auto-detect keeps the content of every page, not only the previewed one', async ({ page }) => {
  const src = await PDFDocument.create();
  const font = await src.embedFont(StandardFonts.Helvetica);
  src.addPage([595, 842]).drawText('Top line', { x: 60, y: 760, size: 24, font });
  src.addPage([595, 842]).drawText('Low line', { x: 60, y: 100, size: 24, font });
  await page.goto('/crop-pdf');
  const tool = page.getByRole('region', { name: 'Crop PDF tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles(await pdfFile('two.pdf', Buffer.from(await src.save())));
  await tool.getByRole('button', { name: 'Auto-detect content' }).click();
  await expect(tool.getByRole('spinbutton').first()).not.toHaveValue('0.0');
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: /Apply Crop & Download/ }).click(),
  ]);
  const box = (await PDFDocument.load(await readFile((await download.path())!))).getPage(1).getCropBox();
  expect(box.y).toBeLessThan(100); // page 2's low line is still inside the crop
  expect(box.y + box.height).toBeGreaterThan(760); // and so is page 1's top line
});

test('Resize PDF scales pages to US Letter', async ({ page }) => {
  await page.goto('/resize-pdf');
  const tool = page.getByRole('region', { name: 'Resize PDF Pages tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles(await pdfFile('a4.pdf', await makePdf(2)));
  await tool.getByRole('radio', { name: /US Letter/ }).check();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: /Resize & Download/ }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('a4_letter.pdf');
  const doc = await PDFDocument.load(await readFile((await download.path())!));
  expect(doc.getPage(0).getSize()).toEqual({ width: 612, height: 792 });
});

test('Remove Blank Pages detects and drops the empty page', async ({ page }) => {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (const label of ['Intro', null, 'Body']) {
    const p = doc.addPage([595, 842]);
    if (label) p.drawText(`${label} ${'text '.repeat(12)}`, { x: 60, y: 700, size: 28, font });
  }
  await page.goto('/remove-blank-pages');
  const tool = page.getByRole('region', { name: 'Remove Blank Pages tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles(await pdfFile('scan.pdf', Buffer.from(await doc.save())));
  await expect(tool.getByText('3 pages analysed on this device.')).toBeVisible();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: /Remove 1 blank page & Download/ }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('scan_cleaned.pdf');
  expect((await PDFDocument.load(await readFile((await download.path())!))).getPageCount()).toBe(2);
});

test('PDF to Text extracts page text and downloads Markdown', async ({ page }) => {
  await page.goto('/pdf-to-text');
  const tool = page.getByRole('region', { name: 'PDF to Text tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles(await pdfFile('notes.pdf', await makePdf(2, 'Chapter')));
  const text = tool.getByLabel('Extracted text');
  await expect(text).toHaveValue(/Chapter 1[\s\S]*--- Page 2 ---[\s\S]*Chapter 2/);
  await tool.getByRole('radio', { name: 'Markdown' }).click();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: 'Download .md' }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('notes.md');
  expect(await readFile((await download.path())!, 'utf8')).toContain('Chapter 2');
});

test('Remove PDF Metadata shows and strips document properties', async ({ page }) => {
  const doc = await PDFDocument.create();
  doc.addPage();
  doc.setTitle('Quarterly plan');
  doc.setAuthor('Jane Example');
  await page.goto('/remove-pdf-metadata');
  const tool = page.getByRole('region', { name: 'Remove PDF Metadata tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles(await pdfFile('plan.pdf', Buffer.from(await doc.save())));
  await expect(tool.getByText('Jane Example')).toBeVisible();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: /Remove Metadata & Download/ }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('plan_clean.pdf');
  const out = await PDFDocument.load(await readFile((await download.path())!), { updateMetadata: false });
  expect(out.getAuthor()).toBeUndefined();
  expect(out.getTitle()).toBeUndefined();
});
