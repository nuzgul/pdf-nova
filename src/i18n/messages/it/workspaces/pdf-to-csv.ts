import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** it: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/pdf-to-csv.ts). Missing or '' keys fall back to English. */
const pdfToCsv: DeepPartial<WorkspaceMessages['pdf-to-csv']> = {
  settings: {
    // CSV settings
    title: 'Impostazioni CSV',
    // One CSV file per
    mode: 'Un file CSV per',
    // Table
    table: 'Tabella',
    // Page
    page: 'Pagina',
    // Only the detected tables are exported; text around them is left out.
    tableHint: 'Vengono esportate solo le tabelle rilevate; il testo che le circonda viene escluso.',
    // Every line of the page is exported, tables in columns and other text in the first column.
    pageHint:
      'Viene esportata ogni riga della pagina: le tabelle in colonne e il resto del testo nella prima colonna.',
    // Delimiter
    delimiter: 'Delimitatore',
    // Comma ( , )
    comma: 'Virgola ( , )',
    // Semicolon ( ; )
    semicolon: 'Punto e virgola ( ; )',
    // UTF-8 byte order mark
    bom: 'Byte order mark UTF-8',
    // Lets Excel show accented and non-Latin letters correctly. Turn off for tools that dislike it.
    bomHint:
      'Permette a Excel di mostrare correttamente le lettere accentate e non latine. Disattivalo per gli strumenti che non lo gradiscono.',
    // Write numbers as plain numbers
    numbers: 'Scrivi i numeri come numeri semplici',
    // 1,250.00 becomes 1250, (84.20) becomes -84.2 and $1,200 becomes 1200 in table rows. Turn off to keep the text as printed.
    numbersHint:
      '1,250.00 diventa 1250, (84.20) diventa -84.2 e $1,200 diventa 1200 nelle righe delle tabelle. Disattiva per mantenere il testo com’è stampato.',
    // Decimal mark
    decimal: 'Separatore decimale',
    // Point ( 1250.5 )
    decimalPoint: 'Punto ( 1250.5 )',
    // Comma ( 1250,5 )
    decimalComma: 'Virgola ( 1250,5 )',
    // Columns are found from how the text lines up. Cells that start with = + - or @ and are not numbers get a leading apostrophe so spreadsheets do not run them as formulas. Scanned pages need {ocr} first.
    info: 'Le colonne vengono individuate dall’allineamento del testo. Le celle che iniziano con = + - o @ e non sono numeri ricevono un apostrofo iniziale, così i fogli di calcolo non le eseguono come formule. Le pagine scansionate richiedono prima {ocr}.',
  },
  // The tables could not be read from this PDF.
  failed: 'Non è stato possibile leggere le tabelle di questo PDF.',
  // This PDF looks like a scan or a photo — its pages are images. Run OCR PDF first so the numbers can be read, then open the result here.
  noText:
    'Questo PDF sembra una scansione o una foto: le sue pagine sono immagini. Esegui prima OCR PDF per poter leggere i numeri, poi apri qui il risultato.',
  emptyPages: {
    // one: Page {pages} had no selectable text. {ocr} to include them.
    one: 'La pagina {pages} non conteneva testo selezionabile. {ocr} per includerla.',
    // other: Pages {pages} had no selectable text. {ocr} to include them.
    other: 'Le pagine {pages} non contenevano testo selezionabile. {ocr} per includerle.',
  },
  // Run OCR PDF
  emptyPagesOcr: 'Esegui OCR PDF',
  noTables: {
    // No tables found
    title: 'Nessuna tabella trovata',
    // No lines with two or more aligned columns were detected. Choose “Page” to export every line of each page instead.
    body: 'Non sono state rilevate righe con due o più colonne allineate. Scegli “Pagina” per esportare invece ogni riga di ciascuna pagina.',
    // One CSV per page
    action: 'Un CSV per pagina',
  },
  list: {
    // Tables found
    tables: 'Tabelle trovate',
    // Pages
    pages: 'Pagine',
    // {chosen} of {total} selected
    selectedOf: '{chosen} di {total} selezionate',
    // Page {page}, table {index}
    tableLabel: 'Pagina {page}, tabella {index}',
    // Page {page}
    pageLabel: 'Pagina {page}',
    // {rows} × {columns}
    tableDetail: '{rows} × {columns}',
    rows: {
      // one: {count} row
      one: '{count} riga',
      // other: {count} rows
      other: '{count} righe',
    },
    columns: {
      // one: {count} column
      one: '{count} colonna',
      // other: {count} columns
      other: '{count} colonne',
    },
    lines: {
      // one: {count} line
      one: '{count} riga',
      // other: {count} lines
      other: '{count} righe',
    },
    // Include {label}
    include: 'Includi {label}',
    // Download {name}
    download: 'Scarica {name}',
    // Download {count} CSV files (ZIP)
    downloadMany: 'Scarica {count} file CSV (ZIP)',
    // Download CSV
    downloadOne: 'Scarica CSV',
  },
  preview: {
    // CSV preview
    title: 'Anteprima CSV',
    // Showing the first {shown} of {rows}; the file has all of them.
    truncated: 'Vengono mostrate le prime {shown} di {rows}; il file le contiene tutte.',
  },
};

export default pdfToCsv;
