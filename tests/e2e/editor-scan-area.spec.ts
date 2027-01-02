import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createCanvas } from '@napi-rs/canvas';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { rgb } from 'pdf-lib';
import { pagePixels, scannedPdf, type Pixels } from './scan-fixture';

/**
 * Areas of a scanned page (owner master prompt 2026-11-21, part 4.8): a picture of a scan is removed with its paper
 * rebuilt, moved as the pixels it is, or replaced by another picture; a ruled line crossing a cleared area stays.
 * Every check reads the downloaded PDF as PDFium shows it, against the scan as it was.
 */
const DPI = 150;
const PT = DPI / 72;
const [W, H] = [480, 300];
/** The "photo" on the sheet and the ruled line under it, in points from the top left. */
const PHOTO = { x: 300, y: 60, w: 120, h: 90 };
const RULE = { y: 215, x0: 40, x1: 440 };

async function open(page: Page) {
  const scan = await scannedPdf(
    [
      { text: 'Delivery note 2291', x: 40, y: 60, size: 16, font: 'HelveticaBold' },
      { text: 'Received in good order by the client', x: 40, y: 100, size: 11 },
      { text: 'VOID', x: 120, y: 210, size: 12, font: 'HelveticaBold' },
      { text: 'Signature of the carrier', x: 40, y: 250, size: 11 },
    ],
    {
      width: W,
      height: H,
      dpi: DPI,
      blur: 0.7,
      noise: 2,
      // The right of the sheet is a little darker than the left, as under a lamp.
      shade: 0.06,
      draw: (sheet) => {
        sheet.drawRectangle({
          x: PHOTO.x,
          y: H - PHOTO.y - PHOTO.h,
          width: PHOTO.w,
          height: PHOTO.h,
          color: rgb(0.16, 0.33, 0.62),
          borderColor: rgb(0.1, 0.1, 0.12),
          borderWidth: 1.5,
        });
        sheet.drawRectangle({
          x: PHOTO.x + 20,
          y: H - PHOTO.y - 60,
          width: 80,
          height: 22,
          color: rgb(0.62, 0.74, 0.9),
        });
        sheet.drawLine({
          start: { x: RULE.x0, y: H - RULE.y },
          end: { x: RULE.x1, y: H - RULE.y },
          thickness: 1,
          color: rgb(0.2, 0.2, 0.24),
        });
      },
    },
  );
  await page.goto('/pdf-editor');
  const tool = page.getByRole('region', { name: 'PDF Editor tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'scan.pdf', mimeType: 'application/pdf', buffer: Buffer.from(scan) });
  const surface = tool.getByRole('application', { name: 'Page 1 editing surface' });
  await expect(surface).toBeVisible({ timeout: 30_000 });
  return { tool, surface, scan };
}

/** The mouse in page points. */
async function mouse(page: Page, surface: Locator) {
  const b = (await surface.boundingBox())!;
  const k = b.width / W;
  const at = (x: number, y: number): [number, number] => [b.x + x * k, b.y + y * k];
  return {
    click: (x: number, y: number) => page.mouse.click(...at(x, y)),
    async drag(x0: number, y0: number, x1: number, y1: number) {
      await page.mouse.move(...at(x0, y0));
      await page.mouse.down();
      await page.mouse.move(...at((x0 + x1) / 2, (y0 + y1) / 2), { steps: 4 });
      await page.mouse.move(...at(x1, y1), { steps: 4 });
      await page.mouse.up();
    },
  };
}

async function saved(page: Page, tool: Locator): Promise<Uint8Array> {
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: 'Download PDF' }).click(),
  ]);
  return new Uint8Array(await readFile((await download.path())!));
}

/** With SHOTS=<folder>: the page as rendered, saved as a PNG for the report (docs/doc-engines). */
async function shot(name: string, p: Pixels) {
  if (!process.env.SHOTS) return;
  const canvas = createCanvas(p.width, p.height);
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(p.width, p.height);
  image.data.set(p.data);
  ctx.putImageData(image, 0, 0);
  await mkdir(process.env.SHOTS, { recursive: true });
  await writeFile(join(process.env.SHOTS, name + '.png'), canvas.toBuffer('image/png'));
}

interface Area {
  x: number;
  y: number;
  w: number;
  h: number;
}
const px = (v: number) => Math.round(v * PT);

