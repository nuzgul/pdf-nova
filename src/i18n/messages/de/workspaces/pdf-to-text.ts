import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/pdf-to-text.ts). Missing or '' keys fall back to English. */
const pdfToText: DeepPartial<WorkspaceMessages['pdf-to-text']> = {
  format: {
    // Output format
    title: 'Ausgabeformat',
    // Format
    label: 'Format',
    // Plain text
    plain: 'Reiner Text',
    // Markdown
    markdown: 'Markdown',
    // Mark page breaks
    pageBreaks: 'Seitenumbrüche markieren',
    // Adds a separator before each page.
    pageBreaksHint: 'Fügt vor jeder Seite eine Trennlinie ein.',
    // Headings are detected from larger font sizes; bullets are converted to lists.
    markdownHint:
      'Überschriften werden an größeren Schriftgrößen erkannt; Aufzählungspunkte werden in Listen umgewandelt.',
  },
  // The text could not be extracted from this PDF.
  failed: 'Der Text konnte aus diesem PDF nicht extrahiert werden.',
  // This PDF looks like a scan — its pages are images. Use OCR PDF to recognise the text first.
  noText:
    'Dieses PDF sieht nach einem Scan aus – seine Seiten sind Bilder. Verwenden Sie zuerst OCR PDF, um den Text zu erkennen.',
  result: {
    // Extracted text
    title: 'Extrahierter Text',
    // {pages} • {words}
    summary: '{pages} • {words}',
    words: {
      // one: {count} word
      one: '{count} Wort',
      // other: {count} words
      other: '{count} Wörter',
    },
    // Copy text
    copy: 'Text kopieren',
    // Copied
    copied: 'Kopiert',
    // Download .{ext}
    download: '.{ext} herunterladen',
  },
};

export default pdfToText;
