import { PDFDocument, StandardFonts } from 'pdf-lib';
import { expect, test, type Page } from '@playwright/test';

// Overlays obey Back (hooks/useDialogHistory.ts): Back closes the open drawer / tool finder and stays on the page;
// with an edited document the unsaved-changes guard lets that Back through and still protects the next one.

async function backInPage(page: Page) {
  await page.evaluate(() => history.back());
}

test.describe('phone width', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test('Back closes the menu drawer and stays on the page; the page behind does not scroll', async ({
    page,
  }) => {
    await page.goto('/tools');
    await page.goto('/');
    const drawer = page.getByRole('dialog', { name: 'Site navigation' });
    await page.getByRole('button', { name: 'Open menu' }).first().click();
    await expect(drawer).toBeVisible();
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe('hidden');
    await backInPage(page);
    await expect(drawer).toBeHidden();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).not.toBe('hidden');
  });
});

test('Back closes the tool finder and stays on the page', async ({ page }) => {
  // The finder dialog is the search of narrow screens; wide ones type in the top bar's field.
  await page.setViewportSize({ width: 700, height: 900 });
  await page.goto('/');
  await page.goto('/tools');
  const finder = page.getByRole('dialog', { name: 'Find a tool' });
  await page.keyboard.press('Control+k');
  await expect(finder).toBeVisible();
  await backInPage(page);
  await expect(finder).toBeHidden();
  await expect(page).toHaveURL(/\/tools$/);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('edited document: Back closes the finder without the unsaved-changes question; the next Back is still protected', async ({
  page,
}) => {
  // In-app navigation, as a visitor would arrive, so Back stays inside the app where the guard can catch it.
  await page.goto('/tools');
  const sidebar = page.getByRole('complementary', { name: 'Workspace', exact: true });
  await sidebar.getByRole('link', { name: 'PDF Editor', exact: true }).click();
  const doc = await PDFDocument.create();
  doc.addPage([595, 842]).drawText('Original page 1', {
    x: 60,
    y: 750,
    size: 18,
    font: await doc.embedFont(StandardFonts.Helvetica),
  });
  await page
    .getByRole('region', { name: 'PDF Editor tool' })
    .locator('input[type=file]')
    .first()
    .setInputFiles({
      name: 'overlay.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from(await doc.save()),
    });
  await expect(page.getByRole('application')).toBeVisible({ timeout: 20000 });
  await page.getByRole('button', { name: 'Add Text', exact: true }).click();
  await page.getByRole('application').click({ position: { x: 100, y: 180 } });
  await page.getByLabel('Text', { exact: true }).fill('KEEP ME');
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-object-id]')).toHaveCount(1);

  const finder = page.getByRole('dialog', { name: 'Find a tool' });
  const unsaved = page.getByRole('dialog', { name: 'Unsaved changes' });
  // The finder dialog is the search of narrow screens; wide ones type in the top bar's field.
  await page.setViewportSize({ width: 700, height: 900 });
  await page.keyboard.press('Control+k');
  await expect(finder).toBeVisible();
  await backInPage(page);
  await expect(finder).toBeHidden();
  await expect(unsaved).toBeHidden();
  await expect(page).toHaveURL(/pdf-editor/);
  await expect(page.locator('[data-object-id]')).toHaveCount(1);

  await backInPage(page);
  await expect(unsaved).toBeVisible();
  await page.getByRole('button', { name: 'Cancel', exact: true }).click();
  await expect(page).toHaveURL(/pdf-editor/);
  await expect(page.locator('[data-object-id]')).toHaveCount(1);

  // Picking a tool in the finder asks first; Cancel keeps the finder open with its search, and Back still closes
  // it on this page (its history entry was not given away before the answer).
  await page.keyboard.press('Control+k');
  const search = finder.getByRole('combobox', { name: 'Search tools' });
  await search.fill('compress');
  await finder.getByRole('listbox', { name: 'Tools' }).getByRole('option').first().click();
  await expect(unsaved).toBeVisible();
  await unsaved.getByRole('button', { name: 'Cancel', exact: true }).click();
  await expect(finder).toBeVisible();
  await expect(search).toHaveValue('compress');
  await backInPage(page);
  await expect(finder).toBeHidden();
  await expect(page).toHaveURL(/pdf-editor/);
  await expect(page.locator('[data-object-id]')).toHaveCount(1);
});
