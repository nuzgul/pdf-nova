import type { Plural } from '@/i18n/format';

/**
 * Extract Images from PDF workspace (src/features/extract-images). Shared converter strings: ./pdf-convert.ts.
 * "JPEG", "PNG" and the PDF codec names (Flate, LZW, JBIG2…) are file-format names and stay as they are.
 */
const extractImages = {
  /** Main button. Also shown in bold inside `intro`. */
  run: 'Extract images',

  /** Left column. */
  settings: {
    title: 'Extraction settings',
    /** Accessible name of the choice between all pages and a range. */
    pagesLabel: 'Pages to read',
    minSize: 'Hide pictures smaller than',
    /** Unit shown inside the field. */
    minSizeUnit: 'px',
    minSizeHint: 'Applies to the shorter side. Icons and bullets are often tiny pictures.',
    info: "JPEG pictures are saved exactly as they are stored in the PDF — no re-encoding, no quality loss. Everything else (scans, graphics, CMYK, indexed colours, masked pictures) is decoded and saved as PNG; transparency is kept. Pictures drawn inline in a page's content, and vector graphics, are not extracted.",
  },

  /** Before the first run. {run} is the bold text of the `run` key. */
  intro:
    'Choose the pages and select {run}. Every picture stored in the PDF is listed here to preview and download.',

  /** Results panel. */
  found: {
    title: 'Images found',
    images: { one: '{count} image', other: '{count} images' } as Plural,
    /** {images} is the plural text above, {count} the number of pictures hidden and {min} the size limit in pixels. */
    withHidden: {
      one: '{images} ({count} smaller than {min} px hidden)',
      other: '{images} ({count} smaller than {min} px hidden)',
    } as Plural,
    reencoded:
      'The pictures of this PDF could not be copied as they are stored (the file is encrypted without an open password, or its structure is unusual). They were decoded and saved as PNG instead, so JPEGs are no longer byte for byte the originals.',
    truncated:
      "Reading stopped early to stay within your browser's memory. Run it again for the remaining pages with a custom page range.",
    /** {count} pictures could not be extracted; a list of them follows. */
    skipped: {
      one: '{count} picture could not be extracted:',
      other: '{count} pictures could not be extracted:',
    } as Plural,
    /** One picture that was skipped: {width} × {height} are pixels, {pages} the plural text `pages`, {reason} one of the reasons below. */
    skippedSized: '{width} × {height} px, {pages}: {reason}',
    skippedUnsized: '{pages}: {reason}',
    /** {list} is a list of page numbers such as "1-3, 5". */
    pages: { one: '{count} page {list}', other: '{count} pages {list}' } as Plural,
    /** Nothing to show. {min} is the size limit in pixels. */
    none: 'No pictures were found on these pages. Pages made only of text and vector graphics contain none; a scanned page holds one picture of the whole page.',
    allSmall: 'Every picture found is smaller than {min} px. Lower the size limit to see them.',
    selectAll: 'Select all',
    selectNone: 'Select none',
    downloadOne: 'Download image',
    downloadMany: { one: 'Download {count} image (ZIP)', other: 'Download {count} images (ZIP)' } as Plural,
    /** {count} pictures are not drawn yet. */
    showMore: 'Show more ({count} left)',
  },

  /** One picture. */
  card: {
    /** Accessible name of the picture. {number} is its number, {width} and {height} its size in pixels. */
    alt: 'Image {number}, {width} by {height} pixels',
    select: 'Select image {number}',
    title: 'Image {number}',
    /** {width} × {height} in pixels, then {size} (a formatted size). */
    size: '{width} × {height} px • {size}',
    /** Pages the picture appears on: {list} such as "1-3, 5". */
    pages: { one: '{count} Page {list}', other: '{count} Pages {list}' } as Plural,
    original: 'JPG, as stored in the PDF',
    /** {source} is how the PDF stores the pixels (codec name, see `sources`). */
    converted: 'PNG from {source}',
    /** {name} is the file name. */
    download: 'Download {name}',
  },

  /** How the colours of a picture are described. */
  colors: {
    rgb: 'RGB',
    blackWhite: 'Black and white',
    grayscale: 'Grayscale',
    cmyk: 'CMYK → RGB',
    indexed: 'Indexed colours → RGB',
    spot: 'Spot colours → RGB',
  },

  /** Where the pixels of a picture come from (other values are codec names such as "Flate" and stay as they are). */
  sources: {
    stencil: 'Stencil mask',
    uncompressed: 'Uncompressed',
    image: 'Image',
  },

  /** Notes under a picture. */
  notes: {
    stencil: 'Stencil mask: painted in the page colour, saved as black on white.',
    transparency: 'Transparency is kept.',
  },

  /** Why a picture could not be extracted. {limit} is a number of megapixels. */
  reasons: {
    tooLarge: 'Larger than {limit} megapixels, too big to decode in the browser.',
    decode: 'This picture could not be decoded.',
    unsupported: 'This picture format is not supported.',
  },

  /** Progress. */
  steps: {
    looking: 'Looking for pictures…',
    /** {page} is the page being read, {total} the number of pages. */
    decoding: 'Decoding pictures on page {page} of {total}…',
    saving: 'Saving pictures…',
  },
};

export default extractImages;
