import { readFile } from 'node:fs/promises';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { pagePixels, scannedPdf, type Pixels, type ScannedLine } from './scan-fixture';

/**
 * Two more changes to the text of a scanned page from the owner's test list (master prompt 2026-11-21, part 10,
 * scenarios 18 and 21): a word removed from a line, and a line given another colour. As everywhere on scans, the
 * saved page is read back and everything outside the changed line must be the scan's own pixels.
 */
const DPI = 150;
const PT = DPI / 72;
const PAPER = [239, 236, 228];
const LINES: ScannedLine[] = [
  { text: 'Service Agreement 2024', x: 50, y: 70, size: 18, font: 'HelveticaBold' },
  { text: 'The total amount due is 1,250.00 EUR', x: 50, y: 120, size: 12 },
  { text: 'Payment is due within thirty days', x: 50, y: 160, size: 12 },
];

async function open(page: Page) {
  const scan = await scannedPdf(LINES, { width: 480, height: 220, dpi: DPI, blur: 0.7, noise: 2 });
  await page.goto('/edit-pdf');
  const tool = page.getByRole('region', { name: 'Edit PDF Text tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'scan.pdf', mimeType: 'application/pdf', buffer: Buffer.from(scan) });
  const surface = tool.getByRole('application', { name: 'Page 1 editing surface' });
  await expect(tool.getByText('its lines were read on your device')).toBeVisible({ timeout: 180_000 });
  await expect(surface.locator('rect[data-text-run]')).toHaveCount(3);
  return { tool, surface, scan };
}

async function saved(page: Page, tool: Locator): Promise<Uint8Array> {
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: 'Download PDF' }).click(),
  ]);
  return new Uint8Array(await readFile((await download.path())!));
}

/** Pixels that differ outside the rows [top, bottom] (points). */
function changedOutsideRows(before: Pixels, after: Pixels, top: number, bottom: number) {
  let count = 0;
  for (let y = 0; y < before.height; y++) {
    if (y >= Math.round(top * PT) && y < Math.round(bottom * PT)) continue;
    for (let x = 0; x < before.width; x++) {
      const i = 4 * (y * before.width + x);
      if (before.data[i] !== after.data[i] || before.data[i + 1] !== after.data[i + 1]) count++;
    }
  }
  return count;
}

/** The words of a line as stretches of inked columns (letters stand closer than four pixels, words do not). */
function wordsOf(p: Pixels, top: number, bottom: number) {
  const [y0, y1] = [Math.round(top * PT), Math.round(bottom * PT)];
  const inked = (x: number) => {
    for (let y = y0; y < y1; y++) if (p.data[4 * (y * p.width + x) + 1] < PAPER[1] - 60) return true;
    return false;
  };
  const words: { x0: number; x1: number }[] = [];
  for (let x = 0, gap = 99; x < p.width; x++) {
    if (!inked(x)) gap++;
    else {
      if (gap >= 4) words.push({ x0: x, x1: x + 1 });
      else words[words.length - 1].x1 = x + 1;
      gap = 0;
    }
  }
  return words;
}

test('a word removed from a scanned line closes its gap and leaves the words before it untouched', async ({
  page,
}) => {
  test.setTimeout(300_000);
  const { tool, surface, scan } = await open(page);
  await surface.locator('rect[data-text-run]').nth(1).click();
  const editor = tool.getByLabel('Text', { exact: true });
  await expect(editor).toHaveValue('The total amount due is 1,250.00 EUR');
  await editor.fill('The total amount is 1,250.00 EUR');
  await editor.press('Escape');
  await expect(surface.locator('image[data-scan-patch]')).toHaveCount(1, { timeout: 60_000 });

  const out = await saved(page, tool);
  const [before, after] = [await pagePixels(scan, DPI), await pagePixels(out, DPI)];
  const [was, now] = [wordsOf(before, 108, 126), wordsOf(after, 108, 126)];
  // One stretch of ink fewer (the "1" of the amount stands apart from ",250.00", so the line counts eight):
  // "due" is gone, not blanked out with a hole left in the line.
  expect(was).toHaveLength(8);
  expect(now).toHaveLength(7);
  // "The total amount" stands exactly where it stood, pixel for pixel.
  for (const i of [0, 1, 2]) expect(now[i]).toEqual(was[i]);
  const keptEnd = was[2].x1;
  for (let y = Math.round(108 * PT); y < Math.round(126 * PT); y++)
    for (let x = 0; x < keptEnd; x++) {
      const i = 4 * (y * before.width + x);
      expect(after.data[i + 1]).toBe(before.data[i + 1]);
    }
  // The words after it slid left by the width of "due" and its space, as the pixels they are: same widths.
  const shift = was[4].x0 - now[3].x0;
  expect(shift / PT).toBeGreaterThan(14);
  expect(shift / PT).toBeLessThan(27);
  for (let i = 3; i < 7; i++)
    expect(Math.abs(now[i].x1 - now[i].x0 - (was[i + 1].x1 - was[i + 1].x0))).toBeLessThanOrEqual(1);
  // No other line changed.
  expect(changedOutsideRows(before, after, 104, 130)).toBe(0);
});

test('a scanned line given another colour is redrawn in it, and no other line changes', async ({ page }) => {
  test.setTimeout(300_000);
  const { tool, surface, scan } = await open(page);
  await surface.locator('rect[data-text-run]').nth(2).click();
  const editor = tool.getByLabel('Text', { exact: true });
  await expect(editor).toHaveValue('Payment is due within thirty days');
  await editor.press('Escape');
  const inspector = tool.getByRole('complementary', { name: 'Inspector' });
  await inspector.getByLabel('Color', { exact: true }).fill('#b00020');
  await expect(surface.locator('image[data-scan-patch]')).toHaveCount(1, { timeout: 60_000 });

  const out = await saved(page, tool);
  const [before, after] = [await pagePixels(scan, DPI), await pagePixels(out, DPI)];
  // The line's ink is red now: where it is darkest, one end of the colour channels stands well over the other
  // (whichever way the renderer orders them), which the grey scan never does.
  let [reddest, greyest] = [0, 0];
  for (let y = Math.round(148 * PT); y < Math.round(166 * PT); y++)
    for (let x = Math.round(50 * PT); x < Math.round(230 * PT); x++) {
      const i = 4 * (y * after.width + x);
      reddest = Math.max(reddest, Math.abs(after.data[i] - after.data[i + 2]));
      greyest = Math.max(greyest, Math.abs(before.data[i] - before.data[i + 2]));
    }
  expect(greyest).toBeLessThan(40);
  expect(reddest).toBeGreaterThan(90);
  // The same words stand in the line, where they stood (a pixel either way for the redrawn edges).
  const [was, now] = [wordsOf(before, 148, 166), wordsOf(after, 148, 166)];
  expect(now).toHaveLength(was.length);
  for (let i = 0; i < was.length; i++) {
    expect(Math.abs(now[i].x0 - was[i].x0)).toBeLessThanOrEqual(3);
    expect(Math.abs(now[i].x1 - was[i].x1)).toBeLessThanOrEqual(3);
  }
  // The title and the amount line are the scan's own pixels.
  expect(changedOutsideRows(before, after, 144, 170)).toBe(0);
});
