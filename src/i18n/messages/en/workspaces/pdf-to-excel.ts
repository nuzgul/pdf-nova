import type { Plural } from '@/i18n/format';

/**
 * PDF to Excel workspace (src/features/pdf-to-excel). Shared converter strings: ./pdf-convert.ts.
 * Number examples ("1,250.00", "(300)", "12%") are typed as they are in English; keep their shape.
 */
const pdfToExcel = {
  /** Button above the columns. {pages} is a page count such as "3 pages". */
  convert: 'Convert {pages} to Excel',

  /** Left column. */
  settings: {
    layout: 'Workbook layout',
    perPage: 'Sheet per page',
    single: 'One sheet',
    /** {ocr} becomes a link to the OCR PDF tool. */
    info: 'Columns are found from how the text lines up, and numbers such as 1,250.00, (300) or 12% become real numbers. Merged cells, borders and colours are not copied. Scanned pages need {ocr} first.',
  },

  /** Problems shown to people; they mention the OCR PDF tool by name. */
  errors: {
    noText:
      'No selectable text was found — these pages look like scans. Run OCR PDF first, then convert the result to Excel.',
    outputInvalid: 'The spreadsheet could not be verified, so it was not saved.',
  },

  /** Result card. */
  result: {
    /** Under the file name: {sheets} and {rows} are the plural texts below. */
    detail: '{sheets} • {rows}',
    sheets: { one: '{count} sheet', other: '{count} sheets' } as Plural,
    rows: { one: '{count} row', other: '{count} rows' } as Plural,
    /** Pages without text. {pages} is a list such as "3" or "2-4"; {ocr} becomes a link to the OCR PDF tool. */
    emptyPages: {
      one: 'Page {pages} had no selectable text. Run {ocr} first to include them.',
      other: 'Pages {pages} had no selectable text. Run {ocr} first to include them.',
    } as Plural,
  },

  /** Preview panel. */
  preview: {
    title: 'Spreadsheet preview',
    /** Badge after a conversion. */
    split: {
      one: '{count} table row split into columns',
      other: '{count} table rows split into columns',
    } as Plural,
    /** Accessible name of the table. */
    table: 'First sheet preview',
    server: 'Converted by the server; open the workbook to review it.',
    empty: 'After conversion, the first rows of the workbook are shown here so you can check the columns.',
  },

  /** Progress. {page} is the page being read, {total} the number of pages. */
  steps: {
    reading: 'Reading tables on page {page} of {total}…',
  },
};

export default pdfToExcel;
