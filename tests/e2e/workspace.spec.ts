import { expect, test } from '@playwright/test';
import { makePdf } from './fixtures';

test('Files carries a result into another tool without re-picking it', async ({ page }) => {
  await page.goto('/remove-pdf-metadata');
  const tool = page.getByRole('region', { name: 'Remove PDF Metadata tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'contract.pdf', mimeType: 'application/pdf', buffer: await makePdf(2) });
  await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: /Remove Metadata & Download/ }).click(),
  ]);

  // Client-side navigation keeps the in-memory session list.
  await tool.getByRole('link', { name: 'Use this file in another tool' }).click();
  await expect(page).toHaveURL(/\/files$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Files' })).toBeVisible();
  const row = page.getByRole('row', { name: /contract_clean\.pdf/ });
  await expect(row).toContainText('Created by Remove PDF Metadata');
  await expect(page.getByRole('row', { name: /contract\.pdf/ })).toContainText('2 pages');

  await row.getByRole('button', { name: /Open in/ }).click();
  await row.getByRole('button', { name: 'Split PDF' }).click();
  await expect(page).toHaveURL(/\/split-pdf$/);
  await expect(
    page.getByRole('region', { name: 'Split PDF tool' }).getByText('contract_clean.pdf'),
  ).toBeVisible();
});

test('Dashboard remembers recently used tools and Settings can turn it off', async ({ page }) => {
  await page.goto('/crop-pdf');
  // Recorded once the tool hydrates: slug + timestamp only, never file data.
  await page.waitForFunction(() => localStorage.getItem('pdfnow:recent-tools')?.includes('"crop-pdf"'));
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('pdfnow:recent-tools')!))).toEqual([
    { slug: 'crop-pdf', at: expect.any(Number) },
  ]);
  await page.goto('/dashboard');
  await expect(page.getByRole('heading', { level: 1, name: 'Your PDF workspace' })).toBeVisible();
  await expect(page.getByRole('link', { name: /Crop PDF.*just now/ })).toBeVisible();

  await page.goto('/settings');
  const toggle = page.getByRole('switch', { name: 'Remember recently used tools' });
  await expect(toggle).toHaveAttribute('aria-checked', 'true');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-checked', 'false');
  await expect(page.getByText('Off • nothing is recorded')).toBeVisible();

  await page.goto('/dashboard');
  await expect(page.getByText('History is turned off')).toBeVisible();
});

test('App pages are not indexable', async ({ page }) => {
  for (const path of ['/dashboard', '/files', '/settings']) {
    await page.goto(path);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  }
});
