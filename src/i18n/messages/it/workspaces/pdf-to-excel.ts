import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** it: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/pdf-to-excel.ts). Missing or '' keys fall back to English. */
const pdfToExcel: DeepPartial<WorkspaceMessages['pdf-to-excel']> = {
  // Convert {pages} to Excel
  convert: '',
  settings: {
    // Workbook layout
    layout: '',
    // Sheet per page
    perPage: '',
    // One sheet
    single: '',
    // Columns are found from how the text lines up, and numbers such as 1,250.00, (300) or 12% become real numbers. Merged cells, borders and colours are not copied. Scanned pages need {ocr} first.
    info: '',
  },
  errors: {
    // No selectable text was found — these pages look like scans. Run OCR PDF first, then convert the result to Excel.
    noText: '',
    // The spreadsheet could not be verified, so it was not saved.
    outputInvalid: '',
  },
  result: {
    // {sheets} • {rows}
    detail: '',
    sheets: {
      // one: {count} sheet
      one: '',
      // other: {count} sheets
      other: '',
    },
    rows: {
      // one: {count} row
      one: '',
      // other: {count} rows
      other: '',
    },
    emptyPages: {
      // one: Page {pages} had no selectable text. Run {ocr} first to include them.
      one: '',
      // other: Pages {pages} had no selectable text. Run {ocr} first to include them.
      other: '',
    },
  },
  preview: {
    // Spreadsheet preview
    title: '',
    split: {
      // one: {count} table row split into columns
      one: '',
      // other: {count} table rows split into columns
      other: '',
    },
    // First sheet preview
    table: '',
    // Converted by the server; open the workbook to review it.
    server: '',
    // After conversion, the first rows of the workbook are shown here so you can check the columns.
    empty: '',
  },
  steps: {
    // Reading tables on page {page} of {total}…
    reading: '',
  },
};

export default pdfToExcel;
