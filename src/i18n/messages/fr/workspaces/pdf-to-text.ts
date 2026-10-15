import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/pdf-to-text.ts). Missing or '' keys fall back to English. */
const pdfToText: DeepPartial<WorkspaceMessages['pdf-to-text']> = {
  format: {
    // Output format
    title: 'Format de sortie',
    // Format
    label: 'Format',
    // Plain text
    plain: 'Texte brut',
    // Markdown
    markdown: 'Markdown',
    // Mark page breaks
    pageBreaks: 'Marquer les sauts de page',
    // Adds a separator before each page.
    pageBreaksHint: 'Ajoute un séparateur avant chaque page.',
    // Headings are detected from larger font sizes; bullets are converted to lists.
    markdownHint:
      'Les titres sont détectés d’après les tailles de police plus grandes ; les puces sont converties en listes.',
  },
  // The text could not be extracted from this PDF.
  failed: 'Le texte n’a pas pu être extrait de ce PDF.',
  // This PDF looks like a scan — its pages are images. Use OCR PDF to recognise the text first.
  noText:
    'Ce PDF ressemble à un scan : ses pages sont des images. Utilisez d’abord OCR PDF pour reconnaître le texte.',
  result: {
    // Extracted text
    title: 'Texte extrait',
    // {pages} • {words}
    summary: '{pages} • {words}',
    words: {
      // one: {count} word
      one: '{count} mot',
      // other: {count} words
      other: '{count} mots',
    },
    // Copy text
    copy: 'Copier le texte',
    // Copied
    copied: 'Copié',
    // Download .{ext}
    download: 'Télécharger .{ext}',
  },
};

export default pdfToText;
