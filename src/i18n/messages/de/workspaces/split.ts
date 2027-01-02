import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/split.ts). Missing or '' keys fall back to English. */
const split: DeepPartial<WorkspaceMessages['split']> = {
  header: {
    // Selected pages
    selectedPages: 'Ausgewählte Seiten',
    // {selected} of {total}
    selectedOfTotal: '{selected} von {total}',
    // Output files
    outputFiles: 'Ausgabedateien',
    // Reset selection
    resetSelection: 'Auswahl zurücksetzen',
  },
  strategy: {
    // Pages to Extract
    titleExtract: 'Zu extrahierende Seiten',
    // Split Strategy
    titleSplit: 'Teilungsart',
    // Split mode
    modeLabel: 'Teilungsmodus',
    // Ranges
    modeRanges: 'Bereiche',
    // Every N
    modeEvery: 'Alle N',
    // Burst
    modeBurst: 'Einzelseiten',
    // Odd / Even
    modeOddEven: 'Ungerade / Gerade',
    // Pages
    pages: 'Seiten',
    // Ranges (one file per range)
    ranges: 'Bereiche (eine Datei pro Bereich)',
    // e.g. 1-3, 5, 8-{last}
    placeholder: 'z. B. 1-3, 5, 8-{last}',
    // e.g. 1-3, 5, 8-10
    placeholderEmpty: 'z. B. 1-3, 5, 8-10',
    // Selected pages are saved into one new PDF.
    hintExtract: 'Ausgewählte Seiten werden in einem neuen PDF gespeichert.',
    // Separate ranges with commas.
    hintSplit: 'Trennen Sie Bereiche durch Kommas.',
    // {documents} • {pages}.
    summary: '{documents} • {pages}.',
    // {documents} • {pages} ({leftOut}).
    summaryLeftOut: '{documents} • {pages} ({leftOut}).',
    documents: {
      // one: {count} output document
      one: '{count} Ausgabedokument',
      // other: {count} output documents
      other: '{count} Ausgabedokumente',
    },
    pagesSelected: {
      // one: {count} page selected
      one: '{count} Seite ausgewählt',
      // other: {count} pages selected
      other: '{count} Seiten ausgewählt',
    },
    leftOut: {
      // one: {count} left out
      one: '{count} ausgelassen',
      // other: {count} left out
      other: '{count} ausgelassen',
    },
    // Quick presets
    presets: 'Schnellauswahl',
    // All pages
    presetAll: 'Alle Seiten',
    // Odd pages
    presetOdd: 'Ungerade Seiten',
    // Even pages
    presetEven: 'Gerade Seiten',
    // First page
    presetFirst: 'Erste Seite',
    // Last page
    presetLast: 'Letzte Seite',
    // Pages per file
    pagesPerFile: 'Seiten pro Datei',
    createsFiles: {
      // one: Creates {count} file.
      one: 'Erstellt {count} Datei.',
      // other: Creates {count} files.
      other: 'Erstellt {count} Dateien.',
    },
    // Every page becomes its own PDF.
    burst: 'Jede Seite wird zu einem eigenen PDF.',
    // Every page becomes its own PDF — {files}.
    burstCount: 'Jede Seite wird zu einem eigenen PDF – {files}.',
    burstFiles: {
      // one: {count} file
      one: '{count} Datei',
      // other: {count} files
      other: '{count} Dateien',
    },
    // Creates two PDFs: one with the odd pages and one with the even pages — handy for fixing duplex scans.
    oddEven:
      'Erstellt zwei PDFs: eines mit den ungeraden und eines mit den geraden Seiten – praktisch zum Korrigieren von Duplex-Scans.',
    // File naming
    naming: 'Dateibenennung',
    // Tokens: {tokens} — e.g. {example}
    namingHint: 'Platzhalter: {tokens} – z. B. {example}',
    // {name}_part_{n}
    patternSplit: '{name}_teil_{n}',
    // {name}_pages_{pages}
    patternExtract: '{name}_seiten_{pages}',
    // document
    defaultName: 'dokument',
    // split
    suffixZip: 'geteilt',
    // Lossless extraction
    lossless: 'Verlustfreie Extraktion',
    // Pages are copied as-is — fonts, images and colour profiles are preserved.
    losslessHint: 'Seiten werden unverändert kopiert – Schriften, Bilder und Farbprofile bleiben erhalten.',
  },
  inspector: {
    // Choose a PDF
    choose: 'PDF auswählen',
    // Page Layout Inspector
    title: 'Seitenlayout-Inspektor',
    // Click pages to include or exclude them.
    hintEditable: 'Klicken Sie auf Seiten, um sie ein- oder auszuschließen.',
    // Preview of the files that will be created.
    hintPreview: 'Vorschau der Dateien, die erstellt werden.',
    // Select all
    selectAll: 'Alle auswählen',
    // Invert
    invert: 'Umkehren',
    // Part {n} ({pages})
    partRange: 'Teil {n} ({pages})',
    // Part {n}
    part: 'Teil {n}',
    moreParts: {
      // one: +{count} more
      one: '+{count} weiterer',
      // other: +{count} more
      other: '+{count} weitere',
    },
  },
  manifest: {
    // Output
    titleExtract: 'Ausgabe',
    // Extraction Manifest
    titleSplit: 'Extraktionsliste',
    // Ready
    ready: 'Bereit',
    // Choose pages to see the files that will be created.
    emptyWithFile: 'Wählen Sie Seiten aus, um die zu erstellenden Dateien zu sehen.',
    // Open a PDF to plan your split.
    emptyNoFile: 'Öffnen Sie ein PDF, um die Teilung zu planen.',
    pages: {
      // one: {count} page
      one: '{count} Seite',
      // other: {count} pages
      other: '{count} Seiten',
    },
    // {pages} ({list})
    pagesList: '{pages} ({list})',
    moreFiles: {
      // one: …and {count} more file
      one: '…und {count} weitere Datei',
      // other: …and {count} more files
      other: '…und {count} weitere Dateien',
    },
    // Split complete — ZIP downloaded
    resultZip: 'Teilung abgeschlossen – ZIP heruntergeladen',
    // Your PDF is ready
    resultPdf: 'Ihr PDF ist fertig',
    runZip: {
      // one: Split & Download ZIP ({count} PDF)
      one: 'Teilen & ZIP herunterladen ({count} PDF)',
      // other: Split & Download ZIP ({count} PDFs)
      other: 'Teilen & ZIP herunterladen ({count} PDFs)',
    },
    // Extract & Download PDF
    runExtract: 'Extrahieren & PDF herunterladen',
    // Split & Download PDF
    runSplit: 'Teilen & PDF herunterladen',
  },
  steps: {
    // Select at least one page.
    noPages: 'Wählen Sie mindestens eine Seite aus.',
    // Reading file…
    reading: 'Datei wird gelesen …',
    // Extracting pages…
    extracting: 'Seiten werden extrahiert …',
    creating: {
      // one: Creating {count} document…
      one: '{count} Dokument wird erstellt …',
      // other: Creating {count} documents…
      other: '{count} Dokumente werden erstellt …',
    },
    // Packing ZIP…
    packing: 'ZIP wird erstellt …',
    zipDetail: {
      // one: {count} PDF
      one: '{count} PDF',
      // other: {count} PDFs
      other: '{count} PDFs',
    },
  },
};

export default split;
