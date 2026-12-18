import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../../en';

/** de: translate every '' — the English is in the comment above it (translator notes in ../en/client/workspace.ts). Missing or '' keys fall back to English. */
const workspace: DeepPartial<Messages['client']['workspace']> = {
  skeleton: {
    // Loading tool
    loading: 'Werkzeug wird geladen',
  },
  maintenance: {
    // Under maintenance — we’ll be back soon with cooler features
    title: 'Wartungsarbeiten – wir sind bald mit noch besseren Funktionen zurück',
  },

  addFiles: {
    // Choose files
    chooseFiles: 'Dateien auswählen',
    // Choose a file
    chooseFile: 'Datei auswählen',
    // or drop files here — up to {max} MB each
    dropFilesHint: 'oder Dateien hier ablegen – bis zu {max} MB pro Datei',
    // or drop a file here — up to {max} MB each
    dropFileHint: 'oder eine Datei hier ablegen – bis zu {max} MB pro Datei',
    // + Add Files from Computer
    addFromComputer: '+ Dateien vom Computer hinzufügen',
    // or drop files directly here
    dropDirectlyHint: 'oder Dateien direkt hier ablegen',
  },
  processing: {
    // On this device
    onDevice: 'Auf diesem Gerät',
    // On our server
    onServer: 'Auf unserem Server',
    // Cancel
    cancel: 'Abbrechen',
  },
  error: {
    // Dismiss
    dismiss: 'Ausblenden',
    // Get help
    getHelp: 'Hilfe erhalten',
  },
  result: {
    // Your file is ready
    title: 'Ihre Datei ist fertig',
    // Download
    download: 'Herunterladen',
    // Download {name}
    downloadFile: '{name} herunterladen',
    // ({percent}% smaller)
    smaller: '({percent} % kleiner)',
    // Use this file in another tool
    useFileElsewhere: 'Diese Datei in einem anderen Werkzeug verwenden',
    // Use these files in another tool
    useFilesElsewhere: 'Diese Dateien in einem anderen Werkzeug verwenden',
    // SHA-256 checksum
    checksumLabel: 'SHA-256-Prüfsumme',
    // Copy full checksum
    copyChecksum: 'Vollständige Prüfsumme kopieren',
    // Copied
    copied: 'Kopiert',
    // Created on this device. Your files were not uploaded.
    checksumNote: 'Auf diesem Gerät erstellt. Ihre Dateien wurden nicht hochgeladen.',
    // Start over
    startOver: 'Neu beginnen',
  },
  fileRow: {
    // Reading… • {size}
    reading: 'Wird gelesen … • {size}',
    // Password-protected — unlock it first
    encrypted: 'Passwortgeschützt – zuerst entsperren',
    // Not a readable PDF
    invalid: 'Kein lesbares PDF',
    // one: {count} Page | other: {count} Pages
    pages: { one: '{count} Seite', other: '{count} Seiten' },
    // Reorder {name} (position {position}). Use arrow keys to move.
    reorder: '{name} neu anordnen (Position {position}). Zum Verschieben die Pfeiltasten verwenden.',
    // Remove {name}
    removeLabel: '{name} entfernen',
    // Remove File
    remove: 'Datei entfernen',
  },
  sourceFile: {
    // one: {count} Page | other: {count} Pages
    pages: { one: '{count} Seite', other: '{count} Seiten' },
    // Close Document: {name}
    closeLabel: 'Dokument schließen: {name}',
    // Close Document
    close: 'Dokument schließen',
    // This PDF is password-protected. Unlock it first, then open it here.
    encrypted: 'Dieses PDF ist passwortgeschützt. Entsperren Sie es zuerst und öffnen Sie es dann hier.',
    // This file could not be read as a PDF. It may be damaged.
    invalid: 'Diese Datei konnte nicht als PDF gelesen werden. Sie ist möglicherweise beschädigt.',
  },
  pageGrid: {
    // Page {number}
    page: 'Seite {number}',
    // p. {number}
    pageShort: 'S. {number}',
    // Excluded
    excluded: 'Ausgeschlossen',
  },
  pageThumbnail: {
    // Preview unavailable
    previewUnavailable: 'Vorschau nicht verfügbar',
  },
  stampPreview: {
    // Preview of page {number}
    previewOf: 'Vorschau von Seite {number}',
    // Previous page
    previousPage: 'Vorherige Seite',
    // Next page
    nextPage: 'Nächste Seite',
    // Page {page} of {total}
    pageOf: 'Seite {page} von {total}',
  },
  task: {
    // Preparing…
    preparing: 'Wird vorbereitet …',
    // Something went wrong while processing your file. Please try again.
    genericError:
      'Bei der Verarbeitung Ihrer Datei ist ein Fehler aufgetreten. Bitte versuchen Sie es erneut.',
  },
  files: {
    // Only PDF files can be added here.
    onlyPdf: 'Hier können nur PDF-Dateien hinzugefügt werden.',
    onlyPdfOrImage: 'Hier können nur PDF-Dateien und Bilder (JPG, PNG, WebP) hinzugefügt werden.',
    imageUnreadable: 'Dieses Bild konnte nicht gelesen werden. Versuchen Sie es mit JPG oder PNG.',
    // Only JPG, PNG, WebP, GIF and BMP images can be added here.
    onlyImages: 'Hier können nur Bilder im Format JPG, PNG, WebP, GIF und BMP hinzugefügt werden.',
    // Files over {max} MB can't be processed in the browser.
    tooLarge: 'Dateien über {max} MB können im Browser nicht verarbeitet werden.',
  },
};

export default workspace;
