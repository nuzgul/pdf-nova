import { readFile } from 'node:fs/promises';
import path from 'node:path';
import {
  concatTransformationMatrix,
  drawObject,
  PDFDocument,
  PDFName,
  popGraphicsState,
  pushGraphicsState,
} from 'pdf-lib';
import { expect, test } from '@playwright/test';

test.describe.configure({ timeout: 120_000 });

/**
 * Scanners often store pages as JPEG 2000 (JPX) images; pdf.js decodes those
 * with a WASM module that must be served by the site. A PDF whose only content
 * is a JPX image must render (and so OCR) correctly.
 */
async function jpxScanPdf(): Promise<Buffer> {
  const jp2 = await readFile(path.resolve('tests/e2e/assets/scan.jp2'));
  const doc = await PDFDocument.create();
  const page = doc.addPage([600, 200]);
  const image = doc.context.register(
    doc.context.stream(jp2, {
      Type: 'XObject',
      Subtype: 'Image',
      Width: 1200,
      Height: 400,
      Filter: PDFName.of('JPXDecode'),
    }),
  );
  const name = page.node.newXObject('Scan', image);
  page.pushOperators(
    pushGraphicsState(),
    concatTransformationMatrix(600, 0, 0, 200, 0, 0),
    drawObject(name),
    popGraphicsState(),
  );
  return Buffer.from(await doc.save());
}

test('JPEG 2000 scans render, so OCR can read them', async ({ page }) => {
  await page.goto('/ocr-pdf');
  const tool = page.getByRole('region', { name: 'OCR PDF tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'jpx-scan.pdf', mimeType: 'application/pdf', buffer: await jpxScanPdf() });
  const [download] = await Promise.all([
    page.waitForEvent('download', { timeout: 100_000 }),
    tool.getByRole('button', { name: /^Run OCR/ }).click(),
  ]);
  expect((await readFile((await download.path())!)).length).toBeGreaterThan(0);
  const text = await tool.getByLabel('Recognised text').inputValue();
  expect(text).toContain('Scanned invoice');
  expect(text).toContain('Total due today');
});
