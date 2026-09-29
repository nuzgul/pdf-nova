import {
  PDFCheckBox,
  PDFDropdown,
  PDFHexString,
  PDFName,
  PDFOptionList,
  PDFString,
  PDFRadioGroup,
  PDFRef,
  PDFSignature,
  PDFTextField,
  StandardFonts,
  type PDFDocument,
  type PDFField,
} from 'pdf-lib';
import { toVisualTopLeft, visualBox } from './geometry';
import { loadPdf, PdfOpError } from './ops';

export type FormFieldKind = 'text' | 'checkbox' | 'radio' | 'dropdown' | 'list' | 'signature' | 'button';
export type FormValue = string | boolean | string[];
export type FormValues = Record<string, FormValue>;

/** Where a field's widget sits: visual page points, top-left origin. */
export interface FormWidget {
  page: number;
  x: number;
  y: number;
  w: number;
  h: number;
  /** Radio buttons: the option this widget selects. */
  option?: string;
}

export interface FormFieldInfo {
  name: string;
  /** Human-readable name from the form (/TU tooltip), or a tidied version of the field name. */
  label: string;
  kind: FormFieldKind;
  value: FormValue;
  options?: string[];
  readOnly: boolean;
  required: boolean;
  multiline?: boolean;
  maxLength?: number;
  multiSelect?: boolean;
  /** Dropdowns that accept custom text. */
  editable?: boolean;
  widgets: FormWidget[];
}

export interface FormInfo {
  fields: FormFieldInfo[];
  /** The file carries an XFA form (filled through its AcroForm fields, XFA removed on save). */
  xfa: boolean;
}

function kindOf(field: PDFField): FormFieldKind {
  if (field instanceof PDFTextField) return 'text';
  if (field instanceof PDFCheckBox) return 'checkbox';
  if (field instanceof PDFRadioGroup) return 'radio';
  if (field instanceof PDFDropdown) return 'dropdown';
  if (field instanceof PDFOptionList) return 'list';
  if (field instanceof PDFSignature) return 'signature';
  return 'button';
}

function valueOf(field: PDFField): FormValue {
  if (field instanceof PDFTextField) return field.getText() ?? '';
  if (field instanceof PDFCheckBox) return field.isChecked();
  if (field instanceof PDFRadioGroup) return field.getSelected() ?? '';
  if (field instanceof PDFDropdown) return field.getSelected()[0] ?? '';
  if (field instanceof PDFOptionList) return field.getSelected();
  return '';
}

/** Map every page's annotation references to its index, to place widgets. */
function widgetPages(doc: PDFDocument): Map<string, number> {
  const map = new Map<string, number>();
  doc.getPages().forEach((page, index) => {
    const annots = page.node.Annots();
    if (!annots) return;
    for (let i = 0; i < annots.size(); i++) {
      const ref = annots.get(i);
      if (ref instanceof PDFRef) map.set(ref.toString(), index);
    }
  });
  return map;
}

