import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** es: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/split.ts). Missing or '' keys fall back to English. */
const split: DeepPartial<WorkspaceMessages['split']> = {
  header: {
    // Selected pages
    selectedPages: 'Páginas seleccionadas',
    // {selected} of {total}
    selectedOfTotal: '{selected} de {total}',
    // Output files
    outputFiles: 'Archivos de salida',
    // Reset selection
    resetSelection: 'Restablecer la selección',
  },
  strategy: {
    // Pages to Extract
    titleExtract: 'Páginas que extraer',
    // Split Strategy
    titleSplit: 'Estrategia de división',
    // Split mode
    modeLabel: 'Modo de división',
    // Ranges
    modeRanges: 'Intervalos',
    // Every N
    modeEvery: 'Cada N',
    // Burst
    modeBurst: 'Por página',
    // Odd / Even
    modeOddEven: 'Impares / pares',
    // Pages
    pages: 'Páginas',
    // Ranges (one file per range)
    ranges: 'Intervalos (un archivo por intervalo)',
    // e.g. 1-3, 5, 8-{last}
    placeholder: 'p. ej., 1-3, 5, 8-{last}',
    // e.g. 1-3, 5, 8-10
    placeholderEmpty: 'p. ej., 1-3, 5, 8-10',
    // Selected pages are saved into one new PDF.
    hintExtract: 'Las páginas seleccionadas se guardan en un único PDF nuevo.',
    // Separate ranges with commas.
    hintSplit: 'Separe los intervalos con comas.',
    // {documents} • {pages}.
    summary: '{documents} • {pages}.',
    // {documents} • {pages} ({leftOut}).
    summaryLeftOut: '{documents} • {pages} ({leftOut}).',
    documents: {
      // one: {count} output document
      one: '{count} documento de salida',
      // other: {count} output documents
      other: '{count} documentos de salida',
    },
    pagesSelected: {
      // one: {count} page selected
      one: '{count} página seleccionada',
      // other: {count} pages selected
      other: '{count} páginas seleccionadas',
    },
    leftOut: {
      // one: {count} left out
      one: '{count} excluida',
      // other: {count} left out
      other: '{count} excluidas',
    },
    // Quick presets
    presets: 'Ajustes rápidos',
    // All pages
    presetAll: 'Todas las páginas',
    // Odd pages
    presetOdd: 'Páginas impares',
    // Even pages
    presetEven: 'Páginas pares',
    // First page
    presetFirst: 'Primera página',
    // Last page
    presetLast: 'Última página',
    // Pages per file
    pagesPerFile: 'Páginas por archivo',
    createsFiles: {
      // one: Creates {count} file.
      one: 'Crea {count} archivo.',
      // other: Creates {count} files.
      other: 'Crea {count} archivos.',
    },
    // Every page becomes its own PDF.
    burst: 'Cada página se convierte en su propio PDF.',
    // Every page becomes its own PDF — {files}.
    burstCount: 'Cada página se convierte en su propio PDF: {files}.',
    burstFiles: {
      // one: {count} file
      one: '{count} archivo',
      // other: {count} files
      other: '{count} archivos',
    },
    // Creates two PDFs: one with the odd pages and one with the even pages — handy for fixing duplex scans.
    oddEven:
      'Crea dos PDF: uno con las páginas impares y otro con las pares; útil para corregir escaneos a doble cara.',
    // File naming
    naming: 'Nombre de los archivos',
    // Tokens: {tokens} — e.g. {example}
    namingHint: 'Variables: {tokens} — p. ej., {example}',
    // {name}_part_{n}
    patternSplit: '{name}_parte_{n}',
    // {name}_pages_{pages}
    patternExtract: '{name}_paginas_{pages}',
    // document
    defaultName: 'documento',
    // split
    suffixZip: 'dividido',
    // Lossless extraction
    lossless: 'Extracción sin pérdida',
    // Pages are copied as-is — fonts, images and colour profiles are preserved.
    losslessHint:
      'Las páginas se copian tal cual: se conservan las fuentes, las imágenes y los perfiles de color.',
  },
  inspector: {
    // Choose a PDF
    choose: 'Elegir un PDF',
    // Page Layout Inspector
    title: 'Inspector de la disposición de páginas',
    // Click pages to include or exclude them.
    hintEditable: 'Haga clic en las páginas para incluirlas o excluirlas.',
    // Preview of the files that will be created.
    hintPreview: 'Vista previa de los archivos que se crearán.',
    // Select all
    selectAll: 'Seleccionar todo',
    // Invert
    invert: 'Invertir',
    // Part {n} ({pages})
    partRange: 'Parte {n} ({pages})',
    // Part {n}
    part: 'Parte {n}',
    moreParts: {
      // one: +{count} more
      one: '+{count} más',
      // other: +{count} more
      other: '+{count} más',
    },
  },
  manifest: {
    // Output
    titleExtract: 'Salida',
    // Extraction Manifest
    titleSplit: 'Manifiesto de extracción',
    // Ready
    ready: 'Listo',
    // Choose pages to see the files that will be created.
    emptyWithFile: 'Elija páginas para ver los archivos que se crearán.',
    // Open a PDF to plan your split.
    emptyNoFile: 'Abra un PDF para planificar la división.',
    pages: {
      // one: {count} page
      one: '{count} página',
      // other: {count} pages
      other: '{count} páginas',
    },
    // {pages} ({list})
    pagesList: '{pages} ({list})',
    moreFiles: {
      // one: …and {count} more file
      one: '…y {count} archivo más',
      // other: …and {count} more files
      other: '…y {count} archivos más',
    },
    // Split complete — ZIP downloaded
    resultZip: 'División completada: ZIP descargado',
    // Your PDF is ready
    resultPdf: 'Su PDF está listo',
    runZip: {
      // one: Split & Download ZIP ({count} PDF)
      one: 'Dividir y descargar ZIP ({count} PDF)',
      // other: Split & Download ZIP ({count} PDFs)
      other: 'Dividir y descargar ZIP ({count} PDF)',
    },
    // Extract & Download PDF
    runExtract: 'Extraer y descargar PDF',
    // Split & Download PDF
    runSplit: 'Dividir y descargar PDF',
  },
  steps: {
    // Select at least one page.
    noPages: 'Seleccione al menos una página.',
    // Reading file…
    reading: 'Leyendo el archivo…',
    // Extracting pages…
    extracting: 'Extrayendo las páginas…',
    creating: {
      // one: Creating {count} document…
      one: 'Creando {count} documento…',
      // other: Creating {count} documents…
      other: 'Creando {count} documentos…',
    },
    // Packing ZIP…
    packing: 'Empaquetando el ZIP…',
    zipDetail: {
      // one: {count} PDF
      one: '{count} PDF',
      // other: {count} PDFs
      other: '{count} PDF',
    },
  },
};

export default split;
