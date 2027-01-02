import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/compare.ts). Missing or '' keys fall back to English. */
const compare: DeepPartial<WorkspaceMessages['compare']> = {
  files: {
    // Original and revised PDFs
    title: 'Originales und überarbeitetes PDF',
    // Add PDFs to compare
    add: 'PDFs zum Vergleichen hinzufügen',
    // Original
    original: 'Original',
    // Revised
    revised: 'Überarbeitet',
  },
  settings: {
    // Comparison settings
    title: 'Vergleichseinstellungen',
    // Ignore whitespace differences
    ignoreWhitespace: 'Unterschiede bei Leerzeichen ignorieren',
    // Text comparison by page number. Images, typography and page movement are not compared. Scans need OCR first.
    note: 'Textvergleich nach Seitenzahl. Bilder, Typografie und verschobene Seiten werden nicht verglichen. Scans benötigen zuerst OCR.',
    // Compare PDFs
    run: 'PDFs vergleichen',
  },
  steps: {
    // Reading document {doc}: {done} / {total} pages
    reading: 'Dokument {doc} wird gelesen: {done} / {total} Seiten',
    // Comparing page {page}…
    comparing: 'Seite {page} wird verglichen …',
    // A document has no selectable text. Run OCR PDF on scanned documents first.
    noText:
      'Ein Dokument enthält keinen auswählbaren Text. Führen Sie bei gescannten Dokumenten zuerst OCR PDF aus.',
    // Compare supports up to three million text characters per document. Split larger documents first.
    tooLong:
      'Der Vergleich unterstützt bis zu drei Millionen Textzeichen pro Dokument. Teilen Sie größere Dokumente zuerst auf.',
  },
  results: {
    title: {
      // one: {count} page with text changes
      one: '{count} Seite mit Textänderungen',
      // other: {count} pages with text changes
      other: '{count} Seiten mit Textänderungen',
    },
    // Comparison page
    pageLabel: 'Vergleichsseite',
    // Page {page} — changed
    changed: 'Seite {page} – geändert',
    // Page {page} — unchanged
    unchanged: 'Seite {page} – unverändert',
    // Download change report
    download: 'Änderungsbericht herunterladen',
    // comparison
    reportName: 'vergleich',
    // This page has a large changed section; that section is shown as a complete replacement.
    coarse:
      'Diese Seite enthält einen großen geänderten Abschnitt; dieser wird als vollständiger Austausch angezeigt.',
    // Original text
    originalText: 'Originaltext',
    // Revised text
    revisedText: 'Überarbeiteter Text',
  },
};

export default compare;
