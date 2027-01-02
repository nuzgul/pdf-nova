import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { makePdf, pageCountOf } from './fixtures';

test.describe('Split PDF', () => {
  test('splits by ranges into a ZIP of PDFs', async ({ page }) => {
    await page.goto('/split-pdf');
    const tool = page.getByRole('region', { name: 'Split PDF tool' });
    await tool
      .locator('input[type="file"]')
      .first()
      .setInputFiles({
        name: 'report.pdf',
        mimeType: 'application/pdf',
        buffer: await makePdf(6),
      });
    await tool.getByLabel('Ranges (one file per range)').fill('1-2, 4-6');
    await expect(tool.getByText('report_part_02.pdf')).toBeVisible();
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      tool.getByRole('button', { name: /Split & Download ZIP \(2 PDFs\)/ }).click(),
    ]);
    expect(download.suggestedFilename()).toBe('report_split.zip');
    const zip = await readFile((await download.path())!);
    expect(zip.subarray(0, 2).toString()).toBe('PK');
  });

  test('bursts into single pages and supports odd/even', async ({ page }) => {
    await page.goto('/split-pdf');
    const tool = page.getByRole('region', { name: 'Split PDF tool' });
    await tool
      .locator('input[type="file"]')
      .first()
      .setInputFiles({
        name: 'scan.pdf',
        mimeType: 'application/pdf',
        buffer: await makePdf(3),
      });
    await tool.getByRole('radio', { name: 'Odd / Even' }).click();
    await expect(tool.getByRole('button', { name: /\(2 PDFs\)/ })).toBeEnabled();
    await tool.getByRole('radio', { name: 'Burst' }).click();
    await expect(tool.getByRole('button', { name: /\(3 PDFs\)/ })).toBeEnabled();
  });
});

test('Extract pages saves selected pages as one PDF', async ({ page }) => {
  await page.goto('/extract-pdf-pages');
  const tool = page.getByRole('region', { name: 'Extract PDF Pages tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({
      name: 'book.pdf',
      mimeType: 'application/pdf',
      buffer: await makePdf(5),
    });
  await tool.getByLabel('Pages', { exact: true }).fill('2, 4-5');
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: /Extract & Download PDF/ }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('book_pages_2_4-5.pdf');
  expect(await pageCountOf(await readFile((await download.path())!))).toBe(3);
});
