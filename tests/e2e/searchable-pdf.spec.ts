import { expect, test } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';

// Smoke test only: the OCR engine itself is covered by ocr.spec.ts (it needs the language data
// download, which some antivirus tools block in Chrome), so this checks the page and file intake.
test('/searchable-pdf opens the workspace and accepts a PDF', async ({ page }) => {
  await page.goto('/searchable-pdf');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const tool = page.getByRole('region', { name: 'Make PDF Searchable tool' });
  const doc = await PDFDocument.create();
  doc.addPage([595, 842]);
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'scan.pdf', mimeType: 'application/pdf', buffer: Buffer.from(await doc.save()) });
  // The OCR workspace and pdf.js load on the first file: allow more than the 5 s default.
  await expect(tool.getByText('scan.pdf').filter({ visible: true }).first()).toBeVisible({ timeout: 30_000 });
});
