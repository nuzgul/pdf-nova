import type { Plural } from '@/i18n/format';

/**
 * Compress PDF workspace (src/features/compress). Percentages are formatted by the page (Intl), numbers of
 * pixels are plain digits. "Original" / "Compressed" name the two renders of the first page.
 */
const compress = {
  empty: {
    choose: 'Choose a PDF',
  },

  /** Button next to the file card and button in the Result panel. */
  run: 'Compress & Download',
  runPanel: 'Compress PDF',

  /** The four compression presets above the columns. */
  presets: {
    heading: 'Target optimization presets',
    /** aria-label of the group of presets. */
    label: 'Compression level',
    /** Rows under every preset: {value} is the pixel size / quality. */
    imageCap: 'Image size cap',
    jpegQuality: 'JPEG quality',
    px: '{value} px',
    max: {
      title: 'Maximum Compression',
      body: 'Smallest file for email and web uploads.',
      /** Short capital-letter badge on the card. */
      badge: 'SMALLEST',
    },
    balanced: {
      title: 'Recommended Balance',
      body: 'Clear text and good-looking images for sharing.',
      badge: 'RECOMMENDED',
    },
    high: {
      title: 'High Quality (Print)',
      body: 'Keeps images crisp for printing.',
      badge: 'PRINT',
    },
    custom: {
      title: 'Custom Fine-Tuning',
      body: 'Choose image resolution and JPEG quality.',
      badge: 'EXPERT',
    },
  },

  /** Left column. */
  images: {
    title: 'Image optimisation',
    /** Badge: processing happens on this device. */
    local: 'In browser',
    cap: 'Image resolution cap',
    /** Ends of the slider. */
    capMin: '800 (smaller)',
    capMax: '4000 (sharper)',
    note: 'Text and vector graphics are never rasterised.',
  },
  cleanup: {
    title: 'Structural clean-up',
    thumbnails: 'Remove embedded thumbnails',
    thumbnailsHint: 'Readers generate previews on the fly.',
    /** "PieceInfo" is the technical name of the PDF entry. */
    editorData: 'Remove editor data',
    editorDataHint: 'Drops private application data (PieceInfo) left by design tools.',
    metadata: 'Remove metadata',
    metadataHint: 'Clears author, title and dates.',
  },

  /** Centre column: first page before / after. */
  comparison: {
    title: 'Visual comparison',
    /** Badge: {page} is the page number (always 1). */
    page: 'Page {page}',
    hint: 'Compress to compare the result with the original.',
    /** aria-labels of the two renders of the page. */
    originalPage: 'Original page',
    compressedPage: 'Compressed page',
    /** Corner labels and the ends of the slider. */
    original: 'Original',
    compressed: 'Compressed',
    /** aria-label of the slider. */
    slider: 'Compare original and compressed',
  },

  /** Right column: where the bytes are. */
  breakdown: {
    title: 'Size breakdown',
    after: 'Before → after',
    current: 'Current',
    analysing: 'Analysing…',
    empty: 'Open a PDF to see what takes up space.',
    images: 'Images',
    fonts: 'Fonts',
    other: 'Text, vectors & structure',
    /** Row label: {label} is one of the three above, {percent} its share of the file, e.g. "42%". */
    row: '{label} ({percent})',
    /** "{images} across {pages}." — both are the plural texts below. */
    contents: '{images} across {pages}.',
    imageCount: { one: '{count} image', other: '{count} images' } as Plural,
    pageCount: { one: '{count} page', other: '{count} pages' } as Plural,
  },

  /** Right column: result. */
  result: {
    title: 'Result',
    /** Title of the result card: {percent} is e.g. "42%". */
    smaller: '{percent} smaller',
    /** {done} images were optimised out of {count}. */
    optimised: {
      one: '{done} of {count} image optimised.',
      other: '{done} of {count} images optimised.',
    } as Plural,
    /** When the file could not be made smaller. */
    notSmaller: 'This PDF is already well optimised',
    /** {max} becomes the name of the maximum preset (`presets.max.title`) in bold. */
    notSmallerBody:
      "We couldn't make it smaller with these settings, so we didn't create a new file. Try {max} or a lower resolution cap.",
    tryOther: 'Try other settings',
    sizeReduction: 'Size reduction',
    /** {size} is a formatted size, e.g. "4.2 MB". */
    original: 'Original {size}',
    resultSize: 'Result {size}',
    /** File detail when nothing was written. */
    unchanged: 'unchanged',
  },

  /** Progress steps. */
  steps: {
    reading: 'Reading file…',
    optimising: 'Optimising images and structure…',
    checking: 'Checking result…',
  },
};

export default compress;
