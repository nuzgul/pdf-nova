import { createCanvas } from '@napi-rs/canvas';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { expect, test, type Page } from '@playwright/test';
import { imagesFixture } from '../support/pdf-images';
import { speechStub, TEST_VOICES } from '../support/speech-stub';
import { makePdf } from './fixtures';

// Runs in the "mobile" project (Pixel 7): the new local tools must not scroll the page sideways.

test.describe.configure({ timeout: 90_000 });

const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

async function noSideScroll(page: Page) {
  for (const width of [412, 375]) {
    await page.setViewportSize({ width, height: 800 });
    await expect.poll(() => overflow(page), { message: `${width}px wide` }).toBeLessThanOrEqual(0);
  }
}

async function upload(page: Page, path: string, region: string, buffer: Buffer | Uint8Array) {
  await page.goto(path);
  const tool = page.getByRole('region', { name: region });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'doc.pdf', mimeType: 'application/pdf', buffer: Buffer.from(buffer) });
  return tool;
}

test('Extract images fits a phone screen with results shown', async ({ page }) => {
  const { bytes } = await imagesFixture();
  const tool = await upload(page, '/extract-pdf-images', 'Extract Images from PDF tool', bytes);
  await tool.getByLabel('Hide pictures smaller than').fill('0');
  await tool.getByRole('button', { name: 'Extract images' }).click();
  await expect(tool.getByText('7 images', { exact: true })).toBeVisible();
  await noSideScroll(page);
});

test('PDF to CSV fits a phone screen with a table shown', async ({ page }) => {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const sheet = doc.addPage([595, 842]);
  [
    ['Description of the item that is long enough', 'Quantity', 'Unit price', 'Amount'],
    ['Office chair with armrests', '2', '120.00', '240.00'],
    ['Desk lamp', '4', '25.00', '100.00'],
  ].forEach((row, i) =>
    row.forEach((cell, c) => sheet.drawText(cell, { x: 40 + c * 130, y: 760 - i * 18, size: 11, font })),
  );
  const tool = await upload(page, '/pdf-to-csv', 'PDF to CSV tool', await doc.save());
  await expect(tool.getByText('1 of 1 selected')).toBeVisible({ timeout: 30_000 });
  await noSideScroll(page);
});

test('Read aloud fits a phone screen with the text and controls shown', async ({ page }) => {
  await page.addInitScript(speechStub(TEST_VOICES));
  const tool = await upload(page, '/read-pdf-aloud', 'Read PDF Aloud tool', await makePdf(2));
  await expect(tool.getByText('Sentence 1 of 2')).toBeVisible({ timeout: 30_000 });
  await noSideScroll(page);
});

test('Image watermark settings fit a phone screen', async ({ page }) => {
  const tool = await upload(page, '/watermark-pdf', 'Watermark PDF tool', await makePdf(1));
  await tool.getByRole('radio', { name: 'Image' }).click();
  const canvas = createCanvas(60, 30);
  canvas.getContext('2d').fillRect(0, 0, 30, 30);
  await tool
    .getByLabel('Watermark image file')
    .setInputFiles({ name: 'logo.png', mimeType: 'image/png', buffer: canvas.toBuffer('image/png') });
  await expect(tool.getByAltText('Chosen watermark image')).toBeVisible();
  await noSideScroll(page);
});
