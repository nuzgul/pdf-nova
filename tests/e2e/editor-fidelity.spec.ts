import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { loadFixture } from '../fixtures/edit-text/make-fixtures';
import { diffOutside, inspectPdf, renderPage, type Box } from '../support/pdf-inspect';

/**
 * The owner's P0 (2026-11-03): editing one field must change nothing else on the page. The invoice fixture has a
 * raised "°" inside its header block, "Tel" placed apart from ": +216…", and a logo.
 */
test('editing 0198 to 0199 changes only that digit in the saved PDF', async ({ page }) => {
  const fixture = await loadFixture('invoice-local');
  await page.goto('/edit-pdf');
  const tool = page.getByRole('region', { name: 'Edit PDF Text tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'invoice.pdf', mimeType: 'application/pdf', buffer: Buffer.from(fixture.bytes) });
  const surface = tool.getByRole('application', { name: 'Page 1 editing surface' });
  await expect(surface.locator('rect[data-text-run]').first()).toBeVisible({ timeout: 20_000 });
  await tool.getByRole('button', { name: 'Edit Text', exact: true }).click();
  const box = (await surface.boundingBox())!;
  const z = box.width / 595;
  // The header block: "N° Facture: 0198" at baseline 82 (842 − 760).
  await surface.click({ position: { x: 420 * z, y: 78 * z } });
  const field = tool.getByLabel('Text', { exact: true });
  await expect(field).toHaveValue('N Facture: 0198 DATE : 12 Mars 2026');
  await field.fill('N Facture: 0199 DATE : 12 Mars 2026');
  await surface.click({ position: { x: 8, y: 8 } });
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: 'Download PDF', exact: true }).click(),
  ]);
  const out = new Uint8Array(await readFile((await download.path())!));

  // Rendered at 2×: nothing outside the digit's own box changed (the DATE line, "°", Tel and the logo included).
  const [before, after] = [await renderPage(fixture.bytes, 1, 2), await renderPage(out, 1, 2)];
  const items = await inspectPdf(fixture.bytes, 1);
  const number = items.find((i) => i.str.includes('0198'))!;
  const end = number.origin[0] + number.width;
  const digit: Box = [(end - 9) * 2, (842 - number.origin[1] - 12) * 2, 12 * 2, 16 * 2];
  expect(diffOutside(before, after, digit)).toBe(0);
  // The line still reads as one piece of text, with its "°" kept.
  const saved = await inspectPdf(out, 1);
  expect(saved.some((i) => i.str.includes('Facture: 0199'))).toBe(true);
  expect(saved.some((i) => i.str.includes('°'))).toBe(true);
});

/**
 * The owner's CV (2026-11-03): a bold "Location:" next to a regular "Tunisia" on one line. Editing the value keeps
 * it regular, while typing and in the saved PDF, and the label stays bold.
 */
test('editing a regular value next to a bold label keeps each weight', async ({ page }) => {
  const fixture = await loadFixture('cv-mixed-weight');
  await page.goto('/edit-pdf');
  const tool = page.getByRole('region', { name: 'Edit PDF Text tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'cv.pdf', mimeType: 'application/pdf', buffer: Buffer.from(fixture.bytes) });
  const surface = tool.getByRole('application', { name: 'Page 1 editing surface' });
  await expect(surface.locator('rect[data-text-run]').first()).toBeVisible({ timeout: 20_000 });
  await tool.getByRole('button', { name: 'Edit Text', exact: true }).click();
  const box = (await surface.boundingBox())!;
  const z = box.width / 595;
  // "Tunisia" at baseline 142 (842 − 700).
  await surface.click({ position: { x: 130 * z, y: 138 * z } });
  const field = tool.getByLabel('Text', { exact: true });
  await expect(field).toHaveValue(/^Location: Tunisia/);
  await field.fill((await field.inputValue()).replace('Tunisia', 'France'));
  // While typing, the page shows the rewritten value in its own (regular) weight; the box's own text is invisible.
  const value = surface.locator('tspan', { hasText: 'France' });
  await expect(value).toHaveAttribute('font-weight', '400');
  await expect(field).toHaveCSS('color', 'rgba(0, 0, 0, 0)');
  await surface.click({ position: { x: 8, y: 8 } });
  await expect(value).toHaveAttribute('font-weight', '400');
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: 'Download PDF', exact: true }).click(),
  ]);
  const out = new Uint8Array(await readFile((await download.path())!));
  const saved = (await inspectPdf(out, 1)).filter((i) => Math.abs(i.origin[1] - 700) < 1);
  expect(saved.find((i) => i.str.startsWith('Location'))?.rawFontName).toMatch(/Bold/);
  expect(saved.find((i) => i.str.includes('France'))?.rawFontName).not.toMatch(/Bold/);
  // Nothing outside the value's own span changed (the label and the Availability line included).
  const [before, after] = [await renderPage(fixture.bytes, 1, 2), await renderPage(out, 1, 2)];
  const was = (await inspectPdf(fixture.bytes, 1)).find((i) => i.str.includes('Tunisia'))!;
  const span: Box = [(was.origin[0] - 1) * 2, (842 - 700 - 11) * 2, (was.width + 4) * 2, 15 * 2];
  expect(diffOutside(before, after, span)).toBe(0);
});
