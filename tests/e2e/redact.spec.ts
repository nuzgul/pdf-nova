import { readFile } from 'node:fs/promises';
import { PDFDocument, PDFName, PDFRawStream, StandardFonts } from 'pdf-lib';
import { expect, test, type Page } from '@playwright/test';

test.describe.configure({ timeout: 90_000 });

const W = 595;
const H = 842;

async function samplePdf(): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const p1 = doc.addPage([W, H]);
  p1.drawText('Patient:', { x: 40, y: 742, size: 14, font });
  p1.drawText('Jane Roe', { x: 100, y: 742, size: 14, font });
  p1.drawText('Contact: jane.roe@example.com', { x: 40, y: 700, size: 14, font });
  p1.drawText('Internal ref 7731', { x: 40, y: 500, size: 14, font });
  doc.addPage([W, H]).drawText('Nothing sensitive here', { x: 40, y: 742, size: 14, font });
  doc.addPage([W, H]).drawText('Signed by Jane Roe', { x: 40, y: 742, size: 14, font });
  doc.setTitle('Case file Jane Roe');
  return Buffer.from(await doc.save());
}

async function pageTexts(bytes: Uint8Array): Promise<string[]> {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await pdfjs.getDocument({ data: new Uint8Array(bytes) }).promise;
  const out: string[] = [];
  for (let i = 1; i <= doc.numPages; i++)
    out.push(
      (await (await doc.getPage(i)).getTextContent()).items
        .map((it) => ('str' in it ? it.str : ''))
        .join(' '),
    );
  await doc.loadingTask.destroy();
  return out;
}

/** Luminance (0–255) of points (in page points, top-left origin) on a full-page JPEG. */
async function sample(page: Page, jpg: Buffer, points: [number, number][]): Promise<number[]> {
  return page.evaluate(
    async ({ b64, points, W, H }) => {
      const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
      const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/jpeg' }));
      const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(bitmap, 0, 0);
      return points.map(([x, y]) => {
        const d = ctx.getImageData(
          Math.round((x / W) * bitmap.width),
          Math.round((y / H) * bitmap.height),
          1,
          1,
        ).data;
        return Math.round((d[0] + d[1] + d[2]) / 3);
      });
    },
    { b64: jpg.toString('base64'), points, W, H },
  );
}

test('Redact PDF removes marked text for good and verifies the result', async ({ page }) => {
  await page.goto('/redact-pdf');
  const tool = page.getByRole('region', { name: 'Redact PDF tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'case.pdf', mimeType: 'application/pdf', buffer: await samplePdf() });

  // Search a name: two matches (pages 1 and 3); keep only page 1.
  await tool.getByLabel('Text to find').fill('jane roe');
  await tool.getByRole('button', { name: 'Find' }).click();
  const matches = tool.getByRole('list', { name: 'Matches' });
  await expect(matches.getByRole('listitem')).toHaveCount(2);
  await matches.getByRole('listitem').filter({ hasText: 'Page 3' }).getByRole('checkbox').uncheck();
  await tool.getByRole('button', { name: 'Mark 1 match' }).click();

  // Detect email addresses and mark them.
  await tool.getByRole('button', { name: 'Email addresses' }).click();
  await expect(matches.getByRole('listitem')).toHaveCount(1);
  await tool.getByRole('button', { name: 'Mark 1 match' }).click();

  // Draw a box by hand over "Internal ref 7731" (baseline 342 pt from the top).
  const svg = tool.getByRole('application', { name: /Page 1: drag to mark/ });
  const box = (await svg.boundingBox())!;
  const at = (x: number, y: number) => ({ x: box.x + (x / W) * box.width, y: box.y + (y / H) * box.height });
  const from = at(36, 326);
  const to = at(170, 348);
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 5 });
  await page.mouse.up();
  await expect(tool.getByRole('list', { name: 'Marked areas' }).getByRole('listitem')).toHaveCount(3);

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: /^Redact 1 page/ }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('case_redacted.pdf');
  const out = await readFile((await download.path())!);

  const [p1, p2, p3] = await pageTexts(out);
  expect(p1.trim()).toBe(''); // the whole redacted page no longer carries text
  expect(p2).toContain('Nothing sensitive here'); // untouched pages keep their text
  expect(p3).toContain('Jane Roe'); // the match that was not selected
  const raw = out.toString('latin1');
  expect(raw).not.toContain('jane.roe@example.com');
  expect(raw).not.toContain('7731');
  const doc = await PDFDocument.load(out, { updateMetadata: false });
  expect(doc.getPageCount()).toBe(3);
  expect(doc.getTitle()).toBeUndefined();

  // The marked areas are black in the page image; unmarked text is still visible.
  const xobjects = doc.getPage(0).node.Resources()!.lookup(PDFName.of('XObject')) as unknown as {
    values(): unknown[];
  };
  const stream = doc.context.lookup(xobjects.values()[0] as never) as PDFRawStream;
  const jpg = Buffer.from(stream.contents);
  const [name, email, manual, blank] = await sample(page, jpg, [
    [128, 95], // middle of "Jane Roe"
    [150, 137], // inside "jane.roe@example.com"
    [80, 337], // inside the drawn box
    [500, 800], // empty page area
  ]);
  expect(name).toBeLessThan(40);
  expect(email).toBeLessThan(40);
  expect(manual).toBeLessThan(40);
  expect(blank).toBeGreaterThan(215);
  // "Patient:" was not marked: across the word there is white between the glyphs (a box would be solid).
  const label = await sample(
    page,
    jpg,
    Array.from({ length: 24 }, (_, i) => [42 + i * 2, 96] as [number, number]),
  );
  expect(Math.max(...label)).toBeGreaterThan(200);
  expect(Math.min(...label)).toBeLessThan(120);

  await expect(tool.getByText('Redacted and verified')).toBeVisible();
  await expect(tool.getByText(/“Jane Roe” still appears on page 3/i)).toBeVisible();
});

test('Redact PDF: marks can be removed before applying', async ({ page }) => {
  await page.goto('/redact-pdf');
  const tool = page.getByRole('region', { name: 'Redact PDF tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'case.pdf', mimeType: 'application/pdf', buffer: await samplePdf() });
  await tool.getByLabel('Text to find').fill('Nothing sensitive');
  await tool.getByRole('button', { name: 'Find' }).click();
  await tool.getByRole('button', { name: 'Mark 1 match' }).click();
  // The view jumps to the match's page.
  await expect(tool.getByText('Page 2 of 3')).toBeVisible();
  const marks = tool.getByRole('list', { name: 'Marked areas' });
  await expect(marks.getByRole('listitem')).toHaveCount(1);
  await tool.getByRole('button', { name: /^Remove mark 1/ }).press('Enter');
  await expect(tool.getByText('No areas marked yet.')).toBeVisible();
  await expect(tool.getByRole('button', { name: /Download$/ })).toBeDisabled();
});
