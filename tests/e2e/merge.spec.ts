import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { makePdf, pageCountOf } from './fixtures';

test.describe('Merge PDF', () => {
  test('merges two PDFs locally and downloads the result', async ({ page }) => {
    const uploads: string[] = [];
    page.on('request', (req) => {
      // Antivirus web filters (Kaspersky) inject a page script that posts to their own host.
      if (new URL(req.url()).hostname.endsWith('kaspersky-labs.com')) return;
      // The analytics beacon carries no file data (analytics.spec.ts checks its body).
      if (new URL(req.url()).pathname.endsWith('/api/analytics')) return;
      if (req.method() === 'POST' || req.method() === 'PUT') uploads.push(req.url());
    });

    await page.goto('/merge-pdf');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Merge PDF Files Online/);

    const tool = page.getByRole('region', { name: 'Merge PDF tool' });
    const input = tool.locator('input[type="file"]').first();
    await input.setInputFiles([
      { name: 'first.pdf', mimeType: 'application/pdf', buffer: await makePdf(2, 'A') },
      { name: 'second.pdf', mimeType: 'application/pdf', buffer: await makePdf(3, 'B') },
    ]);

    await expect(tool.getByText('first.pdf', { exact: true })).toBeVisible();
    await expect(page.getByText(/5 pages from 2 files will be merged/)).toBeVisible();

    // Leave out one page using the range field of document 2.
    await page.getByLabel('Range:').nth(1).fill('1-2');
    await expect(page.getByText(/4 pages from 2 files will be merged/)).toBeVisible();

    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: /Merge & Download PDF/ }).click(),
    ]);
    expect(download.suggestedFilename()).toBe('merged.pdf');
    const bytes = await readFile((await download.path())!);
    expect(await pageCountOf(bytes)).toBe(4);
    await expect(page.getByText('SHA-256 checksum')).toBeVisible();

    // Nothing was uploaded.
    expect(uploads).toEqual([]);
  });

  test('flags password-protected or invalid files instead of failing silently', async ({ page }) => {
    await page.goto('/merge-pdf');
    const tool = page.getByRole('region', { name: 'Merge PDF tool' });
    await tool
      .locator('input[type="file"]')
      .first()
      .setInputFiles([
        { name: 'broken.pdf', mimeType: 'application/pdf', buffer: Buffer.from('not really a pdf') },
      ]);
    await expect(page.getByText('Not a readable PDF')).toBeVisible();
    await expect(page.getByRole('button', { name: /Merge & Download PDF/ })).toBeDisabled();
  });
});
