import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** es: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/organize.ts). Missing or '' keys fall back to English. */
const organize: DeepPartial<WorkspaceMessages['organize']> = {
  // Choose a PDF
  choose: 'Elegir un PDF',
  header: {
    // {pages} • {files} • {size}
    summary: '{pages} • {files} • {size}',
    pages: {
      // one: {count} page in output
      one: '{count} página en la salida',
      // other: {count} pages in output
      other: '{count} páginas en la salida',
    },
    files: {
      // one: {count} source file
      one: '{count} archivo de origen',
      // other: {count} source files
      other: '{count} archivos de origen',
    },
    // Start over
    startOver: 'Empezar de nuevo',
    // Save PDF
    save: 'Guardar PDF',
  },
  toolbar: {
    // Page actions
    label: 'Acciones de página',
    // Select all ({count})
    selectAll: 'Seleccionar todas ({count})',
    // Clear
    clear: 'Ninguna',
    // Invert
    invert: 'Invertir',
    // Rotate selected pages left
    rotateLeftSelected: 'Girar a la izquierda las páginas seleccionadas',
    // Rotate all pages left
    rotateLeftAll: 'Girar a la izquierda todas las páginas',
    // Rotate selected pages right
    rotateRightSelected: 'Girar a la derecha las páginas seleccionadas',
    // Rotate all pages right
    rotateRightAll: 'Girar a la derecha todas las páginas',
    // Rotate left
    rotateLeftTitle: 'Girar a la izquierda',
    // Rotate right
    rotateRightTitle: 'Girar a la derecha',
    // Duplicate selected pages
    duplicate: 'Duplicar las páginas seleccionadas',
    // Duplicate
    duplicateTitle: 'Duplicar',
    // Delete ({count})
    delete: 'Eliminar ({count})',
    // Extract selected
    extractSelected: 'Extraer la selección',
    // Insert PDF
    insert: 'Insertar PDF',
    // Density:
    density: 'Densidad:',
    // Thumbnail size
    thumbnailSize: 'Tamaño de las miniaturas',
    // Large
    large: 'Grande',
    // Medium
    medium: 'Mediano',
    // Small
    small: 'Pequeño',
  },
  grid: {
    // Drag the handle on a page to reorder it (or focus it and use the arrow keys). Shift-click to select a range.
    hint: 'Arrastre el tirador de una página para reordenarla (o enfóquela y use las teclas de flecha). Haga clic con la tecla Mayús pulsada para seleccionar un intervalo.',
    // Pages in output order
    listLabel: 'Páginas en el orden de salida',
    // Select page {n}
    select: 'Seleccionar la página {n}',
    // P. {n}
    position: 'P. {n}',
    // Move page {n}. Use arrow keys to reorder.
    move: 'Mover la página {n}. Use las teclas de flecha para reordenar.',
    // Page {n} (source page {source})
    thumbnail: 'Página {n} (página {source} del archivo de origen)',
    // Rotate page {n} left
    rotateLeft: 'Girar la página {n} a la izquierda',
    // Rotate page {n} right
    rotateRight: 'Girar la página {n} a la derecha',
    // Delete page {n}
    delete: 'Eliminar la página {n}',
    // p. {page}
    sourcePage: 'p. {page}',
    // {degrees}°
    rotation: '{degrees}°',
    // Append pages
    appendLabel: 'Anexar páginas',
    // Add another PDF
    appendHint: 'Añadir otro PDF',
  },
  rotate: {
    // Rotate
    title: 'Girar',
    appliesSelected: {
      // one: Applies to {count} selected page.
      one: 'Se aplica a {count} página seleccionada.',
      // other: Applies to {count} selected pages.
      other: 'Se aplica a {count} páginas seleccionadas.',
    },
    // Applies to all pages.
    appliesAll: 'Se aplica a todas las páginas.',
    // Left
    left: 'Izquierda',
    // 180°
    half: '180°',
    // Right
    right: 'Derecha',
  },
  deletePages: {
    // Delete pages
    title: 'Eliminar páginas',
    // Pages to delete
    label: 'Páginas que eliminar',
    // e.g. 2, 5-7
    placeholder: 'p. ej., 2, 5-7',
    // Uses the page numbers of the original file.
    hint: 'Se usan los números de página del archivo original.',
    // Delete these pages
    run: 'Eliminar estas páginas',
  },
  settings: {
    // Assembly Settings
    title: 'Ajustes de ensamblado',
    selected: {
      // one: {count} selected
      one: '{count} seleccionada',
      // other: {count} selected
      other: '{count} seleccionadas',
    },
    // Pages: {list}
    pages: 'Páginas: {list}',
    // To first
    toFirst: 'Al principio',
    // To last
    toLast: 'Al final',
    // Reverse selected
    reverseSelected: 'Invertir las seleccionadas',
    // Reverse all
    reverseAll: 'Invertir todas',
    // Page size
    pageSize: 'Tamaño de página',
    // Page standard
    pageStandard: 'Estándar de página',
    // Keep original sizes
    sizeOriginal: 'Conservar los tamaños originales',
    // ISO A4 (210 × 297 mm)
    sizeA4: 'ISO A4 (210 × 297 mm)',
    // US Letter (8.5 × 11 in)
    sizeLetter: 'Carta de EE. UU. (8,5 × 11 pulg.)',
    // Export
    export: 'Exportar',
    // Remove metadata
    removeMetadata: 'Eliminar metadatos',
    // Clear author, title, software and dates from the saved file.
    removeMetadataHint: 'Borra el autor, el título, el software y las fechas del archivo guardado.',
    // Source files
    sourceFiles: 'Archivos de origen',
    // Remove
    removeSource: 'Quitar',
    save: {
      // one: Save {count} page as PDF
      one: 'Guardar {count} página como PDF',
      // other: Save {count} pages as PDF
      other: 'Guardar {count} páginas como PDF',
    },
  },
  steps: {
    // There are no pages to save.
    noPages: 'No hay páginas que guardar.',
    // Reading files…
    reading: 'Leyendo los archivos…',
    assembling: {
      // one: Assembling {count} page…
      one: 'Ensamblando {count} página…',
      // other: Assembling {count} pages…
      other: 'Ensamblando {count} páginas…',
    },
    // Standardising page size…
    resizing: 'Unificando el tamaño de página…',
    // Removing metadata…
    removingMetadata: 'Eliminando los metadatos…',
    pages: {
      // one: {count} page
      one: '{count} página',
      // other: {count} pages
      other: '{count} páginas',
    },
    // extract
    suffixExtract: 'extracto',
    // rotated
    suffixRotated: 'girado',
    // edited
    suffixEdited: 'editado',
    // organized
    suffixOrganized: 'organizado',
    // document
    defaultName: 'documento',
  },
};

export default organize;
