import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** es: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/pdf-to-excel.ts). Missing or '' keys fall back to English. */
const pdfToExcel: DeepPartial<WorkspaceMessages['pdf-to-excel']> = {
  // Convert {pages} to Excel
  convert: 'Convertir {pages} a Excel',
  settings: {
    // Workbook layout
    layout: 'Estructura del libro',
    // Sheet per page
    perPage: 'Una hoja por página',
    // One sheet
    single: 'Una sola hoja',
    // Columns are found from how the text lines up, and numbers such as 1,250.00, (300) or 12% become real numbers. Merged cells, borders and colours are not copied. Scanned pages need {ocr} first.
    info: 'Las columnas se detectan por cómo se alinea el texto, y los números como 1,250.00, (300) o 12% pasan a ser números reales. No se copian las celdas combinadas, los bordes ni los colores. Las páginas escaneadas necesitan {ocr} antes.',
  },
  errors: {
    // No selectable text was found — these pages look like scans. Run OCR PDF first, then convert the result to Excel.
    noText:
      'No se ha encontrado texto seleccionable: estas páginas parecen escaneos. Ejecute antes OCR de PDF y luego convierta el resultado a Excel.',
    // The spreadsheet could not be verified, so it was not saved.
    outputInvalid: 'No se ha podido verificar la hoja de cálculo, así que no se ha guardado.',
  },
  result: {
    // {sheets} • {rows}
    detail: '{sheets} • {rows}',
    sheets: {
      // one: {count} sheet
      one: '{count} hoja',
      // other: {count} sheets
      other: '{count} hojas',
    },
    rows: {
      // one: {count} row
      one: '{count} fila',
      // other: {count} rows
      other: '{count} filas',
    },
    emptyPages: {
      // one: Page {pages} had no selectable text. Run {ocr} first to include them.
      one: 'La página {pages} no tenía texto seleccionable. Ejecute antes {ocr} para incluirla.',
      // other: Pages {pages} had no selectable text. Run {ocr} first to include them.
      other: 'Las páginas {pages} no tenían texto seleccionable. Ejecute antes {ocr} para incluirlas.',
    },
  },
  preview: {
    // Spreadsheet preview
    title: 'Vista previa de la hoja de cálculo',
    split: {
      // one: {count} table row split into columns
      one: '{count} fila de tabla dividida en columnas',
      // other: {count} table rows split into columns
      other: '{count} filas de tabla divididas en columnas',
    },
    // First sheet preview
    table: 'Vista previa de la primera hoja',
    // Converted by the server; open the workbook to review it.
    server: 'Convertido por el servidor; abra el libro para revisarlo.',
    // After conversion, the first rows of the workbook are shown here so you can check the columns.
    empty:
      'Tras la conversión, aquí se muestran las primeras filas del libro para que pueda comprobar las columnas.',
  },
  steps: {
    // Reading tables on page {page} of {total}…
    reading: 'Leyendo las tablas de la página {page} de {total}…',
  },
};

export default pdfToExcel;
