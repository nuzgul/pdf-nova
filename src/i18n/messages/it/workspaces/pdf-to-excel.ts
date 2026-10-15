import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** it: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/pdf-to-excel.ts). Missing or '' keys fall back to English. */
const pdfToExcel: DeepPartial<WorkspaceMessages['pdf-to-excel']> = {
  // Convert {pages} to Excel
  convert: 'Converti {pages} in Excel',
  settings: {
    // Workbook layout
    layout: 'Struttura della cartella di lavoro',
    // Sheet per page
    perPage: 'Un foglio per pagina',
    // One sheet
    single: 'Un unico foglio',
    // Columns are found from how the text lines up, and numbers such as 1,250.00, (300) or 12% become real numbers. Merged cells, borders and colours are not copied. Scanned pages need {ocr} first.
    info: 'Le colonne vengono individuate dall’allineamento del testo e numeri come 1,250.00, (300) o 12% diventano numeri veri. Celle unite, bordi e colori non vengono copiati. Le pagine scansionate richiedono prima {ocr}.',
  },
  errors: {
    // No selectable text was found — these pages look like scans. Run OCR PDF first, then convert the result to Excel.
    noText:
      'Non è stato trovato testo selezionabile: queste pagine sembrano scansioni. Esegui prima OCR PDF, poi converti il risultato in Excel.',
    // The spreadsheet could not be verified, so it was not saved.
    outputInvalid: 'Non è stato possibile verificare il foglio di calcolo, quindi non è stato salvato.',
  },
  result: {
    // {sheets} • {rows}
    detail: '{sheets} • {rows}',
    sheets: {
      // one: {count} sheet
      one: '{count} foglio',
      // other: {count} sheets
      other: '{count} fogli',
    },
    rows: {
      // one: {count} row
      one: '{count} riga',
      // other: {count} rows
      other: '{count} righe',
    },
    emptyPages: {
      // one: Page {pages} had no selectable text. Run {ocr} first to include them.
      one: 'La pagina {pages} non conteneva testo selezionabile. Esegui prima {ocr} per includerla.',
      // other: Pages {pages} had no selectable text. Run {ocr} first to include them.
      other: 'Le pagine {pages} non contenevano testo selezionabile. Esegui prima {ocr} per includerle.',
    },
  },
  preview: {
    // Spreadsheet preview
    title: 'Anteprima del foglio di calcolo',
    split: {
      // one: {count} table row split into columns
      one: '{count} riga di tabella suddivisa in colonne',
      // other: {count} table rows split into columns
      other: '{count} righe di tabella suddivise in colonne',
    },
    // First sheet preview
    table: 'Anteprima del primo foglio',
    // Converted by the server; open the workbook to review it.
    server: 'Convertito dal server; apri la cartella di lavoro per controllarla.',
    // After conversion, the first rows of the workbook are shown here so you can check the columns.
    empty:
      'Dopo la conversione, qui vengono mostrate le prime righe della cartella di lavoro così puoi controllare le colonne.',
  },
  steps: {
    // Reading tables on page {page} of {total}…
    reading: 'Lettura delle tabelle della pagina {page} di {total}…',
  },
};

export default pdfToExcel;
