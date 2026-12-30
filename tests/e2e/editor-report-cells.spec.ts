import fontkit from '@pdf-lib/fontkit';
import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { PDFDocument } from 'pdf-lib';

/** A row of a printed report (made-up amounts): cells that touch, a point off each other's baseline. */
const CELLS: [string, number, number][] = [
  ['7,250', 138.72, 700],
  ['5 017 300,000', 161.64, 701.44],
  ['4 128,935', 225.6, 701.44],
  ['1 306,410', 273.7, 701.44],
];

test('a click inside a number puts the cursor there, and typing leaves the cells beside it alone', async ({
  page,
}) => {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const font = await doc.embedFont(readFileSync('public/fonts/library/tinos/tinos-700-normal.woff'));
  const sheet = doc.addPage([595, 842]);
  for (const [text, x, y] of CELLS) sheet.drawText(text, { x, y, size: 9.96, font });
  const buffer = Buffer.from(await doc.save());

  await page.goto('/edit-pdf');
  const tool = page.getByRole('region', { name: 'Edit PDF Text tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'report.pdf', mimeType: 'application/pdf', buffer });
  const surface = tool.getByRole('application', { name: 'Page 1 editing surface' });
  await expect(surface.locator('rect[data-text-run]')).toHaveCount(CELLS.length);
  await tool.getByRole('button', { name: 'Edit Text', exact: true }).click();

  // Between "5 0" and "17": the end of the third character.
  const [cell, x, y] = CELLS[1];
  const zoom = (await surface.boundingBox())!.width / 595;
  const at = x + font.widthOfTextAtSize(cell.slice(0, 3), 9.96);
  await surface.click({ position: { x: at * zoom, y: (842 - y - 3) * zoom } });
  const box = surface.locator('xpath=..').locator('textarea');
  await expect(box).toBeFocused();
  await expect(box).toHaveValue(cell);
  const height = (await box.boundingBox())!.height;
  await page.keyboard.type('3');
  await expect(box).toHaveValue('5 0317 300,000');
  // One line high, starting where the number starts: the cursor stays on the digits.
  const typed = (await box.boundingBox())!;
  expect(typed.height).toBeCloseTo(height, 0);
  const left = (await surface.boundingBox())!.x + (x - 2) * zoom;
  expect(Math.abs(typed.x - left)).toBeLessThan(1.5);
  expect(
    await box.evaluate((el: HTMLTextAreaElement) => [el.scrollWidth - el.clientWidth, el.scrollLeft]),
  ).toEqual([0, 0]);
  await page.keyboard.press('Escape');
  // The three other cells are still offered on their own.
  await expect(surface.locator('rect[data-text-run]')).toHaveCount(CELLS.length - 1);
});
