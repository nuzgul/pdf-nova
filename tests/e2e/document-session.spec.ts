import { readFile } from 'node:fs/promises';
import { PDFDocument, StandardFonts, PDFName, PDFDict } from 'pdf-lib';
import { createCanvas } from '@napi-rs/canvas';
import { expect, test, type Page } from '@playwright/test';

async function fixture(pages = 2) {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 0; i < pages; i++)
    doc.addPage([595, 842]).drawText(`Original page ${i + 1}`, { x: 60, y: 750, font, size: 18 });
  return Buffer.from(await doc.save());
}
async function open(page: Page, pages = 2) {
  await page.goto('/pdf-editor');
  await page
    .getByRole('region', { name: 'PDF Editor tool' })
    .locator('input[type=file]')
    .first()
    .setInputFiles({ name: 'session.pdf', mimeType: 'application/pdf', buffer: await fixture(pages) });
  await expect(page.getByRole('application')).toBeVisible({ timeout: 20000 });
}
/** Opens the fixture directly in another tool (every tool starts empty: nothing is carried over). */
async function openIn(page: Page, slug: string) {
  await page.goto(`/${slug}`);
  await page
    .locator('main input[type=file][accept*="pdf"]')
    .first()
    .setInputFiles({ name: 'session.pdf', mimeType: 'application/pdf', buffer: await fixture() });
  await expect(page.getByRole('button', { name: /Close Document:/ })).toBeVisible({ timeout: 20000 });
  // Page count read: page-scoped settings (watermark, header/footer) now cover every page.
  await expect(page.getByText('2 Pages', { exact: true }).first()).toBeVisible();
}
async function addText(page: Page, text: string) {
  await page.getByRole('button', { name: 'Add Text', exact: true }).click();
  await page
    .getByRole('application')
    .click({ position: { x: 100, y: 180 + (await page.locator('[data-object-id]').count()) * 45 } });
  await page.getByLabel('Text', { exact: true }).fill(text);
  await page.keyboard.press('Escape');
}
async function active(page: Page) {
  return page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((r, j) => {
      const req = indexedDB.open('pdf-nova-document-session', 1);
      req.onsuccess = () => r(req.result);
      req.onerror = () => j(req.error);
    });
    const record = await new Promise<{ committedDocument: File; revision: number } | undefined>((r) => {
      const req = db.transaction('session').objectStore('session').get('active');
      req.onsuccess = () => r(req.result);
    });
    db.close();
    if (!record) return null;
    return {
      name: record.committedDocument.name,
      revision: record.revision,
      bytes: Array.from(new Uint8Array(await record.committedDocument.arrayBuffer())),
    };
  });
}
async function textIn(bytes: Uint8Array, pageNumber = 1) {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await pdfjs.getDocument({
    data: bytes.slice(),
    standardFontDataUrl: `${process.cwd().replaceAll('\\', '/')}/node_modules/pdfjs-dist/standard_fonts/`,
  }).promise;
  const page = await doc.getPage(pageNumber);
  const content = await page.getTextContent();
  const text = content.items.map((i) => ('str' in i ? i.str : '')).join(' ');
  await doc.loadingTask.destroy();
  return text;
}
async function navigate(page: Page, path: string) {
  // The real directory link, clicked through the app's delegated navigation guard.
  const link = page.locator(`a[href="${path}"]:visible`).first();
  if (await link.count()) await link.click();
  else {
    await page.keyboard.press('Control+k');
    await page
      .getByRole('combobox', { name: 'Search tools' })
      .fill(path === '/add-page-numbers' ? 'Add Page Numbers' : path.slice(1).replaceAll('-', ' '));
    await page.getByRole('listbox', { name: 'Tools' }).getByRole('option').first().click();
  }
}

