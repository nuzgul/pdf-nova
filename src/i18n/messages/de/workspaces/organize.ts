import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/organize.ts). Missing or '' keys fall back to English. */
const organize: DeepPartial<WorkspaceMessages['organize']> = {
  // Choose a PDF
  choose: 'PDF auswählen',
  header: {
    // {pages} • {files} • {size}
    summary: '{pages} • {files} • {size}',
    pages: {
      // one: {count} page in output
      one: '{count} Seite in der Ausgabe',
      // other: {count} pages in output
      other: '{count} Seiten in der Ausgabe',
    },
    files: {
      // one: {count} source file
      one: '{count} Quelldatei',
      // other: {count} source files
      other: '{count} Quelldateien',
    },
    // Start over
    startOver: 'Neu beginnen',
    // Save PDF
    save: 'PDF speichern',
  },
  toolbar: {
    // Page actions
    label: 'Seitenaktionen',
    // Select all ({count})
    selectAll: 'Alle auswählen ({count})',
    // Clear
    clear: 'Aufheben',
    // Invert
    invert: 'Umkehren',
    // Rotate selected pages left
    rotateLeftSelected: 'Ausgewählte Seiten nach links drehen',
    // Rotate all pages left
    rotateLeftAll: 'Alle Seiten nach links drehen',
    // Rotate selected pages right
    rotateRightSelected: 'Ausgewählte Seiten nach rechts drehen',
    // Rotate all pages right
    rotateRightAll: 'Alle Seiten nach rechts drehen',
    // Rotate left
    rotateLeftTitle: 'Nach links drehen',
    // Rotate right
    rotateRightTitle: 'Nach rechts drehen',
    // Duplicate selected pages
    duplicate: 'Ausgewählte Seiten duplizieren',
    // Duplicate
    duplicateTitle: 'Duplizieren',
    // Delete ({count})
    delete: 'Löschen ({count})',
    // Extract selected
    extractSelected: 'Auswahl extrahieren',
    // Insert PDF
    insert: 'PDF einfügen',
    // Density:
    density: 'Dichte:',
    // Thumbnail size
    thumbnailSize: 'Größe der Vorschaubilder',
    // Large
    large: 'Groß',
    // Medium
    medium: 'Mittel',
    // Small
    small: 'Klein',
  },
  grid: {
    // Drag the handle on a page to reorder it (or focus it and use the arrow keys). Shift-click to select a range.
    hint: 'Ziehen Sie den Griff einer Seite, um sie neu anzuordnen (oder fokussieren Sie sie und nutzen Sie die Pfeiltasten). Mit Umschalt+Klick wählen Sie einen Bereich aus.',
    // Pages in output order
    listLabel: 'Seiten in Ausgabereihenfolge',
    // Select page {n}
    select: 'Seite {n} auswählen',
    // P. {n}
    position: 'S. {n}',
    // Move page {n}. Use arrow keys to reorder.
    move: 'Seite {n} verschieben. Zum Neuanordnen die Pfeiltasten verwenden.',
    // Page {n} (source page {source})
    thumbnail: 'Seite {n} (Quellseite {source})',
    // Rotate page {n} left
    rotateLeft: 'Seite {n} nach links drehen',
    // Rotate page {n} right
    rotateRight: 'Seite {n} nach rechts drehen',
    // Delete page {n}
    delete: 'Seite {n} löschen',
    // p. {page}
    sourcePage: 'S. {page}',
    // {degrees}°
    rotation: '{degrees}°',
    // Append pages
    appendLabel: 'Seiten anhängen',
    // Add another PDF
    appendHint: 'Weiteres PDF hinzufügen',
  },
  rotate: {
    // Rotate
    title: 'Drehen',
    appliesSelected: {
      // one: Applies to {count} selected page.
      one: 'Gilt für {count} ausgewählte Seite.',
      // other: Applies to {count} selected pages.
      other: 'Gilt für {count} ausgewählte Seiten.',
    },
    // Applies to all pages.
    appliesAll: 'Gilt für alle Seiten.',
    // Left
    left: 'Links',
    // 180°
    half: '180°',
    // Right
    right: 'Rechts',
  },
  deletePages: {
    // Delete pages
    title: 'Seiten löschen',
    // Pages to delete
    label: 'Zu löschende Seiten',
    // e.g. 2, 5-7
    placeholder: 'z. B. 2, 5-7',
    // Uses the page numbers of the original file.
    hint: 'Verwendet die Seitenzahlen der Originaldatei.',
    // Delete these pages
    run: 'Diese Seiten löschen',
  },
  settings: {
    // Assembly Settings
    title: 'Einstellungen zum Zusammenstellen',
    selected: {
      // one: {count} selected
      one: '{count} ausgewählt',
      // other: {count} selected
      other: '{count} ausgewählt',
    },
    // Pages: {list}
    pages: 'Seiten: {list}',
    // To first
    toFirst: 'An den Anfang',
    // To last
    toLast: 'An das Ende',
    // Reverse selected
    reverseSelected: 'Auswahl umkehren',
    // Reverse all
    reverseAll: 'Alle umkehren',
    // Page size
    pageSize: 'Seitenformat',
    // Page standard
    pageStandard: 'Seitenstandard',
    // Keep original sizes
    sizeOriginal: 'Originalgrößen beibehalten',
    // ISO A4 (210 × 297 mm)
    sizeA4: 'ISO A4 (210 × 297 mm)',
    // US Letter (8.5 × 11 in)
    sizeLetter: 'US Letter (8,5 × 11 Zoll)',
    // Export
    export: 'Export',
    // Remove metadata
    removeMetadata: 'Metadaten entfernen',
    // Clear author, title, software and dates from the saved file.
    removeMetadataHint: 'Entfernt Autor, Titel, Software und Datumsangaben aus der gespeicherten Datei.',
    // Source files
    sourceFiles: 'Quelldateien',
    // Remove
    removeSource: 'Entfernen',
    save: {
      // one: Save {count} page as PDF
      one: '{count} Seite als PDF speichern',
      // other: Save {count} pages as PDF
      other: '{count} Seiten als PDF speichern',
    },
  },
  steps: {
    // There are no pages to save.
    noPages: 'Es sind keine Seiten zum Speichern vorhanden.',
    // Reading files…
    reading: 'Dateien werden gelesen …',
    assembling: {
      // one: Assembling {count} page…
      one: '{count} Seite wird zusammengestellt …',
      // other: Assembling {count} pages…
      other: '{count} Seiten werden zusammengestellt …',
    },
    // Standardising page size…
    resizing: 'Seitenformat wird vereinheitlicht …',
    // Removing metadata…
    removingMetadata: 'Metadaten werden entfernt …',
    pages: {
      // one: {count} page
      one: '{count} Seite',
      // other: {count} pages
      other: '{count} Seiten',
    },
    // extract
    suffixExtract: 'extrahiert',
    // rotated
    suffixRotated: 'gedreht',
    // edited
    suffixEdited: 'bearbeitet',
    // organized
    suffixOrganized: 'organisiert',
    // document
    defaultName: 'dokument',
  },
};

export default organize;
