import { readFile } from 'node:fs/promises';
import { degrees, PDFDocument, StandardFonts } from 'pdf-lib';
import { expect, test } from '@playwright/test';

async function rotatedPdf(): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const page = doc.addPage([595, 842]);
  page.drawText('Upright heading', { x: 72, y: 760, size: 16, font });
  page.drawText('Stamped at thirty degrees', { x: 150, y: 400, size: 14, font, rotate: degrees(30) });
  return Buffer.from(await doc.save());
}

test('rotated text is edited at its angle under zoom and saved at the same angle and origin', async ({
  page,
}) => {
  await page.goto('/edit-pdf');
  const tool = page.getByRole('region', { name: 'Edit PDF Text tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'rotated.pdf', mimeType: 'application/pdf', buffer: await rotatedPdf() });
  const surface = tool.getByRole('application', { name: 'Page 1 editing surface' });
  const runs = surface.locator('rect[data-text-run]');
  await expect(runs).toHaveCount(2);
  await tool.getByRole('button', { name: 'Zoom in' }).click();
  // The hit area turns with the text (clockwise as seen: 360 − 30).
  const rotated = runs.nth(1);
  await expect(rotated).toHaveAttribute('transform', /^rotate\(330 /);
  await rotated.click();
  const editor = tool.getByLabel('Text', { exact: true });
  await expect(editor).toHaveValue('Stamped at thirty degrees');
  await editor.fill('Stamped at thirty turns');
  await page.keyboard.press('Escape');
  await expect(tool.getByLabel('Rotation')).toHaveValue('330');

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: 'Save & Download' }).click(),
  ]);
  const bytes = new Uint8Array(await readFile((await download.path())!));
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await pdfjs.getDocument({ data: bytes }).promise;
  const items = (await (await doc.getPage(1)).getTextContent()).items.flatMap((i) =>
    'str' in i && i.str.trim() ? [{ str: i.str, t: i.transform as number[] }] : [],
  );
  await doc.loadingTask.destroy();
  expect(items.some((i) => i.str === 'Stamped at thirty degrees')).toBe(false);
  const edited = items.find((i) => i.str === 'Stamped at thirty turns');
  expect(edited).toBeDefined();
  expect((Math.atan2(edited!.t[1], edited!.t[0]) * 180) / Math.PI).toBeCloseTo(30, 1);
  expect(Math.abs(edited!.t[4] - 150)).toBeLessThan(0.5);
  expect(Math.abs(edited!.t[5] - 400)).toBeLessThan(0.5);
  expect(Math.hypot(edited!.t[2], edited!.t[3])).toBeCloseTo(14, 2);
});
