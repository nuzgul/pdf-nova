import type { Plural } from '@/i18n/format';

/** PDF to Text / Markdown workspace (src/features/pdf-to-text). Shared converter strings: ./pdf-convert.ts. */
const pdfToText = {
  /** Left panel. */
  format: {
    title: 'Output format',
    /** Accessible name of the choice. */
    label: 'Format',
    plain: 'Plain text',
    markdown: 'Markdown',
    pageBreaks: 'Mark page breaks',
    pageBreaksHint: 'Adds a separator before each page.',
    markdownHint: 'Headings are detected from larger font sizes; bullets are converted to lists.',
  },

  failed: 'The text could not be extracted from this PDF.',
  /** Under the "No text found" headline. */
  noText: 'This PDF looks like a scan — its pages are images. Use OCR PDF to recognise the text first.',

  /** Extracted text panel. */
  result: {
    title: 'Extracted text',
    /** Badge: {pages} and {words} are the plural texts below. */
    summary: '{pages} • {words}',
    words: { one: '{count} word', other: '{count} words' } as Plural,
    copy: 'Copy text',
    copied: 'Copied',
    /** {ext} is the file extension: "txt" or "md". */
    download: 'Download .{ext}',
  },
};

export default pdfToText;
