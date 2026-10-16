import { readFile } from 'node:fs/promises';
import { createCanvas } from '@napi-rs/canvas';
import { PDFDocument, PDFName, PDFRawStream } from 'pdf-lib';
import { test, expect, type Page, type Locator } from '@playwright/test';

test.describe.configure({ timeout: 90000 });
test.use({
  launchOptions: {
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined,
    args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'],
  },
});

async function fixture(text = 'Original document') {
  const doc = await PDFDocument.create();
  doc.addPage([595, 842]).drawText(text, { x: 50, y: 780, size: 16 });
  return Buffer.from(await doc.save());
}
async function downloaded(page: Page, button: Locator) {
  const pending = page.waitForEvent('download');
  await button.click();
  return new Uint8Array(await readFile((await (await pending).path())!));
}
async function inspect(bytes: Uint8Array) {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const pdf = await pdfjs.getDocument({
    data: bytes.slice(),
    standardFontDataUrl: `${process.cwd().replaceAll('\\', '/')}/node_modules/pdfjs-dist/standard_fonts/`,
  }).promise;
  const p = await pdf.getPage(1);
  const v = p.getViewport({ scale: 1 });
  const canvas = createCanvas(Math.ceil(v.width), Math.ceil(v.height));
  await p.render({ canvas: canvas as unknown as HTMLCanvasElement, viewport: v }).promise;
  const text = (await p.getTextContent()).items.map((i) => ('str' in i ? i.str : '')).join(' ');
  const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
  const annotations = await p.getAnnotations();
  await pdf.loadingTask.destroy();
  return { text, pixels, annotations, width: canvas.width, height: canvas.height };
}
async function drag(page: Page, surface: Locator, a: number[], b: number[]) {
  await surface.scrollIntoViewIfNeeded();
  const box = (await surface.boundingBox())!,
    z = box.width / 595;
  await page.mouse.move(box.x + a[0] * z, box.y + a[1] * z);
  await page.mouse.down();
  await page.mouse.move(box.x + b[0] * z, box.y + b[1] * z, { steps: 12 });
  await page.mouse.up();
}

test('Create PDF exports paginated content and invoice totals', async ({ page }) => {
  await page.goto('/create-pdf');
  const tool = page.getByRole('region', { name: 'Create PDF tool' });
  await tool.getByRole('button', { name: 'report', exact: true }).click();
  await tool.getByLabel('Document title', { exact: true }).fill('Quarterly Report');
  await tool
    .getByLabel('Document content', { exact: true })
    .fill('# Results\nRevenue increased.\n' + 'Verified report paragraph. '.repeat(1800));
  await tool.getByRole('button', { name: 'Update preview', exact: true }).click();
  await expect(tool.getByText(/Page 1 of \d+/)).toBeVisible();
  let bytes = await downloaded(
    page,
    tool.getByRole('button', { name: 'Create & Download PDF', exact: true }),
  );
  expect((await PDFDocument.load(bytes)).getPageCount()).toBeGreaterThan(5);
  expect((await inspect(bytes)).text).toContain('Revenue increased.');
  await tool.getByRole('button', { name: 'invoice', exact: true }).click();
  await tool.getByLabel('Document content', { exact: true }).fill('Payment due within 30 days.');
  await tool.getByLabel('description 1', { exact: true }).fill('Consulting');
  await tool.getByLabel('quantity 1', { exact: true }).fill('2');
  await tool.getByLabel('price 1', { exact: true }).fill('15.55');
  bytes = await downloaded(page, tool.getByRole('button', { name: 'Create & Download PDF', exact: true }));
  const output = await inspect(bytes);
  expect(output.text).toContain('Consulting');
  expect(output.text).toContain('31.10');
  expect(output.pixels.some((v, i) => i % 4 !== 3 && v < 100)).toBe(true);
  // Other tools start empty: the created PDF is not carried over (owner rule).
  await page.goto('/compress-pdf');
  await expect(page.locator('main input[type=file]').first()).toBeAttached();
  await expect(page.getByRole('button', { name: 'Close Document: document.pdf' })).toHaveCount(0);
});

