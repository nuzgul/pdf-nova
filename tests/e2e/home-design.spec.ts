import { test, expect } from '@playwright/test';
import { makePdf } from './fixtures';

test('Stitch homepage keeps real workflows, filters, search and upload handoff', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    'Everything you need for PDFs. In one place.',
  );
  await expect(page.locator('#workflows')).toHaveCount(0);
  await expect(page.getByText(/Purposeful Pipelines/)).toHaveCount(0);
  await expect(page.getByRole('banner').getByRole('link', { name: 'Try Premium' })).toHaveAttribute(
    'href',
    '/pricing',
  );
  await expect(page.getByRole('link', { name: /Read our privacy approach/i })).toHaveAttribute(
    'href',
    '/privacy',
  );
  await expect(page.locator('.nh-tool-card:visible')).toHaveCount(8);
  await page
    .getByRole('group', { name: 'Filter tools' })
    .getByRole('button', { name: /Sign & Forms/ })
    .click();
  await expect(page.locator('.nh-tool-card:visible')).toHaveCount(3);
  await expect(page.getByRole('link', { name: 'Open PDF Form Builder', exact: true })).toBeVisible();
  await page
    .getByRole('group', { name: 'Filter tools' })
    .getByRole('button', { name: /Intelligence/ })
    .click();
  await expect(page.getByRole('link', { name: 'Open Compare PDF', exact: true })).toBeVisible();
  await expect(page.locator('[data-catalog-group=ai]')).toContainText('Not available yet');
  await page.keyboard.press('Control+k');
  const finder = page.getByRole('dialog', { name: 'Find a tool' });
  await expect(finder).toBeVisible();
  await finder.getByRole('combobox').fill('merge');
  await expect(finder.getByRole('option', { name: /Merge PDF/ })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(finder).not.toBeVisible();
  await page
    .locator('input[type=file]')
    .setInputFiles({ name: 'homepage.pdf', mimeType: 'application/pdf', buffer: await makePdf(2) });
  await page.getByRole('button', { name: 'Edit PDF Text', exact: true }).click();
  await expect(page).toHaveURL(/\/edit-pdf$/);
  await expect(page.getByRole('button', { name: 'Close Document: homepage.pdf' })).toBeVisible();
  await expect(page.getByRole('application', { name: 'Page 1 editing surface' })).toBeVisible();
});

test('homepage links resolve, SEO remains server-rendered, and layout fits desktop and phone', async ({
  page,
  request,
}) => {
  for (const width of [1440, 1024, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth))
      .toBeLessThanOrEqual(0);
    await expect(page.locator('.nh-tool-card:visible')).toHaveCount(8);
  }
  const paths = await page
    .locator('.nova-home a[href]')
    .evaluateAll((links) =>
      [...new Set(links.map((a) => a.getAttribute('href')!))].filter((h) => h.startsWith('/')),
    );
  for (const path of paths) expect((await request.get(path.split('#')[0])).status(), path).toBe(200);
  const html = await (await request.get('/')).text();
  expect(html).toContain('Everything you need for PDFs.');
  expect(html).toContain('application/ld+json');
  expect(html).not.toMatch(/ISO 32000-2 Certified|0\.82ms|64 precision instruments|PAdES LTV Signed/);
  await page.getByRole('button', { name: 'Open menu', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Site navigation' })).toBeVisible();
  await page.getByRole('button', { name: 'Close menu' }).click();
});
