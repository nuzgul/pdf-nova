import { readFile } from 'node:fs/promises';
import { createCanvas } from '@napi-rs/canvas';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { PDFDocument, StandardFonts } from 'pdf-lib';

/**
 * Several things at once in the editor (owner, 2026-12-30): a box dragged with the mouse or Shift/Ctrl+click selects
 * texts and pictures of the page and added objects; they move, and are deleted, together. Read from the saved PDF.
 */
const [W, H] = [600, 800];
const LINES: [string, number, number][] = [
  ['Alpha line', 60, 100],
  ['Bravo line', 60, 160],
  ['Charlie line', 60, 220],
  ['Delta line', 60, 330],
];
/** All within the part of the page the window shows: the mouse cannot reach further down. */
const PICTURE = { x: 300, y: 90, w: 80, h: 60 };

async function open(page: Page, path: '/pdf-editor' | '/edit-pdf', name: string) {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const sheet = doc.addPage([W, H]);
  for (const [text, x, y] of LINES) sheet.drawText(text, { x, y: H - y, size: 14, font });
  const canvas = createCanvas(80, 60);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#2f6fd0';
  ctx.fillRect(0, 0, 80, 60);
  sheet.drawImage(await doc.embedPng(canvas.toBuffer('image/png')), {
    x: PICTURE.x,
    y: H - PICTURE.y - PICTURE.h,
    width: PICTURE.w,
    height: PICTURE.h,
  });
  await page.goto(path);
  const tool = page.getByRole('region', { name });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({
      name: 'several.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from(await doc.save()),
    });
  const surface = tool.getByRole('application', { name: 'Page 1 editing surface' });
  await expect(surface.locator('rect[data-text-run]')).toHaveCount(LINES.length);
  return { tool, surface };
}

async function point(surface: Locator, x: number, y: number): Promise<[number, number]> {
  const b = (await surface.boundingBox())!;
  return [b.x + (x * b.width) / W, b.y + (y * b.width) / W];
}
async function drag(page: Page, surface: Locator, from: [number, number], to: [number, number]) {
  await page.mouse.move(...(await point(surface, ...from)));
  await page.mouse.down();
  await page.mouse.move(...(await point(surface, (from[0] + to[0]) / 2, (from[1] + to[1]) / 2)), {
    steps: 4,
  });
  await page.mouse.move(...(await point(surface, ...to)), { steps: 4 });
  await page.mouse.up();
}
async function click(page: Page, surface: Locator, x: number, y: number, key?: 'Shift' | 'Control') {
  if (key) await page.keyboard.down(key);
  await page.mouse.click(...(await point(surface, x, y)));
  if (key) await page.keyboard.up(key);
}

/** Where each text of the saved PDF starts (from the top left), and the pictures' places. */
async function saved(page: Page, tool: Locator) {
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: 'Download PDF' }).click(),
  ]);
  const { getDocument, OPS } = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await getDocument({ data: new Uint8Array(await readFile((await download.path())!)) }).promise;
  const sheet = await doc.getPage(1);
  const texts = new Map<string, [number, number]>();
  for (const i of (await sheet.getTextContent()).items)
    if ('str' in i && i.str.trim()) texts.set(i.str.trim(), [i.transform[4], H - i.transform[5]]);
  const list = await sheet.getOperatorList();
  const pictures = list.fnArray.filter((f) => f === OPS.paintImageXObject).length;
  await doc.loadingTask.destroy();
  return { texts, pictures };
}
function near(at: [number, number] | undefined, x: number, y: number) {
  expect(at).toBeDefined();
  expect(Math.abs(at![0] - x)).toBeLessThan(1.5);
  expect(Math.abs(at![1] - y)).toBeLessThan(1.5);
}

test('a dragged box selects texts and a picture, which move together in one step', async ({ page }) => {
  const { tool, surface } = await open(page, '/pdf-editor', 'PDF Editor tool');
  await drag(page, surface, [30, 60], [420, 180]);
  await expect(tool.getByText('3 selected')).toBeVisible();
  await expect(surface.locator('[data-picked]')).toHaveCount(3);
  // Selecting is not an edit.
  const undo = tool.getByRole('button', { name: 'Undo', exact: true });
  await expect(undo).toBeDisabled();

  await drag(page, surface, [80, 96], [130, 396]);
  await expect(tool.getByText('3 selected')).toBeVisible();
  await undo.click();
  await expect(undo).toBeDisabled();
  await expect(surface.locator('rect[data-text-run]')).toHaveCount(LINES.length);
  await tool.getByRole('button', { name: 'Redo', exact: true }).click();

  const { texts, pictures } = await saved(page, tool);
  near(texts.get('Alpha line'), 110, 400);
  near(texts.get('Bravo line'), 110, 460);
  near(texts.get('Charlie line'), 60, 220);
  near(texts.get('Delta line'), 60, 330);
  expect(texts.size).toBe(LINES.length);
  expect(pictures).toBe(1);
});

