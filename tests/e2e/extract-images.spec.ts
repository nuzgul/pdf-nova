import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { unzipSync } from 'fflate';
import {
  concatTransformationMatrix,
  drawObject,
  PDFDocument,
  PDFName,
  popGraphicsState,
  pushGraphicsState,
} from 'pdf-lib';
import { expect, test, type Page } from '@playwright/test';
import { alphaPng, imagesFixture, pixelsOf } from '../support/pdf-images';
import { makePdf } from './fixtures';

test.describe.configure({ timeout: 120_000 });

async function open(page: Page, name: string, buffer: Buffer | Uint8Array) {
  await page.goto('/extract-pdf-images');
  const tool = page.getByRole('region', { name: 'Extract Images from PDF tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name, mimeType: 'application/pdf', buffer: Buffer.from(buffer) });
  return tool;
}

/** Show every picture, however small (the fixture pictures are a few pixels wide). */
async function showAll(tool: ReturnType<Page['getByRole']>) {
  await tool.getByLabel('Hide pictures smaller than').fill('0');
}

test('Extract images saves the JPEG untouched and decodes alpha, CMYK, indexed and 1-bit pictures to PNG', async ({
  page,
}) => {
  const { jpeg, bytes } = await imagesFixture();
  const tool = await open(page, 'album.pdf', bytes);
  await showAll(tool);
  await tool.getByRole('button', { name: 'Extract images' }).click();
  // photo (stored twice, once), PNG with soft mask, CMYK, indexed, 1-bit grey, stencil mask, form picture.
  await expect(tool.getByText('7 images', { exact: true })).toBeVisible();
  await expect(tool.getByRole('img', { name: /^Image 1, 64 by 32 pixels/ })).toBeVisible();

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: /^Download 7 images \(ZIP\)/ }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('album_images.zip');
  const files = unzipSync(new Uint8Array(await readFile((await download.path())!)));
  const names = Object.keys(files).sort();
  expect(names).toHaveLength(7);
  expect(names.every((n) => /^album_image-0\d\.(jpg|png)$/.test(n))).toBe(true);

  // The JPEG is the very same bytes that are stored in the PDF.
  const jpgs = names.filter((n) => n.endsWith('.jpg'));
  expect(jpgs).toHaveLength(1);
  expect(Buffer.from(files[jpgs[0]]).equals(Buffer.from(jpeg))).toBe(true);

  // Everything else is a PNG a real decoder reads; find each one by its size and colours.
  const pngs = await Promise.all(
    names.filter((n) => n.endsWith('.png')).map(async (n) => ({ n, px: await pixelsOf(files[n]) })),
  );
  expect(pngs).toHaveLength(6);
  const sized = (w: number, h: number) => pngs.filter((p) => p.px.width === w && p.px.height === h);

  // Soft mask: opaque red on the left, exactly the source alpha on the right.
  const [alpha] = sized(8, 4);
  const source = await pixelsOf(alphaPng());
  expect(alpha.px.at(1, 2)).toEqual([255, 0, 0, 255]);
  expect(alpha.px.at(6, 2)[3]).toBe(source.at(6, 2)[3]);
  expect(alpha.px.at(6, 2)[2]).toBeGreaterThan(250);

  const small = sized(2, 1).map((p) => ({ a: p.px.at(0), b: p.px.at(1) }));
  expect(small).toHaveLength(3);
  const isCmyk = small.find((s) => s.a[0] < 60 && s.a[1] > 140 && s.a[2] > 200); // cyan then magenta
  expect(isCmyk, 'CMYK cyan').toBeDefined();
  expect(isCmyk!.b[0]).toBeGreaterThan(200);
  expect(isCmyk!.b[1]).toBeLessThan(80);
  expect(small).toContainEqual({ a: [255, 0, 0, 255], b: [0, 0, 255, 255] }); // indexed
  expect(small).toContainEqual({ a: [0, 255, 0, 255], b: [255, 255, 0, 255] }); // form XObject picture

  // 1-bit grey (1 = white) and the stencil mask (paints where the bit is 0), both 8 × 2.
  const eight = sized(8, 2);
  expect(eight).toHaveLength(2);
  const row = (p: (typeof eight)[number], y: number) =>
    Array.from({ length: 8 }, (_, x) => (p.px.at(x, y)[0] === 255 ? 1 : 0)).join('');
  expect(eight.map((p) => `${row(p, 0)}/${row(p, 1)}`).sort()).toEqual([
    '10101010/11110000',
    '11001100/00001111',
  ]);
});

test('Extract images downloads a single picture directly and lists only the selected pages', async ({
  page,
}) => {
  const { jpeg, bytes } = await imagesFixture();
  const tool = await open(page, 'album.pdf', bytes);
  await showAll(tool);
  await tool.getByRole('button', { name: 'Extract images' }).click();
  await expect(tool.getByText('7 images', { exact: true })).toBeVisible();

  await tool.getByRole('button', { name: 'Select none' }).click();
  await tool.getByRole('checkbox', { name: 'Select image 1' }).check();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: /^Download image/ }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('album_image-01.jpg');
  expect(Buffer.from(await readFile((await download.path())!)).equals(Buffer.from(jpeg))).toBe(true);

  // Page 3 only: no JPEG there, four pictures.
  await tool.getByRole('radio', { name: 'Custom range' }).click();
  await tool.getByLabel('Page range').fill('3');
  await tool.getByRole('button', { name: 'Extract images' }).click();
  await expect(tool.getByText('4 images', { exact: true })).toBeVisible();
  await expect(tool.getByText(/as stored in the PDF/)).toHaveCount(0);

  // The size filter hides small pictures and says how many.
  await tool.getByLabel('Hide pictures smaller than').fill('5');
  await expect(tool.getByText('0 images (4 smaller than 5 px hidden)', { exact: true })).toBeVisible();
  await expect(tool.getByText(/Every picture found is smaller than 5 px/)).toBeVisible();
});