/** "topmostSubform[0].Page1[0].first_name[0]" → "First name". */
export function tidyFieldName(name: string): string {
  const last = name.split('.').pop() ?? name;
  const words = last
    .replace(/\[\d+\]/g, '')
    .replace(/[_-]+/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .trim();
  return words ? words[0].toUpperCase() + words.slice(1) : name;
}

function labelOf(field: PDFField): string {
  const tu = field.acroField.dict.lookup(PDFName.of('TU'));
  const text = tu instanceof PDFString || tu instanceof PDFHexString ? tu.decodeText().trim() : '';
  return text || tidyFieldName(field.getName());
}

function describe(doc: PDFDocument): FormFieldInfo[] {
  const form = doc.getForm();
  const pages = doc.getPages();
  const refs = widgetPages(doc);
  return form.getFields().map((field) => {
    const kind = kindOf(field);
    const options =
      field instanceof PDFRadioGroup || field instanceof PDFDropdown || field instanceof PDFOptionList
        ? field.getOptions()
        : undefined;
    const widgets: FormWidget[] = [];
    field.acroField.getWidgets().forEach((widget, i) => {
      const ref = doc.context.getObjectRef(widget.dict);
      const index = ref ? refs.get(ref.toString()) : undefined;
      if (index === undefined) return;
      const box = visualBox(pages[index]);
      const r = widget.getRectangle();
      const a = toVisualTopLeft(box, r.x, r.y);
      const b = toVisualTopLeft(box, r.x + r.width, r.y + r.height);
      widgets.push({
        page: index,
        x: Math.min(a.x, b.x),
        y: Math.min(a.y, b.y),
        w: Math.abs(b.x - a.x),
        h: Math.abs(b.y - a.y),
        option: kind === 'radio' ? (options?.[i] ?? widget.getOnValue()?.decodeText()) : undefined,
      });
    });
    return {
      name: field.getName(),
      label: labelOf(field),
      kind,
      value: valueOf(field),
      options,
      readOnly: field.isReadOnly(),
      required: field.isRequired(),
      multiline: field instanceof PDFTextField ? field.isMultiline() : undefined,
      maxLength: field instanceof PDFTextField ? field.getMaxLength() : undefined,
      multiSelect: field instanceof PDFOptionList ? field.isMultiselect() : undefined,
      editable: field instanceof PDFDropdown ? field.isEditable() : undefined,
      widgets,
    };
  });
}

/** Fields of the PDF's interactive (AcroForm) form, with values and widget positions. */
export async function readForm(bytes: Uint8Array): Promise<FormInfo> {
  const doc = await loadPdf(bytes);
  const acro = doc.catalog.lookup(PDFName.of('AcroForm'));
  const xfa = Boolean(acro && 'get' in acro && (acro as { get(n: PDFName): unknown }).get(PDFName.of('XFA')));
  try {
    return { fields: describe(doc), xfa };
  } catch {
    throw new PdfOpError('UNSUPPORTED', 'The form in this PDF could not be read.');
  }
}

/**
 * Fill fields and save. Read-only fields are left alone. With `flatten`, the
 * filled values become part of the page and the fields are removed. Text is
 * written with the standard Helvetica font, which covers Latin (Windows-1252)
 * characters; other scripts are refused with a clear message.
 */
export async function fillForm(
  bytes: Uint8Array,
  values: FormValues,
  options: { flatten: boolean },
): Promise<Uint8Array> {
  const doc = await loadPdf(bytes);
  const form = doc.getForm();
  if (form.hasXFA()) form.deleteXFA();
  const font = await doc.embedFont(StandardFonts.Helvetica);

  for (const [name, value] of Object.entries(values)) {
    const field = form.getFields().find((f) => f.getName() === name);
    if (!field) throw new PdfOpError('INVALID_INPUT', `The field “${name}” does not exist in this form.`);
    if (field.isReadOnly()) continue;
    if (field instanceof PDFTextField) {
      const text = String(value);
      const max = field.getMaxLength();
      if (max !== undefined && text.length > max)
        throw new PdfOpError('INVALID_INPUT', `“${name}” allows at most ${max} characters.`);
      try {
        for (const line of text.split(/\r\n|\r|\n/)) font.encodeText(line);
      } catch {
        throw new PdfOpError(
          'UNSUPPORTED',
          `“${name}” contains characters this form’s font can’t write (only Latin letters, digits and common symbols).`,
        );
      }
      field.setText(text || undefined);
    } else if (field instanceof PDFCheckBox) {
      if (value) field.check();
      else field.uncheck();
    } else if (field instanceof PDFRadioGroup) {
      if (value) field.select(String(value));
      else field.clear();
    } else if (field instanceof PDFDropdown) {
      if (value) field.select(String(value));
      else field.clear();
    } else if (field instanceof PDFOptionList) {
      const list = Array.isArray(value) ? value : value ? [String(value)] : [];
      if (list.length) field.select(list);
      else field.clear();
    }
  }

  form.updateFieldAppearances(font);
  if (options.flatten) form.flatten({ updateFieldAppearances: false });
  return doc.save();
}
