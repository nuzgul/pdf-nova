import type { Plural } from '@/i18n/format';

/**
 * Watermark PDF workspace (src/features/watermark): text and image watermarks. The tokens {n} (page number)
 * and {date} in the watermark text are replaced when the PDF is written: keep them exactly as they are.
 * The preset texts are drawn into the PDF with a standard font, so use Latin letters only (accents are fine).
 */
const watermark = {
  empty: {
    choose: 'Choose a PDF',
  },

  /** Left column. */
  mark: {
    title: 'Mark configuration',
    /** aria-label of the Text / Image switch. */
    type: 'Watermark type',
    text: 'Text',
    image: 'Image',
  },
  text: {
    label: 'Watermark text',
    hint: 'Tokens: {n} (page number), {date}',
    /** Label and aria-label of the ink swatches. */
    ink: 'Ink colour',
    indigo: 'Indigo',
    red: 'Red',
    graphite: 'Graphite',
    green: 'Green',
  },
  /** Buttons that fill the text box. Written into the PDF: capital Latin letters. */
  presets: {
    confidential: 'CONFIDENTIAL',
    draft: 'DRAFT',
    doNotCopy: 'DO NOT COPY',
    approved: 'APPROVED',
    sample: 'SAMPLE',
  },
  logo: {
    label: 'Watermark image',
    /** alt text of the chosen picture. */
    alt: 'Chosen watermark image',
    remove: 'Remove watermark image',
    chooseAnother: 'Choose another image',
    choose: 'Choose image (PNG or JPG)',
    /** aria-label of the file input. */
    file: 'Watermark image file',
    error: 'This image could not be read. Use a PNG or JPG file.',
    note: 'PNG transparency is kept. The picture is embedded in the PDF; it is not uploaded anywhere.',
  },
  settings: {
    transparency: 'Transparency',
    size: 'Size',
    /** {value} is a size in points. */
    points: '{value} pt',
    /** {percent} is a share of the page width, e.g. "40%". */
    ofPageWidth: '{percent} of page width',
    /** aria-label of the picture size slider. */
    imageSize: 'Image size',
    angle: 'Angle',
    /** Button: {label} is one of the three names below, {angle} the angle in degrees. */
    anglePreset: '{label} ({angle}°)',
    horizontal: 'Horizontal',
    diagonal: 'Diagonal',
    subtle: 'Subtle',
  },
  layout: {
    /** Heading and aria-label of the group. */
    title: 'Layout',
    tile: 'Full repeat',
    center: 'Center',
    footer: 'Footer band',
    topLeft: 'Top left',
    topRight: 'Top right',
    bottomLeft: 'Bottom left',
    bottomRight: 'Bottom right',
  },

  /** Right column: which pages. */
  scope: {
    title: 'Application scope',
    /** aria-label of the group. */
    label: 'Pages',
    all: 'All pages',
    /** {count} is the number of pages of the document. */
    allWithCount: 'All pages ({count})',
    allBody: 'Same watermark on every page',
    first: 'First page only',
    firstBody: 'Cover page',
    custom: 'Custom pages',
    customBody: 'e.g. 2-17',
    pages: 'Pages',
    pagesPlaceholder: 'e.g. 1-5, 8',
  },

  /** Right column: export. */
  export: {
    title: 'Export',
    note: "The watermark is drawn into each page's content, so it prints and appears in every PDF reader.",
    noteImage: 'A picture is stored once in the file and reused on every page.',
    run: 'Add Watermark & Download',
  },

  /** Progress steps and errors. */
  steps: {
    needsText: 'Enter the watermark text.',
    needsImage: 'Choose the watermark image.',
    reading: 'Reading file…',
    /** {pages} is the plural text below. */
    stamping: 'Stamping {pages}…',
    pages: { one: '{count} page', other: '{count} pages' } as Plural,
  },
};

export default watermark;