test('Compare PDF produces real word changes and a downloadable report without Pro gating', async ({
  page,
}) => {
  await page.goto('/compare-pdf');
  const tool = page.getByRole('region', { name: 'Compare PDF tool' });
  await tool
    .locator('input[type=file]')
    .first()
    .setInputFiles([
      { name: 'original.pdf', mimeType: 'application/pdf', buffer: await fixture('Invoice total USD 100') },
      { name: 'revised.pdf', mimeType: 'application/pdf', buffer: await fixture('Invoice total USD 250') },
    ]);
  await tool.getByRole('button', { name: 'Compare PDFs', exact: true }).click();
  await expect(tool.getByRole('region', { name: 'Original text' })).toContainText('100');
  await expect(tool.getByRole('region', { name: 'Revised text' })).toContainText('250');
  const bytes = await downloaded(page, tool.getByRole('button', { name: 'Download change report' }));
  const report = JSON.parse(new TextDecoder().decode(bytes));
  expect(report.pages).toHaveLength(1);
  expect(report.pages[0].diff.parts).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ kind: 'removed', text: '100' }),
      expect.objectContaining({ kind: 'added', text: '250' }),
    ]),
  );
});

test('Form Builder creates all four real fields, transforms with history, and Fill Form fills the result', async ({
  page,
}) => {
  await page.goto('/pdf-form-builder');
  const tool = page.getByRole('region', { name: 'PDF Form Builder tool' });
  await tool
    .locator('input[type=file]')
    .first()
    .setInputFiles({ name: 'form.pdf', mimeType: 'application/pdf', buffer: await fixture() });
  const surface = tool.getByRole('application');
  await expect(surface).toBeVisible();
  for (const [i, kind] of ['text', 'checkbox', 'dropdown', 'radio'].entries()) {
    await tool.getByRole('button', { name: `${kind} field`, exact: true }).click();
    await tool.getByLabel('Field name', { exact: true }).fill(kind);
    if (kind === 'checkbox') await tool.getByLabel('Checked by default').check();
    else await tool.getByLabel('Default value', { exact: true }).fill(kind === 'text' ? 'Alice' : 'Yes');
    if (kind === 'dropdown' || kind === 'radio') await tool.getByLabel('Field options').fill('Yes\nNo');
    await drag(page, surface, [70, 110 + i * 100], [250, 170 + i * 100]);
    await expect(surface.locator('[data-object-id]')).toHaveCount(i + 1);
  }
  await tool.getByRole('button', { name: 'text — page 1', exact: true }).click();
  await drag(page, surface, [140, 140], [170, 160]);
  await tool.getByRole('button', { name: 'Undo', exact: true }).click();
  await tool.getByRole('button', { name: 'Redo', exact: true }).click();
  await drag(page, surface, [280, 190], [300, 205]);
  await tool.getByRole('button', { name: 'Delete field', exact: true }).click();
  await expect(surface.locator('[data-object-id]')).toHaveCount(3);
  await tool.getByRole('button', { name: 'Undo', exact: true }).click();
  const bytes = await downloaded(page, tool.getByRole('button', { name: 'Save fillable PDF', exact: true }));
  const doc = await PDFDocument.load(bytes),
    form = doc.getForm();
  expect(form.getFields()).toHaveLength(4);
  expect(form.getTextField('text').getText()).toBe('Alice');
  expect(form.getCheckBox('checkbox').isChecked()).toBe(true);
  expect(form.getDropdown('dropdown').getSelected()).toEqual(['Yes']);
  expect(form.getRadioGroup('radio').getSelected()).toBe('Yes');
  const rect = form.getTextField('text').acroField.getWidgets()[0].getRectangle();
  expect(rect.x).toBeCloseTo(100, 0);
  expect(rect.width).toBeGreaterThan(190);
  expect((await inspect(bytes)).annotations).toHaveLength(5);
  // Fill Form starts empty (no carry-over between tools): open the saved fillable PDF there.
  await page.goto('/fill-pdf-form');
  await page
    .locator('main input[type=file]')
    .first()
    .setInputFiles({ name: 'fillable.pdf', mimeType: 'application/pdf', buffer: Buffer.from(bytes) });
  const fill = page.getByRole('form', { name: 'Form fields' });
  await fill.getByLabel('Text', { exact: true }).fill('Bob');
  const filled = await downloaded(page, page.getByRole('button', { name: 'Save filled PDF', exact: true }));
  expect((await PDFDocument.load(filled)).getForm().getTextField('text').getText()).toBe('Bob');
});

