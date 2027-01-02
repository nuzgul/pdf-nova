import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { pagePixels, scannedPdf } from './scan-fixture';

/**
 * Edit Text on a scanned page, on a phone (owner request 2026-11-13, phones 2026-11-14): the page is read on the
 * device there too, and a changed word is saved as pixels over the scan, the rest untouched.
 */
test('a word changed on a scanned page is saved over the scan, on a phone', async ({ page }) => {
  test.setTimeout(300_000);
  const DPI = 150;
  const scan = await scannedPdf(
    [
      { text: 'Service Agreement 2024', x: 50, y: 70, size: 18, font: 'HelveticaBold' },
      { text: 'The total amount due is 1,250.00 EUR', x: 50, y: 120, size: 12 },
      { text: 'Payment is due within thirty days', x: 50, y: 160, size: 12 },
    ],
    { width: 480, height: 220, dpi: DPI, blur: 0.7, noise: 2 },
  );
  await page.goto('/edit-pdf');
  const tool = page.getByRole('region', { name: 'Edit PDF Text tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'scan.pdf', mimeType: 'application/pdf', buffer: Buffer.from(scan) });
  const surface = tool.getByRole('application', { name: 'Page 1 editing surface' });
  await expect(tool.getByText('its lines were read on your device')).toBeVisible({ timeout: 180_000 });
  await expect(surface.locator('rect[data-text-run]')).toHaveCount(3);

  await surface.locator('rect[data-text-run]').nth(1).click();
  const editor = tool.getByLabel('Text', { exact: true });
  await expect(editor).toHaveValue('The total amount due is 1,250.00 EUR');
  await editor.fill('The total amount due is 1,480.00 EUR');
  await editor.press('Escape');
  await expect(surface.locator('image[data-scan-patch]')).toHaveCount(1, { timeout: 60_000 });

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: 'Download PDF' }).click(),
  ]);
  const out = new Uint8Array(await readFile((await download.path())!));
  const [before, after] = [await pagePixels(scan, DPI), await pagePixels(out, DPI)];
  // Only the end of the edited line changed (points: the amount starts past x = 165, the line lies near y = 120).
  let [count, left, top, bottom] = [0, Infinity, Infinity, -Infinity];
  for (let y = 0; y < before.height; y++)
    for (let x = 0; x < before.width; x++) {
      const i = 4 * (y * before.width + x);
      if (before.data[i + 1] === after.data[i + 1]) continue;
      count++;
      [left, top, bottom] = [Math.min(left, x), Math.min(top, y), Math.max(bottom, y)];
    }
  const pt = DPI / 72;
  expect(count).toBeGreaterThan(40);
  expect(left / pt).toBeGreaterThan(165);
  expect(top / pt).toBeGreaterThan(105);
  expect(bottom / pt).toBeLessThan(127);
});
