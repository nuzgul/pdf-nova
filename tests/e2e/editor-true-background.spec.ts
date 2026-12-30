import { createCanvas, loadImage } from '@napi-rs/canvas';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { PDFDocument, PDFName, rgb, StandardFonts } from 'pdf-lib';
import { inspectPdf, renderPage } from '../support/pdf-inspect';
import { chromiumType3 } from '../support/type3-font';

/**
 * The owner's two reports (2026-12-30): a number edited on a yellow row got a white box and ran into the next
 * number; a heading in a font Chromium printed (a Type 3 font) turned into a bold sans from the change on.
 */
/** No letter of it goes under the baseline: the band shows there, under every letter. */
const LINE = 'Total 1 250 EUR';
const [X, BASELINE, SIZE] = [70, 698, 10];
/** The band is no taller than the line and changes colour under it, at x 110: no flat colour can stand for it. */
const BAND = { x: 60, y: BASELINE - 3, w: 240, h: 13, split: 110 };

/** The colour on screen at a page point (from the top left). */
async function colourAt(page: Page, surface: Locator, x: number, y: number): Promise<number[]> {
  const b = (await surface.boundingBox())!;
  const z = b.width / 595;
  const png = await page.screenshot({
    clip: { x: b.x + x * z - 1, y: b.y + y * z - 1, width: 2, height: 2 },
  });
  const image = await loadImage(png);
  const canvas = createCanvas(1, 1);
  canvas.getContext('2d').drawImage(image, 0, 0);
  return [...canvas.getContext('2d').getImageData(0, 0, 1, 1).data.slice(0, 3)];
}
const near = (c: number[], want: number[]) => c.every((v, i) => Math.abs(v - want[i]) < 24);
const [YELLOW, CYAN] = [
  [255, 255, 0],
  [0, 255, 255],
];

