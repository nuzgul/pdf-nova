import { createCanvas, loadImage } from '@napi-rs/canvas';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { loadFixture } from '../fixtures/edit-text/make-fixtures';
import type { Raster } from '../support/pdf-inspect';

/**
 * The owner's "Facture" bug: a bold sans heading whose subset holds only its own letters, in a font the PDF
 * wrongly flags Serif, was replaced in Times Bold as soon as a new character was typed.
 */
async function shot(page: Page, surface: Locator): Promise<Raster> {
  const b = (await surface.boundingBox())!;
  const z = b.width / 595;
  // "Facture" at x 72, baseline 82 (842 − 760), 28 pt: x 66–190, y 54–92.
  const png = await page.screenshot({
    clip: { x: b.x + 66 * z, y: b.y + 54 * z, width: 124 * z, height: 38 * z },
  });
  const image = await loadImage(png);
  const canvas = createCanvas(image.width, image.height);
  canvas.getContext('2d').drawImage(image, 0, 0);
  return {
    width: image.width,
    height: image.height,
    data: canvas.getContext('2d').getImageData(0, 0, image.width, image.height).data,
  };
}

/** Correlation of 4×4 block luminance (see editor-exact-font.spec.ts). */
function similarity(a: Raster, b: Raster, n = 4): number {
  const blocks = (r: Raster) => {
    const out: number[] = [];
    for (let y = 0; y + n <= r.height; y += n)
      for (let x = 0; x + n <= r.width; x += n) {
        let sum = 0;
        for (let dy = 0; dy < n; dy++)
          for (let dx = 0; dx < n; dx++) {
            const i = ((y + dy) * r.width + x + dx) * 4;
            sum += 0.299 * r.data[i] + 0.587 * r.data[i + 1] + 0.114 * r.data[i + 2];
          }
        out.push(sum / (n * n));
      }
    return out;
  };
  const [p, q] = [blocks(a), blocks(b)];
  const mean = (v: number[]) => v.reduce((s, x) => s + x, 0) / v.length;
  const [mp, mq] = [mean(p), mean(q)];
  let [num, dp, dq] = [0, 0, 0];
  p.forEach((x, i) => {
    num += (x - mp) * (q[i] - mq);
    dp += (x - mp) ** 2;
    dq += (q[i] - mq) ** 2;
  });
  return num / Math.sqrt(dp * dq);
}

test('typing new characters into "Facture" keeps its own glyphs and a sans stand-in, never a serif', async ({
  page,
}) => {
  const fixture = await loadFixture('facture-serif-flag');
  await page.goto('/edit-pdf');
  const tool = page.getByRole('region', { name: 'Edit PDF Text tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'facture.pdf', mimeType: 'application/pdf', buffer: Buffer.from(fixture.bytes) });
  const surface = tool.getByRole('application', { name: 'Page 1 editing surface' });
  await expect(surface.locator('rect[data-text-run]')).toHaveCount(1);
  await tool.getByRole('button', { name: 'Select & Move', exact: true }).click();
  await page.mouse.move(0, 0);
  const before = await shot(page, surface);

  await tool.getByRole('button', { name: 'Edit Text', exact: true }).click();
  await surface.locator('rect[data-text-run]').click();
  const field = tool.getByLabel('Text', { exact: true });
  await expect(field).toHaveValue('Facture');
  await field.fill('Facture 2Y');
  // The Inspector says which characters are not in the original font.
  await expect(tool.getByText(/Original glyphs kept; .*\(2 Y\) use .*Bold/)).toBeVisible();
  await page.keyboard.press('Escape');
  await surface.click({ position: { x: 5, y: 5 } });
  await page.mouse.move(0, 0);
  await page.evaluate(() => document.fonts.ready);

  // "Facture" in pdf.js's face for the embedded font, " 2Y" in a sans stand-in.
  const pieces = surface.locator('g[data-object-id] tspan');
  await expect(pieces).toHaveCount(2);
  await expect(pieces.nth(0)).toHaveText('Facture');
  await expect(pieces.nth(0)).toHaveAttribute('font-family', /^"g_[^"]+", /);
  await expect(pieces.nth(1)).toHaveText(' 2Y');
  const standIn = (await pieces.nth(1).getAttribute('font-family')) ?? '';
  expect(standIn).not.toMatch(/times|serif"|, serif$/i);
  expect(standIn).toMatch(/sans-serif$/);

  const after = await shot(page, surface);
  expect(similarity(before, after)).toBeGreaterThan(0.9);
});
