import type { Plural } from '@/i18n/format';

/**
 * Strings shared by the PDF converters (src/features/pdf-to-image, pdf-to-text, extract-images, pdf-to-csv,
 * pdf-to-excel, pdf-to-word, pdf-to-powerpoint). Sent with each of those tool pages (BORROWED in the tool page).
 * "OCR PDF" and the other tool names should match the tool names of the language (src/i18n/messages/<locale>/tools).
 */
const pdfConvert = {
  /** Empty screen: the button that picks the PDF. */
  choosePdf: 'Choose a PDF',
  /** Name of the OCR PDF tool: link text inside sentences. */
  ocrPdf: 'OCR PDF',
  /** Link under a "no text found" message. */
  goToOcr: 'Go to OCR PDF',
  /** The PDF could not be opened for reading. */
  unreadable: 'This PDF could not be opened.',
  /** Page count of the file or of a selection. */
  pageCount: { one: '{count} page', other: '{count} pages' } as Plural,
  /** Headline of the message shown when a PDF has no selectable text (scans). */
  noTextTitle: 'No text found',
  /** Panel title of the settings of the converters to Excel, Word and PowerPoint. */
  settingsTitle: 'Conversion settings',

  /** Progress messages. */
  steps: {
    opening: 'Opening PDF…',
    /** {done} pages were read, {total} pages in all. */
    readingPage: 'Reading page {done} of {total}…',
    readingPdf: 'Reading the PDF…',
    /** Server conversion. */
    uploading: 'Uploading and converting…',
  },

  /** Choice between this device and the server (only offered when a conversion server is configured). */
  engine: {
    heading: 'Engine',
    /** Accessible name of the choice. */
    label: 'Conversion engine',
    device: 'This device',
    cloud: 'High fidelity',
    /** Under the result of a server conversion. */
    convertedOnServer: 'Converted on our server. The upload is deleted after conversion.',
  },

  /** Which pages to convert. */
  pages: {
    heading: 'Pages',
    /** Accessible name of the choice between all pages and a range. */
    convertLabel: 'Pages to convert',
    all: 'All pages',
    /** {count} is the page count of the file. */
    allCount: 'All pages ({count})',
    custom: 'Custom range',
    pageRange: 'Page range',
    /** Under the field: the pages selected. {pages} is a list such as "1-3, 5". */
    selected: 'Pages {pages}',
    /** Placeholder, "1-3" style ranges: {last} is a page number. */
    example: 'e.g. 1-{last}',
    exampleOne: 'e.g. 1',
  },
};

export default pdfConvert;
