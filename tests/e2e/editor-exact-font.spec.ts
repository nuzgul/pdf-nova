import { readFile } from 'node:fs/promises';
import fontkit from '@pdf-lib/fontkit';
import { createCanvas, loadImage } from '@napi-rs/canvas';
import { PDFDocument } from 'pdf-lib';
import { expect, test, type Locator, type Page } from '@playwright/test';
import type { Raster } from '../support/pdf-inspect';

/** A line set in an embedded subset of a very recognisable face (Pacifico). */
async function scriptPdf(): Promise<Buffer> {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const font = await doc.embedFont(await readFile('public/fonts/library/pacifico/pacifico-400-normal.woff'), {
    subset: true,
  });
  doc.addPage([595, 842]).drawText('Handwritten greeting', { x: 72, y: 700, size: 28, font });
  return Buffer.from(await doc.save());
}

async function shot(page: Page, surface: Locator): Promise<Raster> {
  const b = (await surface.boundingBox())!;
  const z = b.width / 595;
  // The line's area: x 60–400, baseline 142 (842 − 700) with room for ascenders and descenders.
  const png = await page.screenshot({
    clip: { x: b.x + 60 * z, y: b.y + 100 * z, width: 340 * z, height: 60 * z },
  });
  const image = await loadImage(png);
  const canvas = createCanvas(image.width, image.height);
  canvas.getContext('2d').drawImage(image, 0, 0);
  const data = canvas.getContext('2d').getImageData(0, 0, image.width, image.height).data;
  return { width: image.width, height: image.height, data };
}

/**
 * Correlation of the two crops' 4×4 block luminance: canvas and DOM text antialias (and hint) differently,
 * which the blocks wash out, while another typeface changes the shapes themselves.
 */
function similarity(a: Raster, b: Raster, n = 4): number {
  const blocks = (r: Raster) => {
    const out: number[] = [];
    for (let y = 0; y + n <= r.height; y += n)
      for (let x = 0; x + n <= r.width; x += n) {
        let sum = 0;
        for (let dy = 0; dy < n; dy++)
          for (let dx = 0; dx < n; dx++) {
            const i = ((y + dy) * r.width + x + dx) * 4;
            sum += 0.299 * r.data[i] + 0.587 * r.data[i + 1] + 0.114 * r.data[i + 2];
          }
        out.push(sum / (n * n));
      }
    return out;
  };
  const [p, q] = [blocks(a), blocks(b)];
  const mean = (v: number[]) => v.reduce((s, x) => s + x, 0) / v.length;
  const [mp, mq] = [mean(p), mean(q)];
  let [num, dp, dq] = [0, 0, 0];
  p.forEach((x, i) => {
    num += (x - mp) * (q[i] - mq);
    dp += (x - mp) ** 2;
    dq += (q[i] - mq) ** 2;
  });
  return num / Math.sqrt(dp * dq);
}

test('an unchanged EXACT replacement is previewed in the PDF’s own embedded font', async ({ page }) => {
  await page.goto('/edit-pdf');
  const tool = page.getByRole('region', { name: 'Edit PDF Text tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'script.pdf', mimeType: 'application/pdf', buffer: await scriptPdf() });
  const surface = tool.getByRole('application', { name: 'Page 1 editing surface' });
  await expect(surface.locator('rect[data-text-run]')).toHaveCount(1);
  await tool.getByRole('button', { name: 'Select & Move', exact: true }).click();
  await page.mouse.move(0, 0);
  const before = await shot(page, surface);

  await tool.getByRole('button', { name: 'Edit Text', exact: true }).click();
  await surface.locator('rect[data-text-run]').click();
  await expect(tool.getByLabel('Text', { exact: true })).toHaveValue('Handwritten greeting');
  await page.keyboard.press('Escape');
  const inspector = tool.getByRole('complementary', { name: 'Inspector' });
  await expect(
    inspector.getByRole('button', { name: /Font Library: .*Pacifico.*\(original\)/ }),
  ).toBeVisible();
  // The preview text uses the face built from pdf.js's program for the embedded font (pdf-face.ts) first.
  const text = surface.locator('g[font-family]', { hasText: 'Handwritten greeting' });
  await expect(text).toHaveAttribute('font-family', /^"nova-g_[^"]+", /);
  await surface.click({ position: { x: 5, y: 5 } }); // deselect: no frame over the text
  await page.mouse.move(0, 0);
  await page.evaluate(() => document.fonts.ready);
  const exact = await shot(page, surface);

  // The same text in a standard font, for scale.
  await surface.locator('g[data-object-id]', { hasText: 'Handwritten greeting' }).click();
  await inspector.getByRole('button', { name: 'Use standard PDF fonts' }).click();
  await surface.click({ position: { x: 5, y: 5 } });
  await page.mouse.move(0, 0);
  const standard = await shot(page, surface);

  // Measured: about 0.87 for the embedded face against 0.55 for Helvetica in the same place (0.79 against 0.50
  // on another Windows machine: the absolute level depends on the renderer, the gap is what matters).
  const own = similarity(before, exact);
  expect(own).toBeGreaterThan(0.75);
  expect(similarity(before, standard)).toBeLessThan(own - 0.15);
});
