import { degrees, rgb, StandardFonts } from 'pdf-lib';
import { loadPdf, PdfOpError } from './ops';
import { toUserSpace, visualBox } from './geometry';
import type { ShapeObject } from './editor-model';
export interface FieldProperties {
  kind: 'text' | 'checkbox' | 'dropdown' | 'radio';
  name: string;
  required: boolean;
  value: string;
  options: string;
  multiline: boolean;
}
export type FormObject = ShapeObject & { field: FieldProperties };
export async function buildForm(bytes: Uint8Array, objects: FormObject[]) {
  const doc = await loadPdf(bytes),
    form = doc.getForm();
  if (form.hasXFA())
    throw new PdfOpError('UNSUPPORTED', 'XFA forms cannot be extended here. Use a standard PDF or AcroForm.');
  if (objects.length > 500)
    throw new PdfOpError('INVALID_INPUT', 'Add no more than 500 fields per document.');
  const names = new Set(form.getFields().map((f) => f.getName()));
  const font = await doc.embedFont(StandardFonts.Helvetica),
    chars = new Set(font.getCharacterSet());
  for (const o of objects) {
    const f = o.field,
      name = f.name.trim();
    if (!name || name.length > 120 || /[.\x00-\x1f]/.test(name) || names.has(name))
      throw new PdfOpError(
        'INVALID_INPUT',
        'Every field needs a unique name (no periods or control characters), up to 120 characters.',
      );
    names.add(name);
    const page = doc.getPages()[o.page];
    if (!page || ![o.x, o.y, o.w, o.h].every(Number.isFinite) || o.w < 8 || o.h < 8)
      throw new PdfOpError('INVALID_INPUT', 'Fields must be at least 8 points wide and high.');
    const box = visualBox(page);
    if (o.x < 0 || o.y < 0 || o.x + o.w > box.visualWidth + 0.01 || o.y + o.h > box.visualHeight + 0.01)
      throw new PdfOpError('INVALID_INPUT', 'Keep form fields inside the page.');
    const values = f.options
      .split('\n')
      .map((v) => v.trim())
      .filter(Boolean);
    for (const c of (f.value + values.join('')).replace(/[\r\n]/g, ''))
      if (!chars.has(c.codePointAt(0)!))
        throw new PdfOpError(
          'UNSUPPORTED',
          'Form values currently require a Latin-compatible character set.',
        );
    if (
      (f.kind === 'dropdown' || f.kind === 'radio') &&
      (!values.length || values.length > 50 || new Set(values).size !== values.length)
    )
      throw new PdfOpError('INVALID_INPUT', 'Choose between 1 and 50 distinct options.');
    const at = (x: number, y: number, w: number, h: number) => ({
      ...toUserSpace(box, x, box.visualHeight - y - h),
      width: w,
      height: h,
      rotate: degrees(box.rotation),
      borderWidth: 0,
      backgroundColor: rgb(0.96, 0.96, 1),
      textColor: rgb(0.08, 0.1, 0.15),
      font,
    });
    if (f.kind === 'text') {
      const field = form.createTextField(name);
      if (f.required) field.enableRequired();
      if (f.multiline) field.enableMultiline();
      field.setText(f.value);
      field.addToPage(page, at(o.x, o.y, o.w, o.h));
      field.setFontSize(11);
    } else if (f.kind === 'checkbox') {
      const field = form.createCheckBox(name);
      if (f.required) field.enableRequired();
      field.addToPage(page, at(o.x, o.y, o.w, o.h));
      if (f.value === 'true') field.check();
    } else if (f.kind === 'dropdown') {
      const field = form.createDropdown(name);
      if (f.required) field.enableRequired();
      field.addOptions(values);
      if (f.value) {
        if (!values.includes(f.value))
          throw new PdfOpError('INVALID_INPUT', 'The default value must match an option.');
        field.select(f.value);
      }
      field.addToPage(page, at(o.x, o.y, o.w, o.h));
    } else {
      const field = form.createRadioGroup(name);
      if (f.required) field.enableRequired();
      const row = o.h / values.length,
        side = Math.min(18, row - 2);
      if (side < 8)
        throw new PdfOpError('INVALID_INPUT', 'Make the radio group taller so each option has room.');
      for (let i = 0; i < values.length; i++)
        field.addOptionToPage(values[i], page, at(o.x, o.y + i * row, side, side));
      if (f.value) {
        if (!values.includes(f.value))
          throw new PdfOpError('INVALID_INPUT', 'The default value must match an option.');
        field.select(f.value);
      }
    }
  }
  form.updateFieldAppearances(font);
  return doc.save();
}
