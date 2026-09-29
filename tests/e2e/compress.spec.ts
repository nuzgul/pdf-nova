import { readFile } from 'node:fs/promises';
import { PDFDocument } from 'pdf-lib';
import { expect, test } from '@playwright/test';

test('Compress PDF shrinks an image-heavy PDF locally', async ({ page }) => {
  await page.goto('/compress-pdf');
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
  const input = Buffer.from(await doc.save());

  const tool = page.getByRole('region', { name: 'Compress PDF tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'photo.pdf', mimeType: 'application/pdf', buffer: input });
  await expect(tool.getByText(/1 image across 1 page/)).toBeVisible();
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
