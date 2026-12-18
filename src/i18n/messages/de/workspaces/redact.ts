import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/redact.ts). Missing or '' keys fall back to English. */
const redact: DeepPartial<WorkspaceMessages['redact']> = {
  toolbar: {
    // Clear all marks
    clearAll: 'Alle Markierungen löschen',
    // Redact & Download
    apply: 'Schwärzen & herunterladen',
    applyPages: {
      // one: Redact {count} page & Download
      one: '{count} Seite schwärzen & herunterladen',
      // other: Redact {count} pages & Download
      other: '{count} Seiten schwärzen & herunterladen',
    },
  },
  find: {
    // Find & mark
    title: 'Suchen & markieren',
    // Text to find
    label: 'Zu suchender Text',
    // Name, number, phrase…
    placeholder: 'Name, Nummer, Wortgruppe …',
    // Find
    button: 'Suchen',
    // Detect
    detect: 'Erkennen',
    presets: {
      // Email addresses
      email: 'E-Mail-Adressen',
      // Phone numbers
      phone: 'Telefonnummern',
      // Card numbers
      card: 'Kartennummern',
    },
    // “{text}”
    quoted: '„{text}“',
    // {label}: page {page} of {total}…
    searching: '{label}: Seite {page} von {total} …',
    matches: {
      // one: {count} match
      one: '{count} Treffer',
      // other: {count} matches
      other: '{count} Treffer',
    },
    // Matches
    listLabel: 'Treffer',
    // Select none
    selectNone: 'Keine auswählen',
    // Select all
    selectAll: 'Alle auswählen',
    // Nothing found in the PDF’s text. Scanned pages have no text: draw boxes on them instead.
    nothingFound:
      'Im Text des PDFs wurde nichts gefunden. Gescannte Seiten haben keinen Text: Zeichnen Sie stattdessen Rahmen darauf.',
    // Page {page}
    matchPage: 'Seite {page}',
    markMatches: {
      // one: Mark {count} match
      one: '{count} Treffer markieren',
      // other: Mark {count} matches
      other: '{count} Treffer markieren',
    },
    // Mark selected
    markSelected: 'Auswahl markieren',
    // Dismiss
    dismiss: 'Verwerfen',
    // Check every match on the page before redacting. You can also drag on the page to mark any area.
    hint: 'Prüfen Sie jeden Treffer auf der Seite, bevor Sie schwärzen. Sie können auch auf der Seite ziehen, um einen beliebigen Bereich zu markieren.',
  },
  page: {
    // Choose a PDF
    choose: 'PDF auswählen',
    // Opening PDF…
    opening: 'PDF wird geöffnet …',
    // Drag on the page to mark an area
    dragHint: 'Auf der Seite ziehen, um einen Bereich zu markieren',
    // Page {page}: drag to mark an area for redaction
    stage: 'Seite {page}: ziehen, um einen Bereich zum Schwärzen zu markieren',
    // Remove mark {number}
    removeMark: 'Markierung {number} entfernen',
    // Remove mark {number} ({label})
    removeMarkNamed: 'Markierung {number} ({label}) entfernen',
  },
  apply: {
    // Apply
    title: 'Anwenden',
    // Pages with marks are rebuilt as images with the marked areas painted black, so the text, images and drawings under them are deleted from the file. Their remaining text stops being selectable (run OCR PDF afterwards if you need it searchable). Other pages are not changed.
    explain:
      'Seiten mit Markierungen werden als Bilder neu aufgebaut, wobei die markierten Bereiche schwarz übermalt werden, sodass Text, Bilder und Zeichnungen darunter aus der Datei gelöscht werden. Der übrige Text dieser Seiten lässt sich nicht mehr markieren (führen Sie danach OCR PDF aus, wenn er durchsuchbar sein soll). Andere Seiten bleiben unverändert.',
    // Quality of redacted pages
    quality: 'Qualität der geschwärzten Seiten',
    // Resolution
    resolution: 'Auflösung',
    // {value} DPI
    dpi: '{value} DPI',
    // Remove title, author and other properties
    removeMetadata: 'Titel, Autor und weitere Eigenschaften entfernen',
    // Bookmarks, attachments, form fields and scripts are always removed.
    removeMetadataHint: 'Lesezeichen, Anhänge, Formularfelder und Skripte werden immer entfernt.',
  },
  steps: {
    // Mark at least one area to redact.
    noMarks: 'Markieren Sie mindestens einen Bereich zum Schwärzen.',
    // Flattening page {page} ({index} of {total})…
    flattening: 'Seite {page} wird verflacht ({index} von {total}) …',
    // Rebuilding the document…
    rebuilding: 'Dokument wird neu aufgebaut …',
    // Checking that nothing is left…
    checking: 'Es wird geprüft, dass nichts übrig geblieben ist …',
    // The redacted file could not be verified, so it was not saved.
    verifyFailed: 'Die geschwärzte Datei konnte nicht überprüft werden und wurde daher nicht gespeichert.',
    // Text was still found on a redacted page, so the file was not saved.
    textLeft:
      'Auf einer geschwärzten Seite wurde noch Text gefunden, daher wurde die Datei nicht gespeichert.',
    redactedDetail: {
      // one: {count} page redacted
      one: '{count} Seite geschwärzt',
      // other: {count} pages redacted
      other: '{count} Seiten geschwärzt',
    },
  },
  result: {
    // Redacted and verified
    title: 'Geschwärzt und überprüft',
    verified: {
      // one: No text remains on the redacted {count} page.
      one: 'Auf der geschwärzten Seite ({count}) bleibt kein Text zurück.',
      // other: No text remains on the redacted {count} pages.
      other: 'Auf den geschwärzten Seiten ({count}) bleibt kein Text zurück.',
    },
    leftover: {
      // one: “{value}” still appears on page {pages} (not marked).
      one: '„{value}“ erscheint weiterhin auf Seite {pages} (nicht markiert).',
      // other: “{value}” still appears on pages {pages} (not marked).
      other: '„{value}“ erscheint weiterhin auf den Seiten {pages} (nicht markiert).',
    },
  },
  marks: {
    // Marks ({count})
    title: 'Markierungen ({count})',
    // No areas marked yet.
    empty: 'Noch keine Bereiche markiert.',
    // Marked areas
    listLabel: 'Markierte Bereiche',
    // Area {number}
    area: 'Bereich {number}',
    // Page {page} · {label}
    row: 'Seite {page} · {label}',
    // Remove
    remove: 'Entfernen',
    // Remove mark on page {page}
    removeOnPage: 'Markierung auf Seite {page} entfernen',
    // Remove mark on page {page} ({label})
    removeOnPageNamed: 'Markierung auf Seite {page} ({label}) entfernen',
  },
};

export default redact;
