import { readFile } from 'node:fs/promises';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { expect, test, type Locator, type Page } from '@playwright/test';

const TINT = rgb(0xe8 / 255, 0xf0 / 255, 0xfe / 255);

async function letter(): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const page = doc.addPage([595, 842]);
  page.drawText('Quarterly update', { x: 72, y: 760, size: 20, font: bold });
  [
    'Revenue grew in every region this quarter, led by strong renewals in the north and',
    'two new enterprise customers in the south. Margins held steady while we kept invest-',
    'ing in support and onboarding.',
  ].forEach((line, i) => page.drawText(line, { x: 72, y: 700 - i * 14, size: 11, font }));
  // A tinted panel with a two-line note.
  page.drawRectangle({ x: 60, y: 520, width: 475, height: 60, color: TINT });
  page.drawText('Note: figures are unaudited and may change after', { x: 72, y: 560, size: 11, font });
  page.drawText('the year-end review.', { x: 72, y: 546, size: 11, font });
  return Buffer.from(await doc.save());
}

async function open(page: Page) {
  await page.goto('/edit-pdf');
  const tool = page.getByRole('region', { name: 'Edit PDF Text tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'letter.pdf', mimeType: 'application/pdf', buffer: await letter() });
  const surface = tool.getByRole('application', { name: 'Page 1 editing surface' });
  await expect(surface.locator('rect[data-text-run]')).toHaveCount(3);
  return { tool, surface };
}

const runs = (surface: Locator) => surface.locator('rect[data-text-run]');

async function save(page: Page, tool: Locator) {
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: 'Download PDF' }).click(),
  ]);
  const bytes = new Uint8Array(await readFile((await download.path())!));
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await pdfjs.getDocument({ data: bytes }).promise;
  const pdfPage = await doc.getPage(1);
  const viewport = pdfPage.getViewport({ scale: 1 });
  const items = (await pdfPage.getTextContent()).items
    .filter((i): i is typeof i & { str: string; transform: number[] } => 'str' in i && !!i.str.trim())
    .map((i) => {
      const [x, y] = viewport.convertToViewportPoint(i.transform[4], i.transform[5]);
      return { str: i.str, x, y, size: Math.hypot(i.transform[2], i.transform[3]) };
    });
  const ops = JSON.stringify((await pdfPage.getOperatorList()).argsArray);
  await doc.loadingTask.destroy();
  return { items, ops };
}

test('Edit Text edits a whole paragraph and keeps its line breaks and spacing', async ({ page }) => {
  const { tool, surface } = await open(page);
  const paragraph = runs(surface).nth(1);
  await expect(paragraph.locator('title')).toContainText('Edit this paragraph');
  await paragraph.click();
  const editor = tool.getByLabel('Text', { exact: true });
  // One text box for the three lines, with the hyphenated word re-joined.
  await expect(editor).toHaveValue(
    'Revenue grew in every region this quarter, led by strong renewals in the north and two new enterprise customers in the south. Margins held steady while we kept investing in support and onboarding.',
  );
  await editor.fill(
    'Revenue grew in every region this quarter, led by strong renewals in the north and two new enterprise customers in the south. Margins held steady while we kept investing in support, onboarding and training for the new teams.',
  );
  await page.keyboard.press('Escape');
  // Said before saving: this original comes out of the file (S26), it is not just covered.
  await expect(tool.getByText('Original text: removed from the file when you save.')).toBeVisible();

  const { items } = await save(page, tool);
  const first = 'Revenue grew in every region this quarter, led by strong renewals in the north and';
  // The original is removed from the page content, so the unchanged first line is there once, in place.
  expect(items.filter((i) => i.str === first).map((i) => [Math.round(i.x), Math.round(i.y)])).toEqual([
    [72, 142],
  ]);
  expect(items.some((i) => i.str.includes('Margins held steady while we kept invest-'))).toBe(false);
  // The edited paragraph re-wraps in the original box width, on the original 14 pt pitch.
  const second = items.find(
    (i) => i.str === 'two new enterprise customers in the south. Margins held steady while we kept',
  );
  const third = items.find(
    (i) => i.str === 'investing in support, onboarding and training for the new teams.',
  );
  for (const [line, y] of [
    [second, 156],
    [third, 170],
  ] as const) {
    expect(line).toBeDefined();
    expect(Math.abs(line!.x - 72)).toBeLessThan(1);
    expect(Math.abs(line!.y - y)).toBeLessThan(0.6);
  }
});

