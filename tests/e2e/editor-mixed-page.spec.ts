import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { pagePixels, scannedPdf, type Pixels } from './scan-fixture';

/**
 * A page with real text AND a scanned picture (owner master prompt 2026-11-21, parts 4.1 and 7: "mixed native text
 * and scanned image"): Edit Text offers the real text as text; a click in the picture reads the text it shows, on
 * the device, and its lines are then edited like a scan's while the real text stays real text.
 */
const DPI = 150;
const PT = DPI / 72;

async function mixedPdf(): Promise<Uint8Array> {
  const scan = await scannedPdf(
    [
      { text: 'Service Agreement 2024', x: 50, y: 60, size: 18, font: 'HelveticaBold' },
      { text: 'The total amount due is 1,250.00 EUR', x: 50, y: 105, size: 12 },
      { text: 'Payment is due within thirty days', x: 50, y: 140, size: 12 },
    ],
    { width: 480, height: 240, dpi: DPI, blur: 0.7, noise: 2 },
  );
  // Typed onto the scan afterwards, as a form filled in on a computer: real text over the picture.
  const doc = await PDFDocument.load(scan);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  doc.getPage(0).drawText('Typed reference 77-A', { x: 50, y: 240 - 200, size: 12, font });
  return doc.save();
}

function changed(before: Pixels, after: Pixels) {
  let count = 0;
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
  for (let y = 0; y < before.height; y++)
    for (let x = 0; x < before.width; x++) {
      const i = 4 * (y * before.width + x);
      if (before.data[i] === after.data[i] && before.data[i + 1] === after.data[i + 1]) continue;
      count++;
      [x0, y0, x1, y1] = [Math.min(x0, x), Math.min(y0, y), Math.max(x1, x + 1), Math.max(y1, y + 1)];
    }
  return { count, left: x0 / PT, top: y0 / PT, right: x1 / PT, bottom: y1 / PT };
}

test('on a page with real text and a scanned picture, the picture is read on a click and its line edited like a scan', async ({
  page,
}) => {
  test.setTimeout(300_000);
  const pdf = await mixedPdf();
  await page.goto('/edit-pdf');
  const tool = page.getByRole('region', { name: 'Edit PDF Text tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'mixed.pdf', mimeType: 'application/pdf', buffer: Buffer.from(pdf) });
  const surface = tool.getByRole('application', { name: 'Page 1 editing surface' });
  // The page has real text: that line is offered as text, and nothing is read by OCR on its own.
  const runs = surface.locator('rect[data-text-run]');
  await expect(runs).toHaveCount(1, { timeout: 60_000 });
  await expect(tool.locator('[data-scan-reading]')).toHaveCount(0);

  // A click in the picture, on a line it shows.
  const b = (await surface.boundingBox())!;
  const k = b.width / 480;
  await page.mouse.click(b.x + 300 * k, b.y + 136 * k);
  await expect(tool.locator('[data-scan-reading]')).toContainText('Reading the text in this picture', {
    timeout: 60_000,
  });
  await expect(tool.getByText('The text in this picture was read on your device')).toBeVisible({
    timeout: 120_000,
  });
  // The picture's three lines are now offered beside the page's own line, which is not offered twice.
  await expect(runs).toHaveCount(4);

  // The real line is still real text: it opens in the PDF's own font, not as a scanned line.
  await page.mouse.click(b.x + 80 * k, b.y + 196 * k);
  const editor = tool.getByLabel('Text', { exact: true });
  await expect(editor).toHaveValue('Typed reference 77-A');
  await editor.press('Escape');
  await page.mouse.click(b.x + 440 * k, b.y + 20 * k);

  // A line of the picture: changed as on a scan.
  await page.mouse.click(b.x + 120 * k, b.y + 101 * k);
  await expect(editor).toHaveValue('The total amount due is 1,250.00 EUR');
  await expect(tool.locator('[data-removal="cover"]')).toContainText('This page is a scanned picture');
  await editor.fill('The total amount due is 1,480.00 EUR');
  await editor.press('Escape');
  await expect(surface.locator('image[data-scan-patch]')).toHaveCount(1, { timeout: 60_000 });

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: 'Download PDF' }).click(),
  ]);
  const out = new Uint8Array(await readFile((await download.path())!));
  const [before, after] = [await pagePixels(pdf, DPI), await pagePixels(out, DPI)];
  // Only the end of the edited line changed: the number (and "EUR" if it slid).
  const diff = changed(before, after);
  expect(diff.count).toBeGreaterThan(40);
  expect(diff.left).toBeGreaterThan(160);
  expect(diff.right).toBeLessThan(255);
  expect(diff.top).toBeGreaterThan(90);
  expect(diff.bottom).toBeLessThan(112);

  // The typed line is still text in the file, and no text was added for the picture's line.
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await pdfjs.getDocument({ data: out.slice() }).promise;
  const content = await (await doc.getPage(1)).getTextContent();
  await doc.loadingTask.destroy();
  const text = content.items.map((i) => ('str' in i ? i.str : '')).join(' ');
  expect(text).toContain('Typed reference 77-A');
  expect(text).not.toContain('1,480');
});

