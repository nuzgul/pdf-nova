import type { Plural } from '@/i18n/format';

/**
 * PDF to CSV workspace (src/features/pdf-to-csv). Shared converter strings: ./pdf-convert.ts.
 * Number examples ("1,250.00", "(84.20)", "1250.5") are typed as they are in English; keep their shape.
 */
const pdfToCsv = {
  /** Left column. */
  settings: {
    title: 'CSV settings',
    /** Heading and accessible name of the choice between one file per table or per page. */
    mode: 'One CSV file per',
    table: 'Table',
    page: 'Page',
    tableHint: 'Only the detected tables are exported; text around them is left out.',
    pageHint: 'Every line of the page is exported, tables in columns and other text in the first column.',
    delimiter: 'Delimiter',
    comma: 'Comma ( , )',
    semicolon: 'Semicolon ( ; )',
    bom: 'UTF-8 byte order mark',
    bomHint: 'Lets Excel show accented and non-Latin letters correctly. Turn off for tools that dislike it.',
    numbers: 'Write numbers as plain numbers',
    numbersHint:
      '1,250.00 becomes 1250, (84.20) becomes -84.2 and $1,200 becomes 1200 in table rows. Turn off to keep the text as printed.',
    decimal: 'Decimal mark',
    decimalPoint: 'Point ( 1250.5 )',
    decimalComma: 'Comma ( 1250,5 )',
    /** {ocr} becomes a link to the OCR PDF tool. */
    info: 'Columns are found from how the text lines up. Cells that start with = + - or @ and are not numbers get a leading apostrophe so spreadsheets do not run them as formulas. Scanned pages need {ocr} first.',
  },

  failed: 'The tables could not be read from this PDF.',
  /** Under the "No text found" headline. */
  noText:
    'This PDF looks like a scan or a photo — its pages are images. Run OCR PDF first so the numbers can be read, then open the result here.',
  /**
   * Pages without text. {pages} is a list such as "3" or "2-4"; {ocr} becomes a link whose text is `emptyPagesOcr`.
   */
  emptyPages: {
    one: 'Page {pages} had no selectable text. {ocr} to include them.',
    other: 'Pages {pages} had no selectable text. {ocr} to include them.',
  } as Plural,
  emptyPagesOcr: 'Run OCR PDF',

  /** No table was detected. */
  noTables: {
    title: 'No tables found',
    /** "Page" is the label of the choice `settings.page`. */
    body: 'No lines with two or more aligned columns were detected. Choose “Page” to export every line of each page instead.',
    action: 'One CSV per page',
  },

  /** List of tables or pages. */
  list: {
    tables: 'Tables found',
    pages: 'Pages',
    /** {chosen} of {total} entries are selected. */
    selectedOf: '{chosen} of {total} selected',
    /** Name of a table. {page} and {index} are numbers. */
    tableLabel: 'Page {page}, table {index}',
    /** Name of a page. */
    pageLabel: 'Page {page}',
    /** Size of a table: {rows} and {columns} are the plural texts below. */
    tableDetail: '{rows} × {columns}',
    rows: { one: '{count} row', other: '{count} rows' } as Plural,
    columns: { one: '{count} column', other: '{count} columns' } as Plural,
    lines: { one: '{count} line', other: '{count} lines' } as Plural,
    /** {label} is the name of a table or page. */
    include: 'Include {label}',
    /** {name} is the CSV file name. */
    download: 'Download {name}',
    downloadMany: 'Download {count} CSV files (ZIP)',
    downloadOne: 'Download CSV',
  },

  /** Preview. */
  preview: {
    title: 'CSV preview',
    /** {shown} is the number of rows shown and {rows} the plural text `list.rows`. */
    truncated: 'Showing the first {shown} of {rows}; the file has all of them.',
  },
};

export default pdfToCsv;