test('Edit Text moves existing text by dragging it, without editing it first', async ({ page }) => {
  const { tool, surface } = await open(page);
  const note = runs(surface).nth(2);
  await expect(note.locator('title')).toContainText('drag to move');
  const box = (await note.boundingBox())!;
  const z = (await surface.boundingBox())!.width / 595;
  await page.mouse.move(box.x + 20, box.y + 6);
  await page.mouse.down();
  await page.mouse.move(box.x + 20 + 100 * z, box.y + 6 - 60 * z, { steps: 8 });
  await page.mouse.up();

  // Moved and selected, not being typed into.
  await expect(tool.getByLabel('Text', { exact: true })).toHaveCount(0);
  await expect(surface.locator('text', { hasText: 'Note: figures are unaudited' })).toHaveCount(1);
  await expect(runs(surface)).toHaveCount(2);

  // One undo step reverts the whole move; redo brings it back.
  await page.keyboard.press('Control+z');
  await expect(runs(surface)).toHaveCount(3);
  await expect(surface.locator('text', { hasText: 'Note: figures are unaudited' })).toHaveCount(0);
  await page.keyboard.press('Control+Shift+z');
  await expect(runs(surface)).toHaveCount(2);

  const { items, ops } = await save(page, tool);
  const moved = items.find((i) => i.str.startsWith('Note: figures are unaudited') && i.x > 150);
  expect(moved).toBeDefined();
  expect(Math.abs(moved!.x - 172)).toBeLessThan(2);
  expect(Math.abs(moved!.y - (842 - 560 - 60))).toBeLessThan(2);
  expect(items.find((i) => i.str === 'the year-end review.' && i.x > 150)).toBeDefined();
  // The original is gone from its old place (removed, not covered), and the tinted panel is still drawn.
  expect(items.some((i) => i.str.startsWith('Note: figures') && i.x < 150)).toBe(false);
  expect(ops).toContain('#e8f0fe');
});

test('Select & Move drags existing text directly; double-click edits it', async ({ page }) => {
  const { tool, surface } = await open(page);
  await tool.getByRole('button', { name: 'Select & Move', exact: true }).click();
  await expect(runs(surface)).toHaveCount(3);
  const heading = runs(surface).nth(0);
  await expect(heading.locator('title')).toContainText('Drag to move this text');
  const box = (await heading.boundingBox())!;
  const z = (await surface.boundingBox())!.width / 595;
  await page.mouse.move(box.x + 10, box.y + 8);
  await page.mouse.down();
  await page.mouse.move(box.x + 10 + 200 * z, box.y + 8 + 10 * z, { steps: 6 });
  await page.mouse.up();
  await expect(tool.getByLabel('Text', { exact: true })).toHaveCount(0);
  await expect(tool.getByLabel('X', { exact: true })).toHaveValue('270');

  // The lifted heading no longer has an overlay: the paragraph is now the first one.
  await expect(runs(surface)).toHaveCount(2);
  await runs(surface).nth(0).dblclick();
  await expect(tool.getByLabel('Text', { exact: true })).toHaveValue(/^Revenue grew in every region/);
});

test('a text box being edited can be moved by its grip without leaving the text', async ({ page }) => {
  const { tool, surface } = await open(page);
  await runs(surface).nth(0).click();
  const editor = tool.getByLabel('Text', { exact: true });
  await editor.fill('Quarterly update — draft');
  const grip = tool.getByRole('button', { name: 'Move text box' });
  const g = (await grip.boundingBox())!;
  const z = (await surface.boundingBox())!.width / 595;
  await page.mouse.move(g.x + g.width / 2, g.y + g.height / 2);
  await page.mouse.down();
  await page.mouse.move(g.x + g.width / 2 + 50 * z, g.y + g.height / 2 + 40 * z, { steps: 6 });
  await page.mouse.up();
  await expect(editor).toBeFocused();
  await expect(editor).toHaveValue('Quarterly update — draft');
  await page.keyboard.press('Escape');
  const { items } = await save(page, tool);
  const moved = items.find((i) => i.str === 'Quarterly update — draft');
  expect(moved).toBeDefined();
  expect(Math.abs(moved!.x - 122)).toBeLessThan(2);
  expect(Math.abs(moved!.y - (842 - 760 + 40))).toBeLessThan(2);
});

