import { readFile } from 'node:fs/promises';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { PDFDocument, StandardFonts } from 'pdf-lib';

/**
 * A click opens a text with the cursor where the click was (owner, 2026-12-31: a letter typed after a click in a
 * heading landed at the end of its line, and the line was redrawn in another face). Two causes, both general:
 * a press on the area of a resize handle (larger than the handle drawn, most of a small text) moved that edge to
 * the pointer, which took the text out of its own lines; and a text typed in a box (moved, resized, restyled)
 * opened with the cursor at its end. Read from the text field and from the saved PDF.
 */
const [W, H] = [600, 800];
const LINES: [string, number, number][] = [
  ['Alpha line', 60, 100],
  ['Bravo line', 60, 160],
  ['Charlie line', 60, 220],
];

async function open(page: Page) {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const sheet = doc.addPage([W, H]);
  for (const [text, x, y] of LINES) sheet.drawText(text, { x, y: H - y, size: 14, font });
  await page.goto('/edit-pdf');
  const tool = page.getByRole('region', { name: 'Edit PDF Text tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'click.pdf', mimeType: 'application/pdf', buffer: Buffer.from(await doc.save()) });
  const surface = tool.getByRole('application', { name: 'Page 1 editing surface' });
  await expect(surface.locator('rect[data-text-run]')).toHaveCount(LINES.length);
  return { tool, surface, field: surface.locator('xpath=..').locator('textarea') };
}
async function point(surface: Locator, x: number, y: number): Promise<[number, number]> {
  const b = (await surface.boundingBox())!;
  return [b.x + (x * b.width) / W, b.y + (y * b.width) / W];
}
async function savedTexts(page: Page, tool: Locator) {
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: 'Download PDF' }).click(),
  ]);
  const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await getDocument({
    data: new Uint8Array(await readFile((await download.path())!)),
    standardFontDataUrl: `${process.cwd().replaceAll('\\', '/')}/node_modules/pdfjs-dist/standard_fonts/`,
  }).promise;
  const texts = new Map<string, [number, number]>();
  for (const i of (await (await doc.getPage(1)).getTextContent()).items)
    if ('str' in i && i.str.trim()) texts.set(i.str.trim(), [i.transform[4], H - i.transform[5]]);
  await doc.loadingTask.destroy();
  return texts;
}

test('a click near the edge of an opened text edits it there; it does not resize the text', async ({
  page,
}) => {
  const { tool, surface, field } = await open(page);
  // "Alpha line", 14 pt, starts at x 60 on the baseline y 100.
  await page.mouse.click(...(await point(surface, 95, 95)));
  await expect(field).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(surface.locator('[data-handle]').first()).toBeVisible();
  // Just inside its left edge: under the area of the left handle.
  await page.mouse.click(...(await point(surface, 61, 95)));
  await expect(field).toBeFocused();
  // Still typed in its own line (the cursor drawn on the page), at the click.
  await expect(surface.locator('[data-typing-caret]')).toHaveAttribute('data-typing-caret', '0');
  await page.keyboard.type('Q');
  await expect(field).toHaveValue('QAlpha line');
  // The right edge the same way.
  await page.keyboard.press('Escape');
  await page.mouse.click(...(await point(surface, 60 + 71, 95)));
  await expect(field).toBeFocused();
  await page.keyboard.type('Z');
  await expect(field).toHaveValue('QAlpha lineZ');

  const texts = await savedTexts(page, tool);
  const at = texts.get('QAlpha lineZ');
  expect(at).toBeDefined();
  expect(Math.abs(at![0] - 60)).toBeLessThan(0.6);
  expect(Math.abs(at![1] - 100)).toBeLessThan(0.6);
});

