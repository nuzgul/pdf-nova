import type { Plural } from '@/i18n/format';

/**
 * Crop PDF workspace (src/features/crop). The tool name "Redact PDF" in `scope.hiddenNote` should match the
 * tool name of the language (src/i18n/messages/<locale>/tools).
 */
const crop = {
  /** Left column. */
  margins: {
    title: 'Measurement unit',
    /** Accessible name of the unit buttons. */
    unitLabel: 'Unit',
    /** Unit names shown on the buttons, next to the margin fields and in the size label: millimetres, inches, points. */
    unitMm: 'mm',
    unitIn: 'in',
    unitPt: 'pt',
    presets: 'Presets',
    autoDetect: 'Auto-detect content',
    detecting: 'Detecting…',
    /** {mm} is a number (5, 10 or 20). */
    trim: 'Trim {mm} mm from every edge',
    nothingFound: 'No content found on this page to crop around.',
    heading: 'Margins',
    linked: 'Linked',
    independent: 'Independent',
    top: 'Top',
    bottom: 'Bottom',
    left: 'Left',
    right: 'Right',
  },

  /** Centre column. */
  preview: {
    choose: 'Choose a PDF',
    reset: 'Reset bounds',
  },

  /** Right column. */
  scope: {
    title: 'Application scope',
    /** Badge. */
    pages: { one: '{count} page', other: '{count} pages' } as Plural,
    /** Accessible name of the group of options. */
    label: 'Pages to crop',
    /** {page} is the page number shown in the preview. */
    current: 'Current page only (page {page})',
    /** Used before a document is open. */
    all: 'All pages',
    /** {count} is the page count of the document. */
    allCount: 'All pages ({count})',
    odd: 'Odd pages only',
    even: 'Even pages only',
    custom: 'Custom range',
    pagesField: 'Pages',
    /** Keep the typed example. */
    placeholder: 'e.g. 1-8, 12',
    /** The two lines below are shown with a check mark in front. */
    lossless: 'Sets the PDF crop box — lossless and reversible',
    hiddenNote: 'Hidden content is not deleted (use Redact for that)',
    run: 'Apply Crop & Download',
  },

  /** Progress steps, file names and errors. */
  steps: {
    noPages: 'Choose at least one page to crop.',
    noMargin: 'Set a crop margin first — drag the edges of the box or enter values.',
    reading: 'Reading file…',
    cropping: { one: 'Cropping {count} page…', other: 'Cropping {count} pages…' } as Plural,
    /** Added to the file name: "report_cropped.pdf". Letters without spaces. */
    suffixCropped: 'cropped',
  },
};

export default crop;