test('Extract images decodes a JPEG 2000 scan in the browser', async ({ page }) => {
  const jp2 = await readFile(path.resolve('tests/e2e/assets/scan.jp2'));
  const doc = await PDFDocument.create();
  const sheet = doc.addPage([600, 200]);
  const image = doc.context.register(
    doc.context.stream(jp2, {
      Type: 'XObject',
      Subtype: 'Image',
      Width: 1200,
      Height: 400,
      Filter: PDFName.of('JPXDecode'),
    }),
  );
  const name = sheet.node.newXObject('Scan', image);
  sheet.pushOperators(
    pushGraphicsState(),
    concatTransformationMatrix(600, 0, 0, 200, 0, 0),
    drawObject(name),
    popGraphicsState(),
  );
  const tool = await open(page, 'scan.pdf', await doc.save());
  await tool.getByRole('button', { name: 'Extract images' }).click();
  await expect(tool.getByText('1 image', { exact: true })).toBeVisible();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: 'Download image' }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('scan_image-01.png');
  const px = await pixelsOf(new Uint8Array(await readFile((await download.path())!)));
  expect([px.width, px.height]).toEqual([1200, 400]);
  // A scanned invoice: white paper with dark text.
  let dark = 0;
  for (let y = 0; y < 400; y += 4) for (let x = 0; x < 1200; x += 4) if (px.at(x, y)[0] < 100) dark++;
  expect(dark).toBeGreaterThan(200);
  expect(px.at(2, 2)).toEqual([255, 255, 255, 255]);
});

test('Extract images says when a PDF holds no pictures', async ({ page }) => {
  const tool = await open(page, 'text.pdf', await makePdf(2));
  await tool.getByRole('button', { name: 'Extract images' }).click();
  await expect(tool.getByText(/No pictures were found on these pages/)).toBeVisible();
});