test('refresh warns about dirty edits and restores the original without another upload', async ({ page }) => {
  await open(page);
  await addText(page, 'UNSAVED');
  let warned = false;
  page.once('dialog', async (dialog) => {
    expect(dialog.type()).toBe('beforeunload');
    warned = true;
    await dialog.accept();
  });
  await page.reload();
  await expect(page.getByRole('application')).toBeVisible({ timeout: 20000 });
  expect(warned).toBe(true);
  await expect(page.locator('[data-object-id]')).toHaveCount(0);
  const session = (await active(page))!;
  expect(await textIn(new Uint8Array(session.bytes))).not.toContain('UNSAVED');
});

test('leaving dirty edits: Cancel stays, Save & Continue downloads them, and the next tool asks for a file', async ({
  page,
}) => {
  await open(page);
  await addText(page, 'COMMITTED REVISION');
  await navigate(page, '/add-page-numbers');
  await expect(page.getByRole('dialog', { name: 'Unsaved changes' })).toBeVisible();
  await page.getByRole('button', { name: 'Cancel', exact: true }).click();
  await expect(page).toHaveURL(/pdf-editor/);
  await navigate(page, '/add-page-numbers');
  const downloading = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Save & Continue', exact: true }).click();
  const saved = new Uint8Array(await readFile((await (await downloading).path())!));
  expect(await textIn(saved)).toContain('COMMITTED REVISION');
  await expect(page).toHaveURL(/add-page-numbers/);
  await expect.poll(() => active(page)).toBeNull();
  await expect(page.getByRole('button', { name: /Close Document:/ })).toHaveCount(0);
  await open(page);
  await addText(page, 'DISCARDED REVISION');
  await navigate(page, '/compress-pdf');
  await page.getByRole('button', { name: 'Discard Changes', exact: true }).click();
  await expect(page).toHaveURL(/compress-pdf/);
  await expect.poll(() => active(page)).toBeNull();
  await page.reload();
  await expect(page.getByRole('button', { name: /Close Document:/ })).toHaveCount(0);
});