/** The darkest, lightest and mean grey of an area given in points. */
function greys(p: Pixels, a: Area) {
  let [darkest, lightest, sum, count] = [255, 0, 0, 0];
  for (let y = px(a.y); y < px(a.y + a.h); y++)
    for (let x = px(a.x); x < px(a.x + a.w); x++) {
      const g = p.data[4 * (y * p.width + x) + 1];
      [darkest, lightest, sum, count] = [Math.min(darkest, g), Math.max(lightest, g), sum + g, count + 1];
    }
  return { darkest, lightest, mean: sum / count };
}

/** How many pixels differ outside the given areas (each grown by `slack` points). */
function changedOutside(before: Pixels, after: Pixels, areas: Area[], slack = 0.8) {
  let count = 0;
  const seen = [Infinity, Infinity, -Infinity, -Infinity];
  for (let y = 0; y < before.height; y++)
    for (let x = 0; x < before.width; x++) {
      const [u, v] = [x / PT, y / PT];
      if (
        areas.some(
          (a) => u >= a.x - slack && u < a.x + a.w + slack && v >= a.y - slack && v < a.y + a.h + slack,
        )
      )
        continue;
      const i = 4 * (y * before.width + x);
      if (
        before.data[i] !== after.data[i] ||
        before.data[i + 1] !== after.data[i + 1] ||
        before.data[i + 2] !== after.data[i + 2]
      ) {
        count++;
        seen[0] = Math.min(seen[0], u);
        seen[1] = Math.min(seen[1], v);
        seen[2] = Math.max(seen[2], u);
        seen[3] = Math.max(seen[3], v);
      }
    }
  if (count) console.log('changed outside', count, seen.map((n) => n.toFixed(1)).join(' '));
  return count;
}

test('an area drawn over a picture of a scan is cleared to its paper, and nothing else changes', async ({
  page,
}) => {
  test.setTimeout(180_000);
  const { tool, surface, scan } = await open(page);
  const m = await mouse(page, surface);
  await tool.getByRole('button', { name: 'Whiteout', exact: true }).click();
  const area = { x: PHOTO.x - 8, y: PHOTO.y - 8, w: PHOTO.w + 16, h: PHOTO.h + 16 };
  await m.drag(area.x, area.y, area.x + area.w, area.y + area.h);
  await expect(tool.getByText('the area is cleared and its paper rebuilt')).toBeVisible({ timeout: 60_000 });
  await expect(surface.locator('image[data-scan-patch]')).toHaveCount(1, { timeout: 60_000 });
  // The panel says what it is and that the scan stays underneath.
  await expect(tool.getByText('Cleared area', { exact: true }).first()).toBeVisible();
  await expect(tool.getByText('this hides the area, it does not delete it')).toBeVisible();
  // Plain paper lies all around it: no warning.
  await expect(tool.locator('[data-area-doubt]')).toHaveCount(0);

  const out = await saved(page, tool);
  const [before, after] = [await pagePixels(scan, DPI), await pagePixels(out, DPI)];
  expect([after.width, after.height]).toEqual([before.width, before.height]);
  await shot('scan-before', before);
  await shot('scan-area-cleared', after);

  // The picture was dark: its body, its frame.
  expect(greys(before, PHOTO).darkest).toBeLessThan(110);
  // Now the whole area is paper: nothing darker than the paper's own grain allows, no trace of the frame.
  const cleared = greys(after, area);
  const paperLeft = greys(after, { x: area.x - 14, y: area.y, w: 10, h: area.h });
  const paperRight = greys(after, { x: area.x + area.w + 4, y: area.y, w: 10, h: area.h });
  expect(cleared.darkest).toBeGreaterThan(Math.min(paperLeft.darkest, paperRight.darkest) - 12);
  // Under the lamp's slope: between the paper on its left and the paper on its right, not one flat colour.
  expect(cleared.mean).toBeLessThan(paperLeft.mean + 3);
  expect(cleared.mean).toBeGreaterThan(paperRight.mean - 3);
  // No seam: the first points inside each side are as bright as the paper just outside it.
  const strip = (x: number) => greys(after, { x, y: area.y + 4, w: 2, h: area.h - 8 }).mean;
  expect(Math.abs(strip(area.x + 0.5) - strip(area.x - 3))).toBeLessThan(4);
  expect(Math.abs(strip(area.x + area.w - 2.5) - strip(area.x + area.w + 1))).toBeLessThan(4);
  // It has the page's grain, not a flat fill.
  expect(cleared.lightest - cleared.darkest).toBeGreaterThan(4);
  // Every pixel outside the area is the scan's own.
  expect(changedOutside(before, after, [area])).toBe(0);
});

