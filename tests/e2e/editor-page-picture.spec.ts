import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createCanvas } from '@napi-rs/canvas';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { PDFDocument, PDFName, PDFRawStream, rgb, StandardFonts } from 'pdf-lib';
import { pagePixels, type Pixels } from './scan-fixture';

/**
 * Images of a native PDF in the editor (owner master prompt 2026-11-21, part 7 "actual PDF image object"): a click
 * takes the page's own image off the page as a picture object; moved, it is saved as the SAME image XObject drawn
 * elsewhere (not embedded again, not re-compressed); deleted, its draw leaves the page content; replaced, the new
 * picture takes its place. Every check reads the downloaded PDF.
 */
const DPI = 144;
const PT = DPI / 72;
const [W, H] = [480, 300];
/** The picture and the tinted panel it lies on, in points from the top left. */
const PICTURE = { x: 300, y: 60, w: 120, h: 80 };
const PANEL = { x: 280, y: 40, w: 180, h: 140 };

/** A picture with a dark frame, a blue body and a yellow bar: 240 × 160 px. */
function picture() {
  const canvas = createCanvas(240, 160);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#1c2a44';
  ctx.fillRect(0, 0, 240, 160);
  ctx.fillStyle = '#2f6fd0';
  ctx.fillRect(8, 8, 224, 144);
  ctx.fillStyle = '#f2c230';
  ctx.fillRect(40, 60, 160, 40);
  return canvas.toBuffer('image/png');
}

async function source(): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const page = doc.addPage([W, H]);
  page.drawText('Quarterly report', { x: 40, y: H - 60, size: 16, font });
  page.drawText('Figures are in thousands of euros.', { x: 40, y: H - 100, size: 11, font });
  // A tinted panel under the picture: a white cover would show on it.
  page.drawRectangle({
    x: PANEL.x,
    y: H - PANEL.y - PANEL.h,
    width: PANEL.w,
    height: PANEL.h,
    color: rgb(0.99, 0.94, 0.8),
  });
  page.drawImage(await doc.embedPng(picture()), {
    x: PICTURE.x,
    y: H - PICTURE.y - PICTURE.h,
    width: PICTURE.w,
    height: PICTURE.h,
  });
  page.drawText('Signed in Lyon', { x: 40, y: H - 250, size: 11, font });
  return doc.save();
}

async function open(page: Page) {
  const pdf = await source();
  await page.goto('/pdf-editor');
  const tool = page.getByRole('region', { name: 'PDF Editor tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'report.pdf', mimeType: 'application/pdf', buffer: Buffer.from(pdf) });
  const surface = tool.getByRole('application', { name: 'Page 1 editing surface' });
  await expect(surface).toBeVisible({ timeout: 30_000 });
  return { tool, surface, pdf };
}

async function mouse(page: Page, surface: Locator) {
  const b = (await surface.boundingBox())!;
  const k = b.width / W;
  const at = (x: number, y: number): [number, number] => [b.x + x * k, b.y + y * k];
  return {
    click: (x: number, y: number) => page.mouse.click(...at(x, y)),
    async drag(x0: number, y0: number, x1: number, y1: number) {
      await page.mouse.move(...at(x0, y0));
      await page.mouse.down();
      await page.mouse.move(...at((x0 + x1) / 2, (y0 + y1) / 2), { steps: 4 });
      await page.mouse.move(...at(x1, y1), { steps: 4 });
      await page.mouse.up();
    },
  };
}

async function saved(page: Page, tool: Locator): Promise<Uint8Array> {
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: 'Download PDF' }).click(),
  ]);
  return new Uint8Array(await readFile((await download.path())!));
}

/** With SHOTS=<folder>: the page as rendered, saved as a PNG for the report (docs/doc-engines). */
async function shot(name: string, p: Pixels) {
  if (!process.env.SHOTS) return;
  const canvas = createCanvas(p.width, p.height);
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(p.width, p.height);
  image.data.set(p.data);
  ctx.putImageData(image, 0, 0);
  await mkdir(process.env.SHOTS, { recursive: true });
  await writeFile(join(process.env.SHOTS, name + '.png'), canvas.toBuffer('image/png'));
}

