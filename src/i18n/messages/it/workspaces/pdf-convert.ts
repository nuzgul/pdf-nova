import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** it: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/pdf-convert.ts). Missing or '' keys fall back to English. */
const pdfConvert: DeepPartial<WorkspaceMessages['pdf-convert']> = {
  // Choose a PDF
  choosePdf: 'Scegli un PDF',
  // OCR PDF
  ocrPdf: 'OCR PDF',
  // Go to OCR PDF
  goToOcr: 'Vai a OCR PDF',
  // This PDF could not be opened.
  unreadable: 'Impossibile aprire questo PDF.',
  pageCount: {
    // one: {count} page
    one: '{count} pagina',
    // other: {count} pages
    other: '{count} pagine',
  },
  // No text found
  noTextTitle: 'Nessun testo trovato',
  // Conversion settings
  settingsTitle: 'Impostazioni di conversione',
  steps: {
    // Opening PDF…
    opening: 'Apertura del PDF in corso…',
    // Reading page {done} of {total}…
    readingPage: 'Lettura della pagina {done} di {total}…',
    // Reading the PDF…
    readingPdf: 'Lettura del PDF in corso…',
    // Uploading and converting…
    uploading: 'Caricamento e conversione in corso…',
  },
  engine: {
    // Engine
    heading: 'Motore',
    // Conversion engine
    label: 'Motore di conversione',
    // This device
    device: 'Questo dispositivo',
    // High fidelity
    cloud: 'Alta fedeltà',
    // Converted on our server. The upload is deleted after conversion.
    convertedOnServer: 'Convertito sul nostro server. Il file caricato viene eliminato dopo la conversione.',
  },
  pages: {
    // Pages
    heading: 'Pagine',
    // Pages to convert
    convertLabel: 'Pagine da convertire',
    // All pages
    all: 'Tutte le pagine',
    // All pages ({count})
    allCount: 'Tutte le pagine ({count})',
    // Custom range
    custom: 'Intervallo personalizzato',
    // Page range
    pageRange: 'Intervallo di pagine',
    // Pages {pages}
    selected: 'Pagine {pages}',
    // e.g. 1-{last}
    example: 'es. 1-{last}',
    // e.g. 1
    exampleOne: 'es. 1',
  },
};

export default pdfConvert;
