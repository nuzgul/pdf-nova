import { readFile } from 'node:fs/promises';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { expect, test, type Page } from '@playwright/test';

test.describe.configure({ timeout: 180_000 });

const SAMPLES = {
  eng: {
    label: 'English',
    rtl: false,
    lines: ['The quick brown fox jumps over', 'the lazy dog near the river bank'],
  },
  fra: { label: 'French', rtl: false, lines: ['Le garçon français était très', 'content de sa fête à Noël'] },
  spa: { label: 'Spanish', rtl: false, lines: ['El niño comió piña por la', 'mañana con su familia'] },
  deu: { label: 'German', rtl: false, lines: ['Die Größe und Qualität für', 'übermorgen sind wichtig'] },
  ita: { label: 'Italian', rtl: false, lines: ['Perché la città è più bella', 'così durante la sera'] },
  ara: { label: 'Arabic', rtl: true, lines: ['مرحبا بكم في المكتبة', 'نحن نحب القراءة كل يوم'] },
} as const;

type Lang = keyof typeof SAMPLES;

/** Render lines of text into a PNG in the browser (a clean "scan"). */
async function scanImage(page: Page, lines: readonly string[], rtl: boolean): Promise<Buffer> {
  const b64 = await page.evaluate(
    ({ lines, rtl }) => {
      const c = document.createElement('canvas');
      c.width = 1654;
      c.height = 900;
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.fillStyle = '#111';
      ctx.font = '64px "DejaVu Sans"';
      ctx.direction = rtl ? 'rtl' : 'ltr';
      ctx.textAlign = rtl ? 'right' : 'left';
      lines.forEach((line, i) => ctx.fillText(line, rtl ? c.width - 120 : 120, 220 + i * 130));
      return c.toDataURL('image/png').split(',')[1];
    },
    { lines, rtl },
  );
  return Buffer.from(b64, 'base64');
}

async function pdfText(bytes: Uint8Array): Promise<string> {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await pdfjs.getDocument({ data: new Uint8Array(bytes) }).promise;
  let text = '';
  for (let i = 1; i <= doc.numPages; i++) {
    const content = await (await doc.getPage(i)).getTextContent();
    text += content.items.map((it) => ('str' in it ? it.str : '')).join(' ') + '\n';
  }
  await doc.loadingTask.destroy();
  return text;
}

const words = (lines: readonly string[]) =>
  lines
    .join(' ')
    .split(/\s+/)
    .filter((w) => w.length > 2);
const norm = (s: string) => s.normalize('NFC').toLowerCase().replace(/\s+/g, ' ');

/** Share of expected words found (tolerates the odd OCR slip). */
function recall(expected: string[], text: string): number {
  const t = norm(text);
  return expected.filter((w) => t.includes(norm(w))).length / expected.length;
}

async function runOcr(page: Page, files: { name: string; mimeType: string; buffer: Buffer }[], lang: Lang) {
  await page.goto('/ocr-pdf');
  const tool = page.getByRole('region', { name: 'OCR PDF tool' });
  await tool.locator('input[type="file"]').first().setInputFiles(files);
  if (lang !== 'eng') {
    await tool.getByRole('button', { name: SAMPLES[lang].label, exact: true }).click();
    await tool.getByRole('button', { name: 'English', exact: true }).click(); // deselect
  }
  const [download] = await Promise.all([
    page.waitForEvent('download', { timeout: 150_000 }),
    tool.getByRole('button', { name: /^Run OCR/ }).click(),
  ]);
  return { tool, bytes: await readFile((await download.path())!) };
}

for (const lang of Object.keys(SAMPLES) as Lang[]) {
  test(`OCR recognises ${SAMPLES[lang].label} and writes a searchable text layer`, async ({ page }) => {
    await page.goto('/ocr-pdf');
    const { lines, rtl } = SAMPLES[lang];
    const png = await scanImage(page, lines, rtl);
    const { tool, bytes } = await runOcr(
      page,
      [{ name: `scan-${lang}.png`, mimeType: 'image/png', buffer: png }],
      lang,
    );

    const shown = await tool.getByLabel('Recognised text').inputValue();
    expect(recall(words(lines), shown), `on-screen text: ${shown}`).toBeGreaterThanOrEqual(0.8);

    const doc = await PDFDocument.load(bytes);
    expect(doc.getPageCount()).toBe(1);
    const layer = await pdfText(bytes);
    // Arabic extraction order can vary by reader; check the words, not their order.
    expect(
      recall(words(lines), rtl ? layer.split(/\s+/).reverse().join(' ') + ' ' + layer : layer),
      `pdf text: ${layer}`,
    ).toBeGreaterThanOrEqual(0.8);
  });
}