test('a ruled line crossing a cleared area of a scan is kept, the word on it is gone', async ({ page }) => {
  test.setTimeout(180_000);
  const { tool, surface, scan } = await open(page);
  const m = await mouse(page, surface);
  await tool.getByRole('button', { name: 'Whiteout', exact: true }).click();
  const area = { x: 108, y: 194, w: 64, h: 30 };
  await m.drag(area.x, area.y, area.x + area.w, area.y + area.h);
  await expect(surface.locator('image[data-scan-patch]')).toHaveCount(1, { timeout: 60_000 });

  const out = await saved(page, tool);
  const [before, after] = [await pagePixels(scan, DPI), await pagePixels(out, DPI)];
  await shot('scan-rule-kept', after);
  // "VOID" stood above the rule.
  const word = { x: area.x + 2, y: area.y + 2, w: area.w - 4, h: RULE.y - 3 - (area.y + 2) };
  expect(greys(before, word).darkest).toBeLessThan(120);
  expect(greys(after, word).darkest).toBeGreaterThan(190);
  // The rule still runs through every column of the area.
  for (let x = area.x + 1; x < area.x + area.w - 1; x += 1.5)
    expect(greys(after, { x, y: RULE.y - 1.5, w: 0.6, h: 3 }).darkest).toBeLessThan(150);
  expect(changedOutside(before, after, [area])).toBe(0);
});

test('a picture of a scan is taken off the page by a click, moved, and saved where it was put', async ({
  page,
}) => {
  test.setTimeout(180_000);
  const { tool, surface, scan } = await open(page);
  const m = await mouse(page, surface);
  // Select & Move is the tool the editor starts in: a click on the picture selects it.
  await m.click(PHOTO.x + 60, PHOTO.y + 45);
  await expect(tool.getByText('This picture was taken off the scan')).toBeVisible({ timeout: 60_000 });
  const picture = surface.locator('[data-object-type="image"]');
  await expect(picture).toHaveCount(1);
  await expect(surface.locator('[data-object-type="whiteout"]')).toHaveCount(1);

  // Left alone, it is not a change: a click on plain paper puts the page back as it was.
  await m.click(60, 150);
  await expect(surface.locator('[data-object-id]')).toHaveCount(0);

  // Taken again and moved to the empty part of the sheet.
  await m.click(PHOTO.x + 60, PHOTO.y + 45);
  await expect(picture).toHaveCount(1, { timeout: 60_000 });
  const [dx, dy] = [-250, 45];
  await m.drag(PHOTO.x + 60, PHOTO.y + 45, PHOTO.x + 60 + dx, PHOTO.y + 45 + dy);
  await expect(surface.locator('image[data-scan-patch]')).toHaveCount(1, { timeout: 60_000 });
  // Undo puts it back on the scan, redo moves it again.
  await page.keyboard.press('Control+z');
  await expect(surface.locator('[data-object-id]')).toHaveCount(0);
  await page.keyboard.press('Control+y');
  await expect(picture).toHaveCount(1);

  const out = await saved(page, tool);
  const [before, after] = [await pagePixels(scan, DPI), await pagePixels(out, DPI)];
  await shot('scan-picture-moved', after);
  const moved = { x: PHOTO.x + dx, y: PHOTO.y + dy, w: PHOTO.w, h: PHOTO.h };
  // Where it was: paper. Where it was put: the picture, as dark as it was, its light band included.
  expect(
    greys(after, { x: PHOTO.x + 4, y: PHOTO.y + 4, w: PHOTO.w - 8, h: PHOTO.h - 8 }).darkest,
  ).toBeGreaterThan(190);
  const body = (p: Pixels, a: Area) => greys(p, { x: a.x + 8, y: a.y + 8, w: a.w - 16, h: 20 }).mean;
  expect(Math.abs(body(after, moved) - body(before, PHOTO))).toBeLessThan(6);
  const band = (p: Pixels, a: Area) => greys(p, { x: a.x + 30, y: a.y + 44, w: 60, h: 10 }).mean;
  expect(Math.abs(band(after, moved) - band(before, PHOTO))).toBeLessThan(6);
  // Nothing else changed: the frame is drawn 0.75 pt past the box and its soft edge reaches 2 to 3 px further.
  expect(changedOutside(before, after, [PHOTO, moved], 3)).toBe(0);
});

