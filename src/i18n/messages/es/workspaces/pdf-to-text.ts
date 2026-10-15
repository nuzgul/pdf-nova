import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** es: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/pdf-to-text.ts). Missing or '' keys fall back to English. */
const pdfToText: DeepPartial<WorkspaceMessages['pdf-to-text']> = {
  format: {
    // Output format
    title: 'Formato de salida',
    // Format
    label: 'Formato',
    // Plain text
    plain: 'Texto sin formato',
    // Markdown
    markdown: 'Markdown',
    // Mark page breaks
    pageBreaks: 'Marcar los saltos de página',
    // Adds a separator before each page.
    pageBreaksHint: 'Añade un separador antes de cada página.',
    // Headings are detected from larger font sizes; bullets are converted to lists.
    markdownHint:
      'Los encabezados se detectan por el mayor tamaño de fuente; las viñetas se convierten en listas.',
  },
  // The text could not be extracted from this PDF.
  failed: 'No se ha podido extraer el texto de este PDF.',
  // This PDF looks like a scan — its pages are images. Use OCR PDF to recognise the text first.
  noText:
    'Este PDF parece un escaneo: sus páginas son imágenes. Use OCR de PDF para reconocer antes el texto.',
  result: {
    // Extracted text
    title: 'Texto extraído',
    // {pages} • {words}
    summary: '{pages} • {words}',
    words: {
      // one: {count} word
      one: '{count} palabra',
      // other: {count} words
      other: '{count} palabras',
    },
    // Copy text
    copy: 'Copiar el texto',
    // Copied
    copied: 'Copiado',
    // Download .{ext}
    download: 'Descargar .{ext}',
  },
};

export default pdfToText;
