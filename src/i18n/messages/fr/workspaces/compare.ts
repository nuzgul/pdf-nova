import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/compare.ts). Missing or '' keys fall back to English. */
const compare: DeepPartial<WorkspaceMessages['compare']> = {
  files: {
    // Original and revised PDFs
    title: 'PDF d’origine et PDF révisé',
    // Add PDFs to compare
    add: 'Ajouter les PDF à comparer',
    // Original
    original: 'Original',
    // Revised
    revised: 'Révisé',
  },
  settings: {
    // Comparison settings
    title: 'Paramètres de comparaison',
    // Ignore whitespace differences
    ignoreWhitespace: 'Ignorer les différences d’espaces',
    // Text comparison by page number. Images, typography and page movement are not compared. Scans need OCR first.
    note: 'Comparaison du texte par numéro de page. Les images, la typographie et le déplacement des pages ne sont pas comparés. Les documents numérisés nécessitent d’abord une OCR.',
    // Compare PDFs
    run: 'Comparer les PDF',
  },
  steps: {
    // Reading document {doc}: {done} / {total} pages
    reading: 'Lecture du document {doc} : {done} / {total} pages',
    // Comparing page {page}…
    comparing: 'Comparaison de la page {page}…',
    // A document has no selectable text. Run OCR PDF on scanned documents first.
    noText:
      'Un document ne contient aucun texte sélectionnable. Lancez d’abord OCR PDF sur les documents numérisés.',
    // Compare supports up to three million text characters per document. Split larger documents first.
    tooLong:
      'La comparaison accepte jusqu’à trois millions de caractères de texte par document. Divisez d’abord les documents plus volumineux.',
  },
  results: {
    title: {
      // one: {count} page with text changes
      one: '{count} page avec des modifications de texte',
      // other: {count} pages with text changes
      other: '{count} pages avec des modifications de texte',
    },
    // Comparison page
    pageLabel: 'Page de la comparaison',
    // Page {page} — changed
    changed: 'Page {page} — modifiée',
    // Page {page} — unchanged
    unchanged: 'Page {page} — inchangée',
    // Download change report
    download: 'Télécharger le rapport des modifications',
    // comparison
    reportName: 'comparaison',
    // This page has a large changed section; that section is shown as a complete replacement.
    coarse:
      'Cette page contient une grande section modifiée ; elle est présentée comme un remplacement complet.',
    // Original text
    originalText: 'Texte original',
    // Revised text
    revisedText: 'Texte révisé',
  },
};

export default compare;