test('a picture of a scan is removed with Delete, or replaced by another picture kept in proportion', async ({
  page,
}) => {
  test.setTimeout(180_000);
  const { tool, surface, scan } = await open(page);
  const m = await mouse(page, surface);
  await m.click(PHOTO.x + 60, PHOTO.y + 45);
  const picture = surface.locator('[data-object-type="image"]');
  await expect(picture).toHaveCount(1, { timeout: 60_000 });

  // Replace: a red picture twice as wide as high goes inside the old one's place, centred, not stretched.
  const canvas = createCanvas(200, 100);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#d01818';
  ctx.fillRect(0, 0, 200, 100);
  const chooser = page.waitForEvent('filechooser');
  await tool.getByRole('button', { name: 'Replace with a picture…' }).click();
  await (
    await chooser
  ).setFiles({ name: 'new.png', mimeType: 'image/png', buffer: canvas.toBuffer('image/png') });
  await expect(surface.locator('image[data-scan-patch]')).toHaveCount(1, { timeout: 60_000 });

  let out = await saved(page, tool);
  const before = await pagePixels(scan, DPI);
  let after = await pagePixels(out, DPI);
  await shot('scan-picture-replaced', after);
  // Red whichever way the renderer orders the channels (RGBA or BGRA): one strong end, green and the other weak.
  const isRed = (p: Pixels, x: number, y: number) => {
    const i = 4 * (px(y) * p.width + px(x));
    const [c0, c1, c2] = [p.data[i], p.data[i + 1], p.data[i + 2]];
    return Math.max(c0, c2) > 150 && c1 < 90 && Math.min(c0, c2) < 90;
  };
  const [cx, cy] = [PHOTO.x + PHOTO.w / 2, PHOTO.y + PHOTO.h / 2];
  expect(isRed(after, cx, cy)).toBe(true);
  // 120 × 90 holds a 2:1 picture as 120 × 60: red to the sides, paper above and below it.
  expect(isRed(after, PHOTO.x + 4, cy)).toBe(true);
  expect(isRed(after, PHOTO.x + PHOTO.w - 4, cy)).toBe(true);
  expect(isRed(after, cx, PHOTO.y + 6)).toBe(false);
  expect(greys(after, { x: PHOTO.x + 4, y: PHOTO.y + 3, w: PHOTO.w - 8, h: 8 }).darkest).toBeGreaterThan(190);
  expect(
    greys(after, { x: PHOTO.x + 4, y: PHOTO.y + PHOTO.h - 11, w: PHOTO.w - 8, h: 8 }).darkest,
  ).toBeGreaterThan(190);
  expect(changedOutside(before, after, [PHOTO], 3)).toBe(0);

  // Delete: the new picture goes, the place stays cleared.
  await picture.click();
  await page.keyboard.press('Delete');
  await expect(picture).toHaveCount(0);
  await expect(surface.locator('[data-object-type="whiteout"]')).toHaveCount(1);
  out = await saved(page, tool);
  after = await pagePixels(out, DPI);
  expect(
    greys(after, { x: PHOTO.x + 3, y: PHOTO.y + 3, w: PHOTO.w - 6, h: PHOTO.h - 6 }).darkest,
  ).toBeGreaterThan(190);
  expect(changedOutside(before, after, [PHOTO], 3)).toBe(0);
});

test('text typed over a picture of a scan stays above it when the picture is clicked', async ({ page }) => {
  test.setTimeout(180_000);
  const { tool, surface } = await open(page);
  const m = await mouse(page, surface);
  await tool.getByRole('button', { name: 'Add Text', exact: true }).click();
  await m.click(PHOTO.x + 20, PHOTO.y + 20);
  await page.getByLabel('Text', { exact: true }).fill('Over the picture');
  await page.keyboard.press('Escape');
  await tool.getByRole('button', { name: 'Select & Move', exact: true }).click();
  await m.click(PHOTO.x + 60, PHOTO.y + PHOTO.h - 10);
  await expect(surface.locator('[data-object-type="image"]')).toHaveCount(1, { timeout: 60_000 });
  // Drawn later is drawn on top: the text comes after the picture taken off the page.
  const order = await surface
    .locator('[data-object-type]')
    .evaluateAll((els) => els.map((e) => e.getAttribute('data-object-type')));
  expect(order.lastIndexOf('image')).toBeLessThan(order.indexOf('text'));
});
