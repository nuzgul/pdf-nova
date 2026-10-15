import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** it: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/pdf-to-text.ts). Missing or '' keys fall back to English. */
const pdfToText: DeepPartial<WorkspaceMessages['pdf-to-text']> = {
  format: {
    // Output format
    title: 'Formato di output',
    // Format
    label: 'Formato',
    // Plain text
    plain: 'Testo semplice',
    // Markdown
    markdown: 'Markdown',
    // Mark page breaks
    pageBreaks: 'Segna le interruzioni di pagina',
    // Adds a separator before each page.
    pageBreaksHint: 'Aggiunge un separatore prima di ogni pagina.',
    // Headings are detected from larger font sizes; bullets are converted to lists.
    markdownHint:
      'I titoli vengono rilevati dai caratteri di dimensione maggiore; i punti elenco vengono convertiti in elenchi.',
  },
  // The text could not be extracted from this PDF.
  failed: 'Non è stato possibile estrarre il testo da questo PDF.',
  // This PDF looks like a scan — its pages are images. Use OCR PDF to recognise the text first.
  noText:
    'Questo PDF sembra una scansione: le sue pagine sono immagini. Usa prima OCR PDF per riconoscere il testo.',
  result: {
    // Extracted text
    title: 'Testo estratto',
    // {pages} • {words}
    summary: '{pages} • {words}',
    words: {
      // one: {count} word
      one: '{count} parola',
      // other: {count} words
      other: '{count} parole',
    },
    // Copy text
    copy: 'Copia il testo',
    // Copied
    copied: 'Copiato',
    // Download .{ext}
    download: 'Scarica .{ext}',
  },
};

export default pdfToText;
