import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/pdf-convert.ts). Missing or '' keys fall back to English. */
const pdfConvert: DeepPartial<WorkspaceMessages['pdf-convert']> = {
  // Choose a PDF
  choosePdf: '',
  // OCR PDF
  ocrPdf: '',
  // Go to OCR PDF
  goToOcr: '',
  // This PDF could not be opened.
  unreadable: '',
  pageCount: {
    // zero: {count} pages
    zero: '',
    // one: {count} page
    one: '',
    // two: {count} pages
    two: '',
    // few: {count} pages
    few: '',
    // many: {count} pages
    many: '',
    // other: {count} pages
    other: '',
  },
  // No text found
  noTextTitle: '',
  // Conversion settings
  settingsTitle: '',
  steps: {
    // Opening PDF…
    opening: '',
    // Reading page {done} of {total}…
    readingPage: '',
    // Reading the PDF…
    readingPdf: '',
    // Uploading and converting…
    uploading: '',
  },
  engine: {
    // Engine
    heading: '',
    // Conversion engine
    label: '',
    // This device
    device: '',
    // High fidelity
    cloud: '',
    // Converted on our server. The upload is deleted after conversion.
    convertedOnServer: '',
  },
  pages: {
    // Pages
    heading: '',
    // Pages to convert
    convertLabel: '',
    // All pages
    all: '',
    // All pages ({count})
    allCount: '',
    // Custom range
    custom: '',
    // Page range
    pageRange: '',
    // Pages {pages}
    selected: '',
    // e.g. 1-{last}
    example: '',
    // e.g. 1
    exampleOne: '',
  },
};

export default pdfConvert;
