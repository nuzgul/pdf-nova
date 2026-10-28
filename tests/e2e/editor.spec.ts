import { readFile } from 'node:fs/promises';
import { PDFDocument, PDFName, StandardFonts } from 'pdf-lib';
import { expect, test, type Locator, type Page } from '@playwright/test';

async function invoice(): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 0; i < 2; i++) {
    const p = doc.addPage([595, 842]);
    p.drawText(`Invoice ${i + 1}`, { x: 72, y: 746, size: 32, font });
    p.drawText('Amount due: 1,250.00 EUR', { x: 72, y: 700, size: 14, font });
  }
  return Buffer.from(await doc.save());
}

/** Text + annotations of page 1, as a PDF reader sees them (pdf.js). */
async function readPage(bytes: Uint8Array, pageNumber = 1) {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await pdfjs.getDocument({ data: new Uint8Array(bytes) }).promise;
  const page = await doc.getPage(pageNumber);
  const viewport = page.getViewport({ scale: 1 });
  const content = await page.getTextContent();
  const items = content.items
    .filter((i): i is typeof i & { str: string; transform: number[] } => 'str' in i && !!i.str)
    .map((i) => {
      const [x, y] = viewport.convertToViewportPoint(i.transform[4], i.transform[5]);
      return { str: i.str, x, y };
    });
  const annotations = await page.getAnnotations();
  const pages = doc.numPages;
  await doc.loadingTask.destroy();
  return { items, annotations, pages };
}

async function open(page: Page, slug: string, name: string) {
  await page.goto(`/${slug}`);
  const tool = page.getByRole('region', { name: `${name} tool` });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'invoice.pdf', mimeType: 'application/pdf', buffer: await invoice() });
  const surface = tool.getByRole('application', { name: 'Page 1 editing surface' });
  await expect(surface).toBeVisible();
  return { tool, surface };
}

/** Drag on the page surface between two points given in PDF points. */
async function drag(page: Page, surface: Locator, from: [number, number], to: [number, number]) {
  const box = (await surface.boundingBox())!;
  const z = box.width / 595;
  await page.mouse.move(box.x + from[0] * z, box.y + from[1] * z);
  await page.mouse.down();
  await page.mouse.move(box.x + to[0] * z, box.y + to[1] * z, { steps: 6 });
  await page.mouse.up();
}

async function saveAndRead(page: Page, tool: Locator) {
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: 'Save & Download' }).click(),
  ]);
  return { name: download.suggestedFilename(), bytes: await readFile((await download.path())!) };
}

test('Edit PDF replaces a line of text, adds a shape and a working link', async ({ page }) => {
  const { tool, surface } = await open(page, 'edit-pdf', 'Edit PDF Text');
  // Edit Text is the starting tool: existing lines are clickable.
  await surface.locator('rect:has(title)').nth(1).click();
  const editor = tool.getByLabel('Text', { exact: true });
  await expect(editor).toHaveValue('Amount due: 1,250.00 EUR');
  await editor.fill('Amount due: 980.00 EUR');
  await page.keyboard.press('Escape');

  await tool.getByRole('button', { name: 'Rectangle' }).click();
  await drag(page, surface, [300, 300], [450, 380]);
  await expect(tool.getByLabel('W', { exact: true })).toHaveValue('150');

  await tool.getByRole('button', { name: 'Link' }).click();
  await drag(page, surface, [72, 180], [260, 200]);
  await tool.getByLabel('Web address').fill('https://pdfnow.example/terms');

  const { name, bytes } = await saveAndRead(page, tool);
  expect(name).toBe('invoice_edited.pdf');
  const { items, annotations, pages } = await readPage(bytes);
  expect(pages).toBe(2);
  const replaced = items.find((i) => i.str === 'Amount due: 980.00 EUR');
  expect(replaced).toBeDefined();
  // Placed on the original line: x ≈ 72, baseline ≈ 842 − 700 = 142.
  expect(Math.abs(replaced!.x - 72)).toBeLessThan(3);
  expect(Math.abs(replaced!.y - 142)).toBeLessThan(3);
  const link = annotations.find((a) => a.subtype === 'Link');
  expect(link?.url).toBe('https://pdfnow.example/terms');
});

