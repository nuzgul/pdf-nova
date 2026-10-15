import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/pdf-to-word.ts). Missing or '' keys fall back to English. */
const pdfToWord: DeepPartial<WorkspaceMessages['pdf-to-word']> = {
  // Convert {pages} to Word
  convert: '',
  settings: {
    // Nothing is uploaded. Best for text documents.
    deviceNote: '',
    // Uploads the PDF to our conversion server for tables, columns and exact layout. The whole document is converted.
    cloudNote: '',
    // e.g. 1-{last}, {end}
    example: '',
    // Include images
    images: '',
    // Pictures embedded in the PDF are copied into the document in reading order.
    imagesHint: '',
    // On this device, text is rebuilt as editable paragraphs, headings, lists and bold/italic text. Tables, text colours, multi-column layouts and exact positions are not reproduced. Scanned pages need {ocr} first.
    info: '',
  },
  errors: {
    // No selectable text was found — these pages look like scans. Run OCR PDF first, then convert the result to Word.
    noText: '',
    // The Word file could not be verified, so it was not saved. Please try again.
    outputInvalid: '',
  },
  steps: {
    // Rebuilding page {page} of {total}…
    rebuilding: '',
    // Checking the Word file…
    checking: '',
  },
  result: {
    // {pages} • {paragraphs}
    detail: '',
    // {pages} • {paragraphs} • {images}
    detailImages: '',
    paragraphs: {
      // zero: {count} paragraphs
      zero: '',
      // one: {count} paragraph
      one: '',
      // two: {count} paragraphs
      two: '',
      // few: {count} paragraphs
      few: '',
      // many: {count} paragraphs
      many: '',
      // other: {count} paragraphs
      other: '',
    },
    images: {
      // zero: {count} images
      zero: '',
      // one: {count} image
      one: '',
      // two: {count} images
      two: '',
      // few: {count} images
      few: '',
      // many: {count} images
      many: '',
      // other: {count} images
      other: '',
    },
    scanned: {
      // zero: Pages {pages} had no selectable text. Run {ocr} first to make them editable.
      zero: '',
      // one: Page {pages} had no selectable text. Run {ocr} first to make them editable.
      one: '',
      // two: Pages {pages} had no selectable text. Run {ocr} first to make them editable.
      two: '',
      // few: Pages {pages} had no selectable text. Run {ocr} first to make them editable.
      few: '',
      // many: Pages {pages} had no selectable text. Run {ocr} first to make them editable.
      many: '',
      // other: Pages {pages} had no selectable text. Run {ocr} first to make them editable.
      other: '',
    },
    scannedPictures: {
      // zero: Pages {pages} had no selectable text (only their pictures were copied). Run {ocr} first to make them editable.
      zero: '',
      // one: Page {pages} had no selectable text (only their pictures were copied). Run {ocr} first to make them editable.
      one: '',
      // two: Pages {pages} had no selectable text (only their pictures were copied). Run {ocr} first to make them editable.
      two: '',
      // few: Pages {pages} had no selectable text (only their pictures were copied). Run {ocr} first to make them editable.
      few: '',
      // many: Pages {pages} had no selectable text (only their pictures were copied). Run {ocr} first to make them editable.
      many: '',
      // other: Pages {pages} had no selectable text (only their pictures were copied). Run {ocr} first to make them editable.
      other: '',
    },
  },
  source: {
    // Source
    title: '',
    // Preview of page {page}
    alt: '',
  },
  outline: {
    // Document structure
    title: '',
    // Rebuilt document structure
    list: '',
    // H1
    heading1: '',
    // H2
    heading2: '',
    // ¶
    paragraph: '',
    // •
    bullet: '',
    // IMG
    imageTag: '',
    // Image
    image: '',
    // … and {count} more
    more: '',
    // Converted by the server; open the DOCX to review it.
    server: '',
    // After conversion, the headings, paragraphs, list items and images found in the PDF are listed here.
    empty: '',
  },
};

export default pdfToWord;
