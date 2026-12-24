import { readFile } from 'node:fs/promises';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { slant } from '../../src/lib/pdf/scan-look';
import { pagePixels, scannedPdf, type Pixels, type ScanOptions, type ScannedLine } from './scan-fixture';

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

async function open(page: Page, lines: ScannedLine[] = LINES, options: ScanOptions = {}) {
  const dpi = options.dpi ?? DPI;
  const scan = await scannedPdf(lines, { width: 480, height: 220, dpi, blur: 0.7, noise: 2, ...options });
  await page.goto('/edit-pdf');
  const tool = page.getByRole('region', { name: 'Edit PDF Text tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'scan.pdf', mimeType: 'application/pdf', buffer: Buffer.from(scan) });
  const surface = tool.getByRole('application', { name: 'Page 1 editing surface' });
  // Reading starts by itself in Edit Text, said in the middle of the screen while it lasts, then says what it did.
  const reading = tool.locator('[data-scan-reading]');
  await expect(reading).toBeVisible({ timeout: 60_000 });
  const box = (await reading.boundingBox())!;
  const view = page.viewportSize()!;
  expect(Math.abs(box.y + box.height / 2 - view.height / 2)).toBeLessThan(view.height * 0.1);
  await expect(tool.getByText('its lines were read on your device')).toBeVisible({ timeout: 120_000 });
  await expect(reading).toHaveCount(0);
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

/** The width of a text in one of the fixture's faces, in points. */
async function widthOf(text: string, size: number, font: keyof typeof StandardFonts = 'TimesRoman') {
  const doc = await PDFDocument.create();
  return (await doc.embedFont(StandardFonts[font])).widthOfTextAtSize(text, size);
}

/** The words of a line of a rendering: the stretches of inked columns between two rows (points), in pixels. */
function wordsOf(p: Pixels, top: number, bottom: number, k = PT) {
  const [y0, y1] = [Math.round(top * k), Math.round(bottom * k)];
  const inked = (x: number) => {
    for (let y = y0; y < y1; y++) if (p.data[4 * (y * p.width + x) + 1] < PAPER[1] - 60) return true;
    return false;
  };
  const words: { x0: number; x1: number }[] = [];
  for (let x = 0, gap = 99; x < p.width; x++) {
    if (!inked(x)) gap++;
    else {
      // Letters stand closer than four pixels; words do not.
      if (gap >= 4) words.push({ x0: x, x1: x + 1 });
      else words[words.length - 1].x1 = x + 1;
      gap = 0;
    }
  }
  return words;
}

/** The columns between two rows (points) in which two renderings differ: the first and the one after the last. */
function changedColumns(before: Pixels, after: Pixels, top: number, bottom: number) {
  let [first, last] = [Infinity, -Infinity];
  for (let y = Math.round(top * PT); y < Math.round(bottom * PT); y++)
    for (let x = 0; x < before.width; x++) {
      const i = 4 * (y * before.width + x);
      if (before.data[i + 1] !== after.data[i + 1])
        [first, last] = [Math.min(first, x), Math.max(last, x + 1)];
    }
  return { first, last };
}

test('a word changed for one as wide stands where the old one stood and moves nothing after it', async ({
  page,
}) => {
  test.setTimeout(240_000);
  const { tool, surface, scan } = await open(page);
  await surface.locator('rect[data-text-run]').nth(1).click();
  const editor = tool.getByLabel('Text', { exact: true });
  await expect(editor).toHaveValue('The total amount due is 1,250.00 EUR');
  // One digit for another: the figures of a face are all as wide.
  await editor.fill('The total amount due is 1,260.00 EUR');
  await editor.press('Escape');
  await expect(surface.locator('image[data-scan-patch]')).toHaveCount(1, { timeout: 30_000 });

  const out = await saved(page, tool);
  const [before, after] = [await pagePixels(scan, DPI), await pagePixels(out, DPI)];
  // "The total amount due is 1,250.00 EUR": the amount stands between the fifth word and the last (its comma may
  // part it in two for wordsOf).
  const part = (words: { x0: number; x1: number }[]) => ({
    amount: { x0: words[5].x0, x1: words[words.length - 2].x1 },
    currency: words[words.length - 1],
  });
  const { amount, currency } = part(wordsOf(before, 106, 124));
  const diff = changedColumns(before, after, 100, 130);
  // Only the amount changed: not a pixel of "EUR" after it (it did not slide), nor of the words before it.
  expect(diff.first).toBeGreaterThanOrEqual(amount.x0 - 4);
  expect(diff.last).toBeLessThanOrEqual(amount.x1 + 4);
  expect(diff.last).toBeLessThan(currency.x0);
  // And the new amount stands where the old one stood, edge to edge.
  const now = part(wordsOf(after, 106, 124));
  // (To a point: the first and last figures are another face's, a pixel or two wider or narrower at their feet.)
  expect(Math.abs(now.amount.x0 - amount.x0)).toBeLessThanOrEqual(2);
  expect(Math.abs(now.amount.x1 - amount.x1)).toBeLessThanOrEqual(3);
  expect(now.currency).toEqual(currency);
});

/** How much the letters between two columns lean to the right per unit of height: about 0 upright, 0.2 italic. */
function leanOf(p: Pixels, x0: number, x1: number, top: number, bottom: number) {
  const [y0, y1] = [Math.round(top * PT), Math.round(bottom * PT)];
  const [w, h] = [x1 - x0, y1 - y0];
  const ink = new Float32Array(w * h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const grey = p.data[4 * ((y0 + y) * p.width + x0 + x) + 1];
      ink[y * w + x] = Math.max(0, Math.min(1, (PAPER[1] - grey) / 150));
    }
  return slant(ink, w, h);
}

test('an italic term in an upright line is redrawn italic', async ({ page }) => {
  test.setTimeout(240_000);
  const start = 50 + (await widthOf('Please read the ', 13));
  const end = start + (await widthOf('General Conditions ', 13, 'TimesRomanItalic'));
  const { tool, surface, scan } = await open(page, [
    { text: 'Please read the', x: 50, y: 60, size: 13 },
    { text: 'General Conditions', x: start, y: 60, size: 13, font: 'TimesRomanItalic' },
    { text: 'before signing', x: end, y: 60, size: 13 },
    { text: 'Payment is due within thirty days of the invoice date', x: 50, y: 100, size: 13 },
    { text: 'and may be made by bank transfer to the account below', x: 50, y: 124, size: 13 },
  ]);
  await surface.locator('rect[data-text-run]').first().click();
  const editor = tool.getByLabel('Text', { exact: true });
  await expect(editor).toHaveValue('Please read the General Conditions before signing');
  await editor.fill('Please read the Special Conditions before signing');
  await editor.press('Escape');
  await expect(surface.locator('image[data-scan-patch]')).toHaveCount(1, { timeout: 30_000 });

  const out = await saved(page, tool);
  const [before, after] = [await pagePixels(scan, DPI), await pagePixels(out, DPI)];
  const [was, now] = [wordsOf(before, 46, 66), wordsOf(after, 46, 66)];
  expect(was).toHaveLength(7);
  expect(now).toHaveLength(7);
  // "Special" leans like the "General" it replaces and the "Conditions" beside it; "Please" stands upright.
  const lean = (p: Pixels, word: { x0: number; x1: number }) => leanOf(p, word.x0 - 2, word.x1 + 2, 44, 68);
  expect(lean(before, was[3])).toBeGreaterThan(0.12);
  expect(lean(after, now[3])).toBeGreaterThan(0.12);
  expect(Math.abs(lean(after, now[3]) - lean(after, now[4]))).toBeLessThan(0.08);
  expect(Math.abs(lean(after, now[0]))).toBeLessThan(0.07);
  // The words before it are the scan's own pixels.
  expect(changedColumns(before, after, 40, 72).first).toBeGreaterThanOrEqual(was[3].x0 - 4);
});

test('a page photographed askew in uneven light is read, and a change touches only its own line', async ({
  page,
}) => {
  test.setTimeout(240_000);
  // A phone photo: turned 2°, darker towards the right, on warm paper, softer than a scan.
  const k = 200 / 72;
  const { tool, surface, scan } = await open(
    page,
    [
      { text: 'Delivery note for the order placed in March', x: 40, y: 50, size: 12 },
      { text: 'Twelve boxes of printer paper were received', x: 40, y: 67, size: 12 },
      { text: 'and checked against the invoice on Friday', x: 40, y: 84, size: 12 },
      { text: 'Nothing was missing or damaged on arrival', x: 40, y: 101, size: 12 },
    ],
    { dpi: 200, blur: 1.1, noise: 4, turn: 2, shade: 0.3, paper: [222, 214, 200] },
  );
  // (open has checked it: every line is offered, however the light falls on it.)
  await surface.locator('rect[data-text-run]').nth(1).click();
  const editor = tool.getByLabel('Text', { exact: true });
  await expect(editor).toHaveValue('Twelve boxes of printer paper were received');
  await editor.fill('Twelve boxes of printer paper were returned');
  await editor.press('Escape');
  await expect(surface.locator('image[data-scan-patch]')).toHaveCount(1, { timeout: 30_000 });

  const out = await saved(page, tool);
  const [before, after] = [await pagePixels(scan, 200), await pagePixels(out, 200)];
  let [top, bottom, left, right, count] = [Infinity, -Infinity, Infinity, -Infinity, 0];
  for (let y = 0; y < before.height; y++)
    for (let x = 0; x < before.width; x++) {
      const i = 4 * (y * before.width + x);
      if (before.data[i + 1] === after.data[i + 1]) continue;
      count++;
      [top, bottom, left, right] = [
        Math.min(top, y),
        Math.max(bottom, y),
        Math.min(left, x),
        Math.max(right, x),
      ];
    }
  expect(count).toBeGreaterThan(40);
  // A page turned by 2° about its middle (240, 110): where a point of the page stands on the photo.
  const turn = (2 * Math.PI) / 180;
  const turnedY = (x: number, y: number) => 110 + (x - 240) * Math.sin(turn) + (y - 110) * Math.cos(turn);
  // Only the last word of the second line changed ("received", from about x = 225)...
  const [x0, x1] = [left / k, right / k];
  expect(x0).toBeGreaterThan(215);
  expect(x1).toBeLessThan(320);
  // ...within that line's own rows there: not up to the baseline of the line above, nor down into the letters of
  // the line below, though the box of the turned line holds both.
  expect(top / k).toBeGreaterThan(turnedY(x0, 50) + 1);
  expect(bottom / k).toBeLessThan(turnedY(x1, 84) - 9);
  // And no patch of another shade where the old word was cleared: the paper between and around the new letters
  // is as bright as it was there (uneven light and all), within a few greys.
  const paper = (p: Pixels) => {
    let [sum, n] = [0, 0];
    for (let y = top; y <= bottom; y++)
      for (let x = left; x <= right; x++) {
        const grey = p.data[4 * (y * p.width + x) + 1];
        if (grey > 150) [sum, n] = [sum + grey, n + 1];
      }
    return sum / n;
  };
  expect(Math.abs(paper(after) - paper(before))).toBeLessThan(5);
});
