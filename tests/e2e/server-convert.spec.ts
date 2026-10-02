import { readFile } from 'node:fs/promises';
import { PDFDocument, PDFName, PDFRawStream, decodePDFRawStream } from 'pdf-lib';
import { expect, test, type Page } from '@playwright/test';
import { writePptx } from '../../src/lib/convert/pptx';
import { writeXlsx } from '../../src/lib/convert/xlsx';
import { makePdf } from './fixtures';

// Excel/PowerPoint/HTML → PDF and PDF → PDF/A run on the server. Set the same provider variables
// for `npm run build` and the test run (or point PORT at a deployed stack, see docs/DEPLOY.md):
// GOTENBERG_URL covers every case here; LIBREOFFICE_PATH covers the Office formats only.
const gotenberg = Boolean(process.env.GOTENBERG_URL?.trim());
const office = gotenberg || Boolean(process.env.LIBREOFFICE_PATH?.trim());
const proVisitors = ['pro', 'enterprise'].includes(process.env.ANONYMOUS_PLAN?.trim() ?? 'free');
test.describe.configure({ timeout: 120_000 });

async function convert(page: Page, slug: string, tool: string, file: Parameters<Page['setInputFiles']>[1]) {
  await page.goto(`/${slug}`);
  const region = page.getByRole('region', { name: `${tool} tool` });
  await region.locator('input[type="file"]').first().setInputFiles(file);
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    region.getByRole('button', { name: /Convert & Download/ }).click(),
  ]);
  await expect(region.getByText('Your file is ready')).toBeVisible();
  return { name: download.suggestedFilename(), bytes: await readFile((await download.path())!) };
}

async function pdfText(bytes: Buffer): Promise<string[]> {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await pdfjs.getDocument({ data: new Uint8Array(bytes) }).promise;
  const pages: string[] = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const items = (await (await doc.getPage(i)).getTextContent()).items;
    pages.push(items.map((it) => ('str' in it ? it.str : '')).join(' '));
  }
  await doc.loadingTask.destroy();
  return pages;
}

test('Excel to PDF converts a workbook with its cell values', async ({ page }) => {
  test.skip(!office, 'Excel to PDF needs GOTENBERG_URL or LIBREOFFICE_PATH');
  const xlsx = writeXlsx([
    {
      name: 'Budget',
      rows: [
        ['Item', 'Amount'],
        ['Office rent', { value: 1250.5, format: 'decimal' }],
        ['Printer paper', { value: 42, format: 'integer' }],
      ],
      boldRows: [0],
    },
  ]);
  const out = await convert(page, 'excel-to-pdf', 'Excel to PDF', {
    name: 'budget.xlsx',
    mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    buffer: Buffer.from(xlsx),
  });
  expect(out.name).toBe('budget.pdf');
  const [text] = await pdfText(out.bytes);
  expect(text).toContain('Office rent');
  expect(text).toContain('Printer paper');
  expect(text).toMatch(/1,?250\.50/);
});

test('PowerPoint to PDF gives one page per slide', async ({ page }) => {
  test.skip(!office, 'PowerPoint to PDF needs GOTENBERG_URL or LIBREOFFICE_PATH');
  const slide = (title: string) => ({
    background: { color: 'FFFFFF' },
    texts: [{ x: 60, y: 60, width: 600, height: 80, lines: [[{ text: title, size: 32, bold: true }]] }],
  });
  const pptx = writePptx({
    width: 720,
    height: 405,
    slides: [slide('Quarterly review'), slide('Next steps')],
  });
  const out = await convert(page, 'powerpoint-to-pdf', 'PowerPoint to PDF', {
    name: 'review.pptx',
    mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    buffer: Buffer.from(pptx),
  });
  expect(out.name).toBe('review.pdf');
  const pages = await pdfText(out.bytes);
  expect(pages).toHaveLength(2);
  expect(pages[0]).toContain('Quarterly review');
  expect(pages[1]).toContain('Next steps');
});

test('HTML to PDF renders the page without scripts, remote requests or local files', async ({ page }) => {
  test.skip(!gotenberg, 'HTML to PDF needs GOTENBERG_URL');
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>Notice</title>
    <link rel="stylesheet" href="http://127.0.0.1:9/style.css"></head>
    <body><h1>Opening hours</h1><p>Monday to Friday, nine to five.</p>
    <p id="status">static</p>
    <script>document.getElementById('status').textContent = 'script ran';</script>
    <img src="http://127.0.0.1:9/pixel.png" alt="">
    <iframe src="file:///etc/passwd"></iframe></body></html>`;
  const out = await convert(page, 'html-to-pdf', 'HTML to PDF', {
    name: 'notice.html',
    mimeType: 'text/html',
    buffer: Buffer.from(html),
  });
  expect(out.name).toBe('notice.pdf');
  const text = (await pdfText(out.bytes)).join(' ');
  expect(text).toContain('Opening hours');
  expect(text).toContain('Monday to Friday');
  expect(text).toContain('static');
  expect(text).not.toContain('script ran');
  expect(text).not.toContain('root:');
});

test('PDF to PDF/A writes PDF/A-2b identification and an output intent', async ({ page }) => {
  test.skip(!gotenberg, 'PDF to PDF/A needs GOTENBERG_URL');
  test.skip(!proVisitors, 'PDF to PDF/A is a Pro tool; set ANONYMOUS_PLAN=pro to test it without accounts');
  const out = await convert(page, 'pdf-to-pdfa', 'PDF to PDF/A', {
    name: 'report.pdf',
    mimeType: 'application/pdf',
    buffer: await makePdf(2, 'Archive'),
  });
  expect(out.name).toBe('report_pdfa.pdf');
  const doc = await PDFDocument.load(out.bytes);
  expect(doc.getPageCount()).toBe(2);
  expect(doc.catalog.lookup(PDFName.of('OutputIntents'))).toBeTruthy();
  const metadata = doc.catalog.lookup(PDFName.of('Metadata'));
  expect(metadata).toBeInstanceOf(PDFRawStream);
  const stream = metadata as PDFRawStream;
  const xmp = Buffer.from(
    stream.dict.lookup(PDFName.of('Filter')) ? decodePDFRawStream(stream).decode() : stream.contents,
  ).toString('utf8');
  expect(xmp).toMatch(/pdfaid:part(>|="|=')2/);
  expect(xmp).toMatch(/pdfaid:conformance(>|="|=')B/);
  expect((await pdfText(out.bytes))[1]).toContain('Archive 2');
});
