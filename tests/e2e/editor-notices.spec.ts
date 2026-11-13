import { expect, test } from '@playwright/test';
import { PDFDocument, PDFName, StandardFonts } from 'pdf-lib';

/**
 * Honest notices of Edit PDF (owner master prompt 2026-11-10): a digitally signed PDF says that saving invalidates
 * its signature, and a page that is a picture with no words in it (read on the device, see editor-scan.spec.ts for
 * a real scan) says so instead of doing nothing.
 */
async function signedPdf() {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  doc.addPage([595, 842]).drawText('Signed agreement 2026', { x: 60, y: 760, size: 14, font });
  doc.context.register(doc.context.obj({ Type: 'Sig', Filter: 'Adobe.PPKLite', ByteRange: [0, 10, 20, 30] }));
  return doc.save({ useObjectStreams: false });
}

async function scannedPdf() {
  const doc = await PDFDocument.create();
  const page = doc.addPage([595, 842]);
  const pixels = Uint8Array.from({ length: 32 * 8 }, (_, i) => 90 + (i % 32) * 4);
  const image = doc.context.register(
    doc.context.flateStream(pixels, {
      Type: 'XObject',
      Subtype: 'Image',
      Width: 32,
      Height: 8,
      ColorSpace: 'DeviceGray',
      BitsPerComponent: 8,
    }),
  );
  page.node.set(PDFName.of('Resources'), doc.context.obj({ XObject: { Im1: image } }));
  page.node.set(
    PDFName.of('Contents'),
    doc.context.register(doc.context.flateStream('q 500 0 0 700 40 60 cm /Im1 Do Q')),
  );
  return doc.save();
}

async function open(page: import('@playwright/test').Page, name: string, bytes: Uint8Array) {
  await page.goto('/edit-pdf');
  const tool = page.getByRole('region', { name: 'Edit PDF Text tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name, mimeType: 'application/pdf', buffer: Buffer.from(bytes) });
  await expect(tool.getByRole('application', { name: 'Page 1 editing surface' })).toBeVisible({
    timeout: 20_000,
  });
  return tool;
}

test('a signed PDF says that saving invalidates its signature', async ({ page }) => {
  const tool = await open(page, 'signed.pdf', await signedPdf());
  await expect(tool.getByRole('note').filter({ hasText: 'This PDF is digitally signed.' })).toBeVisible({
    timeout: 20_000,
  });
});

test('a page that is a picture without words says no text could be read in it', async ({ page }) => {
  test.setTimeout(180_000);
  const tool = await open(page, 'scan.pdf', await scannedPdf());
  await tool.getByRole('button', { name: 'Edit Text', exact: true }).click();
  await expect(
    tool.getByText('This page is a picture and no text could be read in it.', { exact: false }),
  ).toBeVisible({ timeout: 120_000 });
});
