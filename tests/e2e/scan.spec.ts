import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { PDFDocument } from 'pdf-lib';
import { test, expect, type Page, type Locator } from '@playwright/test';
import { renderPage, snapshotPage, type Raster } from '../support/pdf-inspect';

/**
 * Scan to PDF: photos of documents on a desk (tests/fixtures/scan, made by scripts/scan-corpus.mjs) must come
 * out of the real export as flat, cropped, cleaned pages. Every check reads the downloaded PDF, not the preview.
 */
test.describe.configure({ timeout: 120_000 });
test.use({
  launchOptions: {
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined,
    args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'],
  },
});

const photo = (name: string) => path.resolve('tests/fixtures/scan', `${name}.jpg`);

async function open(page: Page) {
  await page.goto('/scan-to-pdf');
  return page.getByRole('region', { name: 'Scan to PDF tool' });
}

async function upload(page: Page, tool: Locator, names: string[]) {
  await tool.getByLabel('Upload photos').first().setInputFiles(names.map(photo));
  await expect(tool.locator('[data-scan-page]')).toHaveCount(names.length);
  await expect
    .poll(
      () =>
        tool
          .locator('[data-scan-page]')
          .evaluateAll((items) =>
            items.every((item) => ['ready', 'check'].includes((item as HTMLElement).dataset.status ?? '')),
          ),
      { timeout: 60_000 },
    )
    .toBe(true);
}

async function downloadPdf(page: Page, tool: Locator, pages: number) {
  const pending = page.waitForEvent('download', { timeout: 100_000 });
  await tool
    .getByRole('button', { name: `Download PDF (${pages} page${pages === 1 ? '' : 's'})`, exact: true })
    .first()
    .click();
  return new Uint8Array(await readFile((await (await pending).path())!));
}

/** Natural size of the processed preview, once it shows a different render than `previous`. */
async function previewAfter(tool: Locator, previous?: string) {
  const image = tool.locator('img[data-scan-preview]');
  if (previous !== undefined) await expect(image).not.toHaveAttribute('src', previous, { timeout: 30_000 });
  await expect
    .poll(() => image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0))
    .toBe(true);
  return image.evaluate((img: HTMLImageElement) => ({
    src: img.src,
    ratio: img.naturalWidth / img.naturalHeight,
  }));
}

const luma = (r: Raster, i: number) => 0.299 * r.data[i] + 0.587 * r.data[i + 1] + 0.114 * r.data[i + 2];

/**
 * Statistics of a box given in the letter's own layout pixels (794 × 1123, see scripts/scan-corpus.mjs), read on
 * the rendered PDF page: where things are after flattening is part of what is tested.
 */
function area(r: Raster, x0: number, y0: number, x1: number, y1: number) {
  const sx = r.width / 794;
  const sy = r.height / 1123;
  let sum = 0;
  let n = 0;
  let dark = 0;
  let red = 0;
  let blue = 0;
  let yellow = 0;
  let chroma = 0;
  for (let y = Math.round(y0 * sy); y < Math.round(y1 * sy); y++) {
    for (let x = Math.round(x0 * sx); x < Math.round(x1 * sx); x++) {
      const i = (y * r.width + x) * 4;
      const [R, G, B] = [r.data[i], r.data[i + 1], r.data[i + 2]];
      const l = luma(r, i);
      sum += l;
      n++;
      if (l < 90) dark++;
      if (R - (G + B) / 2 > 50) red++;
      if (B - (R + G) / 2 > 35) blue++;
      if ((R + G) / 2 - B > 50 && l > 150) yellow++;
      chroma = Math.max(chroma, Math.max(R, G, B) - Math.min(R, G, B));
    }
  }
  return { mean: sum / n, dark, red, blue, yellow, chroma };
}

