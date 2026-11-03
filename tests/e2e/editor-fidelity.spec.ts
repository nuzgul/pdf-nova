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
