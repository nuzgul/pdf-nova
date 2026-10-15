import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** es: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/pdf-to-csv.ts). Missing or '' keys fall back to English. */
const pdfToCsv: DeepPartial<WorkspaceMessages['pdf-to-csv']> = {
  settings: {
    // CSV settings
    title: 'Ajustes de CSV',
    // One CSV file per
    mode: 'Un archivo CSV por',
    // Table
    table: 'Tabla',
    // Page
    page: 'Página',
    // Only the detected tables are exported; text around them is left out.
    tableHint: 'Solo se exportan las tablas detectadas; el texto que las rodea se deja fuera.',
    // Every line of the page is exported, tables in columns and other text in the first column.
    pageHint:
      'Se exporta cada línea de la página: las tablas en columnas y el resto del texto en la primera columna.',
    // Delimiter
    delimiter: 'Delimitador',
    // Comma ( , )
    comma: 'Coma ( , )',
    // Semicolon ( ; )
    semicolon: 'Punto y coma ( ; )',
    // UTF-8 byte order mark
    bom: 'Marca de orden de bytes UTF-8',
    // Lets Excel show accented and non-Latin letters correctly. Turn off for tools that dislike it.
    bomHint:
      'Permite que Excel muestre correctamente las letras acentuadas y no latinas. Desactívela para las herramientas que no la admitan.',
    // Write numbers as plain numbers
    numbers: 'Escribir los números como números simples',
    // 1,250.00 becomes 1250, (84.20) becomes -84.2 and $1,200 becomes 1200 in table rows. Turn off to keep the text as printed.
    numbersHint:
      '1,250.00 pasa a 1250, (84.20) pasa a -84.2 y ,,200 pasa a 1200 en las filas de las tablas. Desactívelo para conservar el texto tal como está impreso.',
    // Decimal mark
    decimal: 'Separador decimal',
    // Point ( 1250.5 )
    decimalPoint: 'Punto ( 1250.5 )',
    // Comma ( 1250,5 )
    decimalComma: 'Coma ( 1250,5 )',
    // Columns are found from how the text lines up. Cells that start with = + - or @ and are not numbers get a leading apostrophe so spreadsheets do not run them as formulas. Scanned pages need {ocr} first.
    info: 'Las columnas se detectan por cómo se alinea el texto. Las celdas que empiezan por = + - o @ y no son números reciben un apóstrofo inicial para que las hojas de cálculo no las ejecuten como fórmulas. Las páginas escaneadas necesitan {ocr} antes.',
  },
  // The tables could not be read from this PDF.
  failed: 'No se han podido leer las tablas de este PDF.',
  // This PDF looks like a scan or a photo — its pages are images. Run OCR PDF first so the numbers can be read, then open the result here.
  noText:
    'Este PDF parece un escaneo o una foto: sus páginas son imágenes. Ejecute antes OCR de PDF para que se puedan leer los números y luego abra aquí el resultado.',
  emptyPages: {
    // one: Page {pages} had no selectable text. {ocr} to include them.
    one: 'La página {pages} no tenía texto seleccionable. {ocr} para incluirla.',
    // other: Pages {pages} had no selectable text. {ocr} to include them.
    other: 'Las páginas {pages} no tenían texto seleccionable. {ocr} para incluirlas.',
  },
  // Run OCR PDF
  emptyPagesOcr: 'Ejecute OCR de PDF',
  noTables: {
    // No tables found
    title: 'No se han encontrado tablas',
    // No lines with two or more aligned columns were detected. Choose “Page” to export every line of each page instead.
    body: 'No se han detectado líneas con dos o más columnas alineadas. Elija «Página» para exportar en su lugar cada línea de cada página.',
    // One CSV per page
    action: 'Un CSV por página',
  },
  list: {
    // Tables found
    tables: 'Tablas encontradas',
    // Pages
    pages: 'Páginas',
    // {chosen} of {total} selected
    selectedOf: '{chosen} de {total} seleccionadas',
    // Page {page}, table {index}
    tableLabel: 'Página {page}, tabla {index}',
    // Page {page}
    pageLabel: 'Página {page}',
    // {rows} × {columns}
    tableDetail: '{rows} × {columns}',
    rows: {
      // one: {count} row
      one: '{count} fila',
      // other: {count} rows
      other: '{count} filas',
    },
    columns: {
      // one: {count} column
      one: '{count} columna',
      // other: {count} columns
      other: '{count} columnas',
    },
    lines: {
      // one: {count} line
      one: '{count} línea',
      // other: {count} lines
      other: '{count} líneas',
    },
    // Include {label}
    include: 'Incluir {label}',
    // Download {name}
    download: 'Descargar {name}',
    // Download {count} CSV files (ZIP)
    downloadMany: 'Descargar {count} archivos CSV (ZIP)',
    // Download CSV
    downloadOne: 'Descargar CSV',
  },
  preview: {
    // CSV preview
    title: 'Vista previa del CSV',
    // Showing the first {shown} of {rows}; the file has all of them.
    truncated: 'Se muestran las primeras {shown} de {rows}; el archivo las contiene todas.',
  },
};

export default pdfToCsv;
