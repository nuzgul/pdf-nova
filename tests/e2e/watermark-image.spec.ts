import { readFile } from 'node:fs/promises';
import { createCanvas } from '@napi-rs/canvas';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { renderPage, type Raster } from '../support/pdf-inspect';
import { makePdf } from './fixtures';

test.describe.configure({ timeout: 90_000 });

/** 100×50 picture: left half opaque red, right half fully transparent. */
function halfRedPng(): Buffer {
  const canvas = createCanvas(100, 50);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ff0000';
  ctx.fillRect(0, 0, 50, 50);
  return canvas.toBuffer('image/png');
}

function blueJpeg(): Buffer {
  const canvas = createCanvas(80, 40);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0000ff';
  ctx.fillRect(0, 0, 80, 40);
  return canvas.toBuffer('image/jpeg', 95);
}

/** RGB at a visual pixel of the 595 × 842 pt page rendered at 1 px per point. */
const px = (r: Raster, x: number, y: number) => {
  const i = (Math.round(y) * r.width + Math.round(x)) * 4;
  return [r.data[i], r.data[i + 1], r.data[i + 2]];
};
const isRed = (p: number[]) => p[0] > 245 && p[1] < 10 && p[2] < 10;
const isWhite = (p: number[]) => p.every((c) => c > 249);

interface Settings {
  size: number;
  opacity: number;
  layout: string;
  angle?: number;
  image?: { name: string; mimeType: string; buffer: Buffer };
}

/** Open the tool, choose the picture and settings in the UI, download, and return the stamped PDF. */
async function stamp(page: Page, s: Settings): Promise<{ tool: Locator; out: Uint8Array }> {
  await page.goto('/watermark-pdf');
  const tool = page.getByRole('region', { name: 'Watermark PDF tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'doc.pdf', mimeType: 'application/pdf', buffer: await makePdf(2) });
  await tool.getByRole('radio', { name: 'Image' }).click();
  await tool
    .getByLabel('Watermark image file')
    .setInputFiles(s.image ?? { name: 'logo.png', mimeType: 'image/png', buffer: halfRedPng() });
  await tool.getByRole('slider', { name: 'Image size' }).fill(String(s.size));
  await tool.getByRole('slider', { name: /Transparency/ }).fill(String(s.opacity));
  if (s.angle !== undefined) await tool.getByRole('slider', { name: 'Angle' }).fill(String(s.angle));
  await tool.getByRole('radio', { name: s.layout }).click();
  const [file] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: /Add Watermark & Download/ }).click(),
  ]);
  expect(file.suggestedFilename()).toBe('doc_watermarked.pdf');
  return { tool, out: new Uint8Array(await readFile((await file.path())!)) };
}

test('Image watermark is centred at the chosen size and opacity, keeping the PNG transparency', async ({
  page,
}) => {
  const { tool, out } = await stamp(page, { size: 50, opacity: 100, layout: 'Center' });
  await expect(tool.getByAltText('Chosen watermark image')).toBeVisible();

  const first = await renderPage(out, 1);
  // 297.5 × 148.75 pt picture centred on (297.5, 421): the red half spans x 149–298, y 347–495.
  expect(isRed(px(first, 220, 421))).toBe(true);
  expect(isRed(px(first, 160, 360))).toBe(true);
  expect(isWhite(px(first, 370, 421))).toBe(true); // the transparent half
  expect(isWhite(px(first, 100, 421))).toBe(true);
  expect(isWhite(px(first, 220, 300))).toBe(true);
  // Both pages carry it.
  expect(isRed(px(await renderPage(out, 2), 220, 421))).toBe(true);
});

test('Image watermark shows a live preview and cannot be applied without a picture', async ({ page }) => {
  await page.goto('/watermark-pdf');
  const tool = page.getByRole('region', { name: 'Watermark PDF tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'doc.pdf', mimeType: 'application/pdf', buffer: await makePdf(1) });
  await tool.getByRole('radio', { name: 'Image' }).click();
  await expect(tool.getByRole('button', { name: /Add Watermark & Download/ })).toBeDisabled();
  await tool
    .getByLabel('Watermark image file')
    .setInputFiles({ name: 'logo.png', mimeType: 'image/png', buffer: halfRedPng() });
  await expect(tool.getByAltText('Chosen watermark image')).toBeVisible();
  // The preview lays the same picture over the rendered page.
  await expect(tool.locator('img[src^="blob:"][alt=""]').first()).toBeVisible();
  await tool.getByRole('button', { name: 'Remove watermark image' }).click();
  await expect(tool.getByRole('button', { name: /Add Watermark & Download/ })).toBeDisabled();
  await expect(tool.locator('img[src^="blob:"][alt=""]')).toHaveCount(0);
});

test('Image watermark in a corner uses the opacity', async ({ page }) => {
  const { out } = await stamp(page, { size: 50, opacity: 50, layout: 'Top right', angle: 0 });
  const r = await renderPage(out, 1);
  // 297.5 × 148.75 pt, 28 pt from the top and right edges: x 269.5–567, y 28–177; red half x 269.5–418.
  const p = px(r, 330, 80);
  expect(p[0]).toBeGreaterThan(245);
  expect(p[1]).toBeGreaterThan(115); // half-strength red over white
  expect(p[1]).toBeLessThan(140);
  expect(isWhite(px(r, 500, 80))).toBe(true);
  expect(isWhite(px(r, 330, 250))).toBe(true);
  expect(isWhite(px(r, 60, 200))).toBe(true); // clear of the "Page 1" text
});

test('Image watermark can be rotated a quarter turn counter-clockwise', async ({ page }) => {
  const { out } = await stamp(page, { size: 50, opacity: 100, layout: 'Center', angle: 90 });
  const r = await renderPage(out, 1);
  // Centred on (297.5, 421); the box is now 148.75 wide and 297.5 tall and the red half is the lower one.
  expect(isRed(px(r, 297, 480))).toBe(true);
  expect(isWhite(px(r, 297, 360))).toBe(true);
  expect(isWhite(px(r, 200, 480))).toBe(true);
});

test('Image watermark can be tiled across the whole page', async ({ page }) => {
  const { out } = await stamp(page, { size: 15, opacity: 100, layout: 'Full repeat', angle: 0 });
  const r = await renderPage(out, 1);
  const quarters = [0, 0, 0, 0];
  for (let y = 0; y < 842; y += 3)
    for (let x = 0; x < 595; x += 3)
      if (isRed(px(r, x, y))) quarters[(y < 421 ? 0 : 2) + (x < 297 ? 0 : 1)]++;
  for (const n of quarters) expect(n).toBeGreaterThan(300);
});

test('Image watermark accepts a JPEG', async ({ page }) => {
  const { out } = await stamp(page, {
    size: 50,
    opacity: 100,
    layout: 'Center',
    angle: 0,
    image: { name: 'logo.jpg', mimeType: 'image/jpeg', buffer: blueJpeg() },
  });
  const p = px(await renderPage(out, 1), 297, 421);
  expect(p[2]).toBeGreaterThan(235);
  expect(p[0]).toBeLessThan(25);
});
