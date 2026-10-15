import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** it: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/organize.ts). Missing or '' keys fall back to English. */
const organize: DeepPartial<WorkspaceMessages['organize']> = {
  // Choose a PDF
  choose: 'Scegli un PDF',
  header: {
    // {pages} • {files} • {size}
    summary: '{pages} • {files} • {size}',
    pages: {
      // one: {count} page in output
      one: '{count} pagina nell’output',
      // other: {count} pages in output
      other: '{count} pagine nell’output',
    },
    files: {
      // one: {count} source file
      one: '{count} file di origine',
      // other: {count} source files
      other: '{count} file di origine',
    },
    // Start over
    startOver: 'Ricomincia',
    // Save PDF
    save: 'Salva PDF',
  },
  toolbar: {
    // Page actions
    label: 'Azioni sulle pagine',
    // Select all ({count})
    selectAll: 'Seleziona tutte ({count})',
    // Clear
    clear: 'Deseleziona',
    // Invert
    invert: 'Inverti',
    // Rotate selected pages left
    rotateLeftSelected: 'Ruota a sinistra le pagine selezionate',
    // Rotate all pages left
    rotateLeftAll: 'Ruota a sinistra tutte le pagine',
    // Rotate selected pages right
    rotateRightSelected: 'Ruota a destra le pagine selezionate',
    // Rotate all pages right
    rotateRightAll: 'Ruota a destra tutte le pagine',
    // Rotate left
    rotateLeftTitle: 'Ruota a sinistra',
    // Rotate right
    rotateRightTitle: 'Ruota a destra',
    // Duplicate selected pages
    duplicate: 'Duplica le pagine selezionate',
    // Duplicate
    duplicateTitle: 'Duplica',
    // Delete ({count})
    delete: 'Elimina ({count})',
    // Extract selected
    extractSelected: 'Estrai le selezionate',
    // Insert PDF
    insert: 'Inserisci PDF',
    // Density:
    density: 'Densità:',
    // Thumbnail size
    thumbnailSize: 'Dimensione delle miniature',
    // Large
    large: 'Grande',
    // Medium
    medium: 'Media',
    // Small
    small: 'Piccola',
  },
  grid: {
    // Drag the handle on a page to reorder it (or focus it and use the arrow keys). Shift-click to select a range.
    hint: 'Trascina la maniglia su una pagina per riordinarla (oppure selezionala e usa i tasti freccia). Clicca tenendo premuto Maiusc per selezionare un intervallo.',
    // Pages in output order
    listLabel: 'Pagine in ordine di output',
    // Select page {n}
    select: 'Seleziona la pagina {n}',
    // P. {n}
    position: 'P. {n}',
    // Move page {n}. Use arrow keys to reorder.
    move: 'Sposta la pagina {n}. Usa i tasti freccia per riordinare.',
    // Page {n} (source page {source})
    thumbnail: 'Pagina {n} (pagina di origine {source})',
    // Rotate page {n} left
    rotateLeft: 'Ruota a sinistra la pagina {n}',
    // Rotate page {n} right
    rotateRight: 'Ruota a destra la pagina {n}',
    // Delete page {n}
    delete: 'Elimina la pagina {n}',
    // p. {page}
    sourcePage: 'p. {page}',
    // {degrees}°
    rotation: '{degrees}°',
    // Append pages
    appendLabel: 'Aggiungi pagine',
    // Add another PDF
    appendHint: 'Aggiungi un altro PDF',
  },
  rotate: {
    // Rotate
    title: 'Ruota',
    appliesSelected: {
      // one: Applies to {count} selected page.
      one: 'Si applica a {count} pagina selezionata.',
      // other: Applies to {count} selected pages.
      other: 'Si applica a {count} pagine selezionate.',
    },
    // Applies to all pages.
    appliesAll: 'Si applica a tutte le pagine.',
    // Left
    left: 'Sinistra',
    // 180°
    half: '180°',
    // Right
    right: 'Destra',
  },
  deletePages: {
    // Delete pages
    title: 'Elimina pagine',
    // Pages to delete
    label: 'Pagine da eliminare',
    // e.g. 2, 5-7
    placeholder: 'es. 2, 5-7',
    // Uses the page numbers of the original file.
    hint: 'Usa i numeri di pagina del file originale.',
    // Delete these pages
    run: 'Elimina queste pagine',
  },
  settings: {
    // Assembly Settings
    title: 'Impostazioni di assemblaggio',
    selected: {
      // one: {count} selected
      one: '{count} selezionata',
      // other: {count} selected
      other: '{count} selezionate',
    },
    // Pages: {list}
    pages: 'Pagine: {list}',
    // To first
    toFirst: 'In prima posizione',
    // To last
    toLast: 'In ultima posizione',
    // Reverse selected
    reverseSelected: 'Inverti le selezionate',
    // Reverse all
    reverseAll: 'Inverti tutte',
    // Page size
    pageSize: 'Formato pagina',
    // Page standard
    pageStandard: 'Standard di pagina',
    // Keep original sizes
    sizeOriginal: 'Mantieni i formati originali',
    // ISO A4 (210 × 297 mm)
    sizeA4: 'ISO A4 (210 × 297 mm)',
    // US Letter (8.5 × 11 in)
    sizeLetter: 'US Letter (8,5 × 11 in)',
    // Export
    export: 'Esportazione',
    // Remove metadata
    removeMetadata: 'Rimuovi i metadati',
    // Clear author, title, software and dates from the saved file.
    removeMetadataHint: 'Cancella autore, titolo, software e date dal file salvato.',
    // Source files
    sourceFiles: 'File di origine',
    // Remove
    removeSource: 'Rimuovi',
    save: {
      // one: Save {count} page as PDF
      one: 'Salva {count} pagina come PDF',
      // other: Save {count} pages as PDF
      other: 'Salva {count} pagine come PDF',
    },
  },
  steps: {
    // There are no pages to save.
    noPages: 'Non ci sono pagine da salvare.',
    // Reading files…
    reading: 'Lettura dei file in corso…',
    assembling: {
      // one: Assembling {count} page…
      one: 'Assemblaggio di {count} pagina in corso…',
      // other: Assembling {count} pages…
      other: 'Assemblaggio di {count} pagine in corso…',
    },
    // Standardising page size…
    resizing: 'Uniformazione del formato delle pagine in corso…',
    // Removing metadata…
    removingMetadata: 'Rimozione dei metadati in corso…',
    pages: {
      // one: {count} page
      one: '{count} pagina',
      // other: {count} pages
      other: '{count} pagine',
    },
    // extract
    suffixExtract: 'estratto',
    // rotated
    suffixRotated: 'ruotato',
    // edited
    suffixEdited: 'modificato',
    // organized
    suffixOrganized: 'organizzato',
    // document
    defaultName: 'documento',
  },
};

export default organize;
