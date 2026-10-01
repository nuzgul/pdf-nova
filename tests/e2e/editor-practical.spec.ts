import { readFile } from 'node:fs/promises';
import { createCanvas } from '@napi-rs/canvas';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { expect, test, type Locator, type Page } from '@playwright/test';

async function fixture() {
  const pdf = await PDFDocument.create();
  const p = pdf.addPage([595, 842]);
  p.drawText('Invoice Number', {
    x: 72,
    y: 746,
    size: 18,
    font: await pdf.embedFont(StandardFonts.TimesRomanBoldItalic),
    color: rgb(0.2, 0.4, 0.8),
  });
  return Buffer.from(await pdf.save());
}
async function open(page: Page) {
  await page.goto('/pdf-editor');
  const tool = page.getByRole('region', { name: 'PDF Editor tool' });
  const original = await fixture();
  await tool
    .locator('input[type=file]')
    .first()
    .setInputFiles({ name: 'styled.pdf', mimeType: 'application/pdf', buffer: original });
  const surface = tool.getByRole('application');
  await expect(surface).toBeVisible({ timeout: 20000 });
  // Fixed zoom makes viewport coverage predictable; transforms still use PDF points.
  await tool.getByRole('button', { name: 'Zoom out', exact: true }).click();
  return { tool, surface, original, inspector: tool.getByRole('complementary', { name: 'Inspector' }) };
}
async function drag(page: Page, surface: Locator, from: number[], to: number[]) {
  await surface.scrollIntoViewIfNeeded();
  const b = (await surface.boundingBox())!;
  const z = b.width / 595;
  await page.mouse.move(b.x + from[0] * z, b.y + from[1] * z);
  await page.mouse.down();
  await page.mouse.move(b.x + to[0] * z, b.y + to[1] * z, { steps: 12 });
  await page.mouse.up();
}
async function save(page: Page, tool: Locator) {
  const pending = page.waitForEvent('download');
  await tool.getByRole('button', { name: 'Save & Download' }).click();
  return new Uint8Array(await readFile((await (await pending).path())!));
}
async function render(bytes: Uint8Array) {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await pdfjs.getDocument({
    data: new Uint8Array(bytes),
    standardFontDataUrl: `${process.cwd().replaceAll('\\', '/')}/node_modules/pdfjs-dist/standard_fonts/`,
  }).promise;
  const page = await doc.getPage(1);
  const canvas = createCanvas(595, 842);
  await page.render({
    canvas: canvas as unknown as HTMLCanvasElement,
    viewport: page.getViewport({ scale: 1 }),
  }).promise;
  const content = await page.getTextContent();
  const annotations = await page.getAnnotations();
  const pixels = canvas.getContext('2d').getImageData(0, 0, 595, 842).data;
  const ops = await page.getOperatorList();
  const fonts = Object.fromEntries(
    Object.keys(content.styles).map((id) => [
      id,
      page.commonObjs.has(id) ? page.commonObjs.get(id).name : 'unknown',
    ]),
  );
  await doc.loadingTask.destroy();
  return { pixels, content, annotations, ops, fonts, OPS: pdfjs.OPS };
}
function changedPixels(a: Uint8ClampedArray, b: Uint8ClampedArray, box: number[]) {
  let changed = 0;
  for (let y = Math.floor(box[1]); y < box[1] + box[3]; y++)
    for (let x = Math.floor(box[0]); x < box[0] + box[2]; x++) {
      const i = (y * 595 + x) * 4;
      if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 30)
        changed++;
    }
  return changed;
}

