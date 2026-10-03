import { readFile } from 'node:fs/promises';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { expect, test, type Locator, type Page } from '@playwright/test';

/** Inspector controls: draft number fields, merged undo steps and the colour picker (plan S18–S20). */

async function fixture() {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595, 842]);
  const helvetica = await pdf.embedFont(StandardFonts.Helvetica);
  page.drawText('Amount due: 1,250.00 EUR', {
    x: 72,
    y: 700,
    size: 10.5,
    font: helvetica,
    color: rgb(0.1, 0.1, 0.1),
  });
  return Buffer.from(await pdf.save());
}

/** Opens the fixture and lifts its line of text, which stays selected in the Inspector. */
async function liftText(page: Page) {
  await page.goto('/pdf-editor');
  const tool = page.getByRole('region', { name: 'PDF Editor tool' });
  await tool
    .locator('input[type=file]')
    .first()
    .setInputFiles({ name: 'controls.pdf', mimeType: 'application/pdf', buffer: await fixture() });
  const surface = tool.getByRole('application');
  await expect(surface).toBeVisible({ timeout: 20000 });
  await tool.getByRole('button', { name: 'Edit Text', exact: true }).click();
  await surface.locator('rect:has(title)').first().click();
  await page.keyboard.press('Escape');
  const inspector = tool.getByRole('complementary', { name: 'Inspector' });
  await expect(inspector.getByLabel('Text content')).toBeVisible();
  return {
    tool,
    inspector,
    undo: tool.getByRole('button', { name: 'Undo', exact: true }),
    redo: tool.getByRole('button', { name: 'Redo', exact: true }),
  };
}

async function exported(page: Page, tool: Locator) {
  const pending = page.waitForEvent('download');
  await tool.getByRole('button', { name: 'Save & Download' }).click();
  const bytes = new Uint8Array(await readFile((await (await pending).path())!));
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await pdfjs.getDocument({
    data: bytes,
    standardFontDataUrl: `${process.cwd().replaceAll('\\', '/')}/node_modules/pdfjs-dist/standard_fonts/`,
  }).promise;
  const p = await doc.getPage(1);
  const items = (await p.getTextContent()).items.flatMap((i) => ('str' in i ? [i] : []));
  const ops = await p.getOperatorList();
  const args = (op: number) => ops.fnArray.flatMap((f, i) => (f === op ? [ops.argsArray[i]] : []));
  const result = {
    items,
    fills: args(pdfjs.OPS.setFillRGBColor).map(String),
    gstates: JSON.stringify(args(pdfjs.OPS.setGState)),
  };
  await doc.loadingTask.destroy();
  return result;
}

test('Size keeps decimals, typing is one undo step, Escape restores and [−]/[+] step by 0.5', async ({
  page,
}) => {
  const { tool, inspector, undo, redo } = await liftText(page);
  const size = inspector.getByLabel('Size', { exact: true });
  await expect(size).toHaveValue('10.5');
  await expect(size).toHaveAttribute('step', 'any');

  await size.click();
  await size.press('Control+a');
  await size.pressSequentially('11.5', { delay: 30 });
  await size.press('Enter');
  await expect(size).toHaveValue('11.5');
  await undo.click();
  await expect(size).toHaveValue('10.5');
  await redo.click();
  await expect(size).toHaveValue('11.5');

  // Clearing the field never applies 0 or the minimum; Escape restores the value.
  await size.click();
  await size.fill('');
  await size.press('Escape');
  await expect(size).toHaveValue('11.5');

  await inspector.getByRole('button', { name: 'Increase size' }).click();
  await expect(size).toHaveValue('12');
  await inspector.getByRole('button', { name: 'Decrease size' }).click();
  await expect(size).toHaveValue('11.5');

  const { items } = await exported(page, tool);
  const edited = items.find((i) => i.str === 'Amount due: 1,250.00 EUR' && i.transform[0] !== 10.5);
  expect(edited?.transform[0]).toBeCloseTo(11.5, 2);
});

test('Text content typing is one undo step and re-clicking the active alignment records nothing', async ({
  page,
}) => {
  const { inspector, undo, redo } = await liftText(page);
  const content = inspector.getByLabel('Text content');
  const before = await content.inputValue();
  await content.click();
  await content.press('End');
  await content.pressSequentially(' Hello', { delay: 40 });
  await expect(content).toHaveValue(`${before} Hello`);
  await undo.click();
  await expect(content).toHaveValue(before);
  await redo.click();
  await page.waitForTimeout(900); // outside the merge window
  await inspector.getByRole('radio', { name: 'Left', exact: true }).click();
  // The click changed nothing, so the next undo still removes the typed text.
  await undo.click();
  await expect(content).toHaveValue(before);
});

test('colour picker: live HSV drag is one undo step, HEX/opacity export, keyboard and Escape', async ({
  page,
}) => {
  const { tool, inspector, undo } = await liftText(page);
  const color = inspector.getByLabel('Color', { exact: true });
  const swatch = inspector.getByRole('button', { name: 'Color picker' });
  const picker = page.getByRole('dialog', { name: 'Color picker' });
  const original = await color.inputValue();

  await swatch.click();
  await expect(picker).toBeVisible();
  const box = (await picker.boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.y + box.height).toBeLessThanOrEqual(900);
  const eyeDropper = await page.evaluate(() => 'EyeDropper' in window);
  await expect(picker.getByRole('button', { name: 'Pick a color from the screen' })).toHaveCount(
    eyeDropper ? 1 : 0,
  );

  const area = (await picker.getByRole('slider', { name: 'Saturation and brightness' }).boundingBox())!;
  await page.mouse.move(area.x + 10, area.y + 10);
  await page.mouse.down();
  await page.mouse.move(area.x + area.width * 0.8, area.y + area.height * 0.3, { steps: 15 });
  await page.mouse.up();
  await expect(color).not.toHaveValue(original);
  await picker.getByRole('slider', { name: 'Hue' }).fill('120');
  await page.keyboard.press('Escape');
  await expect(picker).toBeHidden();
  await expect(inspector.getByLabel('Text content')).toBeVisible(); // still selected
  await undo.click();
  await expect(color).toHaveValue(original);

  // Keyboard: Enter opens, Tab enters the picker, arrows change the colour without moving the object.
  const x = await inspector.getByLabel('X', { exact: true }).inputValue();
  await swatch.focus();
  await page.keyboard.press('Enter');
  await expect(picker).toBeVisible();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Shift+ArrowUp');
  await expect(color).not.toHaveValue(original);
  await expect(inspector.getByLabel('X', { exact: true })).toHaveValue(x);
  await page.keyboard.press('Escape');
  await expect(picker).toBeHidden();
  await expect(swatch).toBeFocused();

  await swatch.click();
  await picker.getByLabel('Hex', { exact: true }).fill('#3366CC');
  await picker.getByLabel('Color opacity').fill('70');
  await expect(color).toHaveValue('#3366cc');
  await expect(inspector.getByLabel('Opacity', { exact: true })).toHaveValue('70');
  await inspector.getByText('Typography', { exact: true }).click(); // an outside click closes it
  await expect(picker).toBeHidden();
  await swatch.click();
  await expect(
    picker.getByRole('group', { name: 'Recent' }).getByRole('button').first(),
  ).toHaveAccessibleName('#3366cc');
  await page.keyboard.press('Escape');

  const { fills, gstates } = await exported(page, tool);
  expect(fills).toContain('#3366cc');
  expect(gstates).toContain('["ca",0.7]');
});
