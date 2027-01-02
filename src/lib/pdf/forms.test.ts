import { degrees, PDFDocument } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import { fillForm, readForm, tidyFieldName } from './forms';

async function sampleForm(): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([600, 800]);
  const form = doc.getForm();
  const name = form.createTextField('applicant.name');
  name.addToPage(page, { x: 50, y: 700, width: 200, height: 20 });
  const zip = form.createTextField('zip');
  zip.setMaxLength(5);
  zip.addToPage(page, { x: 300, y: 700, width: 80, height: 20 });
  const notes = form.createTextField('notes');
  notes.enableMultiline();
  notes.addToPage(page, { x: 50, y: 560, width: 300, height: 100 });
  form.createCheckBox('agree').addToPage(page, { x: 50, y: 520, width: 14, height: 14 });
  const plan = form.createRadioGroup('plan');
  plan.addOptionToPage('basic', page, { x: 50, y: 480, width: 14, height: 14 });
  plan.addOptionToPage('premium', page, { x: 120, y: 480, width: 14, height: 14 });
  const country = form.createDropdown('country');
  country.addOptions(['France', 'Morocco', 'Spain']);
  country.addToPage(page, { x: 50, y: 440, width: 150, height: 20 });
  const langs = form.createOptionList('languages');
  langs.addOptions(['Arabic', 'English', 'French']);
  langs.enableMultiselect();
  langs.addToPage(page, { x: 250, y: 380, width: 150, height: 60 });
  const id = form.createTextField('case.id');
  id.setText('A-1001');
  id.enableReadOnly();
  id.addToPage(page, { x: 400, y: 700, width: 100, height: 20 });

  // A rotated second page: widget boxes must come back in visual (as displayed) coordinates.
  const rotated = doc.addPage([600, 800]);
  rotated.setRotation(degrees(90));
  form.createTextField('rotated').addToPage(rotated, { x: 100, y: 200, width: 150, height: 30 });
  return doc.save();
}

describe('PDF forms', () => {
  it('tidies machine field names for display', () => {
    expect(tidyFieldName('topmostSubform[0].Page1[0].first_name[0]')).toBe('First name');
    expect(tidyFieldName('dateOfBirth')).toBe('Date Of Birth');
  });

  it('reads fields, values and widget positions', async () => {
    const { fields, xfa } = await readForm(await sampleForm());
    expect(xfa).toBe(false);
    const byName = Object.fromEntries(fields.map((f) => [f.name, f]));
    expect(Object.keys(byName)).toEqual([
      'applicant.name',
      'zip',
      'notes',
      'agree',
      'plan',
      'country',
      'languages',
      'case.id',
      'rotated',
    ]);
    expect(byName.zip).toMatchObject({ kind: 'text', maxLength: 5, value: '', label: 'Zip' });
    expect(byName['applicant.name'].label).toBe('Name');
    expect(byName.notes.multiline).toBe(true);
    expect(byName.plan).toMatchObject({ kind: 'radio', options: ['basic', 'premium'] });
    expect(byName.plan.widgets.map((w) => w.option)).toEqual(['basic', 'premium']);
    expect(byName.languages).toMatchObject({ kind: 'list', multiSelect: true });
    expect(byName['case.id']).toMatchObject({ readOnly: true, value: 'A-1001' });
    // pdf-lib widens widget rects by half the 1 pt border, hence the tolerance.
    const near = (w: { x: number; y: number; w: number; h: number }, e: [number, number, number, number]) =>
      [w.x, w.y, w.w, w.h].forEach((v, i) => expect(Math.abs(v - e[i])).toBeLessThanOrEqual(1));
    // Page 1 (no rotation): top-left origin → y = 800 − 700 − 20.
    expect(byName['applicant.name'].widgets[0].page).toBe(0);
    near(byName['applicant.name'].widgets[0], [50, 80, 200, 20]);
    // Page 2 is rotated 90° clockwise (displayed 800 × 600): the bottom edge becomes the left edge and the
    // left edge the top, so user (100,200) 150×30 shows at x=200 (from the left), y=100 (from the top), 30×150.
    expect(byName.rotated.widgets[0].page).toBe(1);
    near(byName.rotated.widgets[0], [200, 100, 30, 150]);
  });

  it('fills every field type and keeps read-only fields unchanged', async () => {
    const out = await fillForm(
      await sampleForm(),
      {
        'applicant.name': 'Amélie Durand',
        zip: '75001',
        notes: 'Line one\nLine two',
        agree: true,
        plan: 'premium',
        country: 'Morocco',
        languages: ['Arabic', 'French'],
        'case.id': 'HACKED',
      },
      { flatten: false },
    );
    const { fields } = await readForm(out);
    const v = Object.fromEntries(fields.map((f) => [f.name, f.value]));
    expect(v).toMatchObject({
      'applicant.name': 'Amélie Durand',
      zip: '75001',
      notes: 'Line one\nLine two',
      agree: true,
      plan: 'premium',
      country: 'Morocco',
      languages: ['Arabic', 'French'],
      'case.id': 'A-1001',
    });
  });

  it('flattens the values into the page', async () => {
    const out = await fillForm(
      await sampleForm(),
      { 'applicant.name': 'Flat Value', agree: true },
      { flatten: true },
    );
    expect((await readForm(out)).fields).toHaveLength(0);
    const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
    const doc = await pdfjs.getDocument({ data: out.slice() }).promise;
    const text = (await (await doc.getPage(1)).getTextContent()).items
      .map((i) => ('str' in i ? i.str : ''))
      .join('');
    await doc.loadingTask.destroy();
    expect(text).toContain('Flat Value');
  });

  it('refuses values the form cannot hold', async () => {
    const pdf = await sampleForm();
    await expect(fillForm(pdf, { zip: '123456' }, { flatten: false })).rejects.toMatchObject({
      code: 'INVALID_INPUT',
    });
    await expect(fillForm(pdf, { 'applicant.name': 'مرحبا' }, { flatten: false })).rejects.toMatchObject({
      code: 'UNSUPPORTED',
    });
    await expect(fillForm(pdf, { missing: 'x' }, { flatten: false })).rejects.toMatchObject({
      code: 'INVALID_INPUT',
    });
  });
});