test('sidebar expands workspace, persists, toolbar arrows track both ends at desktop sizes', async ({
  page,
}) => {
  const { tool, surface } = await open(page);
  const viewport = surface.locator('xpath=../../..');
  const before = (await viewport.boundingBox())!.width;
  await page.getByRole('button', { name: 'Hide sidebar', exact: true }).click();
  await expect.poll(async () => (await viewport.boundingBox())!.width).toBeGreaterThan(before + 240);
  await expect(page.getByRole('complementary', { name: 'Workspace', exact: true })).toBeHidden();
  for (const [width, height] of [
    [1366, 768],
    [1440, 900],
    [1920, 1080],
    [2560, 1440],
  ]) {
    await page.setViewportSize({ width, height });
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      .toBe(true);
    expect(
      (await tool.getByRole('complementary', { name: 'Inspector' }).boundingBox())!.width,
    ).toBeLessThanOrEqual(252);
  }
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.getByRole('button', { name: 'Show sidebar', exact: true }).click();
  await expect
    .poll(async () => Math.round((await page.locator('#workspace-sidebar').boundingBox())!.x))
    .toBe(0);
  const right = tool.getByRole('button', { name: 'Scroll tools right' });
  await expect(right).toBeVisible();
  const strip = tool.getByRole('toolbar');
  await strip.evaluate((e) => {
    e.scrollLeft = e.scrollWidth;
  });
  await expect(right).toHaveCount(0);
  await expect(tool.getByRole('button', { name: 'Scroll tools left' })).toBeVisible();
  await strip.evaluate((e) => {
    e.scrollLeft = 0;
  });
  await expect(tool.getByRole('button', { name: 'Scroll tools left' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Hide sidebar', exact: true }).click();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Show sidebar', exact: true })).toBeVisible();
});

for (const [label, kind] of [
  ['Highlight', 'highlight'],
  ['Draw', 'ink'],
  ['Rectangle', 'rect'],
  ['Ellipse', 'ellipse'],
  ['Line', 'line'],
  ['Arrow', 'line'],
  ['Whiteout', 'whiteout'],
] as const) {
  test(`${label}: defaults, style, direct move, resize, history, delete and rendered PDF`, async ({
    page,
  }) => {
    const { tool, surface, inspector, original } = await open(page);
    await tool.getByRole('button', { name: label, exact: true }).click();
    await expect(inspector.getByText('Settings for the next object.')).toBeVisible();
    if (label !== 'Whiteout') await inspector.getByLabel('Opacity', { exact: true }).fill('60');
    if (label === 'Highlight') await inspector.getByRole('radio', { name: '#86efac' }).click();
    else if (label === 'Rectangle' || label === 'Ellipse') {
      await inspector.getByRole('button', { name: 'None', exact: true }).first().click();
      await inspector.getByLabel('Fill', { exact: true }).fill('#3366cc');
      await inspector.getByLabel('Stroke width').fill('4');
    } else
      await inspector
        .getByLabel(label === 'Whiteout' ? 'Cover color' : 'Color', { exact: true })
        .fill('#3366cc');
    await drag(page, surface, [100, 220], [230, 275]);
    await expect(surface.locator('[data-object-id]')).toHaveCount(1);
    // Drag directly, including while Highlight/Draw remain active.
    await drag(page, surface, [160, 245], [180, 260]);
    const object = surface.locator('[data-object-id]');
    const afterMove = await object.innerHTML();
    await tool.getByRole('button', { name: 'Undo', exact: true }).click();
    expect(await object.innerHTML()).not.toBe(afterMove);
    await tool.getByRole('button', { name: 'Redo', exact: true }).click();
    expect(await object.innerHTML()).toBe(afterMove);
    const handle = surface.locator(`[data-handle="${kind === 'line' ? 'p2' : 'se'}"]`);
    await handle.scrollIntoViewIfNeeded();
    const hb = (await handle.boundingBox())!;
    await page.mouse.move(hb.x + hb.width / 2, hb.y + hb.height / 2);
    await page.mouse.down();
    await page.mouse.move(hb.x + 30, hb.y + 20, { steps: 6 });
    await page.mouse.up();
    if (kind === 'rect' || kind === 'ellipse' || kind === 'whiteout')
      await inspector.getByLabel('Rotation').fill('20');
    await inspector.getByRole('button', { name: 'Delete', exact: true }).click();
    await expect(object).toHaveCount(0);
    await tool.getByRole('button', { name: 'Undo', exact: true }).click();
    await expect(object).toHaveCount(1);
    const output = await render(await save(page, tool));
    const before = await render(original);
    expect(changedPixels(before.pixels, output.pixels, [110, 225, 185, 105])).toBeGreaterThan(40);
    if (label !== 'Whiteout') expect(JSON.stringify(output.ops.argsArray)).toContain('0.6');
  });
}

