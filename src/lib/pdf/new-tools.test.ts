import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { PDFDocument, degrees } from 'pdf-lib';
import { createDocument, type CreateDocumentOptions } from './create';
import { buildForm, type FormObject } from './form-builder';
import { readForm, fillForm } from './forms';
import { compareText } from './compare';
const options: CreateDocumentOptions = {
  template: 'report',
  title: 'Report',
  subtitle: 'Quarterly update',
  body: 'Progress on the project',
  pageSize: 'A4',
  accent: '#3525cd',
  invoice: {
    number: '42',
    currency: 'USD',
    items: [{ description: 'Consulting', quantity: 2, price: 15.55 }],
  },
};
const field = (kind: FormObject['field']['kind'], name = kind): FormObject => ({
  id: name,
  page: 0,
  type: 'rect',
  x: 50,
  y: 80,
  w: 180,
  h: 80,
  stroke: '#3525cd',
  fill: '#e2dfff',
  strokeWidth: 1,
  opacity: 1,
  field: {
    kind,
    name,
    required: true,
    value: kind === 'text' ? 'Alice' : kind === 'checkbox' ? 'true' : 'Yes',
    options: 'Yes\nNo',
    multiline: false,
  },
});
describe('new local document tools', () => {
  it('creates blank, paginated and invoice PDFs and embeds a library font', async () => {
    for (const template of ['blank', 'letter', 'resume', 'report', 'invoice'] as const) {
      const out = await createDocument({ ...options, template });
      expect((await PDFDocument.load(out)).getPageCount()).toBe(1);
    }
    expect(
      (
        await PDFDocument.load(
          await createDocument({ ...options, body: 'A very long report section. '.repeat(3000) }),
        )
      ).getPageCount(),
    ).toBeGreaterThan(10);
    const bytes = await createDocument({
      ...options,
      font: {
        id: 'lato',
        name: 'Lato',
        library: true,
        bold: false,
        italic: false,
        subset: true,
        bytes: new Uint8Array(readFileSync('public/fonts/library/lato/lato-latin-400-normal.woff')),
      },
    });
    expect((await PDFDocument.load(bytes)).getPageCount()).toBe(1);
    await expect(createDocument({ ...options, body: '漢字' })).rejects.toThrow(/font/);
  });
  it('creates real text, checkbox, dropdown and radio fields that can be filled again', async () => {
    const doc = await PDFDocument.create();
    doc.addPage([595, 842]);
    const fields = (['text', 'checkbox', 'dropdown', 'radio'] as const).map((k, i) => ({
      ...field(k),
      y: 80 + i * 120,
    }));
    const output = await buildForm(await doc.save(), fields),
      reopened = await PDFDocument.load(output);
    expect(reopened.getForm().getFields()).toHaveLength(4);
    expect(reopened.getForm().getTextField('text').getText()).toBe('Alice');
    expect(reopened.getForm().getCheckBox('checkbox').isChecked()).toBe(true);
    expect(reopened.getForm().getDropdown('dropdown').getSelected()).toEqual(['Yes']);
    expect(reopened.getForm().getRadioGroup('radio').getSelected()).toBe('Yes');
    const info = await readForm(output);
    expect(info.fields.every((f) => f.required)).toBe(true);
    const filled = await fillForm(
      output,
      { text: 'Bob', checkbox: false, dropdown: 'No', radio: 'No' },
      { flatten: false },
    );
    expect((await PDFDocument.load(filled)).getForm().getTextField('text').getText()).toBe('Bob');
  });
  it('keeps field rectangles in visual coordinates on rotated/cropped pages', async () => {
    for (const rotation of [0, 90, 180, 270]) {
      const doc = await PDFDocument.create();
      const p = doc.addPage([595, 842]);
      p.setCropBox(20, 30, 500, 700);
      p.setRotation(degrees(rotation));
      const output = await buildForm(await doc.save(), [field('text')]);
      const widget = (await readForm(output)).fields[0].widgets[0];
      expect(widget.x).toBeCloseTo(50);
      expect(widget.y).toBeCloseTo(80);
      expect(widget.w).toBeCloseTo(180);
      expect(widget.h).toBeCloseTo(80);
    }
  });
  it('rejects duplicate names and unsupported option defaults', async () => {
    const doc = await PDFDocument.create();
    doc.addPage();
    const bytes = await doc.save();
    await expect(buildForm(bytes, [field('text'), field('text')])).rejects.toThrow(/unique name/);
    const bad = field('dropdown');
    bad.field.value = 'Missing';
    await expect(buildForm(bytes, [bad])).rejects.toThrow(/match an option/);
  });
  it('compares actual added/deleted words, whitespace and bounded large replacements', () => {
    const d = compareText('Hello Alice, welcome back.', 'Hello Bob, welcome back.');
    expect(
      d.parts
        .filter((p) => p.kind !== 'added')
        .map((p) => p.text)
        .join(''),
    ).toBe('Hello Alice, welcome back.');
    expect(
      d.parts
        .filter((p) => p.kind !== 'removed')
        .map((p) => p.text)
        .join(''),
    ).toBe('Hello Bob, welcome back.');
    expect(d.parts.some((p) => p.kind === 'removed' && p.text.includes('Alice'))).toBe(true);
    expect(compareText('one  two', 'one two', true).changed).toBe(false);
    expect(compareText('a '.repeat(1600), 'b '.repeat(1600)).coarse).toBe(true);
  });
});
