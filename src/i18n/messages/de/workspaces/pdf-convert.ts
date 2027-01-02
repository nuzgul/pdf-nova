import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/pdf-convert.ts). Missing or '' keys fall back to English. */
const pdfConvert: DeepPartial<WorkspaceMessages['pdf-convert']> = {
  // Choose a PDF
  choosePdf: 'PDF auswählen',
  // OCR PDF
  ocrPdf: 'OCR PDF',
  // Go to OCR PDF
  goToOcr: 'Zu OCR PDF wechseln',
  // This PDF could not be opened.
  unreadable: 'Dieses PDF konnte nicht geöffnet werden.',
  pageCount: {
    // one: {count} page
    one: '{count} Seite',
    // other: {count} pages
    other: '{count} Seiten',
  },
  // No text found
  noTextTitle: 'Kein Text gefunden',
  // Conversion settings
  settingsTitle: 'Konvertierungseinstellungen',
  steps: {
    // Opening PDF…
    opening: 'PDF wird geöffnet …',
    // Reading page {done} of {total}…
    readingPage: 'Seite {done} von {total} wird gelesen …',
    // Reading the PDF…
    readingPdf: 'PDF wird gelesen …',
    // Uploading and converting…
    uploading: 'Wird hochgeladen und konvertiert …',
  },
  engine: {
    // Engine
    heading: 'Verfahren',
    // Conversion engine
    label: 'Konvertierungsverfahren',
    // This device
    device: 'Dieses Gerät',
    // High fidelity
    cloud: 'Originalgetreu',
    // Converted on our server. The upload is deleted after conversion.
    convertedOnServer: 'Auf unserem Server konvertiert. Der Upload wird nach der Konvertierung gelöscht.',
  },
  pages: {
    // Pages
    heading: 'Seiten',
    // Pages to convert
    convertLabel: 'Zu konvertierende Seiten',
    // All pages
    all: 'Alle Seiten',
    // All pages ({count})
    allCount: 'Alle Seiten ({count})',
    // Custom range
    custom: 'Eigener Bereich',
    // Page range
    pageRange: 'Seitenbereich',
    // Pages {pages}
    selected: 'Seiten {pages}',
    // e.g. 1-{last}
    example: 'z. B. 1-{last}',
    // e.g. 1
    exampleOne: 'z. B. 1',
  },
};

export default pdfConvert;