test('Add Text controls immediately apply and survive output with spacing and alignment', async ({
  page,
}) => {
  const { tool, surface, inspector } = await open(page);
  await tool.getByRole('button', { name: 'Add Text', exact: true }).click();
  await inspector.getByLabel('Font', { exact: true }).selectOption('Courier');
  await inspector.getByLabel('Size', { exact: true }).fill('20');
  await inspector.getByRole('button', { name: 'Bold', exact: true }).click();
  await inspector.getByRole('button', { name: 'Italic', exact: true }).click();
  await inspector.getByLabel('Color', { exact: true }).fill('#3366cc');
  await inspector.getByLabel('Letter spacing').fill('1');
  await expect(inspector.getByLabel('Line spacing')).toHaveValue('1.25');
  await inspector.getByLabel('Line spacing').fill('1.5');
  await inspector.getByLabel('Opacity').fill('70');
  await drag(page, surface, [100, 220], [400, 260]);
  await tool.getByLabel('Text', { exact: true }).fill('ABCD\nEFGH');
  await page.keyboard.press('Escape');
  await inspector.getByRole('radio', { name: 'Right', exact: true }).click();
  await expect(inspector.getByLabel('Font', { exact: true })).toHaveValue('Courier');
  const t = surface.locator('text').first();
  await expect(t).toHaveAttribute('textLength', '51');
  await inspector.getByLabel('Size', { exact: true }).fill('24');
  await expect.poll(async () => Number(await t.getAttribute('textLength'))).toBeCloseTo(60.6);
  await tool.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(inspector.getByLabel('Size', { exact: true })).toHaveValue('20');
  await tool.getByRole('button', { name: 'Redo', exact: true }).click();
  const result = await render(await save(page, tool));
  const items = result.content.items.filter((i) => 'str' in i && i.str.trim());
  const added = items.filter((i) => 'transform' in i && i.transform[5] < 650);
  expect(
    added
      .map((i) => ('str' in i ? i.str : ''))
      .join('')
      .replaceAll(' ', ''),
  ).toBe('ABCDEFGH');
  expect(JSON.stringify(result.ops.argsArray)).toContain('#3366cc');
  expect(JSON.stringify(result.ops.argsArray)).toContain('0.7');
});