test('OCR keeps a scanned PDF’s pages and skips pages that already have text', async ({ page }) => {
  await page.goto('/ocr-pdf');
  const png = await scanImage(page, SAMPLES.eng.lines, false);
  // Page 1: image only (a scan). Page 2: real digital text.
  const doc = await PDFDocument.create();
  const img = await doc.embedPng(png);
  doc.addPage([595, 324]).drawImage(img, { x: 0, y: 0, width: 595, height: 324 });
  const font = await doc.embedFont(StandardFonts.Helvetica);
  doc
    .addPage([595, 842])
    .drawText('This page already contains a real text layer, so OCR must skip it entirely.', {
      x: 40,
      y: 700,
      size: 10,
      font,
    });
  const input = Buffer.from(await doc.save());

  const { tool, bytes } = await runOcr(
    page,
    [{ name: 'mixed.pdf', mimeType: 'application/pdf', buffer: input }],
    'eng',
  );
  await expect(tool.getByText('has text')).toBeVisible();
  const out = await PDFDocument.load(bytes);
  expect(out.getPageCount()).toBe(2);
  const text = await pdfText(bytes);
  expect(recall(words(SAMPLES.eng.lines), text)).toBeGreaterThanOrEqual(0.8);
  expect(text).toContain('already contains a real text layer');
});

test('OCR reports clearly when every page already has text', async ({ page }) => {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  doc.addPage([595, 842]).drawText('Digital text that needs no OCR at all, it is already selectable.', {
    x: 40,
    y: 700,
    size: 12,
    font,
  });
  await page.goto('/ocr-pdf');
  const tool = page.getByRole('region', { name: 'OCR PDF tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({
      name: 'digital.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from(await doc.save()),
    });
  await tool.getByRole('button', { name: /^Run OCR/ }).click();
  await expect(tool.getByText(/Every page already has text/)).toBeVisible({ timeout: 60_000 });
});

test('OCR recovers after model initialization failure and cancellation', async ({ page }) => {
  await page.goto('/ocr-pdf');
  const png = await scanImage(page, SAMPLES.eng.lines, false);
  const tool = page.getByRole('region', { name: 'OCR PDF tool' });
  await tool
    .locator('input[type=file]')
    .first()
    .setInputFiles({ name: 'recovery.png', mimeType: 'image/png', buffer: png });
  await page.route('**/vendor/tessdata/**', (route) => route.abort());
  await tool.getByRole('button', { name: /^Run OCR/ }).click();
  await expect(tool.getByText(/OCR engine or language model could not load/)).toBeVisible({ timeout: 30000 });
  await page.unroute('**/vendor/tessdata/**');
  let release!: () => void;
  const hold = new Promise<void>((resolve) => {
    release = resolve;
  });
  let requested = false;
  await page.route('**/vendor/tessdata/**', async (route) => {
    requested = true;
    await hold;
    await route.continue().catch(() => {});
  });
  await tool.getByRole('button', { name: /^Run OCR/ }).click();
  await expect.poll(() => requested).toBe(true);
  await tool.getByRole('button', { name: 'Cancel', exact: true }).click();
  await expect(tool.getByRole('button', { name: /^Run OCR/ })).toBeEnabled();
  release();
  await page.unroute('**/vendor/tessdata/**');
  const pending = page.waitForEvent('download');
  await tool.getByRole('button', { name: /^Run OCR/ }).click();
  const bytes = new Uint8Array(await readFile((await (await pending).path())!));
  expect((await PDFDocument.load(bytes)).getPageCount()).toBe(1);
  expect(recall(words(SAMPLES.eng.lines), await pdfText(bytes))).toBeGreaterThanOrEqual(0.8);
});
