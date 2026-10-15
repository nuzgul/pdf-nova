import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** es: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/merge.ts). Missing or '' keys fall back to English. */
const merge: DeepPartial<WorkspaceMessages['merge']> = {
  summary: {
    // Output file
    outputFile: 'Archivo de salida',
    files: {
      // one: {count} File
      one: '{count} archivo',
      // other: {count} Files
      other: '{count} archivos',
    },
    pages: {
      // one: {count} Page
      one: '{count} página',
      // other: {count} Pages
      other: '{count} páginas',
    },
    // {size} input
    input: '{size} de entrada',
  },
  sources: {
    // Source Files
    title: 'Archivos de origen',
    items: {
      // one: {count} item
      one: '{count} elemento',
      // other: {count} items
      other: '{count} elementos',
    },
    // Sort & Organize
    sortHeading: 'Ordenar y organizar',
    // Sort alphabetically
    sortByName: 'Ordenar alfabéticamente',
    // Sort by date modified
    sortByDate: 'Ordenar por fecha de modificación',
    // Reverse order
    reverse: 'Invertir el orden',
    // Remove all files
    removeAll: 'Quitar todos los archivos',
    // Files to merge, in order
    listLabel: 'Archivos que se van a unir, en orden',
    skipped: {
      // one: {count} file can’t be merged and will be skipped.
      one: '{count} archivo no se puede unir y se omitirá.',
      // other: {count} files can’t be merged and will be skipped.
      other: '{count} archivos no se pueden unir y se omitirán.',
    },
    // Unlock PDF
    unlockLink: 'Desbloquear PDF',
    // Memory footprint
    memory: 'Memoria utilizada',
    // {size} in this tab
    inThisTab: '{size} en esta pestaña',
  },
  empty: {
    // Choose PDF files
    choose: 'Elegir archivos PDF',
    // Reading your files…
    reading: 'Leyendo sus archivos…',
    // or drop them here — they stay on your device
    hint: 'o suéltelos aquí: permanecen en su dispositivo',
  },
  // Merging scans? Clean them up first with {removeBlank} or fix sideways pages with {rotate}.
  tip: '¿Va a unir escaneos? Límpielos antes con {removeBlank} o corrija las páginas giradas con {rotate}.',
  // Remove Blank Pages
  tipRemoveBlank: 'Eliminar páginas en blanco',
  // Rotate PDF
  tipRotate: 'Girar PDF',
  collation: {
    // Visual Collation & Page Flow
    title: 'Intercalado visual y orden de páginas',
    // Preview the merged order, fine-tune page ranges, rotate or leave out pages.
    intro: 'Previsualice el orden final, ajuste los intervalos de páginas, gire páginas o déjelas fuera.',
    // Merge mode
    mode: 'Modo de unión',
    // Sequential
    sequential: 'Secuencial',
    // Duplex Interleave
    duplex: 'Intercalado a doble cara',
    // PRO
    pro: 'PRO',
    // Displaying {pages} across {documents}
    displaying: 'Mostrando {pages} en {documents}',
    pages: {
      // one: {count} page
      one: '{count} página',
      // other: {count} pages
      other: '{count} páginas',
    },
    documents: {
      // one: {count} document
      one: '{count} documento',
      // other: {count} documents
      other: '{count} documentos',
    },
    // Page {page} of {name}
    thumbnail: 'Página {page} de {name}',
    // Rotate page {page} of document {doc}
    rotate: 'Girar la página {page} del documento {doc}',
    // Leave out page {page} of document {doc}
    leaveOut: 'Dejar fuera la página {page} del documento {doc}',
    // Page {page}
    outputPage: 'Página {page}',
    // Doc {doc} • P{page}
    source: 'Doc. {doc} • p. {page}',
    // More pages in Doc {doc}
    morePages: 'Más páginas del doc. {doc}',
    // Expand all
    expand: 'Mostrar todo',
    // Collapse
    collapse: 'Contraer',
    // Page {end} → Page {next} (Doc {doc} → Doc {nextDoc})
    boundary: 'Página {end} → página {next} (doc. {doc} → doc. {nextDoc})',
    // Document {doc}: {name}
    document: 'Documento {doc}: {name}',
    pageCount: {
      // one: ({count} page)
      one: '({count} página)',
      // other: ({count} pages)
      other: '({count} páginas)',
    },
    // Range:
    range: 'Intervalo:',
    // Reset document {doc}
    reset: 'Restablecer el documento {doc}',
    // Reset range and rotation
    resetTitle: 'Restablecer el intervalo y el giro',
    // All pages of this document are left out.
    allLeftOut: 'Todas las páginas de este documento se han dejado fuera.',
  },
  settings: {
    // Assembly Settings
    title: 'Ajustes de ensamblado',
    // Local
    local: 'Local',
    // Navigation
    navigation: 'Navegación',
    // Add bookmarks for each file
    bookmarks: 'Añadir marcadores para cada archivo',
    // Creates a clickable bookmark at the start of every merged document, named after the file.
    bookmarksHint:
      'Crea un marcador en el que se puede hacer clic al principio de cada documento unido, con el nombre del archivo.',
    // Page normalization
    normalization: 'Normalización de páginas',
    // Continuous page numbers
    pageNumbers: 'Numeración de páginas continua',
    // Stamps “Page X of {total}” at the bottom centre of every page.
    pageNumbersHint: 'Estampa «Página X de {total}» en la parte inferior central de cada página.',
    // Page {n} of {total}
    stamp: 'Página {n} de {total}',
    // Page size
    pageSize: 'Tamaño de página',
    // Keep original page sizes
    sizeOriginal: 'Conservar los tamaños de página originales',
    // Standardize to A4 (210 × 297 mm)
    sizeA4: 'Unificar a A4 (210 × 297 mm)',
    // Standardize to US Letter (8.5 × 11 in)
    sizeLetter: 'Unificar a Carta de EE. UU. (8,5 × 11 pulg.)',
    // Output
    output: 'Salida',
    // File name
    fileName: 'Nombre del archivo',
    // merged
    defaultName: 'unido',
    // Lossless page copy
    lossless: 'Copia de páginas sin pérdida',
    // Pages are copied exactly — text stays selectable and images keep their quality.
    losslessHint:
      'Las páginas se copian tal cual: el texto sigue siendo seleccionable y las imágenes conservan su calidad.',
    // Merge & Download PDF
    run: 'Unir y descargar PDF',
    // Merged PDF downloaded
    resultTitle: 'PDF unido descargado',
    // Add PDF files to get started.
    addFiles: 'Añada archivos PDF para empezar.',
    // Add another PDF to combine, or export this one with your settings.
    addAnother: 'Añada otro PDF para combinarlo, o exporte este con sus ajustes.',
    // {pages} from {files} will be merged.
    willMerge: 'Se unirán {pages} de {files}.',
    pages: {
      // one: {count} page
      one: '{count} página',
      // other: {count} pages
      other: '{count} páginas',
    },
    files: {
      // one: {count} file
      one: '{count} archivo',
      // other: {count} files
      other: '{count} archivos',
    },
  },
  steps: {
    // Add at least one PDF with pages to merge.
    noPages: 'Añada al menos un PDF con páginas para unir.',
    // Reading files…
    reading: 'Leyendo los archivos…',
    // Merging {pages}…
    merging: 'Uniendo {pages}…',
    // Standardising page size…
    resizing: 'Unificando el tamaño de página…',
    // Adding page numbers…
    numbering: 'Añadiendo números de página…',
    // Finishing…
    finishing: 'Finalizando…',
  },
};

export default merge;
