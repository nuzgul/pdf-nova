import { readFile } from 'node:fs/promises';
import { Document, Packer, Paragraph, TextRun } from 'docx';
import { PDFDocument } from 'pdf-lib';
import { expect, test } from '@playwright/test';

// Word → PDF runs on the server. It needs a conversion provider: Gotenberg (GOTENBERG_URL) or
// LibreOffice (LIBREOFFICE_PATH). Set it for both `npm run build` and the test run.
test.skip(
  !process.env.LIBREOFFICE_PATH && !process.env.GOTENBERG_URL,
  'Word to PDF needs GOTENBERG_URL or LIBREOFFICE_PATH',
);
test.describe.configure({ timeout: 120_000 });

async function docxFile(): Promise<Buffer> {
  const doc = new Document({
    sections: [
      {
        children: [
          new Paragraph({ children: [new TextRun({ text: 'Service Agreement', bold: true, size: 40 })] }),
          new Paragraph('This agreement starts on the first day of the month.'),
          new Paragraph({ pageBreakBefore: true, children: [new TextRun('Signatures')] }),
        ],
      },
    ],
  });
  return Buffer.from(await (await Packer.toBlob(doc)).arrayBuffer());
}

test('Word to PDF converts a DOCX into a PDF with the same text and pages', async ({ page }) => {
  await page.goto('/word-to-pdf');
  const tool = page.getByRole('region', { name: 'Word to PDF tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({
      name: 'agreement.docx',
      mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      buffer: await docxFile(),
    });
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: /Convert & Download/ }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('agreement.pdf');
  const bytes = await readFile((await download.path())!);
  expect((await PDFDocument.load(bytes)).getPageCount()).toBe(2);

  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await pdfjs.getDocument({ data: new Uint8Array(bytes) }).promise;
  const text = (await (await doc.getPage(1)).getTextContent()).items
    .map((it) => ('str' in it ? it.str : ''))
    .join(' ');
  await doc.loadingTask.destroy();
  expect(text).toContain('Service Agreement');
  expect(text).toContain('first day of the month');
  await expect(tool.getByText('Your file is ready')).toBeVisible();
});

test('Word to PDF rejects a file that is not really a Word document', async ({ page }) => {
  await page.goto('/word-to-pdf');
  const tool = page.getByRole('region', { name: 'Word to PDF tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({
      name: 'fake.docx',
      mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      buffer: Buffer.from('<script>alert(1)</script> not a docx'),
    });
  await tool.getByRole('button', { name: /Convert & Download/ }).click();
  await expect(tool.getByRole('alert')).toBeVisible();
});
