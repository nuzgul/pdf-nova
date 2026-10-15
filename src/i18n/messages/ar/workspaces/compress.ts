import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/compress.ts). Missing or '' keys fall back to English. */
const compress: DeepPartial<WorkspaceMessages['compress']> = {
  empty: {
    // Choose a PDF
    choose: '',
  },
  // Compress & Download
  run: '',
  // Compress PDF
  runPanel: '',
  presets: {
    // Target optimization presets
    heading: '',
    // Compression level
    label: '',
    // Image size cap
    imageCap: '',
    // JPEG quality
    jpegQuality: '',
    // {value} px
    px: '',
    max: {
      // Maximum Compression
      title: '',
      // Smallest file for email and web uploads.
      body: '',
      // SMALLEST
      badge: '',
    },
    balanced: {
      // Recommended Balance
      title: '',
      // Clear text and good-looking images for sharing.
      body: '',
      // RECOMMENDED
      badge: '',
    },
    high: {
      // High Quality (Print)
      title: '',
      // Keeps images crisp for printing.
      body: '',
      // PRINT
      badge: '',
    },
    custom: {
      // Custom Fine-Tuning
      title: '',
      // Choose image resolution and JPEG quality.
      body: '',
      // EXPERT
      badge: '',
    },
  },
  images: {
    // Image optimisation
    title: '',
    // In browser
    local: '',
    // Image resolution cap
    cap: '',
    // 800 (smaller)
    capMin: '',
    // 4000 (sharper)
    capMax: '',
    // Text and vector graphics are never rasterised.
    note: '',
  },
  cleanup: {
    // Structural clean-up
    title: '',
    // Remove embedded thumbnails
    thumbnails: '',
    // Readers generate previews on the fly.
    thumbnailsHint: '',
    // Remove editor data
    editorData: '',
    // Drops private application data (PieceInfo) left by design tools.
    editorDataHint: '',
    // Remove metadata
    metadata: '',
    // Clears author, title and dates.
    metadataHint: '',
  },
  comparison: {
    // Visual comparison
    title: '',
    // Page {page}
    page: '',
    // Compress to compare the result with the original.
    hint: '',
    // Original page
    originalPage: '',
    // Compressed page
    compressedPage: '',
    // Original
    original: '',
    // Compressed
    compressed: '',
    // Compare original and compressed
    slider: '',
  },
  breakdown: {
    // Size breakdown
    title: '',
    // Before → after
    after: '',
    // Current
    current: '',
    // Analysing…
    analysing: '',
    // Open a PDF to see what takes up space.
    empty: '',
    // Images
    images: '',
    // Fonts
    fonts: '',
    // Text, vectors & structure
    other: '',
    // {label} ({percent})
    row: '',
    // {images} across {pages}.
    contents: '',
    imageCount: {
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
    pageCount: {
      // zero: {count} pages
      zero: '',
      // one: {count} page
      one: '',
      // two: {count} pages
      two: '',
      // few: {count} pages
      few: '',
      // many: {count} pages
      many: '',
      // other: {count} pages
      other: '',
    },
  },
  result: {
    // Result
    title: '',
    // {percent} smaller
    smaller: '',
    optimised: {
      // zero: {done} of {count} images optimised.
      zero: '',
      // one: {done} of {count} image optimised.
      one: '',
      // two: {done} of {count} images optimised.
      two: '',
      // few: {done} of {count} images optimised.
      few: '',
      // many: {done} of {count} images optimised.
      many: '',
      // other: {done} of {count} images optimised.
      other: '',
    },
    // This PDF is already well optimised
    notSmaller: '',
    // We couldn't make it smaller with these settings, so we didn't create a new file. Try {max} or a lower resolution cap.
    notSmallerBody: '',
    // Try other settings
    tryOther: '',
    // Size reduction
    sizeReduction: '',
    // Original {size}
    original: '',
    // Result {size}
    resultSize: '',
    // unchanged
    unchanged: '',
  },
  steps: {
    // Reading file…
    reading: '',
    // Optimising images and structure…
    optimising: '',
    // Checking result…
    checking: '',
  },
};

export default compress;
