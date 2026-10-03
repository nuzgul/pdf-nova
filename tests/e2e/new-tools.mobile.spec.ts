import { readFile } from 'node:fs/promises';
import { PDFDocument } from 'pdf-lib';
import { test, expect } from '@playwright/test';
import { makePdf } from './fixtures';

test('new local workspaces expose settings without overflowing a phone', async ({ page }) => {
  for (const [route, name] of [
    ['/create-pdf', 'Create PDF tool'],
    ['/compare-pdf', 'Compare PDF tool'],
    ['/pdf-form-builder', 'PDF Form Builder tool'],
    ['/scan-to-pdf', 'Scan to PDF tool'],
  ]) {
    await page.goto(route);
    const tool = page.getByRole('region', { name });
    await expect(tool.locator('input').first()).toBeAttached();
    if (route === '/pdf-form-builder') {
      await tool
        .locator('input[type=file]')
        .first()
        .setInputFiles({ name: 'phone.pdf', mimeType: 'application/pdf', buffer: await makePdf(1) });
      await expect(tool.getByRole('application')).toBeVisible();
      await expect(tool.getByLabel('Field name', { exact: true })).toBeVisible();
    }
    await expect
      .poll(
        () =>
          page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
        { message: route },
      )
      .toBeLessThanOrEqual(0);
  }
});

test('Create PDF generates a real document at phone width', async ({ page }) => {
  await page.goto('/create-pdf');
  const tool = page.getByRole('region', { name: 'Create PDF tool' });
  await tool.getByLabel('Document title', { exact: true }).fill('Created on a phone');
  await tool.getByLabel('Document content', { exact: true }).fill('Mobile document content.');
  const pending = page.waitForEvent('download');
  await tool.getByRole('button', { name: 'Create & Download PDF', exact: true }).click();
  const bytes = await readFile((await (await pending).path())!);
  expect((await PDFDocument.load(bytes)).getTitle()).toBe('Created on a phone');
  await expect
    .poll(() =>
      page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
    )
    .toBeLessThanOrEqual(0);
});
