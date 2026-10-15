import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** it: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/compare.ts). Missing or '' keys fall back to English. */
const compare: DeepPartial<WorkspaceMessages['compare']> = {
  files: {
    // Original and revised PDFs
    title: 'PDF originale e rivisto',
    // Add PDFs to compare
    add: 'Aggiungi i PDF da confrontare',
    // Original
    original: 'Originale',
    // Revised
    revised: 'Rivisto',
  },
  settings: {
    // Comparison settings
    title: 'Impostazioni di confronto',
    // Ignore whitespace differences
    ignoreWhitespace: 'Ignora le differenze di spazi',
    // Text comparison by page number. Images, typography and page movement are not compared. Scans need OCR first.
    note: 'Confronto del testo per numero di pagina. Immagini, tipografia e spostamenti di pagina non vengono confrontati. Le scansioni richiedono prima l’OCR.',
    // Compare PDFs
    run: 'Confronta PDF',
  },
  steps: {
    // Reading document {doc}: {done} / {total} pages
    reading: 'Lettura del documento {doc}: {done} / {total} pagine',
    // Comparing page {page}…
    comparing: 'Confronto della pagina {page} in corso…',
    // A document has no selectable text. Run OCR PDF on scanned documents first.
    noText: 'Un documento non contiene testo selezionabile. Esegui prima OCR PDF sui documenti scansionati.',
    // Compare supports up to three million text characters per document. Split larger documents first.
    tooLong:
      'Confronta PDF supporta fino a tre milioni di caratteri di testo per documento. Dividi prima i documenti più grandi.',
  },
  results: {
    title: {
      // one: {count} page with text changes
      one: '{count} pagina con modifiche al testo',
      // other: {count} pages with text changes
      other: '{count} pagine con modifiche al testo',
    },
    // Comparison page
    pageLabel: 'Pagina del confronto',
    // Page {page} — changed
    changed: 'Pagina {page} — modificata',
    // Page {page} — unchanged
    unchanged: 'Pagina {page} — invariata',
    // Download change report
    download: 'Scarica il report delle modifiche',
    // comparison
    reportName: 'confronto',
    // This page has a large changed section; that section is shown as a complete replacement.
    coarse:
      'Questa pagina contiene una sezione molto modificata; tale sezione viene mostrata come sostituzione completa.',
    // Original text
    originalText: 'Testo originale',
    // Revised text
    revisedText: 'Testo rivisto',
  },
};

export default compare;
