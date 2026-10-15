import type { Plural } from '@/i18n/format';

/** PDF to Word workspace (src/features/pdf-to-word). Shared converter strings: ./pdf-convert.ts. */
const pdfToWord = {
  /** Button above the columns. {pages} is a page count such as "3 pages". */
  convert: 'Convert {pages} to Word',

  /** Left column. */
  settings: {
    /** Under the engine choice: on this device / on the server. */
    deviceNote: 'Nothing is uploaded. Best for text documents.',
    cloudNote:
      'Uploads the PDF to our conversion server for tables, columns and exact layout. The whole document is converted.',
    /** Placeholder with a page range: {last} and {end} are page numbers (the end is the last page of the file). */
    example: 'e.g. 1-{last}, {end}',
    images: 'Include images',
    imagesHint: 'Pictures embedded in the PDF are copied into the document in reading order.',
    /** {ocr} becomes a link to the OCR PDF tool. */
    info: 'On this device, text is rebuilt as editable paragraphs, headings, lists and bold/italic text. Tables, text colours, multi-column layouts and exact positions are not reproduced. Scanned pages need {ocr} first.',
  },

  /** Problems shown to people; they mention the OCR PDF tool by name. */
  errors: {
    noText:
      'No selectable text was found — these pages look like scans. Run OCR PDF first, then convert the result to Word.',
    outputInvalid: 'The Word file could not be verified, so it was not saved. Please try again.',
  },

  /** Progress. {page} is the page being rebuilt, {total} the number of pages. */
  steps: {
    rebuilding: 'Rebuilding page {page} of {total}…',
    checking: 'Checking the Word file…',
  },

  /** Result card. */
  result: {
    /** Under the file name: the plural texts below. */
    detail: '{pages} • {paragraphs}',
    detailImages: '{pages} • {paragraphs} • {images}',
    paragraphs: { one: '{count} paragraph', other: '{count} paragraphs' } as Plural,
    images: { one: '{count} image', other: '{count} images' } as Plural,
    /** Pages without text. {pages} is a list such as "3" or "2-4"; {ocr} becomes a link to the OCR PDF tool. */
    scanned: {
      one: 'Page {pages} had no selectable text. Run {ocr} first to make them editable.',
      other: 'Pages {pages} had no selectable text. Run {ocr} first to make them editable.',
    } as Plural,
    /** The same when the pictures of those pages were copied. */
    scannedPictures: {
      one: 'Page {pages} had no selectable text (only their pictures were copied). Run {ocr} first to make them editable.',
      other:
        'Pages {pages} had no selectable text (only their pictures were copied). Run {ocr} first to make them editable.',
    } as Plural,
  },

  /** Right-hand panels. */
  source: {
    title: 'Source',
    /** Accessible name of the page image. {page} is the page number. */
    alt: 'Preview of page {page}',
  },
  outline: {
    title: 'Document structure',
    /** Accessible name of the list. */
    list: 'Rebuilt document structure',
    /** Tags before each block of the rebuilt document (heading 1, heading 2, paragraph, list item, image). */
    heading1: 'H1',
    heading2: 'H2',
    paragraph: '¶',
    bullet: '•',
    imageTag: 'IMG',
    /** Text of an image block. */
    image: 'Image',
    /** {count} blocks are not listed. */
    more: '… and {count} more',
    server: 'Converted by the server; open the DOCX to review it.',
    empty:
      'After conversion, the headings, paragraphs, list items and images found in the PDF are listed here.',
  },
};

export default pdfToWord;
