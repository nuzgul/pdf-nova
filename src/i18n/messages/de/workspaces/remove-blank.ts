import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/remove-blank.ts). Missing or '' keys fall back to English. */
const removeBlank: DeepPartial<WorkspaceMessages['remove-blank']> = {
  detection: {
    // Detection settings
    title: 'Erkennungseinstellungen',
    // Pages whose ink coverage is at or below the threshold are marked as blank. Review before removing.
    intro:
      'Seiten, deren Tintendeckung am Schwellenwert liegt oder darunter, werden als leer markiert. Prüfen Sie die Auswahl vor dem Entfernen.',
    // Ink coverage threshold
    threshold: 'Schwellenwert der Tintendeckung',
    // Strict
    strict: 'Streng',
    // Permissive
    permissive: 'Tolerant',
    // Ignore page edges
    ignoreEdges: 'Seitenränder ignorieren',
    // Skips scanner borders, hole punches and edge shadows.
    ignoreEdgesHint: 'Überspringt Scannerränder, Lochungen und Randschatten.',
    // Detection result
    resultTitle: 'Erkennungsergebnis',
    blank: {
      // one: {count} blank
      one: '{count} leer',
      // other: {count} blanks
      other: '{count} leer',
    },
    // Analysing pages… {done} of {total}
    analysing: 'Seiten werden analysiert … {done} von {total}',
    analysed: {
      // one: {count} page analysed on this device.
      one: '{count} Seite auf diesem Gerät analysiert.',
      // other: {count} pages analysed on this device.
      other: '{count} Seiten auf diesem Gerät analysiert.',
    },
  },
  triage: {
    // Choose a PDF
    choose: 'PDF auswählen',
    // Page triage
    title: 'Seitenauswahl',
    // Click a page to keep or remove it
    hint: 'Auf eine Seite klicken, um sie zu behalten oder zu entfernen',
    // Remove
    remove: 'Entfernen',
    // Remove · {coverage}
    removeCoverage: 'Entfernen · {coverage}',
    // {coverage} ink
    ink: '{coverage} Tinte',
  },
  summary: {
    // Summary
    title: 'Zusammenfassung',
    // Original
    original: 'Original',
    // Cleaned
    cleaned: 'Bereinigt',
    pages: {
      // one: {count} page
      one: '{count} Seite',
      // other: {count} pages
      other: '{count} Seiten',
    },
    // Pages to remove
    toRemove: 'Zu entfernende Seiten',
    run: {
      // one: Remove {count} blank page & Download
      one: '{count} leere Seite entfernen & herunterladen',
      // other: Remove {count} blank pages & Download
      other: '{count} leere Seiten entfernen & herunterladen',
    },
    // Download removal log
    downloadLog: 'Entfernungsprotokoll herunterladen',
  },
  steps: {
    // No pages are marked for removal.
    noneMarked: 'Es sind keine Seiten zum Entfernen markiert.',
    // Every page is marked blank — keep at least one page.
    allBlank: 'Alle Seiten sind als leer markiert – behalten Sie mindestens eine Seite.',
    // Reading file…
    reading: 'Datei wird gelesen …',
    removing: {
      // one: Removing {count} page…
      one: '{count} Seite wird entfernt …',
      // other: Removing {count} pages…
      other: '{count} Seiten werden entfernt …',
    },
    // cleaned
    suffixCleaned: 'bereinigt',
    // blank_pages_log
    suffixLog: 'leerseiten_protokoll',
    // document
    defaultName: 'dokument',
  },
  log: {
    // Blank page removal log — {name}
    title: 'Protokoll zum Entfernen leerer Seiten – {name}',
    // Threshold: ink coverage <= {threshold}
    threshold: 'Schwellenwert: Tintendeckung <= {threshold}',
    // Threshold: ink coverage <= {threshold} (page edges ignored)
    thresholdEdges: 'Schwellenwert: Tintendeckung <= {threshold} (Seitenränder ignoriert)',
    // Page
    columnPage: 'Seite',
    // Ink coverage
    columnInk: 'Tintendeckung',
    // Action
    columnAction: 'Aktion',
    // n/a
    notAvailable: 'k. A.',
    // REMOVED
    removed: 'ENTFERNT',
    // kept
    kept: 'behalten',
  },
};

export default removeBlank;
