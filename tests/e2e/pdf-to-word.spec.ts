import { readFile } from 'node:fs/promises';
import { strFromU8, unzipSync } from 'fflate';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { expect, test, type Page } from '@playwright/test';

test.describe.configure({ timeout: 90_000 });

/** A small opaque PNG drawn in the browser (a "photo" to embed in the PDF). */
async function pngImage(page: Page): Promise<Buffer> {
  const b64 = await page.evaluate(() => {
    const c = document.createElement('canvas');
    c.width = 240;
    c.height = 160;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(0, 0, 240, 160);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(40, 40, 160, 80);
    return c.toDataURL('image/png').split(',')[1];
  });
  return Buffer.from(b64, 'base64');
}

async function samplePdf(png: Buffer): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const image = await doc.embedPng(png);

  const p1 = doc.addPage([595, 842]);
  p1.drawText('Quarterly Report', { x: 72, y: 760, size: 24, font: bold });
  const para = [
    'Revenue grew steadily across every region this quarter, driven by strong',
    'demand for the new product line and better retention among existing cus-',
    'tomers who renewed their annual plans.',
  ];
  para.forEach((line, i) => p1.drawText(line, { x: 72, y: 720 - i * 14, size: 11, font: regular }));
  p1.drawText('Highlights', { x: 72, y: 660, size: 16, font: bold });
  ['• Faster onboarding for new teams', '• Lower support volume'].forEach((line, i) =>
    p1.drawText(line, { x: 80, y: 636 - i * 16, size: 11, font: regular }),
  );
  p1.drawImage(image, { x: 72, y: 420, width: 180, height: 120 });
  p1.drawText('The chart above summarises the results.', { x: 72, y: 400, size: 11, font: regular });

  const p2 = doc.addPage([595, 842]);
  p2.drawText('Next steps are planned for the coming quarter.', { x: 72, y: 760, size: 11, font: regular });

  // Page 3: a "scan" — an image with no text layer.
  const p3 = doc.addPage([595, 842]);
  p3.drawImage(image, { x: 0, y: 0, width: 595, height: 842 });
  return Buffer.from(await doc.save());
}

function docxParts(bytes: Uint8Array) {
  const files = unzipSync(bytes);
  const xml = strFromU8(files['word/document.xml']);
  const media = Object.keys(files).filter((n) => n.startsWith('word/media/'));
  /** Paragraph texts in order. */
  const paragraphs = [...xml.matchAll(/<w:p[ >][\s\S]*?<\/w:p>/g)].map((m) => ({
    xml: m[0],
    text: [...m[0].matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>/g)].map((t) => t[1]).join(''),
  }));
  return { xml, media, paragraphs };
}

test('PDF to Word rebuilds headings, paragraphs, lists and images as an editable DOCX', async ({ page }) => {
  await page.goto('/pdf-to-word');
  const pdf = await samplePdf(await pngImage(page));
  const tool = page.getByRole('region', { name: 'PDF to Word tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'report.pdf', mimeType: 'application/pdf', buffer: pdf });

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: /^Convert 3 pages to Word/ }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('report.docx');
  const bytes = new Uint8Array(await readFile((await download.path())!));
  expect(strFromU8(bytes.subarray(0, 2))).toBe('PK');
  const { paragraphs, media } = docxParts(bytes);

  const heading = paragraphs.find((p) => p.text === 'Quarterly Report');
  expect(heading?.xml).toContain('w:val="Heading1"');
  expect(heading?.xml).toContain('<w:b/>');
  expect(paragraphs.find((p) => p.text === 'Highlights')?.xml).toMatch(/w:val="Heading[12]"/);

  // Three PDF lines become one paragraph; the hyphenated "cus- tomers" is rejoined.
  const body = paragraphs.find((p) => p.text.startsWith('Revenue grew'));
  expect(body?.text).toBe(
    'Revenue grew steadily across every region this quarter, driven by strong demand for the new product line and better retention among existing customers who renewed their annual plans.',
  );

  const bullets = paragraphs.filter((p) => p.xml.includes('<w:numPr>'));
  expect(bullets.map((b) => b.text)).toEqual(['Faster onboarding for new teams', 'Lower support volume']);

  // The embedded picture is extracted (not a page screenshot) and sits between the list and the caption.
  const texts = paragraphs.map((p) => (p.xml.includes('<w:drawing>') ? '[image]' : p.text));
  expect(texts.indexOf('[image]')).toBeGreaterThan(texts.indexOf('Lower support volume'));
  expect(texts.indexOf('[image]')).toBeLessThan(texts.indexOf('The chart above summarises the results.'));
  expect(media.length).toBeGreaterThanOrEqual(1);

  // Page 2 starts on a new page.
  expect(paragraphs.find((p) => p.text.startsWith('Next steps'))?.xml).toContain('<w:pageBreakBefore/>');

  // On-screen: the rebuilt structure and an honest note about the scanned page.
  await expect(tool.getByRole('list', { name: 'Rebuilt document structure' })).toContainText(
    'Quarterly Report',
  );
  await expect(tool.getByText(/Page 3 had no selectable text/)).toBeVisible();
});

test('PDF to Word converts only the chosen page range', async ({ page }) => {
  await page.goto('/pdf-to-word');
  const pdf = await samplePdf(await pngImage(page));
  const tool = page.getByRole('region', { name: 'PDF to Word tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'report.pdf', mimeType: 'application/pdf', buffer: pdf });
  await tool.getByRole('radio', { name: 'Custom range' }).check();
  await tool.getByLabel('Page range').fill('2');
  await tool.getByRole('checkbox', { name: /Include images/ }).uncheck();

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: /^Convert 1 page to Word/ }).click(),
  ]);
  const { paragraphs, media } = docxParts(new Uint8Array(await readFile((await download.path())!)));
  expect(paragraphs.map((p) => p.text).filter(Boolean)).toEqual([
    'Next steps are planned for the coming quarter.',
  ]);
  expect(media).toHaveLength(0);
});

test('PDF to Word explains that a scanned PDF needs OCR first', async ({ page }) => {
  await page.goto('/pdf-to-word');
  const png = await pngImage(page);
  const doc = await PDFDocument.create();
  doc.addPage([595, 842]).drawImage(await doc.embedPng(png), { x: 0, y: 0, width: 595, height: 842 });
  const tool = page.getByRole('region', { name: 'PDF to Word tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'scan.pdf', mimeType: 'application/pdf', buffer: Buffer.from(await doc.save()) });
  await tool.getByRole('button', { name: /^Convert 1 page to Word/ }).click();
  await expect(tool.getByRole('alert')).toContainText('Run OCR PDF first');
  await expect(tool.getByRole('link', { name: 'Go to OCR PDF' })).toBeVisible();
});
