import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { rgb } from 'pdf-lib';
import { pagePixels, scannedPdf } from './scan-fixture';

/**
 * A picture of a scanned page on a phone (owner master prompt 2026-11-21): a tap takes it off the page, the panel's
 * Delete removes it, and the saved page shows paper where it was, every other pixel the scan's own.
 */
test('a picture of a scan is taken off the page by a tap and removed, on a phone', async ({ page }) => {
  test.setTimeout(300_000);
  const DPI = 150;
  const PT = DPI / 72;
  const [W, H] = [480, 300];
  const PHOTO = { x: 300, y: 60, w: 120, h: 90 };
  const scan = await scannedPdf(
    [
      { text: 'Delivery note 2291', x: 40, y: 60, size: 16, font: 'HelveticaBold' },
      { text: 'Received in good order by the client', x: 40, y: 100, size: 11 },
    ],
    {
      width: W,
      height: H,
      dpi: DPI,
      blur: 0.7,
      noise: 2,
      draw: (sheet) =>
        sheet.drawRectangle({
          x: PHOTO.x,
          y: H - PHOTO.y - PHOTO.h,
          width: PHOTO.w,
          height: PHOTO.h,
          color: rgb(0.16, 0.33, 0.62),
          borderColor: rgb(0.1, 0.1, 0.12),
          borderWidth: 1.5,
        }),
    },
  );
  await page.goto('/pdf-editor');
  const tool = page.getByRole('region', { name: 'PDF Editor tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'scan.pdf', mimeType: 'application/pdf', buffer: Buffer.from(scan) });
  const surface = tool.getByRole('application', { name: 'Page 1 editing surface' });
  await expect(surface).toBeVisible({ timeout: 60_000 });
  await surface.scrollIntoViewIfNeeded();

  const b = (await surface.boundingBox())!;
  const k = b.width / W;
  await page.touchscreen.tap(b.x + (PHOTO.x + 60) * k, b.y + (PHOTO.y + 45) * k);
  await expect(tool.getByText('This picture was taken off the scan')).toBeVisible({ timeout: 120_000 });
  const picture = surface.locator('[data-object-type="image"]');
  await expect(picture).toHaveCount(1);

  await tool.getByRole('button', { name: 'Delete', exact: true }).first().click();
  await expect(picture).toHaveCount(0);
  await expect(surface.locator('image[data-scan-patch]')).toHaveCount(1, { timeout: 60_000 });

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: 'Download PDF' }).click(),
  ]);
  const out = new Uint8Array(await readFile((await download.path())!));
  const [before, after] = [await pagePixels(scan, DPI), await pagePixels(out, DPI)];
  let [darkest, outside] = [255, 0];
  for (let y = 0; y < before.height; y++)
    for (let x = 0; x < before.width; x++) {
      const i = 4 * (y * before.width + x);
      const [u, v] = [x / PT, y / PT];
      const inside =
        u >= PHOTO.x - 3 && u < PHOTO.x + PHOTO.w + 3 && v >= PHOTO.y - 3 && v < PHOTO.y + PHOTO.h + 3;
      if (inside) {
        if (u >= PHOTO.x + 3 && u < PHOTO.x + PHOTO.w - 3 && v >= PHOTO.y + 3 && v < PHOTO.y + PHOTO.h - 3)
          darkest = Math.min(darkest, after.data[i + 1]);
      } else if (before.data[i] !== after.data[i] || before.data[i + 1] !== after.data[i + 1]) outside++;
    }
  // Where the picture was: paper. Everywhere else: the scan as it was.
  expect(darkest).toBeGreaterThan(190);
  expect(outside).toBe(0);
});
