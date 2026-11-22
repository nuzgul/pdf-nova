import { expect, test } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';

// Smoke test only: the OCR engine itself is covered by ocr.spec.ts (it needs the language data
// download, which some antivirus tools block in Chrome), so this checks the page and file intake.
test('/searchable-pdf opens the workspace and accepts a PDF', async ({ page }) => {
  await page.goto('/searchable-pdf');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const doc = await PDFDocument.create();
  doc.addPage([595, 842]);
  const buffer = Buffer.from(await doc.save());
  await page
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'scan.pdf', mimeType: 'application/pdf', buffer });
  await expect(page.getByText('scan.pdf').first()).toBeVisible();
});
