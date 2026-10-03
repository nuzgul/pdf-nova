import { readFile } from 'node:fs/promises';
import { PDFDocument } from 'pdf-lib';
import { expect, test } from '@playwright/test';
import { makePdf } from './fixtures';

// Runs in the "mobile" project (Pixel 7).

const PAGES = [
  '/',
  '/tools',
  '/pricing',
  '/merge-pdf',
  '/crop-pdf',
  '/dashboard',
  '/files',
  '/settings',
  '/pdf-to-word',
  '/pdf-editor',
];

test('editor text controls and saved output work at phone width', async ({ page }) => {
  await page.goto('/pdf-editor');
  const tool = page.getByRole('region', { name: 'PDF Editor tool' });
  await tool
    .locator('input[type=file]')
    .first()
    .setInputFiles({ name: 'mobile.pdf', mimeType: 'application/pdf', buffer: await makePdf(1) });
  const surface = tool.getByRole('application');
  await expect(surface).toBeVisible();
  await tool.getByRole('button', { name: 'Add Text', exact: true }).click();
  await tool.getByLabel('Font', { exact: true }).selectOption('Times');
  await tool.getByLabel('Size', { exact: true }).fill('18');
  await surface.tap({ position: { x: 80, y: 150 } });
  await tool.getByLabel('Text', { exact: true }).fill('Approved on mobile');
  await page.keyboard.press('Escape');
  await expect
    .poll(() =>
      page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
    )
    .toBeLessThanOrEqual(0);
  const pending = page.waitForEvent('download');
  await tool.getByRole('button', { name: 'Save & Download' }).click();
  const bytes = await readFile((await (await pending).path())!);
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const pdf = await pdfjs.getDocument({ data: new Uint8Array(bytes) }).promise;
  const content = await (await pdf.getPage(1)).getTextContent();
  expect(content.items.map((i) => ('str' in i ? i.str : '')).join(' ')).toContain('Approved on mobile');
  await pdf.loadingTask.destroy();
});

test('no horizontal page scroll at phone width', async ({ page }) => {
  // Pixel 7 is 412 px wide; also check 375 px (iPhone SE/mini), where /pricing used to overflow by 5 px.
  const { width, height } = page.viewportSize()!;
  for (const w of [width, 375]) {
    await page.setViewportSize({ width: w, height });
    for (const path of PAGES) {
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `${path} at ${w}px`).toBeLessThanOrEqual(0);
    }
  }
});

test('navigation drawer opens and closes', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Open menu' }).first().click();
  const drawer = page.getByRole('dialog', { name: 'Site navigation' });
  await expect(drawer).toBeVisible();
  await expect(drawer.getByRole('link', { name: /Merge PDF/ }).first()).toBeVisible();
  await drawer.getByRole('button', { name: 'Close menu' }).click();
  await expect(drawer).toBeHidden();
});

test('a tool works end-to-end on a phone', async ({ page }) => {
  await page.goto('/split-pdf');
  const tool = page.getByRole('region', { name: 'Split PDF tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'phone.pdf', mimeType: 'application/pdf', buffer: await makePdf(4) });
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: /Split/ }).last().click(),
  ]);
  const bytes = await readFile((await download.path())!);
  // Default split mode produces either a ZIP of parts or a single PDF; both must be real files.
  expect(bytes.byteLength).toBeGreaterThan(100);
  if (download.suggestedFilename().endsWith('.pdf')) {
    expect((await PDFDocument.load(bytes)).getPageCount()).toBeGreaterThan(0);
  } else {
    expect(bytes.subarray(0, 2).toString()).toBe('PK');
  }
});