test('a shadowed letter photographed on a desk exports as a flat, white, complete page', async ({
  page,
  baseURL,
}) => {
  // Nothing may leave the device: no upload of the photo anywhere, and (on a local build, which loads no
  // third-party script) no request to another host at all.
  const local = ['localhost', '127.0.0.1'].includes(new URL(baseURL!).hostname);
  const outside: string[] = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    const body = request.postDataBuffer()?.length ?? 0;
    if (
      local &&
      !['localhost', '127.0.0.1'].includes(url.hostname) &&
      !['blob:', 'data:'].includes(url.protocol)
    )
      outside.push(request.url());
    if (body > 20_000) outside.push(`${request.method()} ${url.hostname}${url.pathname} (${body} bytes)`);
  });
  const tool = await open(page);
  await upload(page, tool, ['07-hand-shadow']);
  await expect(tool.locator('[data-scan-page]')).toHaveAttribute('data-status', 'ready');
  await expect(tool.locator('[data-scan-filter="auto"]').first()).toHaveAttribute('aria-pressed', 'true');

  const bytes = await downloadPdf(page, tool, 1);
  const doc = await PDFDocument.load(bytes);
  expect(doc.getPageCount()).toBe(1);
  const size = doc.getPage(0).getSize();
  // The sheet was A4, photographed at an angle: the page is A4 again.
  expect(Math.abs(size.width - 595.28)).toBeLessThan(2);
  expect(Math.abs(size.height - 841.89)).toBeLessThan(2);

  const r = await renderPage(bytes, 1, 1.5);
  // The desk is gone: all four corners are paper.
  for (const [x, y] of [
    [14, 14],
    [760, 14],
    [14, 1089],
    [760, 1089],
  ]) {
    const corner = area(r, x, y, x + 20, y + 20);
    expect(corner.mean, `corner ${x},${y}`).toBeGreaterThan(215);
    expect(corner.chroma, `corner ${x},${y}`).toBeLessThan(40);
  }
  // The shadow that covered the lower half is evened out: blank paper there is as white as at the top.
  const lit = area(r, 640, 60, 740, 105);
  const shadowed = area(r, 430, 700, 560, 820);
  expect(lit.mean).toBeGreaterThan(235);
  expect(shadowed.mean).toBeGreaterThan(228);
  expect(Math.abs(lit.mean - shadowed.mean)).toBeLessThan(14);
  // Everything meaningful is still there, where the layout puts it: heading, highlight, signature, stamp, small print.
  expect(area(r, 84, 76, 520, 114).dark).toBeGreaterThan(400);
  expect(area(r, 40, 76, 76, 114).dark).toBe(0);
  expect(area(r, 84, 500, 400, 532).yellow).toBeGreaterThan(300);
  expect(area(r, 80, 575, 300, 660).blue).toBeGreaterThan(60);
  expect(area(r, 574, 853, 724, 1003).red).toBeGreaterThan(150);
  expect(area(r, 84, 1052, 710, 1085).mean).toBeLessThan(250);
  expect(outside).toEqual([]);
});

test('black and white gives a two-tone page without colour', async ({ page }) => {
  const tool = await open(page);
  await upload(page, tool, ['07-hand-shadow']);
  const before = await previewAfter(tool);
  await tool.locator('[data-scan-filter="bw"]').first().click();
  await expect(tool.locator('[data-scan-filter="bw"]').first()).toHaveAttribute('aria-pressed', 'true');
  await previewAfter(tool, before.src);
  const r = await renderPage(await downloadPdf(page, tool, 1), 1, 1.5);
  let twoTone = 0;
  let chroma = 0;
  const total = r.width * r.height;
  for (let i = 0; i < r.data.length; i += 4) {
    const l = luma(r, i);
    if (l < 70 || l > 200) twoTone++;
    chroma = Math.max(
      chroma,
      Math.max(r.data[i], r.data[i + 1], r.data[i + 2]) - Math.min(r.data[i], r.data[i + 1], r.data[i + 2]),
    );
  }
  expect(twoTone / total).toBeGreaterThan(0.97);
  expect(chroma).toBeLessThan(24);
  // The text survived the threshold.
  expect(area(r, 84, 76, 520, 114).dark).toBeGreaterThan(400);
});

test('corners can be moved by hand, reset to the whole photo and re-scanned automatically', async ({
  page,
}) => {
  const tool = await open(page);
  await upload(page, tool, ['07-hand-shadow']);
  const auto = await previewAfter(tool);
  // A4 portrait.
  expect(Math.abs(auto.ratio - 1 / Math.SQRT2)).toBeLessThan(0.02);

  await tool.getByRole('button', { name: 'Adjust corners', exact: true }).first().click();
  const editor = tool.locator('[data-scan-corners]');
  await expect(editor.locator('[data-scan-corner]')).toHaveCount(4);
  await tool.getByRole('button', { name: 'Whole photo', exact: true }).click();
  await tool.getByRole('button', { name: 'Apply', exact: true }).click();
  const whole = await previewAfter(tool, auto.src);
  // The photo is 750 × 1000: with no crop the page keeps the photo's own shape.
  expect(Math.abs(whole.ratio - 0.75)).toBeLessThan(0.01);

  // Drag the top-left handle: the outline follows and the page is rendered again.
  await tool.getByRole('button', { name: 'Adjust corners', exact: true }).first().click();
  const handle = editor.locator('[data-scan-corner="0"]');
  const box = (await handle.boundingBox())!;
  expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(40);
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 60, box.y + box.height / 2 + 80, { steps: 8 });
  await page.mouse.up();
  const moved = (await handle.boundingBox())!;
  expect(moved.x - box.x).toBeGreaterThan(40);
  expect(moved.y - box.y).toBeGreaterThan(60);
  await tool.getByRole('button', { name: 'Apply', exact: true }).click();
  const dragged = await previewAfter(tool, whole.src);

  await tool.getByRole('button', { name: 'Re-scan automatically', exact: true }).first().click();
  const again = await previewAfter(tool, dragged.src);
  expect(Math.abs(again.ratio - 1 / Math.SQRT2)).toBeLessThan(0.02);
});

