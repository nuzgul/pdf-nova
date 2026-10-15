import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** it: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/compare.ts). Missing or '' keys fall back to English. */
const compare: DeepPartial<WorkspaceMessages['compare']> = {
  files: {
    // Original and revised PDFs
    title: '',
    // Add PDFs to compare
    add: '',
    // Original
    original: '',
    // Revised
    revised: '',
  },
  settings: {
    // Comparison settings
    title: '',
    // Ignore whitespace differences
    ignoreWhitespace: '',
    // Text comparison by page number. Images, typography and page movement are not compared. Scans need OCR first.
    note: '',
    // Compare PDFs
    run: '',
  },
  steps: {
    // Reading document {doc}: {done} / {total} pages
    reading: '',
    // Comparing page {page}…
    comparing: '',
    // A document has no selectable text. Run OCR PDF on scanned documents first.
    noText: '',
    // Compare supports up to three million text characters per document. Split larger documents first.
    tooLong: '',
  },
  results: {
    title: {
      // one: {count} page with text changes
      one: '',
      // other: {count} pages with text changes
      other: '',
    },
    // Comparison page
    pageLabel: '',
    // Page {page} — changed
    changed: '',
    // Page {page} — unchanged
    unchanged: '',
    // Download change report
    download: '',
    // comparison
    reportName: '',
    // This page has a large changed section; that section is shown as a complete replacement.
    coarse: '',
    // Original text
    originalText: '',
    // Revised text
    revisedText: '',
  },
};

export default compare;
