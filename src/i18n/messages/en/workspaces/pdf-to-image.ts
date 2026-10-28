import type { Plural } from '@/i18n/format';

/** PDF to JPG / PNG workspace (src/features/pdf-to-image). Shared converter strings: ./pdf-convert.ts. */
const pdfToImage = {
  /** Bar above the columns. {count} in `selectAll` is the page count of the file. */
  selectAll: 'Select all ({count})',
  /** {pages} is a page count ("3 pages"), {format} the file format name ("PNG", "JPG", "WEBP"). */
  convert: 'Convert {pages} to {format}',

  /** Left column. */
  settings: {
    title: 'Image settings',
    /** Accessible name of the format choice. */
    formatLabel: 'Image format',
    formatHeading: 'Target image format',
    /** Format cards: title, description, optional badge. File-format names stay as they are. */
    png: { title: 'PNG Lossless', body: 'Sharp text and line art', badge: 'LOSSLESS' },
    jpeg: { title: 'JPEG', body: 'Smallest files for photos (quality 92%)' },
    webp: { title: 'WebP', body: 'Modern format, small and sharp', badge: 'ECO' },
    resolution: 'Resolution',
    /** {dpi} is a number such as 150. Also the start of the accessible name of each resolution button. */
    dpi: '{dpi} DPI',
    screen: 'Screen',
    documents: 'Documents',
    print: 'Print',
    highDetail: 'High detail',
    /** {page} is the previewed page number. */
    pixelOutput: 'Pixel output (page {page})',
    /** Size in pixels: {width} and {height} are formatted numbers. */
    pixels: '{width} × {height} px',
    capped: 'Very large pages are capped at about 36 megapixels to stay within browser limits.',
    transparent: 'Transparent background',
    transparentHint: 'Leave the page background transparent instead of white.',
    transparentJpeg: 'Not available for JPEG.',
  },

  /** Centre column. */
  preview: {
    /** {page} is the page number. */
    title: 'Preview: Page {page}',
    hint: 'Click a page below to preview it',
    /** Accessible name of the page image. */
    alt: 'Preview of page {page}',
    selectPages: 'Select pages to convert',
    /** {selected} pages out of {total}. */
    selectedOf: '{selected} of {total} selected',
  },

  /** Right column. */
  export: {
    title: 'Export',
    /** Accessible name of the scope choice. */
    scopeLabel: 'Pages to export',
    scopeHeading: 'Export scope',
    /** {count} is the number of pages selected. */
    selected: 'Selected pages ({count})',
    selectedNoCount: 'Selected pages',
    custom: 'Custom page range',
    rangeLabel: 'Pages',
    rangePlaceholder: 'e.g. 1-3, 5',
    namingLabel: 'File naming',
    /**
     * {tokenName} and {tokenN} are the tokens people type in the field, shown as typed ({name} and {n}); {example}
     * is an example file name.
     */
    namingHint: 'Tokens {tokenName} and {tokenN} — e.g. {example}',
    zip: 'Download as one ZIP',
    zipHint: 'Recommended for more than one page. Otherwise each image downloads separately.',
    resultTitle: 'Images ready',
    /** {size} is a formatted size, {images} the plural text `images`. Shown when many files were made. */
    total: 'Total {size} • {images}',
    images: { one: '{count} image', other: '{count} images' } as Plural,
    /** Main button. {count} is the number of pages; {format} is "PNG", "JPG" or "WEBP". */
    runZip: 'Convert & Download ZIP ({count})',
    run: 'Convert & Download {format}',
  },

  /** Progress and errors. */
  steps: {
    noPages: 'Choose at least one page to convert.',
    /** {page} is the page number, {n} the position among the {total} pages to render. */
    rendering: 'Rendering page {page} ({n} of {total})…',
    packing: 'Packing ZIP…',
    tooLarge: 'Your browser could not create an image this large. Try a lower DPI.',
  },
};

export default pdfToImage;
