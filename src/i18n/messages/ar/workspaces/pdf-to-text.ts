import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/pdf-to-text.ts). Missing or '' keys fall back to English. */
const pdfToText: DeepPartial<WorkspaceMessages['pdf-to-text']> = {
  format: {
    // Output format
    title: '',
    // Format
    label: '',
    // Plain text
    plain: '',
    // Markdown
    markdown: '',
    // Mark page breaks
    pageBreaks: '',
    // Adds a separator before each page.
    pageBreaksHint: '',
    // Headings are detected from larger font sizes; bullets are converted to lists.
    markdownHint: '',
  },
  // The text could not be extracted from this PDF.
  failed: '',
  // This PDF looks like a scan — its pages are images. Use OCR PDF to recognise the text first.
  noText: '',
  result: {
    // Extracted text
    title: '',
    // {pages} • {words}
    summary: '',
    words: {
      // zero: {count} words
      zero: '',
      // one: {count} word
      one: '',
      // two: {count} words
      two: '',
      // few: {count} words
      few: '',
      // many: {count} words
      many: '',
      // other: {count} words
      other: '',
    },
    // Copy text
    copy: '',
    // Copied
    copied: '',
    // Download .{ext}
    download: '',
  },
};

export default pdfToText;
