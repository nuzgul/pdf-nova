import { readFile } from 'node:fs/promises';
import { PDFDocument } from 'pdf-lib';
import { expect, test } from '@playwright/test';
import { makePdf } from './fixtures';

test('Organize: delete, rotate and insert pages, then save', async ({ page }) => {
  await page.goto('/organize-pdf');
  const tool = page.getByRole('region', { name: 'Organize PDF tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({
      name: 'deck.pdf',
      mimeType: 'application/pdf',
      buffer: await makePdf(4),
    });
  await expect(tool.getByText('Select all (4)')).toBeVisible();

  // Delete page 2.
  await tool.getByRole('button', { name: 'Delete page 2' }).click({ force: true });
  await expect(tool.getByText('Select all (3)')).toBeVisible();

  // Rotate everything right.
  await tool.getByRole('button', { name: 'Rotate all pages right' }).click();

  // Insert a second PDF (2 pages).
  await tool
    .getByText('Insert PDF')
    .locator('input[type="file"]')
    .setInputFiles({
      name: 'extra.pdf',
      mimeType: 'application/pdf',
      buffer: await makePdf(2, 'X', [300, 300]),
    });
  await expect(tool.getByText('Select all (5)')).toBeVisible();

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: /Save 5 pages as PDF/ }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('deck_organized.pdf');
  const doc = await PDFDocument.load(await readFile((await download.path())!));
  expect(doc.getPageCount()).toBe(5);
  expect(
    doc
      .getPages()
      .slice(0, 3)
      .map((p) => p.getRotation().angle),
  ).toEqual([90, 90, 90]);
  expect(Math.round(doc.getPage(4).getWidth())).toBe(300);
});

test('Delete PDF pages by range', async ({ page }) => {
  await page.goto('/delete-pdf-pages');
  const tool = page.getByRole('region', { name: 'Delete PDF Pages tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'a.pdf', mimeType: 'application/pdf', buffer: await makePdf(6) });
  await tool.getByLabel('Pages to delete').fill('2, 4-5');
  await tool.getByRole('button', { name: 'Delete these pages' }).click();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: /Save 3 pages as PDF/ }).click(),
  ]);
  expect((await PDFDocument.load(await readFile((await download.path())!))).getPageCount()).toBe(3);
});
