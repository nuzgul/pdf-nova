import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/pdf-convert.ts). Missing or '' keys fall back to English. */
const pdfConvert: DeepPartial<WorkspaceMessages['pdf-convert']> = {
  // Choose a PDF
  choosePdf: 'Choisir un PDF',
  // OCR PDF
  ocrPdf: 'OCR PDF',
  // Go to OCR PDF
  goToOcr: 'Aller à OCR PDF',
  // This PDF could not be opened.
  unreadable: 'Ce PDF n’a pas pu être ouvert.',
  pageCount: {
    // one: {count} page
    one: '{count} page',
    // other: {count} pages
    other: '{count} pages',
  },
  // No text found
  noTextTitle: 'Aucun texte trouvé',
  // Conversion settings
  settingsTitle: 'Paramètres de conversion',
  steps: {
    // Opening PDF…
    opening: 'Ouverture du PDF…',
    // Reading page {done} of {total}…
    readingPage: 'Lecture de la page {done} sur {total}…',
    // Reading the PDF…
    readingPdf: 'Lecture du PDF…',
    // Uploading and converting…
    uploading: 'Envoi et conversion…',
  },
  engine: {
    // Engine
    heading: 'Moteur',
    // Conversion engine
    label: 'Moteur de conversion',
    // This device
    device: 'Cet appareil',
    // High fidelity
    cloud: 'Haute fidélité',
    // Converted on our server. The upload is deleted after conversion.
    convertedOnServer: 'Converti sur notre serveur. Le fichier envoyé est supprimé après la conversion.',
  },
  pages: {
    // Pages
    heading: 'Pages',
    // Pages to convert
    convertLabel: 'Pages à convertir',
    // All pages
    all: 'Toutes les pages',
    // All pages ({count})
    allCount: 'Toutes les pages ({count})',
    // Custom range
    custom: 'Plage personnalisée',
    // Page range
    pageRange: 'Plage de pages',
    // Pages {pages}
    selected: 'Pages {pages}',
    // e.g. 1-{last}
    example: 'ex. 1-{last}',
    // e.g. 1
    exampleOne: 'ex. 1',
  },
};

export default pdfConvert;
