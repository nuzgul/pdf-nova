import type { Plural } from '@/i18n/format';

/**
 * Compare PDF workspace (src/features/compare). Tool names in sentences ("OCR PDF") should match the tool
 * names of the language (src/i18n/messages/<locale>/tools).
 */
const compare = {
  /** Left panel: the two documents. */
  files: {
    title: 'Original and revised PDFs',
    add: 'Add PDFs to compare',
    /** Under the first and the second file; also the headings of the two text columns. */
    original: 'Original',
    revised: 'Revised',
  },

  /** Right panel. */
  settings: {
    title: 'Comparison settings',
    ignoreWhitespace: 'Ignore whitespace differences',
    note: 'Text comparison by page number. Images, typography and page movement are not compared. Scans need OCR first.',
    run: 'Compare PDFs',
  },

  /** Progress steps and errors. */
  steps: {
    /** {doc} is 1 or 2, {done} and {total} are page numbers. */
    reading: 'Reading document {doc}: {done} / {total} pages',
    /** {page} is a page number. */
    comparing: 'Comparing page {page}…',
    noText: 'A document has no selectable text. Run OCR PDF on scanned documents first.',
    tooLong:
      'Compare supports up to three million text characters per document. Split larger documents first.',
  },

  /** Result panel. */
  results: {
    /** Panel title. {count} is the number of pages whose text changed. */
    title: {
      one: '{count} page with text changes',
      other: '{count} pages with text changes',
    } as Plural,
    /** Label and aria-label of the page picker. */
    pageLabel: 'Comparison page',
    /** One entry of the page picker. {page} is a page number. */
    changed: 'Page {page} — changed',
    unchanged: 'Page {page} — unchanged',
    download: 'Download change report',
    /** File name of the downloaded report (without .json). */
    reportName: 'comparison',
    coarse: 'This page has a large changed section; that section is shown as a complete replacement.',
    /** aria-label of the two text columns. */
    originalText: 'Original text',
    revisedText: 'Revised text',
  },
};

export default compare;
