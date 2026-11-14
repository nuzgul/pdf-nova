import { readFile } from 'node:fs/promises';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { pagePixels, scannedPdf, type Pixels, type ScannedLine } from './scan-fixture';

/**
 * Edit Text on a scanned page (owner request 2026-11-13): the page is a picture, so its lines are read on the device
 * and offered like page text. A changed word is saved as pixels that look like the scan; the words left alone and
 * the rest of the page keep their own pixels, exactly.
 */
const DPI = 150;
const PT = DPI / 72;
const LINES: ScannedLine[] = [
  { text: 'Service Agreement 2024', x: 50, y: 70, size: 18, font: 'HelveticaBold' },
  { text: 'The total amount due is 1,250.00 EUR', x: 50, y: 120, size: 12 },
  { text: 'Payment is due within thirty days', x: 50, y: 160, size: 12 },
];
const INK = [58, 58, 72];
const PAPER = [239, 236, 228];

async function open(page: Page, lines: ScannedLine[] = LINES) {
  const scan = await scannedPdf(lines, { width: 480, height: 220, dpi: DPI, blur: 0.7, noise: 2 });
  await page.goto('/edit-pdf');
  const tool = page.getByRole('region', { name: 'Edit PDF Text tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'scan.pdf', mimeType: 'application/pdf', buffer: Buffer.from(scan) });
  const surface = tool.getByRole('application', { name: 'Page 1 editing surface' });
  // Reading starts by itself in Edit Text and says what it did.
  await expect(tool.getByText('its lines were read on your device')).toBeVisible({ timeout: 120_000 });
  await expect(surface.locator('rect[data-text-run]')).toHaveCount(new Set(lines.map((l) => l.y)).size);
  return { tool, surface, scan };
}

async function saved(page: Page, tool: Locator): Promise<Uint8Array> {
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: 'Download PDF' }).click(),
  ]);
  return new Uint8Array(await readFile((await download.path())!));
}

/** A box of the page in points, in pixels of the rendering. */
const box = (x: number, y: number, w: number, h: number) => ({
  x0: Math.round(x * PT),
  y0: Math.round(y * PT),
  x1: Math.round((x + w) * PT),
  y1: Math.round((y + h) * PT),
});
type Area = ReturnType<typeof box>;

/** How many pixels differ between two renderings, and the box that holds them all, in points. */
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

/** The darkest and the most common grey of an area. */
function greys(p: Pixels, area: Area) {
  const counts = new Array<number>(256).fill(0);
  let darkest = 255;
  for (let y = area.y0; y < area.y1; y++)
    for (let x = area.x0; x < area.x1; x++) {
      const g = p.data[4 * (y * p.width + x) + 1];
      counts[g]++;
      darkest = Math.min(darkest, g);
    }
  return { darkest, usual: counts.indexOf(Math.max(...counts)) };
}

test('a word changed on a scanned page is saved in the look of the scan, the rest untouched', async ({
  page,
}) => {
  test.setTimeout(240_000);
  const { tool, surface, scan } = await open(page);

  // The lines come in the scan's own style: a bold sans title, serif body text.
  await surface.locator('rect[data-text-run]').nth(1).click();
  const editor = tool.getByLabel('Text', { exact: true });
  await expect(editor).toHaveValue('The total amount due is 1,250.00 EUR');
  await expect(editor).toHaveCSS('font-family', /NovaFont-tinos-400-normal/);
  // Said before saving: the old words stay in the picture under the new ones.
  await expect(tool.locator('[data-removal="cover"]')).toContainText('This page is a scanned picture');

  await editor.fill('The total amount due is 1,480.00 EUR');
  await editor.press('Escape');
  // The page shows the picture that will be saved.
  await expect(surface.locator('image[data-scan-patch]')).toHaveCount(1, { timeout: 30_000 });

  const out = await saved(page, tool);
  const [before, after] = [await pagePixels(scan, DPI), await pagePixels(out, DPI)];
  expect([after.width, after.height]).toEqual([before.width, before.height]);

  // Only the end of the edited line changed: the number, and "EUR" if it had to slide. Every word before it
  // ("The total amount due is" ends near x = 165) and every other line are the scan's own pixels.
  const diff = changed(before, after);
  expect(diff.count).toBeGreaterThan(40);
  expect(diff.left).toBeGreaterThan(165);
  expect(diff.right).toBeLessThan(250);
  expect(diff.top).toBeGreaterThan(105);
  expect(diff.bottom).toBeLessThan(127);

  // The new digits are in the scan's faded ink on its paper, soft, not a crisp black overlay.
  const digits = greys(after, box(170, 108, 44, 14));
  expect(Math.abs(digits.usual - PAPER[1])).toBeLessThanOrEqual(6);
  expect(digits.darkest).toBeGreaterThan(INK[1] - 30);
  expect(digits.darkest).toBeLessThan(INK[1] + 60);

  // It is still a scan: no text was added to the file.
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await pdfjs.getDocument({ data: out.slice() }).promise;
  const content = await (await doc.getPage(1)).getTextContent();
  await doc.loadingTask.destroy();
  expect(content.items).toHaveLength(0);
});

