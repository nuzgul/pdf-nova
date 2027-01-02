import { expect, test } from '@playwright/test';
import { heading, onScreen, TEXT } from './heading-fixture';

/**
 * The cursor of a text typed in its own lines, on a phone: a tap in the open heading goes to the letter under the
 * finger (the browser handles the tap itself, to keep the keyboard up; the cursor is put right on the click).
 */
test('a tap beside the "O" of line one puts the cursor there, on a phone', async ({ page }) => {
  test.setTimeout(180_000);
  const sheet = await heading();
  await page.goto('/edit-pdf');
  const tool = page.getByRole('region', { name: 'Edit PDF Text tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'page.pdf', mimeType: 'application/pdf', buffer: sheet.buffer });
  const surface = tool.getByRole('application', { name: 'Page 1 editing surface' });
  await expect(surface.locator('rect[data-text-run]')).toHaveCount(1, { timeout: 60_000 });
  const box = surface.locator('xpath=..').locator('textarea');
  const tap = async (x: number, y: number) => page.touchscreen.tap(...(await onScreen(surface, x, y)));
  const selection = () => box.evaluate((el: HTMLTextAreaElement) => [el.selectionStart, el.selectionEnd]);

  // The first tap opens the heading (on line two), the second is inside the open box, on line one.
  await tap(sheet.x(1, 20) + 1, sheet.y(1));
  await expect(box).toBeFocused();
  await expect(box).toHaveValue(TEXT);
  await tap(sheet.x(0, 7) + 1.5, sheet.y(0));
  await expect.poll(selection).toEqual([7, 7]);
  await expect(surface.locator('[data-typing-caret]')).toHaveAttribute('data-caret-line', '0');
  await page.keyboard.type('O');
  await expect(box).toHaveValue("Avis d'OOpéré d'achat de Titres en Bourse");
  await expect(surface.locator('[data-typing-caret]')).toHaveAttribute('data-caret-line', '0');
  // And on line two.
  await tap(sheet.x(1, 8) + 1, sheet.y(1));
  await expect.poll(selection).toEqual([22, 22]);
  await expect(surface.locator('[data-typing-caret]')).toHaveAttribute('data-caret-line', '1');
});
