import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/pdf-to-csv.ts). Missing or '' keys fall back to English. */
const pdfToCsv: DeepPartial<WorkspaceMessages['pdf-to-csv']> = {
  settings: {
    // CSV settings
    title: 'CSV-Einstellungen',
    // One CSV file per
    mode: 'Eine CSV-Datei pro',
    // Table
    table: 'Tabelle',
    // Page
    page: 'Seite',
    // Only the detected tables are exported; text around them is left out.
    tableHint: 'Es werden nur die erkannten Tabellen exportiert; Text darum herum wird weggelassen.',
    // Every line of the page is exported, tables in columns and other text in the first column.
    pageHint:
      'Jede Zeile der Seite wird exportiert, Tabellen in Spalten und übriger Text in der ersten Spalte.',
    // Delimiter
    delimiter: 'Trennzeichen',
    // Comma ( , )
    comma: 'Komma ( , )',
    // Semicolon ( ; )
    semicolon: 'Semikolon ( ; )',
    // UTF-8 byte order mark
    bom: 'UTF-8-Bytereihenfolge-Marke',
    // Lets Excel show accented and non-Latin letters correctly. Turn off for tools that dislike it.
    bomHint:
      'Damit Excel Buchstaben mit Akzenten und nicht lateinische Schriftzeichen korrekt anzeigt. Für Programme, die damit nicht zurechtkommen, ausschalten.',
    // Write numbers as plain numbers
    numbers: 'Zahlen als einfache Zahlen schreiben',
    // 1,250.00 becomes 1250, (84.20) becomes -84.2 and $1,200 becomes 1200 in table rows. Turn off to keep the text as printed.
    numbersHint:
      '1,250.00 wird zu 1250, (84.20) wird zu -84.2 und $1,200 wird zu 1200 in Tabellenzeilen. Ausschalten, um den Text wie gedruckt beizubehalten.',
    // Decimal mark
    decimal: 'Dezimalzeichen',
    // Point ( 1250.5 )
    decimalPoint: 'Punkt ( 1250.5 )',
    // Comma ( 1250,5 )
    decimalComma: 'Komma ( 1250,5 )',
    // Columns are found from how the text lines up. Cells that start with = + - or @ and are not numbers get a leading apostrophe so spreadsheets do not run them as formulas. Scanned pages need {ocr} first.
    info: 'Spalten werden anhand der Textausrichtung erkannt. Zellen, die mit = + - oder @ beginnen und keine Zahlen sind, erhalten ein vorangestelltes Apostroph, damit Tabellenkalkulationen sie nicht als Formeln ausführen. Gescannte Seiten benötigen zuerst {ocr}.',
  },
  // The tables could not be read from this PDF.
  failed: 'Die Tabellen konnten aus diesem PDF nicht gelesen werden.',
  // This PDF looks like a scan or a photo — its pages are images. Run OCR PDF first so the numbers can be read, then open the result here.
  noText:
    'Dieses PDF sieht nach einem Scan oder Foto aus – seine Seiten sind Bilder. Führen Sie zuerst OCR PDF aus, damit die Zahlen gelesen werden können, und öffnen Sie dann das Ergebnis hier.',
  emptyPages: {
    // one: Page {pages} had no selectable text. {ocr} to include them.
    one: 'Seite {pages} enthielt keinen auswählbaren Text. {ocr}, um sie einzubeziehen.',
    // other: Pages {pages} had no selectable text. {ocr} to include them.
    other: 'Die Seiten {pages} enthielten keinen auswählbaren Text. {ocr}, um sie einzubeziehen.',
  },
  // Run OCR PDF
  emptyPagesOcr: 'OCR PDF ausführen',
  noTables: {
    // No tables found
    title: 'Keine Tabellen gefunden',
    // No lines with two or more aligned columns were detected. Choose “Page” to export every line of each page instead.
    body: 'Es wurden keine Zeilen mit zwei oder mehr ausgerichteten Spalten erkannt. Wählen Sie „Seite“, um stattdessen jede Zeile jeder Seite zu exportieren.',
    // One CSV per page
    action: 'Eine CSV pro Seite',
  },
  list: {
    // Tables found
    tables: 'Gefundene Tabellen',
    // Pages
    pages: 'Seiten',
    // {chosen} of {total} selected
    selectedOf: '{chosen} von {total} ausgewählt',
    // Page {page}, table {index}
    tableLabel: 'Seite {page}, Tabelle {index}',
    // Page {page}
    pageLabel: 'Seite {page}',
    // {rows} × {columns}
    tableDetail: '{rows} × {columns}',
    rows: {
      // one: {count} row
      one: '{count} Zeile',
      // other: {count} rows
      other: '{count} Zeilen',
    },
    columns: {
      // one: {count} column
      one: '{count} Spalte',
      // other: {count} columns
      other: '{count} Spalten',
    },
    lines: {
      // one: {count} line
      one: '{count} Zeile',
      // other: {count} lines
      other: '{count} Zeilen',
    },
    // Include {label}
    include: '{label} einbeziehen',
    // Download {name}
    download: '{name} herunterladen',
    // Download {count} CSV files (ZIP)
    downloadMany: '{count} CSV-Dateien herunterladen (ZIP)',
    // Download CSV
    downloadOne: 'CSV herunterladen',
  },
  preview: {
    // CSV preview
    title: 'CSV-Vorschau',
    // Showing the first {shown} of {rows}; the file has all of them.
    truncated: 'Angezeigt werden die ersten {shown} von {rows}; die Datei enthält alle.',
  },
};

export default pdfToCsv;