test('150 pages keep a bounded canvas window and export first, middle and final page edits', async ({
  page,
}) => {
  test.setTimeout(120000);
  await open(page, 150);
  for (const n of [1, 75, 150]) {
    await page.getByLabel('Go to page', { exact: true }).fill(String(n));
    await expect(page.getByRole('application', { name: `Page ${n} editing surface` })).toBeVisible();
    await addText(page, `EDIT PAGE ${n}`);
    expect(await page.locator('canvas').count()).toBeLessThanOrEqual(12);
    expect(await page.getByTestId('virtual-pages').getByRole('button').count()).toBeLessThanOrEqual(10);
  }
  const downloading = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download PDF', exact: true }).click();
  const bytes = new Uint8Array(await readFile((await (await downloading).path())!));
  expect((await PDFDocument.load(bytes)).getPageCount()).toBe(150);
  for (const n of [1, 75, 150]) expect(await textIn(bytes, n)).toContain(`EDIT PAGE ${n}`);
  const resources = await page.evaluate(() => ({
    canvases: document.querySelectorAll('canvas').length,
    thumbnailButtons: document.querySelectorAll('[data-testid=virtual-pages] button').length,
    heapBytes: (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory?.usedJSHeapSize,
  }));
  await test
    .info()
    .attach('150-page-resources', { body: JSON.stringify(resources), contentType: 'application/json' });
});

test('multi-select, Select All, move, delete and undo share a history action', async ({ page }) => {
  await open(page);
  await addText(page, 'First object');
  await addText(page, 'Second object');
  await page.getByRole('button', { name: 'Select & Move', exact: true }).click();
  const objects = page.locator('[data-object-id]');
  await objects.nth(0).click();
  await objects.nth(1).click({ modifiers: ['Shift'] });
  await expect(page.getByText('2 objects selected.', { exact: false })).toBeVisible();
  const before = await Promise.all([objects.nth(0).boundingBox(), objects.nth(1).boundingBox()]);
  await page.mouse.move(before[0]!.x + 10, before[0]!.y + 8);
  await page.mouse.down();
  await page.mouse.move(before[0]!.x + 40, before[0]!.y + 28, { steps: 8 });
  await page.mouse.up();
  for (let i = 0; i < 2; i++) {
    const after = (await objects.nth(i).boundingBox())!;
    expect(after.x - before[i]!.x).toBeCloseTo(30, 0);
    expect(after.y - before[i]!.y).toBeCloseTo(20, 0);
  }
  await page.getByRole('button', { name: 'Align left', exact: true }).click();
  await page.getByRole('button', { name: 'Duplicate selected objects', exact: true }).click();
  await expect(objects).toHaveCount(4);
  await page.keyboard.press('Control+z');
  await expect(objects).toHaveCount(2);
  await page.getByRole('button', { name: 'Select All', exact: true }).click();
  await page.keyboard.press('Shift+ArrowRight');
  await page.keyboard.press('Delete');
  // Select All takes the page's own text too (2026-12-30): what is left stands for that deleted text, no object.
  await expect(page.locator('[data-object-id]:not([data-object-type="whiteout"])')).toHaveCount(0);
  // The nudge and the delete are two steps. Undoing the delete gives back the two objects and the page's line the
  // nudge took up (its cover and its text); undoing the nudge puts that line back on the page.
  await page.keyboard.press('Control+z');
  await expect(page.locator('[data-object-id]:not([data-object-type="whiteout"])')).toHaveCount(3);
  await page.keyboard.press('Control+z');
  await expect(page.locator('[data-object-id]')).toHaveCount(2);
  const downloading = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download PDF', exact: true }).click();
  const bytes = new Uint8Array(await readFile((await (await downloading).path())!));
  expect(await textIn(bytes)).toContain('First object');
  expect(await textIn(bytes)).toContain('Second object');
});

test('font library selection and uploaded TTF are embedded in reopened PDF', async ({ page }) => {
  await open(page);
  await addText(page, 'Library font text');
  await page.getByRole('button', { name: 'Font Library', exact: true }).click();
  await page.getByRole('textbox', { name: 'Search fonts' }).fill('Lato');
  await page.getByRole('button', { name: 'Lato', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Font Library: Lato' })).toBeVisible();
  let downloading = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download PDF', exact: true }).click();
  let bytes = new Uint8Array(await readFile((await (await downloading).path())!));
  expect(await textIn(bytes)).toContain('Library font text');
  const parsed = await PDFDocument.load(bytes);
  const fonts = parsed.getPage(0).node.Resources()!.lookup(PDFName.of('Font'), PDFDict);
  expect(
    fonts
      .values()
      .some((ref) =>
        parsed.context.lookup(ref, PDFDict).get(PDFName.of('BaseFont'))?.toString().includes('Lato'),
      ),
  ).toBe(true);
  await page.getByRole('button', { name: 'Font Library: Lato' }).click();
  await page.getByRole('checkbox', { name: /permission to embed/ }).check();
  await page
    .getByLabel('Upload Font', { exact: true })
    .setInputFiles('node_modules/pdfjs-dist/standard_fonts/LiberationSans-Regular.ttf');
  await expect(page.getByRole('button', { name: /Font Library: Liberation Sans/ })).toBeVisible();
  downloading = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download PDF', exact: true }).click();
  bytes = new Uint8Array(await readFile((await (await downloading).path())!));
  expect(await textIn(bytes)).toContain('Library font text');
});

test('header/footer logo, center text and saved signature survive export and refresh', async ({ page }) => {
  const logo = createCanvas(120, 60);
  const ctx = logo.getContext('2d');
  ctx.fillStyle = '#ff0000';
  ctx.fillRect(0, 0, 120, 60);
  const png = logo.toBuffer('image/png');
  await openIn(page, 'add-page-numbers');
  await page.evaluate(
    (url) => localStorage.setItem('pdfnow:signatures', JSON.stringify([url])),
    `data:image/png;base64,${png.toString('base64')}`,
  );
  await page.getByRole('button', { name: 'Header & Footer', exact: true }).click();
  await page.getByLabel('Zone content', { exact: true }).selectOption('logo');
  await page
    .getByLabel('Header/footer image')
    .setInputFiles({ name: 'logo.png', mimeType: 'image/png', buffer: png });
  await page.getByRole('button', { name: 'Center', exact: true }).click();
  await page.getByLabel('Zone content', { exact: true }).selectOption('text');
  await page.getByLabel('Zone text', { exact: true }).fill('CONFIDENTIAL REPORT');
  await page.getByRole('button', { name: 'Right', exact: true }).click();
  await page.getByLabel('Zone content', { exact: true }).selectOption('signature');
  await page.getByRole('button', { name: 'Choose / Create Signature', exact: true }).click();
  await page.getByRole('button', { name: 'Use saved signature 1', exact: true }).click();
  await page.getByRole('button', { name: 'Footer', exact: true }).click();
  await page.getByRole('button', { name: 'Center', exact: true }).click();
  await page.getByLabel('Zone content', { exact: true }).selectOption('page');
  const downloading = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Apply Header & Footer & Download', exact: true }).click();
  const bytes = new Uint8Array(await readFile((await (await downloading).path())!));
  expect(await textIn(bytes)).toContain('CONFIDENTIAL REPORT');
  expect(await textIn(bytes, 2)).toContain('Page 2 of 2');
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await pdfjs.getDocument({
    data: bytes.slice(),
    standardFontDataUrl: `${process.cwd().replaceAll('\\', '/')}/node_modules/pdfjs-dist/standard_fonts/`,
  }).promise;
  const p = await doc.getPage(1),
    canvas = createCanvas(595, 842);
  await p.render({ canvas: canvas as unknown as HTMLCanvasElement, viewport: p.getViewport({ scale: 1 }) })
    .promise;
  const pixels = canvas.getContext('2d');
  for (const [x, y] of [
    [35, 35],
    [550, 35],
  ]) {
    const pixel = pixels.getImageData(x, y, 1, 1).data;
    expect(pixel[0]).toBeGreaterThan(220);
    expect(pixel[1]).toBeLessThan(40);
  }
  await doc.loadingTask.destroy();
  await page.reload();
  await expect(page.getByRole('button', { name: /Close Document:/ })).toBeVisible();
  expect(await textIn(new Uint8Array((await active(page))!.bytes))).toContain('CONFIDENTIAL REPORT');
});

test('dirty close can be cancelled; confirmed close removes originals and saved revisions', async ({
  page,
}) => {
  await open(page);
  await addText(page, 'PRIVATE WORK');
  await page.getByRole('button', { name: /Close Document:/ }).click();
  await page.getByRole('button', { name: 'Cancel', exact: true }).click();
  await expect(page.locator('[data-object-id]')).toHaveCount(1);
  await page.getByRole('button', { name: /Close Document:/ }).click();
  await page.getByRole('button', { name: 'Discard Changes', exact: true }).click();
  await expect(page.getByRole('application')).toHaveCount(0);
  await expect.poll(() => active(page)).toBeNull();
});

test('browser Back protects dirty work, and expired recovery is removed on reload', async ({ page }) => {
  await page.goto('/tools');
  const sidebar = page.getByRole('complementary', { name: 'Workspace', exact: true });
  await sidebar.getByRole('link', { name: 'Edit PDF', exact: true }).click();
  await page
    .getByRole('region', { name: /tool$/ })
    .locator('input[type=file]')
    .first()
    .setInputFiles({ name: 'session.pdf', mimeType: 'application/pdf', buffer: await fixture() });
  await expect(page.getByRole('application')).toBeVisible({ timeout: 20000 });
  await addText(page, 'DIRTY BACK');
  await page.evaluate(() => history.back());
  await expect(page.getByRole('dialog', { name: 'Unsaved changes' })).toBeVisible();
  await page.getByRole('button', { name: 'Cancel', exact: true }).click();
  await expect(page).toHaveURL(/edit-pdf/);
  await page.evaluate(() => history.back());
  await page.getByRole('button', { name: 'Discard Changes', exact: true }).click();
  await expect(page).toHaveURL(/\/tools$/);
  await page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((r) => {
      const req = indexedDB.open('pdf-nova-document-session', 1);
      req.onsuccess = () => r(req.result);
    });
    await new Promise<void>((resolve) => {
      const tx = db.transaction('session', 'readwrite'),
        store = tx.objectStore('session'),
        req = store.get('active');
      req.onsuccess = () => store.put({ ...req.result, expiresAt: 1 }, 'active');
      tx.oncomplete = () => resolve();
    });
    db.close();
  });
  await page.reload();
  await expect.poll(() => active(page)).toBeNull();
});

test('every tool opens empty and asks for a file, even after another tool had a PDF open', async ({
  page,
}) => {
  test.setTimeout(180000);
  let uploads = 0;
  page.on('request', (request) => {
    // The analytics beacon carries no file data (analytics.spec.ts checks its body).
    if (
      request.method() === 'POST' &&
      request.url().includes('/api/') &&
      !request.url().includes('/api/analytics')
    )
      uploads++;
  });
  for (const slug of [
    'merge-pdf',
    'split-pdf',
    'compress-pdf',
    'organize-pdf',
    'crop-pdf',
    'resize-pdf',
    'add-page-numbers',
    'watermark-pdf',
    'annotate-pdf',
    'redact-pdf',
    'sign-pdf',
    'ocr-pdf',
    'pdf-to-text',
    'pdf-to-word',
  ]) {
    await open(page);
    await page.goto(`/${slug}`);
    // The tool dropped the editor's document instead of reopening it.
    await expect.poll(() => active(page), { message: slug }).toBeNull();
    await expect(page.getByText('session.pdf', { exact: true })).toHaveCount(0);
    await expect(page.locator('main input[type=file]').first()).toBeAttached();
  }
  expect(uploads).toBe(0);
});

test('watermark settings are protected and Save & Continue downloads the watermarked PDF', async ({
  page,
}) => {
  await openIn(page, 'watermark-pdf');
  await page.getByLabel('Watermark text', { exact: true }).fill('SAVED WATERMARK');
  await navigate(page, '/compress-pdf');
  const downloading = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Save & Continue', exact: true }).click();
  const saved = new Uint8Array(await readFile((await (await downloading).path())!));
  expect(await textIn(saved)).toContain('SAVED WATERMARK');
  await expect(page).toHaveURL(/compress-pdf/);
  await expect(page.getByRole('button', { name: /Close Document:/ })).toHaveCount(0);
});

test('Close Document cancels an in-flight export without restoring the removed file', async ({ page }) => {
  await page.addInitScript(() => {
    const post = Worker.prototype.postMessage;
    Worker.prototype.postMessage = function (message, options) {
      if (message?.task === 'edit') {
        setTimeout(() => {
          post.call(this, message, Array.isArray(options) ? { transfer: options } : options);
          document.documentElement.dataset.delayedExportReleased = 'true';
        }, 1500);
      } else post.call(this, message, Array.isArray(options) ? { transfer: options } : options);
    };
  });
  await open(page);
  await addText(page, 'Cancelled output');
  await page.getByRole('button', { name: 'Download PDF', exact: true }).click();
  await page.getByRole('button', { name: /Close Document:/ }).click();
  await page.getByRole('button', { name: 'Discard Changes', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('data-delayed-export-released', 'true');
  await expect.poll(() => active(page)).toBeNull();
  await page.reload();
  await expect(page.getByRole('application')).toHaveCount(0);
  await expect(page.getByRole('button', { name: /Close Document:/ })).toHaveCount(0);
});
