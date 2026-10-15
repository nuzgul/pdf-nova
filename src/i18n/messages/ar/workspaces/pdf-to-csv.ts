import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/pdf-to-csv.ts). Missing or '' keys fall back to English. */
const pdfToCsv: DeepPartial<WorkspaceMessages['pdf-to-csv']> = {
  settings: {
    // CSV settings
    title: '',
    // One CSV file per
    mode: '',
    // Table
    table: '',
    // Page
    page: '',
    // Only the detected tables are exported; text around them is left out.
    tableHint: '',
    // Every line of the page is exported, tables in columns and other text in the first column.
    pageHint: '',
    // Delimiter
    delimiter: '',
    // Comma ( , )
    comma: '',
    // Semicolon ( ; )
    semicolon: '',
    // UTF-8 byte order mark
    bom: '',
    // Lets Excel show accented and non-Latin letters correctly. Turn off for tools that dislike it.
    bomHint: '',
    // Write numbers as plain numbers
    numbers: '',
    // 1,250.00 becomes 1250, (84.20) becomes -84.2 and $1,200 becomes 1200 in table rows. Turn off to keep the text as printed.
    numbersHint: '',
    // Decimal mark
    decimal: '',
    // Point ( 1250.5 )
    decimalPoint: '',
    // Comma ( 1250,5 )
    decimalComma: '',
    // Columns are found from how the text lines up. Cells that start with = + - or @ and are not numbers get a leading apostrophe so spreadsheets do not run them as formulas. Scanned pages need {ocr} first.
    info: '',
  },
  // The tables could not be read from this PDF.
  failed: '',
  // This PDF looks like a scan or a photo — its pages are images. Run OCR PDF first so the numbers can be read, then open the result here.
  noText: '',
  emptyPages: {
    // zero: Pages {pages} had no selectable text. {ocr} to include them.
    zero: '',
    // one: Page {pages} had no selectable text. {ocr} to include them.
    one: '',
    // two: Pages {pages} had no selectable text. {ocr} to include them.
    two: '',
    // few: Pages {pages} had no selectable text. {ocr} to include them.
    few: '',
    // many: Pages {pages} had no selectable text. {ocr} to include them.
    many: '',
    // other: Pages {pages} had no selectable text. {ocr} to include them.
    other: '',
  },
  // Run OCR PDF
  emptyPagesOcr: '',
  noTables: {
    // No tables found
    title: '',
    // No lines with two or more aligned columns were detected. Choose “Page” to export every line of each page instead.
    body: '',
    // One CSV per page
    action: '',
  },
  list: {
    // Tables found
    tables: '',
    // Pages
    pages: '',
    // {chosen} of {total} selected
    selectedOf: '',
    // Page {page}, table {index}
    tableLabel: '',
    // Page {page}
    pageLabel: '',
    // {rows} × {columns}
    tableDetail: '',
    rows: {
      // zero: {count} rows
      zero: '',
      // one: {count} row
      one: '',
      // two: {count} rows
      two: '',
      // few: {count} rows
      few: '',
      // many: {count} rows
      many: '',
      // other: {count} rows
      other: '',
    },
    columns: {
      // zero: {count} columns
      zero: '',
      // one: {count} column
      one: '',
      // two: {count} columns
      two: '',
      // few: {count} columns
      few: '',
      // many: {count} columns
      many: '',
      // other: {count} columns
      other: '',
    },
    lines: {
      // zero: {count} lines
      zero: '',
      // one: {count} line
      one: '',
      // two: {count} lines
      two: '',
      // few: {count} lines
      few: '',
      // many: {count} lines
      many: '',
      // other: {count} lines
      other: '',
    },
    // Include {label}
    include: '',
    // Download {name}
    download: '',
    // Download {count} CSV files (ZIP)
    downloadMany: '',
    // Download CSV
    downloadOne: '',
  },
  preview: {
    // CSV preview
    title: '',
    // Showing the first {shown} of {rows}; the file has all of them.
    truncated: '',
  },
};

export default pdfToCsv;
