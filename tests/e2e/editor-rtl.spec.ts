import { readFile } from 'node:fs/promises';
import fontkit from '@pdf-lib/fontkit';
import { PDFDocument } from 'pdf-lib';
import { expect, test } from '@playwright/test';

/** An Arabic invoice line in embedded Noto Naskh Arabic (precomposed glyphs, as the editor writes them). */
async function arabicPdf(): Promise<Buffer> {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const font = await doc.embedFont(
    await readFile('public/fonts/library/noto-naskh-arabic/noto-naskh-arabic-400-normal.woff'),
    { subset: true, features: { ccmp: false } },
  );
  const text = 'مرحبا بالعالم';
  doc
    .addPage([595, 842])
    .drawText(text, { x: 523 - font.widthOfTextAtSize(text, 18), y: 760, size: 18, font });
  return Buffer.from(await doc.save());
}

test('Arabic text is edited right to left and saved in reading order with Latin and digits', async ({
  page,
}) => {
  await page.goto('/edit-pdf');
  const tool = page.getByRole('region', { name: 'Edit PDF Text tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'arabic.pdf', mimeType: 'application/pdf', buffer: await arabicPdf() });
  const surface = tool.getByRole('application', { name: 'Page 1 editing surface' });
  const run = surface.locator('rect[data-text-run]');
  await expect(run).toHaveCount(1);
  await run.click();
  const editor = tool.getByLabel('Text', { exact: true });
  await expect(editor).toHaveAttribute('dir', 'auto');
  await expect(editor).toHaveValue('مرحبا بالعالم');
  const mixed = 'الإجمالي: 1,250.00 EUR';
  await editor.fill(mixed);
  await page.keyboard.press('Escape');
  // One line, growing leftwards from the original right edge.
  await tool
    .getByRole('radiogroup', { name: 'When text is longer' })
    .getByRole('radio', { name: 'Expand' })
    .click();
  // The preview lays the line out right to left, like the saved PDF.
  const line = surface.locator('text', { hasText: 'EUR' });
  await expect(line).toHaveAttribute('direction', 'rtl');
  // Anchored at its left edge and exactly as wide as the PDF font measures it (what the writer uses).
  const { box, x, width } = await line.evaluate((el) => {
    const t = el as SVGTextElement;
    return {
      box: { x: t.getBBox().x, width: t.getBBox().width },
      x: Number(t.getAttribute('x')),
      width: Number(t.getAttribute('textLength')),
    };
  });
  expect(Math.abs(box.x - x)).toBeLessThan(1);
  expect(Math.abs(box.width - width)).toBeLessThan(1);
  await expect(tool.getByText('Original text: removed from the file when you save.')).toBeVisible();

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: 'Save & Download' }).click(),
  ]);
  const bytes = new Uint8Array(await readFile((await download.path())!));
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await pdfjs.getDocument({ data: bytes }).promise;
  const text = (await (await doc.getPage(1)).getTextContent()).items
    .map((i) => ('str' in i ? i.str : ''))
    .join(' ');
  await doc.loadingTask.destroy();
  const compact = text.replace(/\s+/g, '');
  expect(compact).toContain('1,250.00');
  expect(compact).toContain('EUR');
  expect(compact).toContain('الإجمالي:');
  expect(compact).not.toContain('مرحبا'); // the original is removed
  expect(/[\u0000-\u001f]/.test(text)).toBe(false);
});