async function open(page: Page, buffer: Buffer) {
  await page.goto('/edit-pdf');
  const tool = page.getByRole('region', { name: 'Edit PDF Text tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'page.pdf', mimeType: 'application/pdf', buffer });
  const surface = tool.getByRole('application', { name: 'Page 1 editing surface' });
  await expect(surface.locator('rect[data-text-run]')).toHaveCount(1);
  await tool.getByRole('button', { name: 'Edit Text', exact: true }).click();
  return { tool, surface };
}

async function download(page: Page, tool: Locator): Promise<Uint8Array> {
  const pending = page.waitForEvent('download');
  await tool.getByRole('button', { name: 'Download PDF' }).click();
  return new Uint8Array(readFileSync(await (await pending).path()));
}

test('a line edited on a coloured band keeps the band under it, on screen and in the saved file', async ({
  page,
}) => {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  const sheet = doc.addPage([595, 842]);
  sheet.drawRectangle({
    x: BAND.x,
    y: BAND.y,
    width: BAND.split - BAND.x,
    height: BAND.h,
    color: rgb(1, 1, 0),
  });
  sheet.drawRectangle({
    x: BAND.split,
    y: BAND.y,
    width: BAND.x + BAND.w - BAND.split,
    height: BAND.h,
    color: rgb(0, 1, 1),
  });
  sheet.drawText(LINE, { x: X, y: BASELINE, size: SIZE, font });
  const { tool, surface } = await open(page, Buffer.from(await doc.save()));

  await surface.locator('rect[data-text-run]').click();
  const field = tool.getByLabel('Text', { exact: true });
  await expect(field).toHaveValue(LINE);
  // A letter added in the first word: everything after it moves, across the change of colour.
  await field.fill(LINE.replace('Total', 'Totals'));
  await expect(tool.getByText('removed from the file when you save')).toBeVisible();
  // The page without the line's own glyphs shows through what the edit hides.
  await expect(surface.locator('xpath=..').locator('canvas[data-plate]')).toBeAttached();
  // It shows there on both sides of the change of colour, down to the row looked at below.
  const zoom = (await surface.boundingBox())!.width / 595;
  const shown = await surface
    .locator('xpath=..')
    .locator('canvas[data-plate]')
    .evaluate((el: HTMLCanvasElement) => (el.style.clipPath.match(/-?[\d.]+/g) ?? []).map(Number));
  const [xs, ys] = [shown.filter((_, i) => i % 2 === 0), shown.filter((_, i) => i % 2 === 1)];
  expect(Math.min(...xs) / zoom).toBeLessThan(BAND.split - 5);
  expect(Math.max(...xs) / zoom).toBeGreaterThan(BAND.split + 20);
  expect(Math.max(...ys) / zoom).toBeGreaterThan(842 - BAND.y - 1.5);
  await page.keyboard.press('Escape');
  await surface.click({ position: { x: 5, y: 5 } });
  await page.mouse.move(0, 0);

  // Just above the band's lower edge, under the baseline (no ink there): each side keeps its own colour, and
  // nothing is white, along the whole line and past its end.
  const y = 842 - BAND.y - 1.5;
  for (let x = BAND.x + 4; x < BAND.x + BAND.w - 4; x += 6) {
    if (Math.abs(x - BAND.split) < 3) continue;
    const seen = await colourAt(page, surface, x, y);
    expect(near(seen, x < BAND.split ? YELLOW : CYAN), `on screen at x ${x}: ${seen}`).toBe(true);
  }

  const saved = await download(page, tool);
  expect((await inspectPdf(saved)).map((i) => i.str).join(' ')).toContain('Totals 1 250 EUR');
  const raster = await renderPage(saved, 1, 2);
  for (let x = BAND.x + 4; x < BAND.x + BAND.w - 4; x += 6) {
    if (Math.abs(x - BAND.split) < 3) continue;
    const i = (Math.round(y * 2) * raster.width + Math.round(x * 2)) * 4;
    const seen = [...raster.data.slice(i, i + 3)];
    expect(near(seen, x < BAND.split ? YELLOW : CYAN), `saved at x ${x}: ${seen}`).toBe(true);
  }
});

test('a line in a font Chromium printed is edited in that font: its own glyphs on screen and in the file', async ({
  page,
}) => {
  const doc = await PDFDocument.create();
  const sheet = doc.addPage([595, 842]);
  sheet.node.set(PDFName.of('Resources'), doc.context.obj({ Font: { T3: chromiumType3(doc) } }));
  sheet.node.set(
    PDFName.of('Contents'),
    doc.context.register(doc.context.flateStream('BT /T3 24 Tf 70 700 Td (abc cab) Tj ET')),
  );
  const { tool, surface } = await open(page, Buffer.from(await doc.save()));

  await surface.locator('rect[data-text-run]').click();
  const field = tool.getByLabel('Text', { exact: true });
  await expect(field).toHaveValue('abc cab');
  // "d" is not on the line; the font holds it.
  await field.fill('abd cadb');
  await page.keyboard.press('Escape');
  await surface.click({ position: { x: 5, y: 5 } });
  await page.evaluate(() => document.fonts.ready);

  // Every rewritten letter is drawn in the face made from the PDF's own glyphs: no stand-in font.
  const pieces = surface.locator('g[data-object-id] tspan');
  await expect(pieces).toHaveCount(1);
  const family = (await pieces.first().getAttribute('font-family')) ?? '';
  expect(family).toMatch(/^"?nova-t3-/);
  const face = family.split(',')[0].replaceAll('"', '').trim();
  expect(
    await page.evaluate(
      (name) =>
        [...document.fonts].some((f) => f.family.replaceAll('"', '') === name && f.status === 'loaded'),
      face,
    ),
  ).toBe(true);
  await expect(tool.getByText(/Original glyphs kept; .* use /)).toHaveCount(0);

  const saved = await download(page, tool);
  expect((await inspectPdf(saved)).map((i) => i.str).join('')).toBe('abd cadb');
});