test('Edit PDF undo/redo and delete work with the keyboard', async ({ page }) => {
  const { tool, surface } = await open(page, 'pdf-editor', 'PDF Editor');
  await tool.getByRole('button', { name: 'Add Text' }).click();
  await drag(page, surface, [100, 400], [320, 420]);
  await tool.getByLabel('Text', { exact: true }).fill('Approved by finance');
  await page.keyboard.press('Escape');
  await expect(surface.locator('text', { hasText: 'Approved by finance' })).toHaveCount(1);
  await surface.click({ position: { x: 5, y: 5 } }); // deselect
  await page.keyboard.press('Control+z');
  await expect(surface.locator('text', { hasText: 'Approved by finance' })).toHaveCount(0);
  await page.keyboard.press('Control+Shift+z');
  await expect(surface.locator('text', { hasText: 'Approved by finance' })).toHaveCount(1);
  await tool.getByRole('button', { name: 'Select & Move', exact: true }).click();
  await surface.locator('g[data-object-id]', { hasText: 'Approved by finance' }).click();
  await page.keyboard.press('Delete');
  await expect(surface.locator('text', { hasText: 'Approved by finance' })).toHaveCount(0);
});

test('Sign PDF draws, saves and places a signature and a date', async ({ page }) => {
  const { tool } = await open(page, 'sign-pdf', 'Sign PDF');
  await tool.getByRole('button', { name: 'Signature' }).click();
  const dialog = page.getByRole('dialog', { name: 'Add your signature' });
  const pad = dialog.getByLabel('Signature drawing pad');
  const box = (await pad.boundingBox())!;
  await page.mouse.move(box.x + 40, box.y + 120);
  await page.mouse.down();
  for (let i = 0; i <= 20; i++)
    await page.mouse.move(box.x + 40 + i * 20, box.y + 120 - Math.sin(i / 2) * 40);
  await page.mouse.up();
  await dialog.getByLabel('Save for next time (stored only in this browser)').check();
  await dialog.getByRole('button', { name: 'Use signature' }).click();
  await expect(
    tool.getByRole('complementary', { name: 'Inspector' }).getByText('Signature', { exact: true }),
  ).toBeVisible();
  await tool.getByRole('button', { name: 'Date' }).click();

  const { name, bytes } = await saveAndRead(page, tool);
  expect(name).toBe('invoice_signed.pdf');
  const doc = await PDFDocument.load(bytes);
  const xobjects = doc.getPage(0).node.Resources()?.lookup(PDFName.of('XObject'));
  expect(xobjects?.toString()).toContain('Image');
  const year = String(new Date().getFullYear());
  expect((await readPage(bytes)).items.some((i) => i.str.includes(year))).toBe(true);

  // The saved signature is offered next time.
  await tool.getByRole('button', { name: 'Signature' }).click();
  await expect(page.getByRole('button', { name: 'Use saved signature 1' })).toBeVisible();
});

test('Annotate adds a highlight and a comment annotation', async ({ page }) => {
  const { tool, surface } = await open(page, 'annotate-pdf', 'Annotate PDF');
  await drag(page, surface, [70, 128], [260, 146]); // Highlight is the starting tool
  await tool.getByRole('button', { name: 'Comment' }).click();
  await surface.click({ position: { x: 400, y: 120 } });
  await tool.getByLabel('Comment text').fill('Please double-check this amount');
  const { bytes } = await saveAndRead(page, tool);
  const { annotations } = await readPage(bytes);
  const note = annotations.find((a) => a.subtype === 'Text');
  expect(note?.contentsObj?.str).toBe('Please double-check this amount');
});
