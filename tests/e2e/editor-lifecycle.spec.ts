import { readFile } from 'node:fs/promises';
import { expect, test, type Download, type Locator, type Page } from '@playwright/test';
import { loadFixture } from '../fixtures/edit-text/make-fixtures';

/**
 * The owner's P0 report (2026-11-02): Edit Text switched to Select & Move, edited text could not be edited again,
 * opening text without changing it changed the document, and every save downloaded another copy.
 */

async function open(page: Page, name: string, file = 'invoice.pdf') {
  const fixture = await loadFixture(name);
  await page.goto('/edit-pdf');
  const tool = page.getByRole('region', { name: 'Edit PDF Text tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: file, mimeType: 'application/pdf', buffer: Buffer.from(fixture.bytes) });
  const surface = tool.getByRole('application', { name: 'Page 1 editing surface' });
  // Text detection runs in a worker; give it time when several tests share the machine.
  await expect(surface.locator('rect[data-text-run]').first()).toBeVisible({ timeout: 20_000 });
  await tool.getByRole('button', { name: 'Edit Text', exact: true }).click();
  return { tool, surface };
}

const editTextButton = (tool: Locator) => tool.getByRole('button', { name: 'Edit Text', exact: true });
const field = (tool: Locator) => tool.getByLabel('Text', { exact: true });
const textBoxes = (surface: Locator) => surface.locator('g[data-object-id]');

/** Click empty page space: ends the typing, keeps the tool. */
async function clickOutside(surface: Locator) {
  await surface.click({ position: { x: 8, y: 8 } });
}

/** Every download the page starts, to prove Save never downloads. */
function downloads(page: Page) {
  const list: Download[] = [];
  page.on('download', (d) => list.push(d));
  return list;
}

async function pdfText(download: Download, pageNumber = 1) {
  const bytes = new Uint8Array(await readFile((await download.path())!));
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await pdfjs.getDocument({ data: bytes }).promise;
  const content = await (await doc.getPage(pageNumber)).getTextContent();
  return content.items.map((i) => ('str' in i ? i.str : '')).join(' ');
}

test('A + B: Edit Text stays selected while the same text is edited ten times', async ({ page }) => {
  const { tool, surface } = await open(page, 'custom-subset');
  await expect(editTextButton(tool)).toHaveAttribute('aria-pressed', 'true');

  await surface.locator('rect[data-text-run]').first().click();
  await expect(field(tool)).toHaveValue('Arial Bold WinAnsi subset');
  await expect(editTextButton(tool)).toHaveAttribute('aria-pressed', 'true');
  let text = 'Arial Bold WinAnsi subset';
  for (let i = 1; i <= 10; i++) {
    const next = `${text.split(' #')[0]} #${i}`;
    await field(tool).fill(next);
    await clickOutside(surface);
    await expect(field(tool)).toHaveCount(0);
    await expect(editTextButton(tool)).toHaveAttribute('aria-pressed', 'true');
    // The edited paragraph is still a text box that Edit Text opens again.
    await textBoxes(surface).filter({ hasText: next }).click();
    await expect(field(tool), `edit ${i}`).toHaveValue(next);
    text = next;
  }
  await page.keyboard.press('Escape');
  await expect(field(tool)).toHaveCount(0);
  await expect(editTextButton(tool)).toHaveAttribute('aria-pressed', 'true');

  // Another paragraph is edited with the same tool.
  await surface.locator('rect[data-text-run]').first().click();
  await expect(field(tool)).toHaveValue('Calibri Light Identity-H');
  await expect(editTextButton(tool)).toHaveAttribute('aria-pressed', 'true');
});

test('C: opening text without changing it changes nothing and it opens again', async ({ page }) => {
  const { tool, surface } = await open(page, 'custom-subset');
  const runs = surface.locator('rect[data-text-run]');
  await expect(runs).toHaveCount(4);
  for (let i = 0; i < 3; i++) {
    await runs.first().click();
    await expect(field(tool)).toHaveValue('Arial Bold WinAnsi subset');
    await clickOutside(surface);
    await expect(field(tool)).toHaveCount(0);
    // Put back as it was: no text box, no undo step, nothing unsaved, the page text is editable again.
    await expect(surface.locator('g[data-object-id]')).toHaveCount(0);
    await expect(runs).toHaveCount(4);
    await expect(tool.getByRole('button', { name: 'Undo', exact: true })).toBeDisabled();
    await expect(tool.getByText('Unsaved changes')).toHaveCount(0);
    await expect(tool.getByRole('button', { name: 'Save', exact: true })).toBeDisabled();
  }
});

test('D + E + F: Save keeps the document open without downloading; Download is one explicit file', async ({
  page,
}) => {
  const { tool, surface } = await open(page, 'custom-subset');
  const files = downloads(page);
  await surface.locator('rect[data-text-run]').first().click();
  await field(tool).fill('Facture 2026');
  await clickOutside(surface);
  await expect(tool.getByText('Unsaved changes')).toBeVisible();

  await tool.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(tool.getByText('All changes saved on this device')).toBeVisible();
  await expect(tool.getByRole('button', { name: 'Save', exact: true })).toBeDisabled();
  // D: edit the same text again and save again: still editable, still no download.
  await textBoxes(surface).filter({ hasText: 'Facture 2026' }).click();
  await field(tool).fill('Facture Novembre');
  await clickOutside(surface);
  await tool.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(tool.getByText('All changes saved on this device')).toBeVisible();
  expect(files).toHaveLength(0);

  // E: one explicit download of the saved revision; pressing again downloads nothing new.
  const first = page.waitForEvent('download');
  await tool.getByRole('button', { name: 'Download PDF', exact: true }).click();
  expect(await pdfText(await first)).toContain('Facture Novembre');
  await expect(tool.getByText('Saved and downloaded')).toBeVisible();
  await tool.getByRole('button', { name: 'Download PDF', exact: true }).click();
  await expect(page.getByText('Already downloaded — no new changes.')).toBeVisible();
  expect(files).toHaveLength(1);
  const again = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download again', exact: true }).click();
  await again;
  expect(files).toHaveLength(2);

  // F: keep editing after the download: the status says the change is not saved, Save does not download.
  await textBoxes(surface).filter({ hasText: 'Facture Novembre' }).click();
  await expect(editTextButton(tool)).toHaveAttribute('aria-pressed', 'true');
  await field(tool).fill('Facture Décembre');
  await clickOutside(surface);
  await expect(tool.getByText('Unsaved changes')).toBeVisible();
  await tool.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(tool.getByText('All changes saved on this device')).toBeVisible();
  expect(files).toHaveLength(2);
  const latest = page.waitForEvent('download');
  await tool.getByRole('button', { name: 'Download PDF', exact: true }).click();
  expect(await pdfText(await latest)).toContain('Facture Décembre');
});

test('H: undo and redo a text edit; the text stays editable and Edit Text stays selected', async ({
  page,
}) => {
  const { tool, surface } = await open(page, 'custom-subset');
  await surface.locator('rect[data-text-run]').first().click();
  await field(tool).fill('Facture 2026');
  await clickOutside(surface);
  await textBoxes(surface).filter({ hasText: 'Facture 2026' }).click();
  await field(tool).fill('Facture Novembre');
  await clickOutside(surface);

  const undo = tool.getByRole('button', { name: 'Undo', exact: true });
  const redo = tool.getByRole('button', { name: 'Redo', exact: true });
  await undo.click();
  await expect(textBoxes(surface).filter({ hasText: 'Facture 2026' })).toHaveCount(1);
  await undo.click();
  // Back to the original page text, which Edit Text opens again.
  await expect(surface.locator('g[data-object-id]')).toHaveCount(0);
  await redo.click();
  await redo.click();
  await expect(textBoxes(surface).filter({ hasText: 'Facture Novembre' })).toHaveCount(1);
  await expect(editTextButton(tool)).toHaveAttribute('aria-pressed', 'true');
  await textBoxes(surface).filter({ hasText: 'Facture Novembre' }).click();
  await expect(field(tool)).toHaveValue('Facture Novembre');
  await field(tool).fill('Facture Novembre 2026');
  await clickOutside(surface);
  // One replacement text (and the cover over the original), no duplicate.
  await expect(textBoxes(surface).filter({ hasText: /Facture/ })).toHaveCount(1);
  await expect(textBoxes(surface).filter({ hasText: 'Facture Novembre 2026' })).toHaveCount(1);
});

test('I: unsaved work comes back after a reload, saved work stays saved', async ({ page }) => {
  const { tool, surface } = await open(page, 'custom-subset');
  await surface.locator('rect[data-text-run]').first().click();
  await field(tool).fill('Unsaved draft text');
  await clickOutside(surface);
  await expect(tool.getByText('Unsaved changes')).toBeVisible();
  await page.waitForTimeout(1200); // the draft is written 0.6 s after the last change
  page.on('dialog', (d) => void d.accept());
  await page.reload();
  const again = page.getByRole('region', { name: 'Edit PDF Text tool' });
  const stage = again.getByRole('application', { name: 'Page 1 editing surface' });
  await expect(stage.locator('g[data-object-id]', { hasText: 'Unsaved draft text' })).toHaveCount(1);
  await expect(again.getByText('Unsaved changes')).toBeVisible();

  await again.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(again.getByText('All changes saved on this device')).toBeVisible();
  await page.waitForTimeout(1200);
  await page.reload();
  const third = page.getByRole('region', { name: 'Edit PDF Text tool' });
  await expect(third.getByText('All changes saved on this device')).toBeVisible();
  await third.getByRole('button', { name: 'Edit Text', exact: true }).click();
  const box = third
    .getByRole('application', { name: 'Page 1 editing surface' })
    .locator('g[data-object-id]', { hasText: 'Unsaved draft text' });
  await box.click();
  await expect(field(third)).toHaveValue('Unsaved draft text');
  await page.keyboard.press('Escape');
  const file = page.waitForEvent('download');
  await third.getByRole('button', { name: 'Download PDF', exact: true }).click();
  expect(await pdfText(await file)).toContain('Unsaved draft text');
});

test('J: edits on several pages export once each, in place', async ({ page }) => {
  const { tool } = await open(page, 'facture-serif-flag');
  for (const n of [1, 2, 3]) {
    await page.getByLabel('Go to page', { exact: true }).fill(String(n));
    const surface = tool.getByRole('application', { name: `Page ${n} editing surface` });
    await surface.locator('rect[data-text-run]').first().click();
    await expect(field(tool)).toHaveValue('Facture');
    await field(tool).fill(`Facture P${n}`);
    await clickOutside(surface);
    await expect(editTextButton(tool)).toHaveAttribute('aria-pressed', 'true');
  }
  const file = page.waitForEvent('download');
  await tool.getByRole('button', { name: 'Download PDF', exact: true }).click();
  const download = await file;
  for (const n of [1, 2, 3]) {
    const text = await pdfText(download, n);
    expect(text.replace(/\s+/g, ' '), `page ${n}`).toContain(`Facture P${n}`);
    expect(text.match(/Facture/g), `page ${n}`).toHaveLength(1);
  }
});
