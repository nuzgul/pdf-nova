import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { PDFDocument, PDFName, StandardFonts } from 'pdf-lib';
import { changedPixels, renderPage } from '../support/pdf-inspect';

/**
 * Styles a plain edit must keep (owner, 2026-11-06: "preserve the original style no matter what"): outlined text,
 * a different colour per word, slanted (synthetic italic) text, and text inside a form XObject. The page is edited
 * in the browser, the typing view is checked, and the saved PDF is compared with one that draws the edited text
 * natively in the original style.
 */
const LINES = (outline: string, total: string, slant: string, form: string) => ({
  page: [
    `BT /F2 20 Tf 2 Tr 1.2 w 1 0 0 RG 0 0 1 rg 60 760 Td (${outline}) Tj ET`,
    `BT /F1 14 Tf 0 Tr 60 700 Td 0 0 1 rg (${total.split(' ')[0]} ) Tj 1 0 0 rg (${total.split(' ')[1]}) Tj ET`,
    `BT 0 g /F1 14 Tf 1 0 0.21 1 60 640 Tm (${slant}) Tj ET`,
    'q /X1 Do Q',
  ].join('\n'),
  form: `BT 0 g /F1 14 Tf 60 580 Td (${form}) Tj ET`,
});

async function pdf(lines: ReturnType<typeof LINES>) {
  const doc = await PDFDocument.create();
  const fonts = {
    F1: (await doc.embedFont(StandardFonts.Helvetica)).ref,
    F2: (await doc.embedFont(StandardFonts.HelveticaBold)).ref,
  };
  const form = doc.context.register(
    doc.context.flateStream(lines.form, {
      Type: 'XObject',
      Subtype: 'Form',
      BBox: [0, 0, 595, 842],
      Resources: { Font: fonts },
    }),
  );
  const page = doc.addPage([595, 842]);
  page.node.set(PDFName.of('Resources'), doc.context.obj({ Font: fonts, XObject: { X1: form } }));
  page.node.set(PDFName.of('Contents'), doc.context.register(doc.context.flateStream(lines.page)));
  return doc.save();
}

test('outlined, two-colour, slanted and form text keep their style while typing and when saved', async ({
  page,
}) => {
  const original = await pdf(LINES('Outline title', 'Total due', 'Slanted words', 'Form text here'));
  const reference = await pdf(LINES('Outlien title', 'Totla due', 'Slatned words', 'Form txet here'));
  await page.goto('/edit-pdf');
  const tool = page.getByRole('region', { name: 'Edit PDF Text tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'styles.pdf', mimeType: 'application/pdf', buffer: Buffer.from(original) });
  const surface = tool.getByRole('application', { name: 'Page 1 editing surface' });
  await expect(surface.locator('rect[data-text-run]').first()).toBeVisible({ timeout: 20_000 });
  await tool.getByRole('button', { name: 'Edit Text', exact: true }).click();
  const z = (await surface.boundingBox())!.width / 595;
  const field = tool.getByLabel('Text', { exact: true });
  const edit = async (x: number, baseline: number, from: string, to: string) => {
    await surface.click({ position: { x: x * z, y: (842 - baseline - 5) * z } });
    await expect(field).toHaveValue(from);
    await field.fill(to);
  };

  await edit(80, 760, 'Outline title', 'Outlien title');
  // Only the changed glyphs are drawn again (same width: " title" stays the page's own), as the export writes
  // them: blue fill, red 1.2 pt outline.
  const outlined = surface.locator('tspan', { hasText: /^en$/ });
  await expect(outlined).toHaveAttribute('fill', '#0000ff');
  await expect(outlined).toHaveAttribute('stroke', '#ff0000');
  await expect(outlined).toHaveAttribute('stroke-width', '1.2');

  await edit(70, 700, 'Total due', 'Totla due');
  await expect(surface.locator('tspan', { hasText: /^la$/ })).toHaveAttribute('fill', '#0000ff');
  // The red word did not change: the page's own glyphs show it.
  await expect(surface.locator('tspan', { hasText: /^due$/ })).toHaveCount(0);

  await edit(80, 640, 'Slanted words', 'Slatned words');
  await expect(surface.locator('text', { hasText: /^tn$/ })).toHaveAttribute(
    'transform',
    /^matrix\(1 0 -0.21 1 /,
  );

  await edit(80, 580, 'Form text here', 'Form txet here');
  await surface.click({ position: { x: 8, y: 8 } });

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: 'Download PDF', exact: true }).click(),
  ]);
  const out = new Uint8Array(await readFile((await download.path())!));
  expect(changedPixels(await renderPage(reference, 1, 2), await renderPage(out, 1, 2), 40)).toBe(0);
});