test('a page lying sideways in the photo comes out upright', async ({ page }) => {
  const tool = await open(page);
  // The invoice lies on its side in a landscape photo.
  await upload(page, tool, ['22-sideways-table']);
  const preview = await previewAfter(tool);
  expect(preview.ratio).toBeLessThan(0.8);
  const bytes = await downloadPdf(page, tool, 1);
  const size = (await PDFDocument.load(bytes)).getPage(0).getSize();
  expect(size.height).toBeGreaterThan(size.width);
  const r = await renderPage(bytes, 1, 1.5);
  // The heading is at the top left, where the invoice's layout puts it, and nothing is where it would be on
  // a page turned the other way.
  expect(area(r, 64, 64, 340, 106).dark).toBeGreaterThan(200);
  expect(area(r, 794 - 340, 1123 - 106, 794 - 64, 1123 - 64).dark).toBe(0);
});

test('a letter photographed upside down is turned upright', async ({ page }) => {
  const tool = await open(page);
  await upload(page, tool, ['07-upside-down']);
  const r = await renderPage(await downloadPdf(page, tool, 1), 1, 1.5);
  // Heading at the top, stamp at the bottom right: where they are on the upright letter.
  expect(area(r, 84, 76, 520, 114).dark).toBeGreaterThan(400);
  expect(area(r, 574, 853, 724, 1003).red).toBeGreaterThan(150);
  // Rotate still turns the page by hand: a quarter turn makes it landscape.
  const before = await previewAfter(tool);
  await tool
    .getByRole('button', { name: /^Rotate/ })
    .first()
    .click();
  const turned = await previewAfter(tool, before.src);
  expect(turned.ratio).toBeGreaterThan(1.2);
});

test('a photo without a page says so and is kept whole', async ({ page }) => {
  const tool = await open(page);
  await upload(page, tool, ['18-no-document-wood']);
  await expect(tool.locator('[data-scan-page]')).toHaveAttribute('data-status', 'check');
  await expect(tool.getByText('No page outline was found', { exact: false }).first()).toBeVisible();
  const doc = await PDFDocument.load(await downloadPdf(page, tool, 1));
  const { width, height } = doc.getPage(0).getSize();
  // 1000 × 750 photo, nothing cropped.
  expect(Math.abs(width / height - 4 / 3)).toBeLessThan(0.02);
});

test('several photos become one PDF in the order of the list, each page with its own shape', async ({
  page,
}) => {
  const tool = await open(page);
  await upload(page, tool, ['01-wood-frontal', '11-certificate', '07-hand-shadow']);
  // Move the certificate (landscape) to the front with the keyboard, then drop the last page.
  await tool
    .getByRole('button', { name: /^Move page 2/ })
    .first()
    .focus();
  await page.keyboard.press('ArrowUp');
  await tool.getByRole('button', { name: 'Remove page 3', exact: true }).first().click();
  await expect(tool.locator('[data-scan-page]')).toHaveCount(2);
  const doc = await PDFDocument.load(await downloadPdf(page, tool, 2));
  expect(doc.getPageCount()).toBe(2);
  const [first, second] = doc.getPages().map((p) => p.getSize());
  expect(first.width).toBeGreaterThan(first.height);
  expect(second.height).toBeGreaterThan(second.width);
  // Before / after is a real comparison of the selected page.
  await tool
    .getByRole('button', { name: /^Compare/ })
    .first()
    .click();
  await expect(tool.locator('[data-scan-compare]')).toBeVisible();
  await expect(tool.locator('[data-scan-compare] img')).toHaveCount(2);
});

test('searchable PDF carries the text of the page', async ({ page }) => {
  const tool = await open(page);
  await upload(page, tool, ['12-signature-stamp-full']);
  await tool.getByRole('radio', { name: 'Searchable', exact: true }).first().click();
  const bytes = await downloadPdf(page, tool, 1);
  const { content } = await snapshotPage(bytes, 1, 1);
  const read = content.items
    .map((item) => ('str' in item ? item.str : ''))
    .join(' ')
    .toLowerCase();
  for (const word of ['northfield', 'cooperative', 'meter', 'agreement', 'sincerely'])
    expect(read, word).toContain(word);
});

test('the camera captures a page and Stop releases it', async ({ page }) => {
  const tool = await open(page);
  await tool.getByRole('button', { name: 'Use camera', exact: true }).first().click();
  const capture = tool.getByRole('button', { name: 'Capture page', exact: true });
  await expect(capture).toBeEnabled({ timeout: 20_000 });
  await tool.locator('video').evaluate((video: HTMLVideoElement) => {
    (window as unknown as { scanTracks: MediaStreamTrack[] }).scanTracks = (
      video.srcObject as MediaStream
    ).getTracks();
  });
  await capture.click();
  await expect(tool.locator('[data-scan-page]')).toHaveCount(1, { timeout: 30_000 });
  await tool.getByRole('button', { name: 'Stop camera', exact: true }).click();
  expect(
    await page.evaluate(() =>
      (window as unknown as { scanTracks: MediaStreamTrack[] }).scanTracks.every(
        (t) => t.readyState === 'ended',
      ),
    ),
  ).toBe(true);
  await expect
    .poll(() => tool.locator('[data-scan-page]').getAttribute('data-status'), { timeout: 60_000 })
    .toMatch(/ready|check/);
  expect((await PDFDocument.load(await downloadPdf(page, tool, 1))).getPageCount()).toBe(1);
});
