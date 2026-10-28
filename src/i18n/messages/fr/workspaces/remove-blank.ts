import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/remove-blank.ts). Missing or '' keys fall back to English. */
const removeBlank: DeepPartial<WorkspaceMessages['remove-blank']> = {
  detection: {
    // Detection settings
    title: 'Paramètres de détection',
    // Pages whose ink coverage is at or below the threshold are marked as blank. Review before removing.
    intro:
      'Les pages dont le taux de couverture d’encre est inférieur ou égal au seuil sont considérées comme blanches. Vérifiez avant de les supprimer.',
    // Ink coverage threshold
    threshold: 'Seuil de couverture d’encre',
    // Strict
    strict: 'Strict',
    // Permissive
    permissive: 'Permissif',
    // Ignore page edges
    ignoreEdges: 'Ignorer les bords des pages',
    // Skips scanner borders, hole punches and edge shadows.
    ignoreEdgesHint: 'Ignore les bordures de scanner, les trous de perforation et les ombres sur les bords.',
    // Detection result
    resultTitle: 'Résultat de la détection',
    blank: {
      // one: {count} blank
      one: '{count} blanche',
      // other: {count} blanks
      other: '{count} blanches',
    },
    // Analysing pages… {done} of {total}
    analysing: 'Analyse des pages… {done} sur {total}',
    analysed: {
      // one: {count} page analysed on this device.
      one: '{count} page analysée sur cet appareil.',
      // other: {count} pages analysed on this device.
      other: '{count} pages analysées sur cet appareil.',
    },
  },
  triage: {
    // Choose a PDF
    choose: 'Choisir un PDF',
    // Page triage
    title: 'Tri des pages',
    // Click a page to keep or remove it
    hint: 'Cliquez sur une page pour la conserver ou la supprimer',
    // Remove
    remove: 'Supprimer',
    // Remove · {coverage}
    removeCoverage: 'Supprimer · {coverage}',
    // {coverage} ink
    ink: '{coverage} d’encre',
  },
  summary: {
    // Summary
    title: 'Récapitulatif',
    // Original
    original: 'Original',
    // Cleaned
    cleaned: 'Nettoyé',
    pages: {
      // one: {count} page
      one: '{count} page',
      // other: {count} pages
      other: '{count} pages',
    },
    // Pages to remove
    toRemove: 'Pages à supprimer',
    run: {
      // one: Remove {count} blank page & Download
      one: 'Supprimer {count} page blanche et télécharger',
      // other: Remove {count} blank pages & Download
      other: 'Supprimer {count} pages blanches et télécharger',
    },
    // Download removal log
    downloadLog: 'Télécharger le journal de suppression',
  },
  steps: {
    // No pages are marked for removal.
    noneMarked: 'Aucune page n’est marquée pour suppression.',
    // Every page is marked blank — keep at least one page.
    allBlank: 'Toutes les pages sont marquées comme blanches — conservez au moins une page.',
    // Reading file…
    reading: 'Lecture du fichier…',
    removing: {
      // one: Removing {count} page…
      one: 'Suppression de {count} page…',
      // other: Removing {count} pages…
      other: 'Suppression de {count} pages…',
    },
    // cleaned
    suffixCleaned: 'nettoyé',
    // blank_pages_log
    suffixLog: 'journal_pages_blanches',
    // document
    defaultName: 'document',
  },
  log: {
    // Blank page removal log — {name}
    title: 'Journal de suppression des pages blanches — {name}',
    // Threshold: ink coverage <= {threshold}
    threshold: 'Seuil : couverture d’encre <= {threshold}',
    // Threshold: ink coverage <= {threshold} (page edges ignored)
    thresholdEdges: 'Seuil : couverture d’encre <= {threshold} (bords des pages ignorés)',
    // Page
    columnPage: 'Page',
    // Ink coverage
    columnInk: 'Couverture d’encre',
    // Action
    columnAction: 'Action',
    // n/a
    notAvailable: 'n. d.',
    // REMOVED
    removed: 'SUPPRIMÉE',
    // kept
    kept: 'conservée',
  },
};

export default removeBlank;
