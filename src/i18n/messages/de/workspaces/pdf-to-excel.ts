import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/pdf-to-excel.ts). Missing or '' keys fall back to English. */
const pdfToExcel: DeepPartial<WorkspaceMessages['pdf-to-excel']> = {
  // Convert {pages} to Excel
  convert: '{pages} in Excel konvertieren',
  settings: {
    // Workbook layout
    layout: 'Arbeitsmappen-Layout',
    // Sheet per page
    perPage: 'Blatt pro Seite',
    // One sheet
    single: 'Ein Blatt',
    // Columns are found from how the text lines up, and numbers such as 1,250.00, (300) or 12% become real numbers. Merged cells, borders and colours are not copied. Scanned pages need {ocr} first.
    info: 'Spalten werden anhand der Textausrichtung erkannt, und Zahlen wie 1,250.00, (300) oder 12% werden zu echten Zahlen. Verbundene Zellen, Rahmen und Farben werden nicht übernommen. Gescannte Seiten benötigen zuerst {ocr}.',
  },
  errors: {
    // No selectable text was found — these pages look like scans. Run OCR PDF first, then convert the result to Excel.
    noText:
      'Es wurde kein auswählbarer Text gefunden – diese Seiten sehen nach Scans aus. Führen Sie zuerst OCR PDF aus und konvertieren Sie das Ergebnis dann in Excel.',
    // The spreadsheet could not be verified, so it was not saved.
    outputInvalid: 'Die Tabelle konnte nicht überprüft werden und wurde daher nicht gespeichert.',
  },
  result: {
    // {sheets} • {rows}
    detail: '{sheets} • {rows}',
    sheets: {
      // one: {count} sheet
      one: '{count} Blatt',
      // other: {count} sheets
      other: '{count} Blätter',
    },
    rows: {
      // one: {count} row
      one: '{count} Zeile',
      // other: {count} rows
      other: '{count} Zeilen',
    },
    emptyPages: {
      // one: Page {pages} had no selectable text. Run {ocr} first to include them.
      one: 'Seite {pages} enthielt keinen auswählbaren Text. Führen Sie zuerst {ocr} aus, um sie einzubeziehen.',
      // other: Pages {pages} had no selectable text. Run {ocr} first to include them.
      other:
        'Die Seiten {pages} enthielten keinen auswählbaren Text. Führen Sie zuerst {ocr} aus, um sie einzubeziehen.',
    },
  },
  preview: {
    // Spreadsheet preview
    title: 'Tabellenvorschau',
    split: {
      // one: {count} table row split into columns
      one: '{count} Tabellenzeile in Spalten aufgeteilt',
      // other: {count} table rows split into columns
      other: '{count} Tabellenzeilen in Spalten aufgeteilt',
    },
    // First sheet preview
    table: 'Vorschau des ersten Blatts',
    // Converted by the server; open the workbook to review it.
    server: 'Vom Server konvertiert; öffnen Sie die Arbeitsmappe, um sie zu prüfen.',
    // After conversion, the first rows of the workbook are shown here so you can check the columns.
    empty:
      'Nach der Konvertierung werden hier die ersten Zeilen der Arbeitsmappe angezeigt, damit Sie die Spalten prüfen können.',
  },
  steps: {
    // Reading tables on page {page} of {total}…
    reading: 'Tabellen auf Seite {page} von {total} werden gelesen …',
  },
};

export default pdfToExcel;
