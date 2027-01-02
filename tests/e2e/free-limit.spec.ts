import { PDFDocument, StandardFonts } from 'pdf-lib';
import { expect, test } from '@playwright/test';

/**
 * Free plan: 3 Edit PDF downloads of new edits a day (plans.ts dailyEditExports). The default e2e server turns the
 * limit off (FREE_DAILY_LIMITS=off in playwright.config.ts), so this spec runs only against a server started with
 * the limit on:  FREE_DAILY_LIMITS=on PORT=3131 npx playwright test free-limit --project=desktop
 */
test.skip(process.env.FREE_DAILY_LIMITS !== 'on', 'needs a server with the free daily limit on');

test('a guest downloads 3 new edits, the 4th opens the plans dialog and the edit stays saved', async ({
  page,
}) => {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  doc.addPage([595, 842]).drawText('Original page', { x: 60, y: 750, font, size: 18 });
  await page.goto('/edit-pdf');
  await page
    .getByRole('region', { name: /tool$/ })
    .locator('input[type=file]')
    .first()
    .setInputFiles({ name: 'limit.pdf', mimeType: 'application/pdf', buffer: Buffer.from(await doc.save()) });
  await expect(page.getByRole('application')).toBeVisible({ timeout: 20000 });
  await expect(page.getByText('3 of 3 free downloads left today.')).toBeVisible();

  const field = page.getByLabel('Text', { exact: true });
  const download = page.getByRole('button', { name: 'Download PDF', exact: true });
  for (let i = 0; i < 4; i++) {
    await page.getByRole('button', { name: 'Add Text', exact: true }).click();
    await page.getByRole('application').click({ position: { x: 100, y: 160 + i * 60 } });
    await field.fill(`Line ${i + 1}`);
    await page.keyboard.press('Escape');
    if (i < 3) {
      const file = page.waitForEvent('download');
      await download.click();
      await file;
      await expect(page.getByText(`${2 - i} of 3 free downloads left today.`)).toBeVisible();
    } else {
      await download.click();
      const dialog = page.getByRole('dialog', { name: /used today’s 3 free downloads/ });
      await expect(dialog).toBeVisible();
      await expect(dialog.getByRole('link', { name: /7-day pass/ })).toHaveAttribute(
        'href',
        /\/pricing\?buy=pass-7day&tool=edit-pdf$/,
      );
      await dialog.getByRole('button', { name: 'Not now' }).click();
      // The edit is saved on the device, not lost: the status says saved, not unsaved.
      await expect(page.getByText('All changes saved on this device')).toBeVisible();
    }
  }
  // Downloading an already downloaded edit again does not use an allowance; a new one is still refused.
  await download.click();
  await expect(page.getByRole('dialog', { name: /used today’s 3 free downloads/ })).toBeVisible();
});
