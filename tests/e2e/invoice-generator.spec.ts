import { readFile } from 'node:fs/promises';
import { test, expect } from '@playwright/test';

test.describe.configure({ timeout: 90000 });
test.use({ launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined } });

const anonymousPlan = process.env.ANONYMOUS_PLAN ?? 'free';

test('the Invoice Generator downloads an invoice with the right totals', async ({ page }) => {
  await page.goto('/invoice-generator');
  const tool = page.locator('section[aria-label$=" tool"]');
  await expect(tool.getByRole('heading', { name: 'Invoice Generator' })).toBeVisible();

  // Country preset: France → EUR, TVA, 20 % (a choice the visitor made wins over any detection).
  await tool.getByRole('button', { name: 'change', exact: true }).click();
  await tool.getByLabel('Country', { exact: true }).selectOption('FR');
  await expect(tool.getByText('Set for France')).toBeVisible();

  // 2 × 10.00 at 20 % + 1 × 5.50 at 5.5 %: 25.50 + 4.00 + 0.30 = 29.80.
  await tool.getByLabel('Description').first().fill('Design work');
  await tool.getByLabel('Quantity').first().fill('2');
  await tool.getByLabel('Unit price').first().fill('10');
  await tool.getByRole('button', { name: 'Add item' }).click();
  await tool.getByLabel('Description').nth(1).fill('Book');
  await tool.getByLabel('Unit price').nth(1).fill('5.50');
  await tool.getByLabel('TVA rate').nth(1).selectOption('5.5');
  const totals = tool.getByTestId('invoice-totals');
  await expect(totals).toContainText(/29[.,]80/);
  await expect(totals).toContainText('TVA 20%');
  await expect(totals).toContainText('TVA 5.5%');

  const pending = page.waitForEvent('download');
  await tool.getByRole('button', { name: 'Download invoice' }).click();
  const download = await pending;
  const bytes = new Uint8Array(await readFile((await download.path())!));
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const pdf = await pdfjs.getDocument({ data: bytes }).promise;
  let text = '';
  for (let p = 1; p <= pdf.numPages; p++)
    text += (await (await pdf.getPage(p)).getTextContent()).items
      .map((i) => ('str' in i ? i.str : ''))
      .join(' ');
  await pdf.loadingTask.destroy();
  expect(text).toMatch(/29[.,]80/);
  expect(text).toContain('TVA');
});

test('a visitor without Pro is told the stamp and the saved signature are Pro', async ({ page }) => {
  test.skip(anonymousPlan !== 'free', 'Needs a Free visitor plan');
  await page.goto('/invoice-generator');
  const tool = page.locator('section[aria-label$=" tool"]');
  await expect(tool.getByText(/The stamp is part of the .* plan/)).toBeVisible();
  await expect(tool.getByText(/Saving your signature to your account is part of the .* plan/)).toBeVisible();
});
