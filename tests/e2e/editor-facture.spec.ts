import { createCanvas, loadImage } from '@napi-rs/canvas';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { loadFixture } from '../fixtures/edit-text/make-fixtures';
import type { Raster } from '../support/pdf-inspect';

/**
 * The owner's "Facture" bug: a bold sans heading whose subset holds only its own letters, in a font the PDF
 * wrongly flags Serif, was replaced in Times Bold as soon as a new character was typed.
 */
// "Facture" at x 72, baseline 82 (842 − 760), 28 pt: x 66–190, y 54–92.
const FACTURE = [66, 54, 124, 38] as const;

/** A part of the page (x, y, width, height in page points from the top left) as on screen. */
async function shot(
  page: Page,
  surface: Locator,
  [x, y, w, h]: readonly number[] = FACTURE,
): Promise<Raster> {
  const b = (await surface.boundingBox())!;
  const z = b.width / 595;
  const png = await page.screenshot({
    clip: { x: b.x + x * z, y: b.y + y * z, width: w * z, height: h * z },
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
  await expect(pieces.nth(0)).toHaveAttribute('font-family', /^"nova-g_[^"]+", /);
  await expect(pieces.nth(1)).toHaveText(' 2Y');
  const standIn = (await pieces.nth(1).getAttribute('font-family')) ?? '';
  expect(standIn).not.toMatch(/times|serif"|, serif$/i);
  expect(standIn).toMatch(/sans-serif$/);

  const after = await shot(page, surface);
  expect(similarity(before, after)).toBeGreaterThan(0.9);
});

test('opening a text for editing keeps its own glyphs where pdf.js maps Unicode to other glyphs', async ({
  page,
}) => {
  // The owner's "Maintenan?e": pdf.js's face for Calibri Light (Identity-H) maps Unicode "t" to another glyph than
  // the one it draws (pdf-face.test.ts). Clicking the text must not change a single letter.
  const fixture = await loadFixture('custom-subset');
  await page.goto('/edit-pdf');
  const tool = page.getByRole('region', { name: 'Edit PDF Text tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'subset.pdf', mimeType: 'application/pdf', buffer: Buffer.from(fixture.bytes) });
  const surface = tool.getByRole('application', { name: 'Page 1 editing surface' });
  await expect(surface.locator('rect[data-text-run]')).toHaveCount(4);
  await tool.getByRole('button', { name: 'Select & Move', exact: true }).click();
  await page.mouse.move(0, 0);
  // "Calibri Light Identity-H" at x 72, baseline 102 (842 − 740), 12 pt.
  const line = [70, 88, 140, 18];
  const before = await shot(page, surface, line);

  await tool.getByRole('button', { name: 'Edit Text', exact: true }).click();
  await surface.locator('rect[data-text-run]').nth(1).click();
  const field = tool.getByLabel('Text', { exact: true });
  await expect(field).toHaveValue('Calibri Light Identity-H');
  // The typing box draws the PDF's own glyphs with the face built for them, which the browser accepted.
  const family = await field.evaluate((el) => getComputedStyle(el).fontFamily);
  expect(family).toMatch(/^"?nova-g_\w+"?, /);
  const loaded = await page.evaluate(
    async (name) => {
      await document.fonts.ready;
      return [...document.fonts].find((f) => f.family.replace(/"/g, '') === name)?.status;
    },
    family.split(',')[0].replace(/"/g, ''),
  );
  expect(loaded).toBe('loaded');

  await field.fill('Calibri Light Identity-H tt');
  await page.keyboard.press('Escape');
  await surface.click({ position: { x: 5, y: 5 } });
  await page.mouse.move(0, 0);
  await page.evaluate(() => document.fonts.ready);
  const text = surface.locator('g[data-object-id] text');
  await expect(text).toHaveText('Calibri Light Identity-H tt');
  expect(await text.evaluate((el) => getComputedStyle(el).fontFamily)).toMatch(/^"?nova-g_\w+"?, /);
  const after = await shot(page, surface, line);
  expect(similarity(before, after)).toBeGreaterThan(0.9);
});

test('a first letter in another subset is edited with its word and keeps its own font', async ({ page }) => {
  // The owner's invoice: "M" in one Arial Bold subset, "aintenance Site Web" in another.
  const fixture = await loadFixture('split-first-letter');
  await page.goto('/edit-pdf');
  const tool = page.getByRole('region', { name: 'Edit PDF Text tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'invoice.pdf', mimeType: 'application/pdf', buffer: Buffer.from(fixture.bytes) });
  const surface = tool.getByRole('application', { name: 'Page 1 editing surface' });
  await expect(surface.locator('rect[data-text-run]')).toHaveCount(1);
  await tool.getByRole('button', { name: 'Select & Move', exact: true }).click();
  await page.mouse.move(0, 0);
  // At x 76, baseline 353 (842 − 489), 12 pt.
  const line = [72, 339, 130, 18];
  const before = await shot(page, surface, line);

  await tool.getByRole('button', { name: 'Edit Text', exact: true }).click();
  await surface.locator('rect[data-text-run]').click();
  const field = tool.getByLabel('Text', { exact: true });
  await expect(field).toHaveValue('Maintenance Site Web');
  await field.fill('Maintenance Site Web Mai');
  const inspector = tool.getByRole('complementary', { name: 'Inspector' });
  await expect(inspector.getByText(/Original glyphs kept|closest/)).toHaveCount(0);
  await page.keyboard.press('Escape');
  await surface.click({ position: { x: 5, y: 5 } });
  await page.mouse.move(0, 0);
  await page.evaluate(() => document.fonts.ready);

  // Each "M" in the face of its own subset, the rest in the other subset's face.
  const pieces = surface.locator('g[data-object-id] tspan');
  await expect(pieces).toHaveText(['M', 'aintenance Site Web ', 'M', 'ai']);
  const families = await pieces.evaluateAll((els) => els.map((el) => el.getAttribute('font-family') ?? ''));
  expect(families.every((f) => /^"nova-g_[^"]+", /.test(f))).toBe(true);
  expect(families[0]).toBe(families[2]);
  expect(families[1]).not.toBe(families[0]);
  const after = await shot(page, surface, line);
  expect(similarity(before, after)).toBeGreaterThan(0.95);
});
