import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** es: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/pdf-convert.ts). Missing or '' keys fall back to English. */
const pdfConvert: DeepPartial<WorkspaceMessages['pdf-convert']> = {
  // Choose a PDF
  choosePdf: 'Elegir un PDF',
  // OCR PDF
  ocrPdf: 'OCR de PDF',
  // Go to OCR PDF
  goToOcr: 'Ir a OCR de PDF',
  // This PDF could not be opened.
  unreadable: 'No se ha podido abrir este PDF.',
  pageCount: {
    // one: {count} page
    one: '{count} página',
    // other: {count} pages
    other: '{count} páginas',
  },
  // No text found
  noTextTitle: 'No se ha encontrado texto',
  // Conversion settings
  settingsTitle: 'Ajustes de conversión',
  steps: {
    // Opening PDF…
    opening: 'Abriendo el PDF…',
    // Reading page {done} of {total}…
    readingPage: 'Leyendo la página {done} de {total}…',
    // Reading the PDF…
    readingPdf: 'Leyendo el PDF…',
    // Uploading and converting…
    uploading: 'Subiendo y convirtiendo…',
  },
  engine: {
    // Engine
    heading: 'Motor',
    // Conversion engine
    label: 'Motor de conversión',
    // This device
    device: 'Este dispositivo',
    // High fidelity
    cloud: 'Alta fidelidad',
    // Converted on our server. The upload is deleted after conversion.
    convertedOnServer: 'Convertido en nuestro servidor. El archivo subido se elimina tras la conversión.',
  },
  pages: {
    // Pages
    heading: 'Páginas',
    // Pages to convert
    convertLabel: 'Páginas que convertir',
    // All pages
    all: 'Todas las páginas',
    // All pages ({count})
    allCount: 'Todas las páginas ({count})',
    // Custom range
    custom: 'Intervalo personalizado',
    // Page range
    pageRange: 'Intervalo de páginas',
    // Pages {pages}
    selected: 'Páginas {pages}',
    // e.g. 1-{last}
    example: 'p. ej., 1-{last}',
    // e.g. 1
    exampleOne: 'p. ej., 1',
  },
};

export default pdfConvert;
