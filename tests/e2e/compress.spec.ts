import { readFile } from 'node:fs/promises';
import { PDFDocument } from 'pdf-lib';
import { expect, test, type Page } from '@playwright/test';

/**
 * The size breakdown waits for the PDF worker. Its first run after the server starts also loads the worker and its
 * libraries: measured 6.2 s on an idle PC and 14.5 s under load (later runs 1.5-4.5 s), so Playwright's default
 * 5 s expect timeout failed about 1 run in 5. A slow first load is not what these tests check.
 */
const ANALYSIS_TIMEOUT = 30_000;

/** A one-page PDF holding a large, noisy JPEG (hard to compress, realistic photo-like size). */
async function photoPdf(page: Page) {
  // Make a large, noisy JPEG in the browser (hard to compress, realistic photo-like size).
  const jpegBase64 = await page.evaluate(async () => {
    const c = document.createElement('canvas');
    c.width = 2400;
    c.height = 1800;
    const ctx = c.getContext('2d')!;
    const img = ctx.createImageData(c.width, c.height);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = (Math.sin(i / 5000) + 1) * 100;
      img.data[i] = v + Math.random() * 50;
      img.data[i + 1] = 120 + Math.random() * 60;
      img.data[i + 2] = 255 - v;
      img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    return c.toDataURL('image/jpeg', 0.95).split(',')[1];
  });
  const doc = await PDFDocument.create();
  const jpg = await doc.embedJpg(Buffer.from(jpegBase64, 'base64'));
  doc.addPage([612, 792]).drawImage(jpg, { x: 36, y: 200, width: 540, height: 405 });
  return Buffer.from(await doc.save());
}

test('Compress PDF shrinks an image-heavy PDF locally', async ({ page }) => {
  await page.goto('/compress-pdf');
  const input = await photoPdf(page);

  const tool = page.getByRole('region', { name: 'Compress PDF tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'photo.pdf', mimeType: 'application/pdf', buffer: input });
  await expect(tool.getByText(/1 image across 1 page/)).toBeVisible({ timeout: ANALYSIS_TIMEOUT });
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: 'Compress PDF', exact: true }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('photo_compressed.pdf');
  const out = await readFile((await download.path())!);
  expect(out.byteLength).toBeLessThan(input.byteLength);
  expect((await PDFDocument.load(out)).getPageCount()).toBe(1);
  await expect(tool.getByText(/^\d+% smaller$/)).toBeVisible();
});

test('keyboard Run: focus lands on the result title, not the page', async ({ page }) => {
  await page.goto('/compress-pdf');
  const input = await photoPdf(page);
  const tool = page.getByRole('region', { name: 'Compress PDF tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'photo.pdf', mimeType: 'application/pdf', buffer: input });
  await expect(tool.getByText(/1 image across 1 page/)).toBeVisible({ timeout: ANALYSIS_TIMEOUT });
  await tool.getByRole('button', { name: 'Compress PDF', exact: true }).focus();
  await Promise.all([page.waitForEvent('download'), page.keyboard.press('Enter')]);
  await expect(tool.getByText(/^\d+% smaller$/)).toBeVisible();
  // The Run button is replaced by the result card: focus must move to its title (Feedback.tsx useReveal).
  await expect
    .poll(() =>
      page.evaluate(() => {
        const el = document.activeElement;
        return el?.hasAttribute('data-reveal-focus')
          ? (el.textContent ?? '').trim()
          : (el?.tagName ?? 'none');
      }),
    )
    .toMatch(/^\d+% smaller$/);
});

test('pointing at "Choose a PDF" starts loading the PDF engines before a file is picked', async ({
  page,
}) => {
  await page.goto('/compress-pdf');
  const workers: string[] = [];
  page.on('request', (req) => {
    if (/worker/i.test(req.url())) workers.push(req.url());
  });
  await page.waitForTimeout(500);
  expect(workers, 'nothing engine-related loads with the page itself').toHaveLength(0);
  const tool = page.getByRole('region', { name: 'Compress PDF tool' });
  await tool
    .locator('label')
    .filter({ hasText: /Choose/ })
    .first()
    .hover();
  // lib/pdf/warm.ts: pdf.js and the PDF task worker start while the visitor is still choosing a file.
  await expect.poll(() => workers.length, { timeout: 15_000 }).toBeGreaterThan(0);
});