test('a text that was moved opens with the cursor at the click, not at its end', async ({ page }) => {
  const { surface, field } = await open(page);
  // Drag "Bravo line" 60 pt down: from then on it is typed in a box.
  const from = await point(surface, 90, 155);
  const to = await point(surface, 90, 215 + 60);
  await page.mouse.move(...from);
  await page.mouse.down();
  await page.mouse.move(from[0], from[1] + 12, { steps: 3 });
  await page.mouse.move(...to, { steps: 4 });
  await page.mouse.up();
  await page.keyboard.press('Escape');
  // Between "Bravo " and "line": Helvetica 14 pt puts the "l" 40.5 pt after the start of the text.
  const b = (await surface.locator('[data-object-type="text"] rect').last().boundingBox())!;
  const box = (await surface.boundingBox())!;
  const scale = box.width / W;
  await page.mouse.click(b.x + 2 * scale + 41.5 * scale, b.y + b.height / 2);
  await expect(field).toBeFocused();
  await page.keyboard.type('Q');
  await expect(field).toHaveValue('Bravo Qline');
});

test('a handle dragged resizes by the drag: the edge does not jump to the pointer', async ({ page }) => {
  const { tool, surface } = await open(page);
  await tool.getByRole('button', { name: 'Rectangle', exact: true }).click();
  const a = await point(surface, 200, 400);
  const c = await point(surface, 320, 480);
  await page.mouse.move(...a);
  await page.mouse.down();
  await page.mouse.move(...c, { steps: 4 });
  await page.mouse.up();
  const shape = surface.locator('[data-object-type="rect"] rect').last();
  await expect(shape).toHaveAttribute('width', '120');
  const scale = (await surface.boundingBox())!.width / W;
  const handle = (await surface.locator('[data-handle="e"]').boundingBox())!;
  // Pressed 7 px beside the handle's middle (its area is 24 px wide), released without moving: nothing changes.
  const grab: [number, number] = [handle.x + handle.width / 2 + 7, handle.y + handle.height / 2];
  await page.mouse.click(...grab);
  await expect(shape).toHaveAttribute('width', '120');
  // Dragged 60 px to the right from there: 60 px wider, not 67.
  await page.mouse.move(...grab);
  await page.mouse.down();
  await page.mouse.move(grab[0] + 30, grab[1], { steps: 3 });
  await page.mouse.move(grab[0] + 60, grab[1], { steps: 3 });
  await page.mouse.up();
  const width = Number(await shape.getAttribute('width'));
  expect(Math.abs(width - (120 + 60 / scale))).toBeLessThan(0.75);
});

test('pressing a selected text does not scroll the page under the pointer', async ({ page }) => {
  // The page taller than the window, as at the 169 % the owner worked at: the press used to give the page the
  // keyboard focus, the browser scrolled it 16 px at that instant, and the click was read that much lower: on
  // the next line of a small text.
  const { tool, surface, field } = await open(page);
  await tool.getByRole('button', { name: /^Zoom options/ }).click();
  const custom = tool.getByRole('spinbutton', { name: 'Custom zoom (%)' });
  await custom.fill('200');
  await custom.press('Enter');
  await expect(tool.locator('[data-zoom-value]')).toHaveText('200%');
  const viewport = page.locator('[data-page-viewport]');
  await viewport.evaluate((el) => el.scrollTo(0, 0));
  await page.mouse.click(...(await point(surface, 95, 95)));
  await expect(field).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(surface.locator('[data-handle]').first()).toBeVisible();
  const before = await viewport.evaluate((el) => [el.scrollTop, el.scrollHeight > el.clientHeight]);
  expect(before[1]).toBe(true);
  // Pressed again in its middle (not on a handle): between the "h" and the "a" of "Alpha".
  await page.mouse.click(...(await point(surface, 95, 95)));
  await expect(field).toBeFocused();
  expect(await viewport.evaluate((el) => el.scrollTop)).toBe(before[0]);
  await expect(surface.locator('[data-typing-caret]')).toHaveAttribute('data-typing-caret', '5');
  // Select All keeps the page where it is as well.
  await page.keyboard.press('Escape');
  await tool.getByRole('button', { name: 'Select All', exact: true }).click();
  expect(await viewport.evaluate((el) => el.scrollTop)).toBe(before[0]);
});
