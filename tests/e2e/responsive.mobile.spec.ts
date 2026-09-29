import { readFile } from 'node:fs/promises';
import { PDFDocument } from 'pdf-lib';
import { expect, test } from '@playwright/test';
import { makePdf } from './fixtures';

// Runs in the "mobile" project (Pixel 7).

const PAGES = [
  '/',
  '/tools',
  '/pricing',
  '/merge-pdf',
  '/crop-pdf',
  '/dashboard',
  '/files',
  '/settings',
  '/pdf-to-word',
];

test('no horizontal page scroll at phone width', async ({ page }) => {
  for (const path of PAGES) {
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});

test('navigation drawer opens and closes', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Open menu' }).first().click();
  const drawer = page.getByRole('dialog', { name: 'Site navigation' });
  await expect(drawer).toBeVisible();
  await expect(drawer.getByRole('link', { name: /Merge PDF/ }).first()).toBeVisible();
  await drawer.getByRole('button', { name: 'Close menu' }).click();
  await expect(drawer).toBeHidden();
});

test('a tool works end-to-end on a phone', async ({ page }) => {
  await page.goto('/split-pdf');
  const tool = page.getByRole('region', { name: 'Split PDF tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'phone.pdf', mimeType: 'application/pdf', buffer: await makePdf(4) });
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: /Split/ }).last().click(),
  ]);
  const bytes = await readFile((await download.path())!);
  // Default split mode produces either a ZIP of parts or a single PDF; both must be real files.
  expect(bytes.byteLength).toBeGreaterThan(100);
  if (download.suggestedFilename().endsWith('.pdf')) {
    expect((await PDFDocument.load(bytes)).getPageCount()).toBeGreaterThan(0);
  } else {
    expect(bytes.subarray(0, 2).toString()).toBe('PK');
  }
});
