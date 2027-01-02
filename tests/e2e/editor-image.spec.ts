import { readFile } from 'node:fs/promises';
import { createCanvas } from '@napi-rs/canvas';
import { PDFDocument, PDFName, PDFRawStream } from 'pdf-lib';
import { expect, test } from '@playwright/test';

/** A "photo of a page": 1600 × 1200 px, white with a dark band. */
function photo() {
  const canvas = createCanvas(1600, 1200);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 1600, 1200);
  ctx.fillStyle = '#1b1c1a';
  ctx.fillRect(200, 300, 1200, 90);
  return canvas.toBuffer('image/png');
}

test('the editor opens a picture as a one-page PDF, edits it and exports a real PDF', async ({ page }) => {
  await page.goto('/pdf-editor');
  const tool = page.getByRole('region', { name: 'PDF Editor tool' });
  await expect(tool.getByText('Choose a PDF or image', { exact: true })).toBeVisible();
  const input = tool.locator('input[type=file]').first();
  expect(await input.getAttribute('accept')).toContain('image/png');
  await input.setInputFiles({ name: 'photo.png', mimeType: 'image/png', buffer: photo() });
  const surface = tool.getByRole('application');
  await expect(surface).toBeVisible({ timeout: 30000 });

  await tool.getByRole('button', { name: 'Add Text', exact: true }).click();
  await surface.click({ position: { x: 100, y: 180 } });
  await page.getByLabel('Text', { exact: true }).fill('SCAN NOTE');
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-object-id]')).toHaveCount(1);

  const pending = page.waitForEvent('download');
  await tool.getByRole('button', { name: 'Download PDF' }).click();
  const download = await pending;
  expect(download.suggestedFilename()).toMatch(/\.pdf$/);
  const pdf = await PDFDocument.load(await readFile((await download.path())!));
  expect(pdf.getPageCount()).toBe(1);
  // The page has the picture's shape, with A4's long side (841.89 pt): 1600 × 1200 px → 842 × 631 pt.
  const { width, height } = pdf.getPage(0).getSize();
  expect(Math.round(width)).toBe(842);
  expect(Math.round(height)).toBe(631);
  const images = pdf.context
    .enumerateIndirectObjects()
    .filter(
      ([, o]) => o instanceof PDFRawStream && o.dict.get(PDFName.of('Subtype')) === PDFName.of('Image'),
    );
  expect(images.length).toBeGreaterThan(0);
});

test('the editor says what it takes when given another kind of file', async ({ page }) => {
  await page.goto('/pdf-editor');
  const tool = page.getByRole('region', { name: 'PDF Editor tool' });
  await tool
    .locator('input[type=file]')
    .first()
    .setInputFiles({ name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('hello') });
  await expect(tool.getByText('Only PDF files and images (JPG, PNG, WebP) can be added here.')).toBeVisible();
});
