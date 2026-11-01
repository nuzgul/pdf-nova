import { readFile } from 'node:fs/promises';
import { PDFDocument } from 'pdf-lib';
import { expect, test } from '@playwright/test';
import { makePdf } from './fixtures';

// 2×1 red PNG
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAIAAAABCAYAAAD0In+KAAAAEUlEQVR42mP8z8Dwn4GBgQEAFpgC/q5ZF4oAAAAASUVORK5CYII=',
  'base64',
);

test('PDF to JPG renders pages and zips them', async ({ page }) => {
  await page.goto('/pdf-to-jpg');
  const tool = page.getByRole('region', { name: 'PDF to JPG tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'slides.pdf', mimeType: 'application/pdf', buffer: await makePdf(2) });
  await expect(tool.getByText(/Pixel output/)).toBeVisible();
  await tool.getByRole('radio', { name: /72 DPI/ }).click();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: /Convert & Download ZIP \(2\)/ }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('slides_jpg.zip');
});

test('PDF to PNG single page download', async ({ page }) => {
  await page.goto('/pdf-to-png');
  const tool = page.getByRole('region', { name: 'PDF to PNG tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'one.pdf', mimeType: 'application/pdf', buffer: await makePdf(1) });
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: /Convert & Download PNG/ }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('one_page_1.png');
  const png = await readFile((await download.path())!);
  expect(png.subarray(1, 4).toString()).toBe('PNG');
});

test('Image to PDF creates one page per image', async ({ page }) => {
  await page.goto('/image-to-pdf');
  const tool = page.getByRole('region', { name: 'Image to PDF tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles([
      { name: 'a.png', mimeType: 'image/png', buffer: PNG },
      { name: 'b.png', mimeType: 'image/png', buffer: PNG },
    ]);
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: /Create PDF \(2 pages\)/ }).click(),
  ]);
  const doc = await PDFDocument.load(await readFile((await download.path())!));
  expect(doc.getPageCount()).toBe(2);
  // The test image is wider than tall, so "auto" orientation gives landscape A4.
  expect(Math.round(doc.getPage(0).getWidth())).toBe(842);
});

test('Image to PDF rotates single images and fills the page', async ({ page }) => {
  await page.goto('/image-to-pdf');
  const tool = page.getByRole('region', { name: 'Image to PDF tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles([
      { name: 'a.png', mimeType: 'image/png', buffer: PNG },
      { name: 'b.png', mimeType: 'image/png', buffer: PNG },
    ]);
  await tool.getByRole('button', { name: 'Rotate page 1 clockwise' }).click();
  await expect(tool.getByText('Page 1 • 90°')).toBeVisible();
  await tool.getByRole('radio', { name: 'Fill page' }).click();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: /Create PDF \(2 pages\)/ }).click(),
  ]);
  const doc = await PDFDocument.load(await readFile((await download.path())!));
  // The wide image turned 90° gets a portrait A4 page; the unrotated one stays landscape.
  expect(Math.round(doc.getPage(0).getWidth())).toBe(595);
  expect(Math.round(doc.getPage(1).getWidth())).toBe(842);
});

test('Add page numbers and watermark keep page count', async ({ page }) => {
  await page.goto('/add-page-numbers');
  let tool = page.getByRole('region', { name: 'Add Page Numbers tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'doc.pdf', mimeType: 'application/pdf', buffer: await makePdf(3) });
  // Pager and the live stamp preview both read "Page 1 of 3"; the preview waits for pdf.js to render the page,
  // which can take longer than the default 5 s on a busy machine.
  await expect(tool.getByText('Page 1 of 3', { exact: true })).toHaveCount(2, { timeout: 20_000 });
  let [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: /Add Page Numbers & Download/ }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('doc_numbered.pdf');
  expect((await PDFDocument.load(await readFile((await download.path())!))).getPageCount()).toBe(3);

  await page.goto('/watermark-pdf');
  tool = page.getByRole('region', { name: 'Watermark PDF tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'doc.pdf', mimeType: 'application/pdf', buffer: await makePdf(2) });
  await tool.getByRole('radio', { name: 'Full repeat' }).click();
  [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: /Add Watermark & Download/ }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('doc_watermarked.pdf');
  expect((await PDFDocument.load(await readFile((await download.path())!))).getPageCount()).toBe(2);
});

test('Page numbers and watermark write Arabic with a library font', async ({ page }) => {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const textOf = async (bytes: Uint8Array, pageNumber: number) => {
    const pdf = await pdfjs.getDocument({ data: bytes }).promise;
    const items = (await (await pdf.getPage(pageNumber)).getTextContent()).items;
    await pdf.loadingTask.destroy();
    return items.map((i) => ('str' in i ? i.str : '')).join('');
  };
  const pickArabicFont = async (tool: ReturnType<typeof page.getByRole>) => {
    await tool.getByRole('button', { name: 'Font Library', exact: true }).click();
    await page.getByRole('textbox', { name: 'Search fonts' }).fill('Noto Sans Arabic');
    // The second time it is also under Recently used.
    await page.getByRole('button', { name: 'Noto Sans Arabic', exact: true }).first().click();
    await expect(tool.getByRole('button', { name: 'Font Library: Noto Sans Arabic' })).toBeVisible();
  };

  await page.goto('/add-page-numbers');
  let tool = page.getByRole('region', { name: 'Add Page Numbers tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'doc.pdf', mimeType: 'application/pdf', buffer: await makePdf(12) });
  await tool.getByLabel('Custom pattern').fill('صفحة {n} من {total}');
  await pickArabicFont(tool);
  let [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: /Add Page Numbers & Download/ }).click(),
  ]);
  // Digits stay left to right inside the Arabic line.
  expect(await textOf(new Uint8Array(await readFile((await download.path())!)), 12)).toContain(
    'صفحة 12 من 12',
  );

  await page.goto('/watermark-pdf');
  tool = page.getByRole('region', { name: 'Watermark PDF tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'doc.pdf', mimeType: 'application/pdf', buffer: await makePdf(1) });
  await tool.getByLabel('Watermark text').fill('سري للغاية');
  await pickArabicFont(tool);
  [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: /Add Watermark & Download/ }).click(),
  ]);
  expect(await textOf(new Uint8Array(await readFile((await download.path())!)), 1)).toContain('سري للغاية');
});

test('Add header & footer writes the zones as real text', async ({ page }) => {
  await page.goto('/add-header-footer');
  const tool = page.getByRole('region', { name: 'Add Header & Footer tool' });
  await expect(tool.getByRole('button', { name: 'Page Numbers', exact: true })).toBeHidden();
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'doc.pdf', mimeType: 'application/pdf', buffer: await makePdf(3) });
  await tool.getByLabel('Layout preset').selectOption('report');
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: /Apply Header & Footer & Download/ }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('doc_header_footer.pdf');
  const bytes = new Uint8Array(await readFile((await download.path())!));
  expect((await PDFDocument.load(bytes)).getPageCount()).toBe(3);
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const pdf = await pdfjs.getDocument({ data: bytes }).promise;
  const text = (await (await pdf.getPage(2)).getTextContent()).items
    .map((i) => ('str' in i ? i.str : ''))
    .join(' ');
  expect(text).toContain('Page 2 of 3');
  await pdf.loadingTask.destroy();
});