test('longer text keeps its size (Wrap) in the preview and the saved PDF; Auto stays available', async ({
  page,
}) => {
  const { tool, surface } = await open(page);
  await runs(surface).nth(2).click();
  const longer =
    'Note: figures are unaudited and may change after the year-end review by our external auditors next spring.';
  await tool.getByLabel('Text', { exact: true }).fill(longer);
  await page.keyboard.press('Escape');
  const inspector = tool.getByRole('complementary', { name: 'Inspector' });
  const modes = inspector.getByRole('radiogroup', { name: 'When text is longer' });
  // Never shrunk silently (owner, 2026-11-03): the box grows at the original size.
  await expect(modes.getByRole('radio', { name: 'Wrap' })).toHaveAttribute('aria-checked', 'true');
  // The replacement's text group (a change inside one line draws only the changed part: find it by type).
  const preview = surface.locator('g[data-object-type="text"] g[font-size]');
  await expect(preview).toHaveAttribute('font-size', '11');
  await expect(inspector.locator('[data-fitted-size]')).toHaveCount(0);
  // Auto and Fit stay available for whoever wants the text squeezed into a box.
  await expect(modes.getByRole('radio', { name: 'Auto' })).toBeVisible();

  const { items } = await save(page, tool);
  const written = items.filter((i) => i.str.trim() && longer.includes(i.str.trim()));
  expect(written.map((i) => i.str.trim()).join(' ')).toBe(longer);
  for (const item of written) expect(Math.abs(item.size - 11)).toBeLessThan(0.01);
});

/** A page drawing a stamped caption page (a form XObject, as drawPage writes it) `copies` times, opened in Edit Text. */
async function openForm(page: Page, copies: number) {
  const source = await PDFDocument.create();
  const font = await source.embedFont(StandardFonts.Helvetica);
  source.addPage([595, 842]).drawText('Stamped form caption', { x: 72, y: 700, size: 14, font });
  const doc = await PDFDocument.create();
  // Saved first: pages embedded from an unsaved document point at fonts that are never written.
  const embedded = await doc.embedPage((await PDFDocument.load(await source.save())).getPage(0));
  const sheet = doc.addPage([595, 842]);
  for (let i = 0; i < copies; i++) sheet.drawPage(embedded, { y: -i * 200 });
  await page.goto('/edit-pdf');
  const tool = page.getByRole('region', { name: 'Edit PDF Text tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'form.pdf', mimeType: 'application/pdf', buffer: Buffer.from(await doc.save()) });
  const surface = tool.getByRole('application', { name: 'Page 1 editing surface' });
  await expect(runs(surface)).toHaveCount(copies);
  await runs(surface).first().click();
  return tool;
}

test('text inside a form object the page draws once is replaced, the original removed', async ({ page }) => {
  const tool = await openForm(page, 1);
  await expect(tool.getByText(/the original text is removed from the file/)).toBeVisible();
  await tool.getByLabel('Text', { exact: true }).fill('New caption');
  await page.keyboard.press('Escape');
  const { items } = await save(page, tool);
  expect(items.some((i) => i.str === 'Stamped form caption')).toBe(false);
  expect(items.some((i) => i.str === 'New caption')).toBe(true);
});

test('text in one of two copies of a form object is replaced in that copy only', async ({ page }) => {
  // drawPage names each placement apart: the edited one gets its own copy of the form, the other keeps the original.
  // (A form drawn twice under one name is covered instead: remove-export.test.ts.)
  const tool = await openForm(page, 2);
  await expect(tool.getByText(/the original text is removed from the file/)).toBeVisible();
  await tool.getByLabel('Text', { exact: true }).fill('New caption');
  await page.keyboard.press('Escape');
  const { items } = await save(page, tool);
  expect(items.filter((i) => i.str === 'Stamped form caption')).toHaveLength(1);
  expect(items.filter((i) => i.str === 'New caption')).toHaveLength(1);
});
