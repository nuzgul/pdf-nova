import { createCanvas } from '@napi-rs/canvas';
import { expect, test, type Locator } from '@playwright/test';

/**
 * Scan to PDF says what a photo has lost instead of inventing it (owner master prompt 2026-11-21, part 3.3): a
 * reflection that burns out part of the page is reported on that page; a clean photo of the same page is not.
 */
function photo(glare: boolean): Buffer {
  const canvas = createCanvas(1200, 1600);
  const ctx = canvas.getContext('2d');
  // A wooden desk, and a sheet lying a little askew on it.
  ctx.fillStyle = '#5b4632';
  ctx.fillRect(0, 0, 1200, 1600);
  ctx.translate(600, 800);
  ctx.rotate(0.04);
  ctx.translate(-600, -800);
  ctx.fillStyle = '#e2ded6';
  ctx.fillRect(150, 180, 900, 1240);
  // Lines of "text".
  ctx.fillStyle = '#2a2a30';
  for (let i = 0; i < 34; i++) {
    const y = 270 + i * 32;
    const words = 5 + (i % 4);
    let x = 220;
    for (let w = 0; w < words && x < 940; w++) {
      const width = 50 + ((i * 37 + w * 53) % 80);
      ctx.fillRect(x, y, Math.min(width, 980 - x), 11);
      x += width + 18;
    }
  }
  if (glare) {
    // A lamp's reflection: pure white over the text, fading at its rim.
    const light = ctx.createRadialGradient(660, 640, 0, 660, 640, 210);
    light.addColorStop(0, 'rgba(255,255,255,1)');
    light.addColorStop(0.62, 'rgba(255,255,255,1)');
    light.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = light;
    ctx.fillRect(400, 400, 520, 480);
  }
  return canvas.toBuffer('image/jpeg', 92);
}

async function scanned(tool: Locator, name: string, buffer: Buffer) {
  await tool.getByLabel('Upload photos').first().setInputFiles({ name, mimeType: 'image/jpeg', buffer });
  await expect
    .poll(
      () =>
        tool
          .locator('[data-scan-page]')
          .evaluateAll(
            (items) =>
              items.length > 0 &&
              items.every((item) => ['ready', 'check'].includes((item as HTMLElement).dataset.status ?? '')),
          ),
      { timeout: 90_000 },
    )
    .toBe(true);
  await expect(tool.locator('img[data-scan-preview]')).toBeVisible({ timeout: 30_000 });
}

test('a reflection that burns out part of the page is said on that page', async ({ page }) => {
  test.setTimeout(180_000);
  await page.goto('/scan-to-pdf');
  const tool = page.getByRole('region', { name: 'Scan to PDF tool' });
  await scanned(tool, 'glare.jpg', photo(true));
  const notice = tool.locator('[data-scan-quality="glare"]');
  await expect(notice).toBeVisible({ timeout: 30_000 });
  await expect(notice).toContainText('A reflection has burnt out about');
  await expect(notice).toContainText('The text there is not in the photo');
  // The share it names is a real share of the page, not a placeholder.
  const percent = Number(/about (\d+)%/.exec((await notice.textContent()) ?? '')?.[1]);
  expect(percent).toBeGreaterThanOrEqual(3);
  expect(percent).toBeLessThanOrEqual(25);
});

test('a clean photo of the same page gets no such notice', async ({ page }) => {
  test.setTimeout(180_000);
  await page.goto('/scan-to-pdf');
  const tool = page.getByRole('region', { name: 'Scan to PDF tool' });
  await scanned(tool, 'clean.jpg', photo(false));
  await expect(tool.locator('[data-scan-quality]')).toHaveCount(0);
});
