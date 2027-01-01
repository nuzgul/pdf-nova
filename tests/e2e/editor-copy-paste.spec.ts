import { readFile } from 'node:fs/promises';
import { createCanvas } from '@napi-rs/canvas';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { PDFDocument, PDFName, StandardFonts } from 'pdf-lib';

/**
 * Copy and paste in Edit PDF (owner, 2027-01-01): what is selected (a text or a box of the page, an added object)
 * is copied with Ctrl+C or Copy and pasted with Ctrl+V or Paste, on the same page a step aside or on another page
 * at the same place. Copying changes nothing; the pasted copy is an object of its own and the original stays.
 * Read from the saved PDF: its text positions and the pixels pdf.js draws.
 */
const [W, H] = [600, 800];
const CONTENT = [
  'BT /F1 12 Tf 0 g 60 483 Td (Total 1 234,00) Tj ET',
  'BT /F1 12 Tf 0 g 60 383 Td (Stay here) Tj ET',
  '1 0 0 rg 400 100 100 60 re f',
].join('\n');
const TEXT = { x: 60, y: H - 483 };
const BOX = { x: 400, y: H - 160, w: 100, h: 60 };

async function open(page: Page) {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (const content of [CONTENT, 'BT /F1 12 Tf 0 g 60 700 Td (Second page) Tj ET']) {
    const sheet = doc.addPage([W, H]);
    sheet.node.set(PDFName.of('Contents'), doc.context.register(doc.context.stream(content)));
    sheet.node.set(PDFName.of('Resources'), doc.context.obj({ Font: { F1: font.ref } }));
  }
  await page.goto('/edit-pdf');
  const tool = page.getByRole('region', { name: 'Edit PDF Text tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'copy.pdf', mimeType: 'application/pdf', buffer: Buffer.from(await doc.save()) });
  const surface = tool.getByRole('application', { name: 'Page 1 editing surface' });
  await expect(surface.locator('rect[data-text-run]')).toHaveCount(2);
  return { tool, surface };
}

async function point(surface: Locator, x: number, y: number): Promise<[number, number]> {
  await surface.scrollIntoViewIfNeeded();
  const b = (await surface.boundingBox())!;
  return [b.x + (x * b.width) / W, b.y + (y * b.width) / W];
}

/** Selects the text "Total 1 234,00" and the red box of page 1 (Select & Move, a click then a Shift+click). */
async function selectBoth(page: Page, tool: Locator, surface: Locator) {
  await tool.getByRole('button', { name: 'Select & Move', exact: true }).click();
  await expect(surface.locator('path[data-page-shape]')).toHaveCount(1);
  await page.mouse.click(...(await point(surface, TEXT.x + 20, TEXT.y - 4)));
  await page.keyboard.down('Shift');
  await page.mouse.click(...(await point(surface, BOX.x + 50, BOX.y + 30)));
  await page.keyboard.up('Shift');
  await expect(tool.getByText('2 selected')).toBeVisible();
}

/** The saved PDF, page by page: where each text starts (from the top left) and the colour drawn at a point. */
async function saved(page: Page, tool: Locator) {
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: 'Download PDF' }).click(),
  ]);
  const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await getDocument({
    data: new Uint8Array(await readFile((await download.path())!)),
    standardFontDataUrl: `${process.cwd().replaceAll('\\', '/')}/node_modules/pdfjs-dist/standard_fonts/`,
  }).promise;
  const pages = [];
  for (let n = 1; n <= doc.numPages; n++) {
    const sheet = await doc.getPage(n);
    const texts: { str: string; x: number; y: number }[] = [];
    for (const i of (await sheet.getTextContent()).items)
      if ('str' in i && i.str.trim())
        texts.push({ str: i.str.trim(), x: i.transform[4], y: H - i.transform[5] });
    const canvas = createCanvas(W, H);
    await sheet.render({
      canvas: canvas as unknown as HTMLCanvasElement,
      viewport: sheet.getViewport({ scale: 1 }),
    }).promise;
    const data = canvas.getContext('2d').getImageData(0, 0, W, H).data;
    pages.push({
      texts,
      /** Where the texts reading `str` start, left to right. */
      starts: (str: string) => texts.filter((t) => t.str === str).sort((a, b) => a.x - b.x),
      at: (x: number, y: number) => {
        const i = (Math.round(y) * W + Math.round(x)) * 4;
        return `#${[data[i], data[i + 1], data[i + 2]].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
      },
    });
  }
  await doc.loadingTask.destroy();
  return pages;
}
const close = (a: number, b: number) => expect(Math.abs(a - b)).toBeLessThan(1.5);

test('a text and a box of the page are copied to another page; the originals stay', async ({ page }) => {
  const { tool, surface } = await open(page);
  await selectBoth(page, tool, surface);
  await page.keyboard.press('Control+c');
  await expect(tool.getByText('2 items copied')).toBeVisible();
  // Copying changed nothing: no object was made, there is nothing to save or undo.
  await expect(surface.locator('[data-object-type]')).toHaveCount(0);
  await expect(tool.getByRole('button', { name: 'Save', exact: true })).toBeDisabled();
  await expect(tool.getByRole('button', { name: 'Undo', exact: true })).toBeDisabled();

  await tool.getByRole('button', { name: 'Next page' }).click();
  const second = tool.getByRole('application', { name: 'Page 2 editing surface' });
  await expect(second.locator('rect[data-text-run]')).toHaveCount(1);
  await page.keyboard.press('Control+v');
  await expect(second.locator('[data-object-type=text]')).toHaveCount(1);
  await expect(second.locator('[data-object-type=rect]')).toHaveCount(1);
  await expect(tool.getByText('2 selected')).toBeVisible();

  const [one, two] = await saved(page, tool);
  // Page 1 as it was: its text once and where it was, its box red.
  expect(one.starts('Total 1 234,00')).toHaveLength(1);
  close(one.starts('Total 1 234,00')[0].x, TEXT.x);
  close(one.starts('Total 1 234,00')[0].y, TEXT.y);
  expect(one.starts('Stay here')).toHaveLength(1);
  expect(one.at(BOX.x + 50, BOX.y + 30)).toBe('#ff0000');
  // Page 2: its own text, and the copies at the place they were copied from.
  expect(two.starts('Second page')).toHaveLength(1);
  expect(two.starts('Total 1 234,00')).toHaveLength(1);
  close(two.starts('Total 1 234,00')[0].x, TEXT.x);
  close(two.starts('Total 1 234,00')[0].y, TEXT.y);
  expect(two.at(BOX.x + 50, BOX.y + 30)).toBe('#ff0000');
  expect(two.at(BOX.x - 10, BOX.y + 30)).toBe('#ffffff');
});

test('Copy and Paste buttons: each paste on the same page is a step aside, and undo takes it back', async ({
  page,
}) => {
  const { tool, surface } = await open(page);
  await selectBoth(page, tool, surface);
  await tool.getByRole('button', { name: 'Copy', exact: true }).click();
  await tool.getByRole('button', { name: 'Paste', exact: true }).click();
  await tool.getByRole('button', { name: 'Paste', exact: true }).click();
  await expect(surface.locator('[data-object-type=text]')).toHaveCount(2);
  await expect(surface.locator('[data-object-type=rect]')).toHaveCount(2);
  await tool.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(surface.locator('[data-object-type=text]')).toHaveCount(1);

  const [one, two] = await saved(page, tool);
  const totals = one.starts('Total 1 234,00');
  expect(totals).toHaveLength(2);
  close(totals[0].x, TEXT.x);
  close(totals[1].x, TEXT.x + 12);
  close(totals[1].y, TEXT.y + 12);
  // The box and its copy: red at the original, and red 12 points further where the original does not reach.
  expect(one.at(BOX.x + 5, BOX.y + 5)).toBe('#ff0000');
  expect(one.at(BOX.x + BOX.w + 6, BOX.y + BOX.h + 6)).toBe('#ff0000');
  expect(one.at(BOX.x + BOX.w + 18, BOX.y + BOX.h + 18)).toBe('#ffffff');
  expect(two.starts('Total 1 234,00')).toHaveLength(0);
});

test('Ctrl+X cuts an added text and Ctrl+V puts it on the next page', async ({ page }) => {
  const { tool, surface } = await open(page);
  await tool.getByRole('button', { name: 'Add Text', exact: true }).click();
  await page.mouse.click(...(await point(surface, 100, 600)));
  await tool.getByLabel('Text', { exact: true }).fill('Moved note');
  await page.keyboard.press('Escape');
  await expect(surface.locator('text', { hasText: 'Moved note' })).toHaveCount(1);
  // Let go of it, then one press selects it and brings the keys back to the page.
  await tool.getByRole('button', { name: 'Select & Move', exact: true }).click();
  await surface.click({ position: { x: 5, y: 5 } });
  await surface.locator('[data-object-type=text]').click();
  await page.keyboard.press('Control+x');
  await expect(surface.locator('[data-object-type=text]')).toHaveCount(0);
  await tool.getByRole('button', { name: 'Next page' }).click();
  const second = tool.getByRole('application', { name: 'Page 2 editing surface' });
  await expect(second.locator('rect[data-text-run]')).toHaveCount(1);
  await page.keyboard.press('Control+v');
  await expect(second.locator('[data-object-type=text]')).toHaveCount(1);

  const [one, two] = await saved(page, tool);
  expect(one.starts('Moved note')).toHaveLength(0);
  expect(two.starts('Moved note')).toHaveLength(1);
});

test('on a phone the menu selects all, copies and pastes', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const { tool, surface } = await open(page);
  const menu = tool.getByRole('button', { name: 'More actions' });
  await menu.click();
  const dialog = tool.getByRole('dialog', { name: 'More actions' });
  await expect(dialog.getByRole('button', { name: 'Copy', exact: true })).toBeDisabled();
  await expect(dialog.getByRole('button', { name: 'Paste', exact: true })).toBeDisabled();
  await dialog.getByRole('button', { name: 'Select All' }).click();
  await expect(menu.locator('[data-selected-count]')).toHaveText('2');
  await menu.click();
  await dialog.getByRole('button', { name: 'Copy', exact: true }).click();
  await menu.click();
  await dialog.getByRole('button', { name: 'Paste', exact: true }).click();
  await expect(surface.locator('[data-object-type=text]')).toHaveCount(2);
  await expect(menu.locator('[data-selected-count]')).toHaveText('2');
});
