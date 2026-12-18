import { readFile } from 'node:fs/promises';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { expect, test, type Locator, type Page } from '@playwright/test';

/**
 * Layout Lock and alignment in the editor itself (owner prompt 2026-11-13): an amount flush right in its column
 * keeps its right edge when it grows; text too wide for its line stays in its line and says so (Keep layout), and
 * Reflow paragraph is one click away.
 */
const RIGHT = 500;

async function invoice(): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const page = doc.addPage([595, 842]);
  // Advances without kerning: what a viewer moves by.
  const width = (text: string) => [...text].reduce((w, ch) => w + font.widthOfTextAtSize(ch, 11), 0);
  page.drawText('Ref: A-100', { x: 72, y: 780, size: 11, font });
  page.drawText('Date: 12 May 2026', { x: 200, y: 780, size: 11, font });
  for (const [i, [label, amount]] of [
    ['Subtotal', '950.00'],
    ['Shipping', '120.50'],
    ['Total', '1,070.50'],
  ].entries()) {
    page.drawText(label, { x: 72, y: 700 - i * 24, size: 11, font });
    page.drawText(amount, { x: RIGHT - width(amount), y: 700 - i * 24, size: 11, font });
  }
  return Buffer.from(await doc.save());
}

async function open(page: Page) {
  await page.goto('/edit-pdf');
  const tool = page.getByRole('region', { name: 'Edit PDF Text tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'invoice.pdf', mimeType: 'application/pdf', buffer: await invoice() });
  const surface = tool.getByRole('application', { name: 'Page 1 editing surface' });
  await expect(surface.locator('rect[data-text-run]')).toHaveCount(8);
  return { tool, surface };
}

/** With EDIT_SHOTS=1: a screenshot of the editor for the engineering report (docs/edit-pdf-precision). */
const shot = async (page: Page, name: string) => {
  if (process.env.EDIT_SHOTS) await page.screenshot({ path: `docs/edit-pdf-precision/${name}.png` });
};

/** The editable paragraph whose tooltip or position marks it: the n-th in page order. */
const run = (surface: Locator, n: number) => surface.locator('rect[data-text-run]').nth(n);

async function savedItems(page: Page, tool: Locator) {
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: 'Download PDF' }).click(),
  ]);
  const bytes = new Uint8Array(await readFile((await download.path())!));
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await pdfjs.getDocument({ data: bytes }).promise;
  const content = await (await doc.getPage(1)).getTextContent();
  const items = content.items
    .filter(
      (i): i is typeof i & { str: string; transform: number[]; width: number } =>
        'str' in i && !!i.str.trim(),
    )
    .map((i) => ({ str: i.str, x: i.transform[4], y: i.transform[5], right: i.transform[4] + i.width }));
  await doc.loadingTask.destroy();
  return items;
}

test('an amount flush right in its column keeps its right edge when it grows', async ({ page }) => {
  const { tool, surface } = await open(page);
  // Page order: Ref, Date, Subtotal, 950.00, Shipping, 120.50, Total, 1,070.50.
  await run(surface, 3).click();
  const editor = tool.getByLabel('Text', { exact: true });
  await expect(editor).toHaveValue('950.00');
  await editor.fill('1,950.00');
  await page.keyboard.press('Escape');
  // Existing text is edited inside its line by default.
  await expect(tool.getByRole('radio', { name: 'Keep layout' })).toHaveAttribute('aria-checked', 'true');
  await expect(tool.locator('[data-layout-overflow]')).toHaveCount(0);
  await shot(page, 'ui-right-aligned-amount');

  const items = await savedItems(page, tool);
  const amount = items.find((i) => i.str.replace(/\s/g, '') === '1,950.00');
  expect(amount, JSON.stringify(items.map((i) => i.str))).toBeDefined();
  // Still flush with the column: it grew to the left.
  expect(Math.abs(amount!.right - RIGHT)).toBeLessThan(0.5);
  expect(items.some((i) => i.str === '950.00')).toBe(false);
  // The rows around it did not move.
  for (const other of ['120.50', '1,070.50'])
    expect(Math.abs(items.find((i) => i.str === other)!.right - RIGHT)).toBeLessThan(0.5);
});

test('text too wide for its line stays in its line and says so; Reflow paragraph is one click away', async ({
  page,
}) => {
  const { tool, surface } = await open(page);
  await run(surface, 0).click();
  const editor = tool.getByLabel('Text', { exact: true });
  await expect(editor).toHaveValue('Ref: A-100');
  // Longer than the room before "Date: 12 May 2026" on the same row.
  await editor.fill('Ref: A-100-EXTENDED-REFERENCE-CODE');
  await page.keyboard.press('Escape');
  const notice = tool.locator('[data-layout-overflow]');
  await expect(notice).toBeVisible();
  await expect(notice).toContainText('wider than the room on its line');
  await shot(page, 'ui-overflow-notice');

  // Reflow: the paragraph is laid out again (the notice goes), and back.
  await tool.getByRole('radio', { name: 'Reflow paragraph' }).click();
  await expect(notice).toHaveCount(0);
  await tool.getByRole('radio', { name: 'Keep layout' }).click();
  await expect(notice).toBeVisible();

  // Saved as shown: one line, where it was, and the save says a line runs past its room.
  const items = await savedItems(page, tool);
  const ref = items.find((i) => i.str.startsWith('Ref: A-100-EXTENDED'));
  expect(ref, JSON.stringify(items.map((i) => i.str))).toBeDefined();
  expect(Math.abs(ref!.x - 72)).toBeLessThan(0.5);
  expect(Math.abs(ref!.y - 780)).toBeLessThan(0.5);
  await expect(tool.getByText('wider than its room', { exact: false })).toBeVisible();
});