test('dragging the picture of a selection moves its texts too', async ({ page }) => {
  const { tool, surface } = await open(page, '/pdf-editor', 'PDF Editor tool');
  await drag(page, surface, [30, 60], [420, 180]);
  await expect(tool.getByText('3 selected')).toBeVisible();
  await drag(page, surface, [340, 120], [360, 420]);
  const { texts } = await saved(page, tool);
  near(texts.get('Alpha line'), 80, 400);
  near(texts.get('Bravo line'), 80, 460);
});

test('a click then Shift or Ctrl+click picks two or three; arrows move them and Delete removes them', async ({
  page,
}) => {
  const { tool, surface } = await open(page, '/pdf-editor', 'PDF Editor tool');
  await click(page, surface, 80, 96);
  await click(page, surface, 80, 216, 'Shift');
  await expect(tool.getByText('2 selected')).toBeVisible();
  await click(page, surface, 80, 326, 'Control');
  await expect(tool.getByText('3 selected')).toBeVisible();
  // Pressed again with the key, it leaves the selection.
  await click(page, surface, 80, 326, 'Control');
  await expect(tool.getByText('2 selected')).toBeVisible();
  await page.keyboard.press('Shift+ArrowRight');
  await page.keyboard.press('Shift+ArrowRight');
  let { texts } = await saved(page, tool);
  near(texts.get('Alpha line'), 80, 100);
  near(texts.get('Charlie line'), 80, 220);
  near(texts.get('Bravo line'), 60, 160);

  await surface.focus();
  await page.keyboard.press('Delete');
  await expect(tool.getByText(/\d selected/)).toBeHidden();
  await expect(surface.locator('[data-object-type=text]')).toHaveCount(0);
  // Neither a new box nor Select All takes the covers of the deleted texts.
  await tool.getByRole('button', { name: 'Select All' }).click();
  await expect(tool.getByText('3 selected')).toBeVisible();
  ({ texts } = await saved(page, tool));
  near(texts.get('Bravo line'), 60, 160);
  near(texts.get('Delta line'), 60, 330);
});

test('Edit Text: the text just opened joins a Shift+click; a box and an added object work too', async ({
  page,
}) => {
  const { tool, surface } = await open(page, '/edit-pdf', 'Edit PDF Text tool');
  await click(page, surface, 80, 96);
  await expect(tool.getByLabel('Text', { exact: true })).toBeFocused();
  await click(page, surface, 80, 156, 'Shift');
  await expect(tool.getByText('2 selected')).toBeVisible();
  await expect(tool.getByRole('button', { name: 'Undo', exact: true })).toBeDisabled();
  await drag(page, surface, [80, 156], [180, 156]);

  // The box of a moved text runs past its words: a box over that empty part leaves it alone.
  await drag(page, surface, [420, 50], [500, 130]);
  await expect(tool.getByText(/\d selected/)).toBeHidden();

  // An added rectangle and two texts, taken by a box from an empty place.
  await tool.getByRole('button', { name: 'Rectangle', exact: true }).click();
  await drag(page, surface, [300, 300], [380, 350]);
  await tool.getByRole('button', { name: 'Edit Text', exact: true }).click();
  await drag(page, surface, [450, 370], [40, 200]);
  await expect(tool.getByText('3 selected')).toBeVisible();
  const shape = surface.locator('[data-object-type=rect]');
  const before = (await shape.boundingBox())!;
  await drag(page, surface, [80, 326], [80, 376]);
  const scale = (await surface.boundingBox())!.width / W;
  expect(((await shape.boundingBox())!.y - before.y) / scale).toBeCloseTo(50, 0);

  const { texts } = await saved(page, tool);
  near(texts.get('Alpha line'), 160, 100);
  near(texts.get('Bravo line'), 160, 160);
  near(texts.get('Charlie line'), 60, 270);
  near(texts.get('Delta line'), 60, 380);
});
