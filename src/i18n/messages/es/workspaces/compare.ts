import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** es: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/compare.ts). Missing or '' keys fall back to English. */
const compare: DeepPartial<WorkspaceMessages['compare']> = {
  files: {
    // Original and revised PDFs
    title: 'PDF original y revisado',
    // Add PDFs to compare
    add: 'Añadir PDF para comparar',
    // Original
    original: 'Original',
    // Revised
    revised: 'Revisado',
  },
  settings: {
    // Comparison settings
    title: 'Ajustes de comparación',
    // Ignore whitespace differences
    ignoreWhitespace: 'Ignorar las diferencias de espacios en blanco',
    // Text comparison by page number. Images, typography and page movement are not compared. Scans need OCR first.
    note: 'Comparación de texto por número de página. No se comparan las imágenes, la tipografía ni los cambios de posición de las páginas. Los escaneos necesitan OCR antes.',
    // Compare PDFs
    run: 'Comparar PDF',
  },
  steps: {
    // Reading document {doc}: {done} / {total} pages
    reading: 'Leyendo el documento {doc}: {done} / {total} páginas',
    // Comparing page {page}…
    comparing: 'Comparando la página {page}…',
    // A document has no selectable text. Run OCR PDF on scanned documents first.
    noText:
      'Un documento no tiene texto seleccionable. Ejecute antes OCR de PDF en los documentos escaneados.',
    // Compare supports up to three million text characters per document. Split larger documents first.
    tooLong:
      'Comparar PDF admite hasta tres millones de caracteres de texto por documento. Divida antes los documentos más grandes.',
  },
  results: {
    title: {
      // one: {count} page with text changes
      one: '{count} página con cambios de texto',
      // other: {count} pages with text changes
      other: '{count} páginas con cambios de texto',
    },
    // Comparison page
    pageLabel: 'Página de la comparación',
    // Page {page} — changed
    changed: 'Página {page} — modificada',
    // Page {page} — unchanged
    unchanged: 'Página {page} — sin cambios',
    // Download change report
    download: 'Descargar el informe de cambios',
    // comparison
    reportName: 'comparacion',
    // This page has a large changed section; that section is shown as a complete replacement.
    coarse:
      'Esta página tiene una sección modificada muy extensa; esa sección se muestra como una sustitución completa.',
    // Original text
    originalText: 'Texto original',
    // Revised text
    revisedText: 'Texto revisado',
  },
};

export default compare;