interface Area {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** The colour at a point of the page (channels as the renderer orders them). */
const at = (p: Pixels, x: number, y: number) => {
  const i = 4 * (Math.round(y * PT) * p.width + Math.round(x * PT));
  return [p.data[i], p.data[i + 1], p.data[i + 2]];
};
const same = (a: number[], b: number[], within = 3) => a.every((v, i) => Math.abs(v - b[i]) <= within);

function changedOutside(before: Pixels, after: Pixels, areas: Area[], slack = 1) {
  let count = 0;
  for (let y = 0; y < before.height; y++)
    for (let x = 0; x < before.width; x++) {
      const [u, v] = [x / PT, y / PT];
      if (
        areas.some(
          (a) => u >= a.x - slack && u < a.x + a.w + slack && v >= a.y - slack && v < a.y + a.h + slack,
        )
      )
        continue;
      const i = 4 * (y * before.width + x);
      if (
        before.data[i] !== after.data[i] ||
        before.data[i + 1] !== after.data[i + 1] ||
        before.data[i + 2] !== after.data[i + 2]
      )
        count++;
    }
  return count;
}

/** The image XObjects a file holds: how many, and their stored bytes. */
async function imagesOf(pdf: Uint8Array) {
  const doc = await PDFDocument.load(pdf);
  const found: Uint8Array[] = [];
  for (const [, object] of doc.context.enumerateIndirectObjects())
    if (object instanceof PDFRawStream && object.dict.get(PDFName.of('Subtype')) === PDFName.of('Image'))
      found.push(object.contents);
  return found;
}

test('an image of a PDF is taken off the page by a click and saved as the same image where it was put', async ({
  page,
}) => {
  test.setTimeout(180_000);
  const { tool, surface, pdf } = await open(page);
  const m = await mouse(page, surface);
  const [cx, cy] = [PICTURE.x + PICTURE.w / 2, PICTURE.y + PICTURE.h / 2];
  // Before anything is clicked, the panel says that pictures can be clicked.
  await expect(tool.locator('[data-picture-tip]')).toContainText(
    'Click a picture on the page to move, replace or remove it',
  );
  await m.click(cx, cy);
  await expect(tool.getByText('This picture was taken off the page')).toBeVisible({ timeout: 60_000 });
  const picked = surface.locator('[data-object-type="image"]');
  await expect(picked).toHaveCount(1);
  await expect(tool.getByText('This is the page’s own picture')).toBeVisible();

  // Left alone it is not a change.
  await m.click(60, 150);
  await expect(surface.locator('[data-object-id]')).toHaveCount(0);

  await m.click(cx, cy);
  await expect(picked).toHaveCount(1, { timeout: 60_000 });
  const [dx, dy] = [-230, 80];
  await m.drag(cx, cy, cx + dx, cy + dy);
  // The editor itself shows the page without the picture where it was (no ghost left under the moved one).
  const shown = (x: number, y: number) =>
    surface.evaluate(
      (svg, [px, py, width]) => {
        const canvas = svg.parentElement!.querySelector('canvas')!;
        const scale = canvas.width / width;
        const d = canvas
          .getContext('2d')!
          .getImageData(Math.round(px * scale), Math.round(py * scale), 1, 1).data;
        return [d[0], d[1], d[2]];
      },
      [x, y, W],
    );
  await expect
    .poll(async () => same(await shown(cx, cy), await shown(PANEL.x + 8, PANEL.y + 8), 6), {
      timeout: 30_000,
    })
    .toBe(true);

  const out = await saved(page, tool);
  const [before, after] = [await pagePixels(pdf, DPI), await pagePixels(out, DPI)];
  await shot('page-before', before);
  await shot('page-picture-moved', after);
  const moved = { x: PICTURE.x + dx, y: PICTURE.y + dy, w: PICTURE.w, h: PICTURE.h };
  // Where it was: the tinted panel, not a white cover. Where it was put: the picture, with its colours.
  const panel = at(before, PANEL.x + 8, PANEL.y + 8);
  expect(same(at(after, cx, cy), panel)).toBe(true);
  expect(same(at(after, PICTURE.x + 3, PICTURE.y + 3), panel)).toBe(true);
  expect(same(at(after, moved.x + moved.w / 2, moved.y + moved.h / 2), at(before, cx, cy))).toBe(true);
  expect(same(at(after, moved.x + 12, moved.y + 12), at(before, PICTURE.x + 12, PICTURE.y + 12))).toBe(true);
  expect(changedOutside(before, after, [PICTURE, moved])).toBe(0);

  // The file still holds ONE image, byte for byte the original: it was drawn elsewhere, not embedded again.
  const [was, now] = [await imagesOf(pdf), await imagesOf(out)];
  expect(was.filter((b) => b.length > 200)).toHaveLength(1);
  const pictures = now.filter((b) => b.length > 200);
  expect(pictures).toHaveLength(1);
  expect(Buffer.from(pictures[0]).equals(Buffer.from(was.find((b) => b.length > 200)!))).toBe(true);
  // And the text of the page is as it was.
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await pdfjs.getDocument({ data: out.slice() }).promise;
  const content = await (await doc.getPage(1)).getTextContent();
  await doc.loadingTask.destroy();
  const text = content.items.map((i) => ('str' in i ? i.str : '')).join(' ');
  expect(text).toContain('Quarterly report');
  expect(text).toContain('Signed in Lyon');
});

test('an image of a PDF is replaced in its place, or removed from the page content with Delete', async ({
  page,
}) => {
  test.setTimeout(180_000);
  const { tool, surface, pdf } = await open(page);
  const m = await mouse(page, surface);
  const [cx, cy] = [PICTURE.x + PICTURE.w / 2, PICTURE.y + PICTURE.h / 2];
  await m.click(cx, cy);
  const picked = surface.locator('[data-object-type="image"]');
  await expect(picked).toHaveCount(1, { timeout: 60_000 });

  // A red square in a 120 × 80 place: 80 × 80, centred, the panel showing on both sides.
  const canvas = createCanvas(100, 100);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#d01818';
  ctx.fillRect(0, 0, 100, 100);
  const chooser = page.waitForEvent('filechooser');
  await tool.getByRole('button', { name: 'Replace with a picture…' }).click();
  await (
    await chooser
  ).setFiles({ name: 'new.png', mimeType: 'image/png', buffer: canvas.toBuffer('image/png') });
  await expect(tool.getByText('This picture replaces the page’s own picture')).toBeVisible({
    timeout: 30_000,
  });

  let out = await saved(page, tool);
  const before = await pagePixels(pdf, DPI);
  let after = await pagePixels(out, DPI);
  await shot('page-picture-replaced', after);
  const panel = at(before, PANEL.x + 8, PANEL.y + 8);
  const isRed = (c: number[]) => Math.max(c[0], c[2]) > 150 && c[1] < 90 && Math.min(c[0], c[2]) < 90;
  expect(isRed(at(after, cx, cy))).toBe(true);
  expect(isRed(at(after, cx - 36, cy - 36))).toBe(true);
  expect(same(at(after, PICTURE.x + 8, cy), panel)).toBe(true);
  expect(same(at(after, PICTURE.x + PICTURE.w - 8, cy), panel)).toBe(true);
  expect(changedOutside(before, after, [PICTURE])).toBe(0);
  // The old image left the file: nothing draws it any more.
  const old = (await imagesOf(pdf)).find((b) => b.length > 200)!;
  expect((await imagesOf(out)).some((b) => Buffer.from(b).equals(Buffer.from(old)))).toBe(false);

  // Delete: the picture is gone from the page, the panel shows where it was.
  await picked.click();
  await page.keyboard.press('Delete');
  await expect(picked).toHaveCount(0);
  out = await saved(page, tool);
  after = await pagePixels(out, DPI);
  expect(same(at(after, cx, cy), panel)).toBe(true);
  expect(same(at(after, PICTURE.x + 3, PICTURE.y + 3), panel)).toBe(true);
  expect(changedOutside(before, after, [PICTURE])).toBe(0);
  expect((await imagesOf(out)).filter((b) => b.length > 200)).toHaveLength(0);
});

test('by the page’s layers: a picture on a panel is the picture, the panel beside it is the panel', async ({
  page,
}) => {
  const { tool, surface } = await open(page);
  const m = await mouse(page, surface);
  await tool.getByRole('button', { name: 'Select & Move', exact: true }).click();
  // The panel is listed as a shape of the page before anything is clicked: the click below has to choose.
  await expect(surface.locator('path[data-page-shape]')).toHaveCount(1);
  await m.click(PICTURE.x + PICTURE.w / 2, PICTURE.y + PICTURE.h / 2);
  await expect(surface.locator('[data-object-type="image"]')).toHaveCount(1, { timeout: 60_000 });
  await expect(tool.getByText('This is the page’s own picture')).toBeVisible();
  await page.keyboard.press('Escape');
  // The panel where no picture lies on it.
  await m.click(PANEL.x + 4, PANEL.y + 4);
  await expect(surface.locator('[data-object-type="rect"]')).toHaveCount(1);
  await expect(tool.locator('[data-inspector]')).toContainText('Page shape');
});