test('the title of a scan is read as bold sans, and a line whose text is deleted is cleared to paper', async ({
  page,
}) => {
  test.setTimeout(240_000);
  const { tool, surface, scan } = await open(page);
  const editor = tool.getByLabel('Text', { exact: true });

  await surface.locator('rect[data-text-run]').nth(0).click();
  await expect(editor).toHaveValue('Service Agreement 2024');
  await expect(editor).toHaveCSS('font-family', /NovaFont-arimo-700-normal/);
  await editor.press('Escape');

  await surface.locator('rect[data-text-run]').last().click();
  await expect(editor).toHaveValue('Payment is due within thirty days');
  await editor.fill('');
  await editor.press('Escape');
  await expect(surface.locator('image[data-scan-patch]')).toHaveCount(1, { timeout: 30_000 });

  const out = await saved(page, tool);
  const [before, after] = [await pagePixels(scan, DPI), await pagePixels(out, DPI)];
  const line = box(44, 144, 260, 24);
  const diff = changed(before, after);
  expect(diff.count).toBeGreaterThan(40);
  expect(diff.left).toBeGreaterThan(44);
  expect(diff.top).toBeGreaterThan(144);
  expect(diff.right).toBeLessThan(304);
  expect(diff.bottom).toBeLessThan(168);
  // Where the line was there is paper, grained like the page: no ink, no flat rectangle.
  const cleared = greys(after, line);
  expect(cleared.darkest).toBeGreaterThan(PAPER[1] - 30);
  const seen = new Set<number>();
  for (let y = line.y0; y < line.y1; y++)
    for (let x = line.x0; x < line.x1; x++) seen.add(after.data[4 * (y * after.width + x) + 1]);
  expect(seen.size).toBeGreaterThan(4);
});

/** The share of clearly inked pixels in an area: how heavy its letters are. */
function inkShare(p: Pixels, area: Area) {
  let dark = 0;
  for (let y = area.y0; y < area.y1; y++)
    for (let x = area.x0; x < area.x1; x++) if (p.data[4 * (y * p.width + x) + 1] < 140) dark++;
  return dark / ((area.x1 - area.x0) * (area.y1 - area.y0));
}

test('a regular word beside a bold label is redrawn regular, not in the weight of the label', async ({
  page,
}) => {
  test.setTimeout(240_000);
  // One line in two weights (a bold label, then regular text), as letters and notices have them.
  const { tool, surface, scan } = await open(page, [
    { text: 'Reference :', x: 50, y: 60, size: 13, font: 'TimesRomanBold' },
    { text: 'Blue Harbor Logistics', x: 117, y: 60, size: 13 },
    { text: 'Payment is due within thirty days of the invoice date', x: 50, y: 100, size: 13 },
    { text: 'and may be made by bank transfer to the account below', x: 50, y: 124, size: 13 },
  ]);
  await surface.locator('rect[data-text-run]').first().click();
  const editor = tool.getByLabel('Text', { exact: true });
  await expect(editor).toHaveValue('Reference : Blue Harbor Logistics');
  await editor.fill('Reference : Blue Harbour Logistics');
  await editor.press('Escape');
  await expect(surface.locator('image[data-scan-patch]')).toHaveCount(1, { timeout: 30_000 });

  const out = await saved(page, tool);
  const [before, after] = [await pagePixels(scan, DPI), await pagePixels(out, DPI)];
  // The label and "Blue" are the scan's own pixels: nothing changed left of "Harbor".
  const diff = changed(before, after);
  expect(diff.count).toBeGreaterThan(40);
  expect(diff.left).toBeGreaterThan(140);
  expect(diff.top).toBeGreaterThan(44);
  expect(diff.bottom).toBeLessThan(68);
  // "Harbour" is as light as the regular "Harbor" it replaces, well under the bold label beside it.
  const [label, was, now] = [
    inkShare(after, box(50, 50, 52, 11)),
    inkShare(before, box(145, 50, 36, 11)),
    inkShare(after, box(145, 50, 42, 11)),
  ];
  expect(label).toBeGreaterThan(was * 1.15);
  expect(now).toBeLessThan((was + label) / 2);
  expect(now).toBeGreaterThan(was * 0.75);
});
