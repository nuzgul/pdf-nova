import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { PDFDocument } from 'pdf-lib';
import { test, expect } from '@playwright/test';

/** Scan to PDF on a phone: upload a photo, fix a corner by touch-size handles, save the PDF. */
test.describe.configure({ timeout: 120_000 });

test('a phone scans a photo, shows touch-size corner handles and saves the PDF', async ({ page }) => {
  await page.goto('/scan-to-pdf');
  const tool = page.getByRole('region', { name: 'Scan to PDF tool' });
  await tool
    .getByLabel('Upload photos')
    .first()
    .setInputFiles(path.resolve('tests/fixtures/scan/07-hand-shadow.jpg'));
  await expect(tool.locator('[data-scan-page]')).toHaveAttribute('data-status', 'ready', { timeout: 60_000 });
  const overflow = () =>
    page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(await overflow()).toBeLessThanOrEqual(0);

  // The save button stays in reach while the page scrolls.
  const save = tool.getByRole('button', { name: 'Download PDF (1 page)', exact: true }).first();
  await expect(save).toBeInViewport();
  await page.mouse.wheel(0, 600);
  await expect(save).toBeInViewport();

  await tool.getByRole('button', { name: 'Adjust corners', exact: true }).first().click();
  const handles = tool.locator('[data-scan-corner]');
  await expect(handles).toHaveCount(4);
  for (const box of await handles.evaluateAll((items) =>
    items.map((item) => item.getBoundingClientRect().toJSON()),
  )) {
    // 44 px touch targets (sub-pixel layout rounding allowed).
    expect(Math.min(box.width, box.height)).toBeGreaterThan(43.5);
    expect(box.x).toBeGreaterThanOrEqual(-22);
  }
  expect(await overflow()).toBeLessThanOrEqual(0);
  await tool.getByRole('button', { name: 'Apply', exact: true }).click();

  const pending = page.waitForEvent('download', { timeout: 100_000 });
  await save.click();
  const bytes = new Uint8Array(await readFile((await (await pending).path())!));
  const doc = await PDFDocument.load(bytes);
  expect(doc.getPageCount()).toBe(1);
  const { width, height } = doc.getPage(0).getSize();
  expect(Math.abs(width / height - 1 / Math.SQRT2)).toBeLessThan(0.02);
});
