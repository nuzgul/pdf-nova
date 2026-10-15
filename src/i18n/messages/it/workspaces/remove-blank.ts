import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** it: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/remove-blank.ts). Missing or '' keys fall back to English. */
const removeBlank: DeepPartial<WorkspaceMessages['remove-blank']> = {
  detection: {
    // Detection settings
    title: 'Impostazioni di rilevamento',
    // Pages whose ink coverage is at or below the threshold are marked as blank. Review before removing.
    intro:
      'Le pagine con una copertura d’inchiostro pari o inferiore alla soglia vengono contrassegnate come vuote. Controlla prima di rimuoverle.',
    // Ink coverage threshold
    threshold: 'Soglia di copertura d’inchiostro',
    // Strict
    strict: 'Rigorosa',
    // Permissive
    permissive: 'Permissiva',
    // Ignore page edges
    ignoreEdges: 'Ignora i bordi della pagina',
    // Skips scanner borders, hole punches and edge shadows.
    ignoreEdgesHint: 'Salta i bordi dello scanner, i fori della perforatrice e le ombre ai margini.',
    // Detection result
    resultTitle: 'Risultato del rilevamento',
    blank: {
      // one: {count} blank
      one: '{count} vuota',
      // other: {count} blanks
      other: '{count} vuote',
    },
    // Analysing pages… {done} of {total}
    analysing: 'Analisi delle pagine in corso… {done} di {total}',
    analysed: {
      // one: {count} page analysed on this device.
      one: '{count} pagina analizzata su questo dispositivo.',
      // other: {count} pages analysed on this device.
      other: '{count} pagine analizzate su questo dispositivo.',
    },
  },
  triage: {
    // Choose a PDF
    choose: 'Scegli un PDF',
    // Page triage
    title: 'Selezione delle pagine',
    // Click a page to keep or remove it
    hint: 'Clicca su una pagina per mantenerla o rimuoverla',
    // Remove
    remove: 'Rimuovi',
    // Remove · {coverage}
    removeCoverage: 'Rimuovi · {coverage}',
    // {coverage} ink
    ink: '{coverage} di inchiostro',
  },
  summary: {
    // Summary
    title: 'Riepilogo',
    // Original
    original: 'Originale',
    // Cleaned
    cleaned: 'Ripulito',
    pages: {
      // one: {count} page
      one: '{count} pagina',
      // other: {count} pages
      other: '{count} pagine',
    },
    // Pages to remove
    toRemove: 'Pagine da rimuovere',
    run: {
      // one: Remove {count} blank page & Download
      one: 'Rimuovi {count} pagina vuota e scarica',
      // other: Remove {count} blank pages & Download
      other: 'Rimuovi {count} pagine vuote e scarica',
    },
    // Download removal log
    downloadLog: 'Scarica il registro delle rimozioni',
  },
  steps: {
    // No pages are marked for removal.
    noneMarked: 'Nessuna pagina è contrassegnata per la rimozione.',
    // Every page is marked blank — keep at least one page.
    allBlank: 'Tutte le pagine sono contrassegnate come vuote: mantieni almeno una pagina.',
    // Reading file…
    reading: 'Lettura del file in corso…',
    removing: {
      // one: Removing {count} page…
      one: 'Rimozione di {count} pagina in corso…',
      // other: Removing {count} pages…
      other: 'Rimozione di {count} pagine in corso…',
    },
    // cleaned
    suffixCleaned: 'ripulito',
    // blank_pages_log
    suffixLog: 'registro_pagine_vuote',
    // document
    defaultName: 'documento',
  },
  log: {
    // Blank page removal log — {name}
    title: 'Registro di rimozione delle pagine vuote — {name}',
    // Threshold: ink coverage <= {threshold}
    threshold: 'Soglia: copertura d’inchiostro <= {threshold}',
    // Threshold: ink coverage <= {threshold} (page edges ignored)
    thresholdEdges: 'Soglia: copertura d’inchiostro <= {threshold} (bordi della pagina ignorati)',
    // Page
    columnPage: 'Pagina',
    // Ink coverage
    columnInk: 'Copertura d’inchiostro',
    // Action
    columnAction: 'Azione',
    // n/a
    notAvailable: 'n.d.',
    // REMOVED
    removed: 'RIMOSSA',
    // kept
    kept: 'mantenuta',
  },
};

export default removeBlank;
