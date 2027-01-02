import { readFile } from 'node:fs/promises';
import { PDFDocument, PDFName, PDFString } from 'pdf-lib';
import { expect, test } from '@playwright/test';

test.describe.configure({ timeout: 90_000 });

async function formPdf(): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([595, 842]);
  const form = doc.getForm();
  const name = form.createTextField('applicant[0].fullName[0]');
  name.acroField.dict.set(PDFName.of('TU'), PDFString.of('Full name'));
  name.enableRequired();
  name.addToPage(page, { x: 60, y: 740, width: 250, height: 22 });
  form.createCheckBox('consent').addToPage(page, { x: 60, y: 700, width: 14, height: 14 });
  const plan = form.createRadioGroup('plan');
  plan.addOptionToPage('Monthly', page, { x: 60, y: 660, width: 14, height: 14 });
  plan.addOptionToPage('Yearly', page, { x: 140, y: 660, width: 14, height: 14 });
  const country = form.createDropdown('country');
  country.addOptions(['Canada', 'Morocco', 'Spain']);
  country.addToPage(page, { x: 60, y: 610, width: 160, height: 22 });
  return Buffer.from(await doc.save());
}

async function openForm(page: import('@playwright/test').Page, buffer: Buffer) {
  await page.goto('/fill-pdf-form');
  const tool = page.getByRole('region', { name: 'Fill PDF Form tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'application.pdf', mimeType: 'application/pdf', buffer });
  return tool;
}

test('Fill PDF Form fills every kind of field and saves an editable form', async ({ page }) => {
  const tool = await openForm(page, await formPdf());
  const fields = tool.getByRole('form', { name: 'Form fields' });
  // Human-readable label from the form (tooltip), with the required marker.
  await expect(tool.getByText(/1 required field still empty: Full name/)).toBeVisible();
  await fields.getByLabel('Full name').fill('Amélie Durand');
  await fields.getByLabel('Consent').check();
  await fields.getByRole('radio', { name: 'Yearly' }).check();
  await fields.getByLabel('Country').selectOption('Morocco');
  await expect(tool.getByText(/required field still empty/)).toBeHidden();

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: 'Save filled PDF' }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('application_filled.pdf');
  const doc = await PDFDocument.load(await readFile((await download.path())!));
  const form = doc.getForm();
  expect(form.getTextField('applicant[0].fullName[0]').getText()).toBe('Amélie Durand');
  expect(form.getCheckBox('consent').isChecked()).toBe(true);
  expect(form.getRadioGroup('plan').getSelected()).toBe('Yearly');
  expect(form.getDropdown('country').getSelected()).toEqual(['Morocco']);
  await expect(tool.getByText('Your file is ready')).toBeVisible();
});

test('Fill PDF Form can flatten the answers into the page', async ({ page }) => {
  const tool = await openForm(page, await formPdf());
  await tool.getByRole('form', { name: 'Form fields' }).getByLabel('Full name').fill('Flattened Person');
  await tool.getByRole('checkbox', { name: /Flatten the form/ }).check();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: 'Save filled PDF' }).click(),
  ]);
  const bytes = await readFile((await download.path())!);
  expect((await PDFDocument.load(bytes)).getForm().getFields()).toHaveLength(0);
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const pdf = await pdfjs.getDocument({ data: new Uint8Array(bytes) }).promise;
  const text = (await (await pdf.getPage(1)).getTextContent()).items
    .map((i) => ('str' in i ? i.str : ''))
    .join('');
  await pdf.loadingTask.destroy();
  expect(text).toContain('Flattened Person');
});

test('Fill PDF Form explains unsupported characters and PDFs without fields', async ({ page }) => {
  const tool = await openForm(page, await formPdf());
  await tool.getByRole('form', { name: 'Form fields' }).getByLabel('Full name').fill('مرحبا');
  await tool.getByRole('button', { name: 'Save filled PDF' }).click();
  await expect(tool.getByRole('alert').first()).toContainText('can’t write');

  await tool.getByRole('button', { name: /Close Document:/ }).click();
  await page.getByRole('button', { name: 'Discard Changes', exact: true }).click();
  const plain = await PDFDocument.create();
  plain.addPage();
  const again = await openForm(page, Buffer.from(await plain.save()));
  await expect(again.getByText('This PDF has no fillable fields')).toBeVisible();
  await expect(again.getByRole('link', { name: 'Open in Edit PDF' })).toBeVisible();
});
