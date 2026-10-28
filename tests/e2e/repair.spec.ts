import { readFile } from 'node:fs/promises';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { expect, test } from '@playwright/test';

async function damaged(): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 1; i <= 3; i++)
    doc.addPage([400, 300]).drawText(`Chapter ${i}`, { x: 40, y: 200, size: 20, font });
  const pdf = Buffer.from(await doc.save({ useObjectStreams: false })).toString('latin1');
  // Junk inserted after the header (every offset is now wrong) and the end cut off.
  const broken = pdf.replace('%PDF-1.7\n', '%PDF-1.7\n%% some junk from a bad transfer %%\n');
  return Buffer.from(broken.slice(0, broken.length - 40), 'latin1');
}

test('Repair PDF rebuilds a damaged file and reports what it fixed', async ({ page }) => {
  await page.goto('/repair-pdf');
  const tool = page.getByRole('region', { name: 'Repair PDF tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'broken.pdf', mimeType: 'application/pdf', buffer: await damaged() });
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: 'Repair PDF' }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('broken_repaired.pdf');
  const bytes = await readFile((await download.path())!);

  // Strict parsers read it again: pdf-lib (no leniency) and pdf.js with stopAtErrors.
  expect((await PDFDocument.load(bytes, { throwOnInvalidObject: true })).getPageCount()).toBe(3);
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await pdfjs.getDocument({ data: new Uint8Array(bytes), stopAtErrors: true }).promise;
  const texts: string[] = [];
  for (let i = 1; i <= doc.numPages; i++)
    texts.push(
      (await (await doc.getPage(i)).getTextContent()).items.map((it) => ('str' in it ? it.str : '')).join(''),
    );
  await doc.loadingTask.destroy();
  expect(texts).toEqual(['Chapter 1', 'Chapter 2', 'Chapter 3']);

  const problems = tool.getByRole('list', { name: 'Problems found' });
  await expect(problems).toContainText('cut off');
  await expect(tool.getByRole('list', { name: 'Repairs made' })).toContainText('new cross-reference table');
  await expect(tool.getByText('3 pages recovered')).toBeVisible();
});

test('Repair PDF says clearly when nothing can be recovered', async ({ page }) => {
  await page.goto('/repair-pdf');
  const tool = page.getByRole('region', { name: 'Repair PDF tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({
      name: 'junk.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('%PDF-1.7\nnot a real pdf'),
    });
  await tool.getByRole('button', { name: 'Repair PDF' }).click();
  await expect(tool.getByRole('alert')).toContainText('No pages could be recovered');
});