test('existing styled text preserves Times Bold Italic, blue, size and baseline in exported PDF', async ({
  page,
}) => {
  const { tool, surface, inspector } = await open(page);
  await tool.getByRole('button', { name: 'Edit Text', exact: true }).click();
  await surface.locator('rect:has(title)').first().click();
  await expect(inspector.getByLabel('Font', { exact: true })).toHaveValue('Times');
  await expect(inspector.getByRole('button', { name: 'Bold', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(inspector.getByRole('button', { name: 'Italic', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(inspector.getByLabel('Color', { exact: true })).toHaveValue('#3366cc');
  await tool.getByLabel('Text', { exact: true }).fill('Invoice Ref');
  await page.keyboard.press('Escape');
  const result = await render(await save(page, tool));
  const replacement = result.content.items.find((i) => 'str' in i && i.str === 'Invoice Ref');
  expect(replacement && 'transform' in replacement ? replacement.transform : null).toEqual([
    18, 0, 0, 18, 72, 746,
  ]);
  expect(replacement && 'fontName' in replacement ? result.fonts[replacement.fontName] : '').toBe(
    'Times-BoldItalic',
  );
  // Original text deliberately remains: this verifies the disclosed overlay behavior.
  expect(result.content.items.some((i) => 'str' in i && i.str === 'Invoice Number')).toBe(true);
});

test('transparent image: file picker, aspect resize, rotate, opacity, history and PDF alpha', async ({
  page,
}) => {
  const { tool, surface, inspector, original } = await open(page);
  const image = createCanvas(100, 50);
  image.getContext('2d').fillStyle = '#ff0000';
  image.getContext('2d').fillRect(20, 10, 60, 30);
  const picker = page.waitForEvent('filechooser');
  await tool.getByRole('button', { name: 'Image', exact: true }).click();
  await expect(inspector.getByLabel('Opacity')).toBeVisible();
  await (
    await picker
  ).setFiles({ name: 'transparent.png', mimeType: 'image/png', buffer: image.toBuffer('image/png') });
  await expect(surface.locator('image')).toHaveCount(1);
  await inspector.getByLabel('X', { exact: true }).fill('150');
  await inspector.getByLabel('Y', { exact: true }).fill('220');
  await inspector.getByLabel('W', { exact: true }).fill('200');
  await expect(inspector.getByLabel('H', { exact: true })).toHaveValue('100');
  await inspector.getByLabel('Rotation').fill('30');
  await inspector.getByLabel('Opacity').fill('50');
  await drag(page, surface, [250, 270], [270, 280]);
  await inspector.getByRole('button', { name: 'Duplicate', exact: true }).click();
  await expect(surface.locator('image')).toHaveCount(2);
  await inspector.getByRole('button', { name: 'Delete', exact: true }).click();
  await tool.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(surface.locator('image')).toHaveCount(2);
  await tool.getByRole('button', { name: 'Redo', exact: true }).click();
  const bytes = await save(page, tool);
  const result = await render(bytes);
  expect(changedPixels((await render(original)).pixels, result.pixels, [150, 200, 250, 170])).toBeGreaterThan(
    100,
  );
  const pdf = await PDFDocument.load(bytes);
  expect(pdf.context.enumerateIndirectObjects().some(([, o]) => o.toString().includes('/SMask'))).toBe(true);
  expect(JSON.stringify(result.ops.argsArray)).toContain('0.5');
});

test('operation settings are exposed before uploading, and Edit & Markup is first', async ({ page }) => {
  await page.goto('/tools');
  const headings = page.getByRole('heading', { level: 2 });
  await expect(headings.first()).toHaveText('Edit & Markup');
  for (const [slug, label] of [
    ['crop-pdf', 'Top'],
    ['watermark-pdf', 'Watermark text'],
    ['add-page-numbers', 'Start counter at'],
  ]) {
    await page.goto(`/${slug}`);
    // Different tool controls retain their existing labels and layouts.
    await expect(page.getByLabel(label, { exact: true })).toBeVisible();
  }
  await page.goto('/ocr-pdf');
  await expect(page.getByRole('button', { name: 'English', exact: true })).toBeVisible();
  await expect(page.getByRole('radio', { name: 'OCR every page', exact: true })).toBeVisible();
});

test('links and comments: defaults, move, resize, edit, delete, history and annotation output', async ({
  page,
}) => {
  const { tool, surface, inspector } = await open(page);
  await tool.getByRole('button', { name: 'Link', exact: true }).click();
  await inspector.getByLabel('Web address').fill('https://example.com/review');
  await drag(page, surface, [100, 200], [250, 230]);
  await drag(page, surface, [170, 215], [190, 225]);
  await inspector.getByLabel('W', { exact: true }).fill('180');
  await tool.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(inspector.getByLabel('W', { exact: true })).toHaveValue('150');
  await tool.getByRole('button', { name: 'Redo', exact: true }).click();
  await inspector.getByRole('button', { name: 'Delete', exact: true }).click();
  await tool.getByRole('button', { name: 'Undo', exact: true }).click();
  await tool.getByRole('button', { name: 'Comment', exact: true }).click();
  await inspector.getByLabel('Comment text').fill('Review this total');
  await inspector.getByLabel('Color', { exact: true }).fill('#93c5fd');
  await drag(page, surface, [320, 220], [320, 220]);
  await expect(inspector.getByLabel('Comment text')).toHaveValue('Review this total');
  await drag(page, surface, [320, 220], [340, 240]);
  await inspector.getByLabel('Comment text').fill('Checked by finance');
  await tool.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(inspector.getByLabel('Comment text')).toHaveValue('Review this total');
  await tool.getByRole('button', { name: 'Redo', exact: true }).click();
  const output = await render(await save(page, tool));
  const link = output.annotations.find((a) => a.subtype === 'Link');
  expect(link?.url).toBe('https://example.com/review');
  expect(link?.rect.map(Math.round)).toEqual([120, 602, 300, 632]);
  const comment = output.annotations.find((a) => a.subtype === 'Text');
  expect(comment?.contentsObj?.str).toBe('Checked by finance');
  expect(comment?.rect.map(Math.round)).toEqual([330, 590, 352, 612]); // pdf.js normalizes comment icons to 22pt.
});

test('text drag, resize, keyboard nudges, cancel and export coordinates across zoom levels', async ({
  page,
}) => {
  const { tool, surface, inspector } = await open(page);
  await tool.getByRole('button', { name: 'Add Text', exact: true }).click();
  await drag(page, surface, [100, 200], [320, 240]);
  await tool.getByLabel('Text', { exact: true }).fill('Move me');
  await page.keyboard.press('Escape');
  for (const zoom of ['Zoom out', 'Zoom in', 'Zoom in']) {
    await tool.getByRole('button', { name: zoom, exact: true }).click();
    const x = Number(await inspector.getByLabel('X', { exact: true }).inputValue());
    const y = Number(await inspector.getByLabel('Y', { exact: true }).inputValue());
    await drag(page, surface, [x + 30, y + 10], [x + 50, y + 20]);
    await expect
      .poll(async () => Number(await inspector.getByLabel('X', { exact: true }).inputValue()))
      .toBeCloseTo(x + 20, 0);
    await expect
      .poll(async () => Number(await inspector.getByLabel('Y', { exact: true }).inputValue()))
      .toBeCloseTo(y + 10, 0);
  }
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Shift+ArrowDown');
  await expect(inspector.getByLabel('X', { exact: true })).toHaveValue('161');
  await expect(inspector.getByLabel('Y', { exact: true })).toHaveValue('240');
  const handle = surface.locator('[data-handle=e]');
  await handle.scrollIntoViewIfNeeded();
  const b = (await handle.boundingBox())!;
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + 30, b.y + b.height / 2, { steps: 4 });
  await page.mouse.up();
  const resizeZoom = (await surface.boundingBox())!.width / 595;
  expect(Number(await inspector.getByLabel('W', { exact: true }).inputValue())).toBeCloseTo(
    220 + (30 - b.width / 2) / resizeZoom,
    0,
  );
  const width = await inspector.getByLabel('W', { exact: true }).inputValue();
  await tool.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(inspector.getByLabel('W', { exact: true })).toHaveValue('220');
  await tool.getByRole('button', { name: 'Redo', exact: true }).click();
  await expect(inspector.getByLabel('W', { exact: true })).toHaveValue(width);
  // Cancel a live drag; it must neither leave a moved object nor add a history step.
  await surface.scrollIntoViewIfNeeded();
  const box = (await surface.boundingBox())!;
  const z = box.width / 595;
  await page.mouse.move(box.x + 190 * z, box.y + 250 * z);
  await page.mouse.down();
  await page.mouse.move(box.x + 230 * z, box.y + 260 * z, { steps: 4 });
  await page.keyboard.press('Escape');
  await page.mouse.up();
  const result = await render(await save(page, tool));
  const item = result.content.items.find((i) => 'str' in i && i.str === 'Move me');
  expect(item && 'transform' in item ? item.transform.slice(4).map(Math.round) : null).toEqual([163, 586]);
});

test('signature image can be transformed, undone and rendered from the exported PDF', async ({ page }) => {
  const { tool, inspector, surface, original } = await open(page);
  await tool.getByRole('button', { name: 'Signature', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Add your signature' });
  await dialog.getByRole('radio', { name: 'Blue', exact: true }).click();
  const pad = (await dialog.getByLabel('Signature drawing pad').boundingBox())!;
  await page.mouse.move(pad.x + 60, pad.y + 100);
  await page.mouse.down();
  for (let i = 1; i < 20; i++) await page.mouse.move(pad.x + 60 + i * 15, pad.y + 100 + Math.sin(i) * 25);
  await page.mouse.up();
  await dialog.getByRole('button', { name: 'Use signature', exact: true }).click();
  await inspector.getByLabel('X', { exact: true }).fill('100');
  await inspector.getByLabel('Y', { exact: true }).fill('220');
  await inspector.getByLabel('W', { exact: true }).fill('180');
  await inspector.getByLabel('Rotation').fill('15');
  await inspector.getByLabel('Opacity').fill('80');
  await drag(page, surface, [160, 230], [180, 250]);
  await inspector.getByRole('button', { name: 'Delete', exact: true }).click();
  await tool.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(surface.locator('image')).toHaveCount(1);
  const output = await render(await save(page, tool));
  expect(changedPixels((await render(original)).pixels, output.pixels, [95, 200, 245, 150])).toBeGreaterThan(
    100,
  );
});

test('no-fill shape leaves its interior transparent in the PDF', async ({ page }) => {
  const { tool, surface, original } = await open(page);
  await tool.getByRole('button', { name: 'Rectangle', exact: true }).click();
  await drag(page, surface, [100, 220], [260, 300]);
  const output = await render(await save(page, tool));
  const before = await render(original);
  expect(changedPixels(before.pixels, output.pixels, [110, 230, 140, 60])).toBe(0);
  expect(changedPixels(before.pixels, output.pixels, [98, 218, 164, 84])).toBeGreaterThan(100);
});

test('Redact toolbar carries current edits into real redaction and verifies the saved result', async ({
  page,
}) => {
  const { tool, surface } = await open(page);
  await tool.getByRole('button', { name: 'Add Text', exact: true }).click();
  await drag(page, surface, [100, 220], [360, 250]);
  await tool.getByLabel('Text', { exact: true }).fill('Confidential account');
  await page.keyboard.press('Escape');
  await tool.getByRole('button', { name: 'Redact', exact: true }).click();
  await expect(page).toHaveURL(/\/redact-pdf$/);
  const redact = page.getByRole('region', { name: 'Redact PDF tool' });
  await redact.getByLabel('Text to find').fill('Confidential account');
  await redact.getByRole('button', { name: 'Find', exact: true }).click();
  await redact.getByRole('button', { name: 'Mark 1 match', exact: true }).click();
  const pending = page.waitForEvent('download');
  await redact.getByRole('button', { name: /^Redact 1 page/ }).click();
  const output = await render(new Uint8Array(await readFile((await (await pending).path())!)));
  expect(output.content.items.filter((i) => 'str' in i && i.str.trim())).toHaveLength(0);
  // Marked content is black in the rasterized page; surrounding page remains white.
  const at = (x: number, y: number) => output.pixels[(y * 595 + x) * 4];
  expect(at(120, 230)).toBeLessThan(40);
  expect(at(500, 500)).toBeGreaterThan(230);
});
