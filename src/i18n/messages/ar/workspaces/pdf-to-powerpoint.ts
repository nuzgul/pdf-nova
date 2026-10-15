import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/pdf-to-powerpoint.ts). Missing or '' keys fall back to English. */
const pdfToPowerpoint: DeepPartial<WorkspaceMessages['pdf-to-powerpoint']> = {
  // Convert {pages} to PowerPoint
  convert: '',
  settings: {
    // Slides
    slides: '',
    // Slide content
    content: '',
    // Editable text
    editable: '',
    // Exact look
    exact: '',
    // Text becomes text boxes you can edit, in the original size, weight and colour. Pictures, shapes and backgrounds stay as one picture behind them.
    editableHint: '',
    // Each page becomes a picture on its slide. It looks exactly like the PDF but the text cannot be edited.
    exactHint: '',
    // Slides take the size of the first page. Fonts the PDF embeds are replaced by the closest font installed with PowerPoint, so line widths can differ slightly. Charts and tables are not rebuilt as PowerPoint objects. Scanned pages need {ocr} before their text can be edited.
    info: '',
  },
  errors: {
    // The presentation could not be verified, so it was not saved.
    outputInvalid: '',
  },
  steps: {
    // Building slide {slide} of {total}…
    building: '',
  },
  result: {
    // {slides} • {textBoxes}
    detail: '',
    slides: {
      // zero: {count} slides
      zero: '',
      // one: {count} slide
      one: '',
      // two: {count} slides
      two: '',
      // few: {count} slides
      few: '',
      // many: {count} slides
      many: '',
      // other: {count} slides
      other: '',
    },
    textBoxes: {
      // zero: {count} text boxes
      zero: '',
      // one: {count} text box
      one: '',
      // two: {count} text boxes
      two: '',
      // few: {count} text boxes
      few: '',
      // many: {count} text boxes
      many: '',
      // other: {count} text boxes
      other: '',
    },
    imageOnly: {
      // zero: Pages {pages} had no editable text and are kept as pictures. For scans, run {ocr} first.
      zero: '',
      // one: Page {pages} had no editable text and is kept as a picture. For scans, run {ocr} first.
      one: '',
      // two: Pages {pages} had no editable text and are kept as pictures. For scans, run {ocr} first.
      two: '',
      // few: Pages {pages} had no editable text and are kept as pictures. For scans, run {ocr} first.
      few: '',
      // many: Pages {pages} had no editable text and are kept as pictures. For scans, run {ocr} first.
      many: '',
      // other: Pages {pages} had no editable text and are kept as pictures. For scans, run {ocr} first.
      other: '',
    },
  },
  outline: {
    // Slide outline
    title: '',
    // {width} × {height} slides
    size: '',
    // Slide {slide}
    slide: '',
    // Picture only
    pictureOnly: '',
    // Converted by the server; open the presentation to review it.
    server: '',
    // Every slide is a picture of its page.
    exactDone: '',
    // After conversion, the text boxes on the first slides are listed here so you can check them.
    empty: '',
  },
};

export default pdfToPowerpoint;
