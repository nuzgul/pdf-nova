import { PDFDocument, StandardFonts } from 'pdf-lib';
import { expect, test, type Page } from '@playwright/test';

/** Owner requests 2026-12-07: a clicked text box starts small and widens, and its style carries to the next one. */

async function open(page: Page) {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  doc.addPage([595, 842]).drawText('Original page 1', { x: 60, y: 750, font, size: 18 });
  await page.goto('/pdf-editor');
  await page
    .getByRole('region', { name: 'PDF Editor tool' })
    .locator('input[type=file]')
    .first()
    .setInputFiles({
      name: 'defaults.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from(await doc.save()),
    });
  await expect(page.getByRole('application')).toBeVisible({ timeout: 20000 });
}

test('a new text box starts small, widens as typed, and the next box keeps the style', async ({ page }) => {
  await open(page);
  const inspector = page.getByRole('complementary', { name: 'Inspector' });
  const field = page.getByLabel('Text', { exact: true });
  await page.getByRole('button', { name: 'Add Text', exact: true }).click();
  await page.getByRole('application').click({ position: { x: 100, y: 180 } });
  const empty = (await field.boundingBox())!.width;
  expect(empty).toBeLessThan(60);
  await field.fill('A much longer line of text');
  await expect.poll(async () => (await field.boundingBox())!.width).toBeGreaterThan(empty * 4);

  // Size comes first in the typography section, then weight, then the font family.
  const size = inspector.getByLabel('Size', { exact: true });
  const order = await inspector.evaluate((root) => {
    const text = root.textContent ?? '';
    return ['Size', 'Weight', 'Font Library', 'Text content'].map((label) => text.indexOf(label));
  });
  expect(order.every((at) => at >= 0)).toBe(true);
  expect(order).toEqual([...order].sort((a, b) => a - b));

  await size.fill('22');
  await size.press('Enter');
  await page.getByRole('button', { name: 'Bold', exact: true }).click();
  await page.keyboard.press('Escape');
  // Zoomed in, where a box sized to its text used to wrap its last letters onto a hidden line.
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Zoom in' }).click();

  await page.getByRole('button', { name: 'Add Text', exact: true }).click();
  await page.getByRole('application').click({ position: { x: 100, y: 400 } });
  await expect(inspector.getByLabel('Size', { exact: true })).toHaveValue('22');
  // Typed in at the remembered bold 22 pt, the box widens and never wraps or scrolls its text out of sight.
  await field.fill('hghghghgh;,;,;;hghgh wide bold line');
  await expect
    .poll(() =>
      field.evaluate(
        (e) =>
          e.scrollHeight <= e.clientHeight + 1 && e.scrollWidth <= e.clientWidth + 1 && e.scrollTop === 0,
      ),
    )
    .toBe(true);
  // Typography comes before the box's position and size.
  const sections = await inspector.evaluate((root) => {
    const text = root.textContent ?? '';
    return [text.indexOf('Typography'), text.indexOf('Transform')];
  });
  expect(sections[0]).toBeGreaterThanOrEqual(0);
  expect(sections[0]).toBeLessThan(sections[1]);
  await expect(page.getByRole('button', { name: 'Bold', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});