test('on a scan with text typed over it, an area is cleared to its paper like on any scan', async ({
  page,
}) => {
  test.setTimeout(240_000);
  const pdf = await mixedPdf();
  await page.goto('/pdf-editor');
  const tool = page.getByRole('region', { name: 'PDF Editor tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'mixed.pdf', mimeType: 'application/pdf', buffer: Buffer.from(pdf) });
  const surface = tool.getByRole('application', { name: 'Page 1 editing surface' });
  await expect(surface).toBeVisible({ timeout: 60_000 });
  const b = (await surface.boundingBox())!;
  const k = b.width / 480;
  await tool.getByRole('button', { name: 'Whiteout', exact: true }).click();
  // Over the scanned line "Payment is due within thirty days" (baseline at y = 140).
  await page.mouse.move(b.x + 44 * k, b.y + 126 * k);
  await page.mouse.down();
  await page.mouse.move(b.x + 150 * k, b.y + 136 * k, { steps: 4 });
  await page.mouse.move(b.x + 250 * k, b.y + 148 * k, { steps: 4 });
  await page.mouse.up();
  await expect(surface.locator('image[data-scan-patch]')).toHaveCount(1, { timeout: 60_000 });
  await expect(tool.getByText('Cleared area', { exact: true }).first()).toBeVisible();

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: 'Download PDF' }).click(),
  ]);
  const out = new Uint8Array(await readFile((await download.path())!));
  const [before, after] = [await pagePixels(pdf, DPI), await pagePixels(out, DPI)];
  // The line was ink; now its place is paper with the page's grain, not a flat white box.
  let [wasDark, darkest, lightest] = [255, 255, 0];
  for (let y = Math.round(128 * PT); y < Math.round(146 * PT); y++)
    for (let x = Math.round(48 * PT); x < Math.round(246 * PT); x++) {
      const i = 4 * (y * before.width + x) + 1;
      wasDark = Math.min(wasDark, before.data[i]);
      darkest = Math.min(darkest, after.data[i]);
      lightest = Math.max(lightest, after.data[i]);
    }
  expect(wasDark).toBeLessThan(120);
  expect(darkest).toBeGreaterThan(200);
  expect(lightest).toBeLessThan(255);
  expect(lightest - darkest).toBeGreaterThan(3);
  // Nothing outside the drawn area changed, and the typed line is still text in the file.
  const diff = changed(before, after);
  expect(diff.left).toBeGreaterThan(43);
  expect(diff.right).toBeLessThan(251);
  expect(diff.top).toBeGreaterThan(125);
  expect(diff.bottom).toBeLessThan(149);
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await pdfjs.getDocument({ data: out.slice() }).promise;
  const content = await (await doc.getPage(1)).getTextContent();
  await doc.loadingTask.destroy();
  expect(content.items.map((i) => ('str' in i ? i.str : '')).join(' ')).toContain('Typed reference 77-A');
});
