import type { Plural } from '@/i18n/format';

/** PDF to PowerPoint workspace (src/features/pdf-to-powerpoint). Shared converter strings: ./pdf-convert.ts. */
const pdfToPowerpoint = {
  /** Button above the columns. {pages} is a page count such as "3 pages". */
  convert: 'Convert {pages} to PowerPoint',

  /** Left column. */
  settings: {
    slides: 'Slides',
    /** Accessible name of the choice between editable text and a picture of each page. */
    content: 'Slide content',
    editable: 'Editable text',
    exact: 'Exact look',
    editableHint:
      'Text becomes text boxes you can edit, in the original size, weight and colour. Pictures, shapes and backgrounds stay as one picture behind them.',
    exactHint:
      'Each page becomes a picture on its slide. It looks exactly like the PDF but the text cannot be edited.',
    /** {ocr} becomes a link to the OCR PDF tool. */
    info: 'Slides take the size of the first page. Fonts the PDF embeds are replaced by the closest font installed with PowerPoint, so line widths can differ slightly. Charts and tables are not rebuilt as PowerPoint objects. Scanned pages need {ocr} before their text can be edited.',
  },

  /** Problem shown to people. */
  errors: {
    outputInvalid: 'The presentation could not be verified, so it was not saved.',
  },

  /** Progress. {slide} is the slide being built, {total} the number of slides. */
  steps: {
    building: 'Building slide {slide} of {total}…',
  },

  /** Result card. */
  result: {
    /** Under the file name: the plural texts below. */
    detail: '{slides} • {textBoxes}',
    slides: { one: '{count} slide', other: '{count} slides' } as Plural,
    textBoxes: { one: '{count} text box', other: '{count} text boxes' } as Plural,
    /** Pages kept as pictures. {pages} is a list such as "3" or "2-4"; {ocr} becomes a link to the OCR PDF tool. */
    imageOnly: {
      one: 'Page {pages} had no editable text and is kept as a picture. For scans, run {ocr} first.',
      other: 'Pages {pages} had no editable text and are kept as pictures. For scans, run {ocr} first.',
    } as Plural,
  },

  /** Outline panel. */
  outline: {
    /** Panel title and accessible name of the list. */
    title: 'Slide outline',
    /** Badge: slide size in inches. {width} and {height} include the inch mark. */
    size: '{width} × {height} slides',
    /** {slide} is the slide number. */
    slide: 'Slide {slide}',
    pictureOnly: 'Picture only',
    server: 'Converted by the server; open the presentation to review it.',
    /** After a conversion with the "Exact look" choice. */
    exactDone: 'Every slide is a picture of its page.',
    empty: 'After conversion, the text boxes on the first slides are listed here so you can check them.',
  },
};

export default pdfToPowerpoint;