test('Scan photo crop, grayscale and contrast survive real PDF export', async ({ page }) => {
  const canvas = createCanvas(400, 200),
    ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ff0000';
  ctx.fillRect(0, 0, 160, 200);
  ctx.fillStyle = '#0000ff';
  ctx.fillRect(160, 0, 240, 200);
  await page.goto('/scan-to-pdf');
  const tool = page.getByRole('region', { name: 'Scan to PDF tool' });
  await tool
    .getByLabel('Import scan photo')
    .setInputFiles({ name: 'scan.png', mimeType: 'image/png', buffer: canvas.toBuffer('image/png') });
  await tool.getByLabel('Crop left', { exact: true }).fill('40');
  await tool.getByLabel('Grayscale scan').check();
  await tool.getByLabel('Scan contrast').fill('1.2');
  await tool.getByRole('button', { name: 'Add scanned page', exact: true }).click();
  const bytes = await downloaded(
    page,
    tool.getByRole('button', { name: 'Create PDF (1 page)', exact: true }),
  );
  const scan = await PDFDocument.load(bytes);
  expect(scan.getPageCount()).toBe(1);
  const images = scan.context
    .enumerateIndirectObjects()
    .map(([, object]) => object)
    .filter(
      (object): object is PDFRawStream =>
        object instanceof PDFRawStream && object.dict.get(PDFName.of('Subtype'))?.toString() === '/Image',
    );
  expect(
    images.some(
      (image) =>
        image.dict.get(PDFName.of('Width'))?.toString() === '240' &&
        image.dict.get(PDFName.of('Height'))?.toString() === '200',
    ),
  ).toBe(true);
  const output = await inspect(bytes);
  let dark = 0,
    maxChroma = 0;
  for (let i = 0; i < output.pixels.length; i += 4) {
    const [r, g, b] = output.pixels.slice(i, i + 3);
    if (r < 200) {
      dark++;
      maxChroma = Math.max(maxChroma, Math.abs(r - g) + Math.abs(g - b));
    }
  }
  expect(dark).toBeGreaterThan(10000);
  expect(maxChroma).toBeLessThan(8);
});

test.describe('camera capture', () => {
  test('captures a camera page and releases the media tracks on Stop', async ({ page }) => {
    await page.goto('/scan-to-pdf');
    const tool = page.getByRole('region', { name: 'Scan to PDF tool' });
    await tool.getByRole('button', { name: 'Start camera', exact: true }).click();
    await tool.getByRole('button', { name: 'Add scanned page', exact: true }).click();
    await tool.getByRole('button', { name: 'Stop camera', exact: true }).click();
    expect(
      await tool
        .locator('video')
        .evaluate((video: HTMLVideoElement) =>
          (video.srcObject as MediaStream).getTracks().every((t) => t.readyState === 'ended'),
        ),
    ).toBe(true);
    const bytes = await downloaded(
      page,
      tool.getByRole('button', { name: 'Create PDF (1 page)', exact: true }),
    );
    expect((await PDFDocument.load(bytes)).getPageCount()).toBe(1);
    const output = await inspect(bytes);
    expect(output.pixels.some((v, i) => i % 4 !== 3 && v < 150)).toBe(true);
  });
});
