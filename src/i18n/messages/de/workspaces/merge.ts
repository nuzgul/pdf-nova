import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/merge.ts). Missing or '' keys fall back to English. */
const merge: DeepPartial<WorkspaceMessages['merge']> = {
  summary: {
    // Output file
    outputFile: 'Ausgabedatei',
    files: {
      // one: {count} File
      one: '{count} Datei',
      // other: {count} Files
      other: '{count} Dateien',
    },
    pages: {
      // one: {count} Page
      one: '{count} Seite',
      // other: {count} Pages
      other: '{count} Seiten',
    },
    // {size} input
    input: '{size} Eingabe',
  },
  sources: {
    // Source Files
    title: 'Quelldateien',
    items: {
      // one: {count} item
      one: '{count} Element',
      // other: {count} items
      other: '{count} Elemente',
    },
    // Sort & Organize
    sortHeading: 'Sortieren & organisieren',
    // Sort alphabetically
    sortByName: 'Alphabetisch sortieren',
    // Sort by date modified
    sortByDate: 'Nach Änderungsdatum sortieren',
    // Reverse order
    reverse: 'Reihenfolge umkehren',
    // Remove all files
    removeAll: 'Alle Dateien entfernen',
    // Files to merge, in order
    listLabel: 'Zusammenzufügende Dateien in Reihenfolge',
    skipped: {
      // one: {count} file can’t be merged and will be skipped.
      one: '{count} Datei kann nicht zusammengefügt werden und wird übersprungen.',
      // other: {count} files can’t be merged and will be skipped.
      other: '{count} Dateien können nicht zusammengefügt werden und werden übersprungen.',
    },
    // Unlock PDF
    unlockLink: 'PDF entsperren',
    // Memory footprint
    memory: 'Speicherbedarf',
    // {size} in this tab
    inThisTab: '{size} in diesem Tab',
  },
  empty: {
    // Choose PDF files
    choose: 'PDF-Dateien auswählen',
    // Reading your files…
    reading: 'Ihre Dateien werden gelesen …',
    // or drop them here — they stay on your device
    hint: 'oder hier ablegen – sie bleiben auf Ihrem Gerät',
  },
  // Merging scans? Clean them up first with {removeBlank} or fix sideways pages with {rotate}.
  tip: 'Scans zusammenfügen? Bereinigen Sie sie zuerst mit {removeBlank} oder korrigieren Sie seitlich liegende Seiten mit {rotate}.',
  // Remove Blank Pages
  tipRemoveBlank: 'Leere Seiten entfernen',
  // Rotate PDF
  tipRotate: 'PDF drehen',
  collation: {
    // Visual Collation & Page Flow
    title: 'Visuelle Sortierung & Seitenablauf',
    // Preview the merged order, fine-tune page ranges, rotate or leave out pages.
    intro:
      'Sehen Sie die zusammengefügte Reihenfolge vorab, passen Sie Seitenbereiche an, drehen Sie Seiten oder lassen Sie sie weg.',
    // Merge mode
    mode: 'Zusammenfügemodus',
    // Sequential
    sequential: 'Nacheinander',
    // Duplex Interleave
    duplex: 'Duplex-Verschachtelung',
    // PRO
    pro: 'PRO',
    // Displaying {pages} across {documents}
    displaying: 'Angezeigt: {pages} aus {documents}',
    pages: {
      // one: {count} page
      one: '{count} Seite',
      // other: {count} pages
      other: '{count} Seiten',
    },
    documents: {
      // one: {count} document
      one: '{count} Dokument',
      // other: {count} documents
      other: '{count} Dokumente',
    },
    // Page {page} of {name}
    thumbnail: 'Seite {page} von {name}',
    // Rotate page {page} of document {doc}
    rotate: 'Seite {page} von Dokument {doc} drehen',
    // Leave out page {page} of document {doc}
    leaveOut: 'Seite {page} von Dokument {doc} weglassen',
    // Page {page}
    outputPage: 'Seite {page}',
    // Doc {doc} • P{page}
    source: 'Dok. {doc} • S. {page}',
    // More pages in Doc {doc}
    morePages: 'Weitere Seiten in Dok. {doc}',
    // Expand all
    expand: 'Alle einblenden',
    // Collapse
    collapse: 'Einklappen',
    // Page {end} → Page {next} (Doc {doc} → Doc {nextDoc})
    boundary: 'Seite {end} → Seite {next} (Dok. {doc} → Dok. {nextDoc})',
    // Document {doc}: {name}
    document: 'Dokument {doc}: {name}',
    pageCount: {
      // one: ({count} page)
      one: '({count} Seite)',
      // other: ({count} pages)
      other: '({count} Seiten)',
    },
    // Range:
    range: 'Bereich:',
    // Reset document {doc}
    reset: 'Dokument {doc} zurücksetzen',
    // Reset range and rotation
    resetTitle: 'Bereich und Drehung zurücksetzen',
    // All pages of this document are left out.
    allLeftOut: 'Alle Seiten dieses Dokuments werden weggelassen.',
  },
  settings: {
    // Assembly Settings
    title: 'Einstellungen zum Zusammenfügen',
    // Local
    local: 'Lokal',
    // Navigation
    navigation: 'Navigation',
    // Add bookmarks for each file
    bookmarks: 'Lesezeichen für jede Datei hinzufügen',
    // Creates a clickable bookmark at the start of every merged document, named after the file.
    bookmarksHint:
      'Erstellt am Anfang jedes zusammengefügten Dokuments ein anklickbares Lesezeichen, benannt nach der Datei.',
    // Page normalization
    normalization: 'Seitenvereinheitlichung',
    // Continuous page numbers
    pageNumbers: 'Fortlaufende Seitenzahlen',
    // Stamps “Page X of {total}” at the bottom centre of every page.
    pageNumbersHint: 'Stempelt „Seite X von {total}“ unten mittig auf jede Seite.',
    // Page {n} of {total}
    stamp: 'Seite {n} von {total}',
    // Page size
    pageSize: 'Seitenformat',
    // Keep original page sizes
    sizeOriginal: 'Originale Seitenformate beibehalten',
    // Standardize to A4 (210 × 297 mm)
    sizeA4: 'Auf A4 vereinheitlichen (210 × 297 mm)',
    // Standardize to US Letter (8.5 × 11 in)
    sizeLetter: 'Auf US Letter vereinheitlichen (8,5 × 11 Zoll)',
    // Output
    output: 'Ausgabe',
    // File name
    fileName: 'Dateiname',
    // merged
    defaultName: 'zusammengefuegt',
    // Lossless page copy
    lossless: 'Verlustfreies Kopieren der Seiten',
    // Pages are copied exactly — text stays selectable and images keep their quality.
    losslessHint: 'Seiten werden exakt kopiert – Text bleibt markierbar und Bilder behalten ihre Qualität.',
    // Merge & Download PDF
    run: 'Zusammenfügen & PDF herunterladen',
    // Merged PDF downloaded
    resultTitle: 'Zusammengefügtes PDF heruntergeladen',
    // Add PDF files to get started.
    addFiles: 'Fügen Sie PDF-Dateien hinzu, um zu beginnen.',
    // Add another PDF to combine, or export this one with your settings.
    addAnother:
      'Fügen Sie ein weiteres PDF zum Kombinieren hinzu oder exportieren Sie dieses mit Ihren Einstellungen.',
    // {pages} from {files} will be merged.
    willMerge: 'Zusammenzufügen: {pages} aus {files}.',
    pages: {
      // one: {count} page
      one: '{count} Seite',
      // other: {count} pages
      other: '{count} Seiten',
    },
    files: {
      // one: {count} file
      one: '{count} Datei',
      // other: {count} files
      other: '{count} Dateien',
    },
  },
  steps: {
    // Add at least one PDF with pages to merge.
    noPages: 'Fügen Sie mindestens ein PDF mit Seiten zum Zusammenfügen hinzu.',
    // Reading files…
    reading: 'Dateien werden gelesen …',
    // Merging {pages}…
    merging: 'Zusammenfügen ({pages}) …',
    // Standardising page size…
    resizing: 'Seitenformat wird vereinheitlicht …',
    // Adding page numbers…
    numbering: 'Seitenzahlen werden hinzugefügt …',
    // Finishing…
    finishing: 'Wird abgeschlossen …',
  },
};

export default merge;
