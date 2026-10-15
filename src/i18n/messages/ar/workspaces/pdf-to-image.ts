import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/pdf-to-image.ts). Missing or '' keys fall back to English. */
const pdfToImage: DeepPartial<WorkspaceMessages['pdf-to-image']> = {
  // Select all ({count})
  selectAll: '',
  // Convert {pages} to {format}
  convert: '',
  settings: {
    // Image settings
    title: '',
    // Image format
    formatLabel: '',
    // Target image format
    formatHeading: '',
    png: {
      // PNG Lossless
      title: '',
      // Sharp text and line art
      body: '',
      // LOSSLESS
      badge: '',
    },
    jpeg: {
      // JPEG
      title: '',
      // Smallest files for photos (quality 92%)
      body: '',
    },
    webp: {
      // WebP
      title: '',
      // Modern format, small and sharp
      body: '',
      // ECO
      badge: '',
    },
    // Resolution
    resolution: '',
    // {dpi} DPI
    dpi: '',
    // Screen
    screen: '',
    // Documents
    documents: '',
    // Print
    print: '',
    // High detail
    highDetail: '',
    // Pixel output (page {page})
    pixelOutput: '',
    // {width} × {height} px
    pixels: '',
    // Very large pages are capped at about 36 megapixels to stay within browser limits.
    capped: '',
    // Transparent background
    transparent: '',
    // Leave the page background transparent instead of white.
    transparentHint: '',
    // Not available for JPEG.
    transparentJpeg: '',
  },
  preview: {
    // Preview: Page {page}
    title: '',
    // Click a page below to preview it
    hint: '',
    // Preview of page {page}
    alt: '',
    // Select pages to convert
    selectPages: '',
    // {selected} of {total} selected
    selectedOf: '',
  },
  export: {
    // Export
    title: '',
    // Pages to export
    scopeLabel: '',
    // Export scope
    scopeHeading: '',
    // Selected pages ({count})
    selected: '',
    // Selected pages
    selectedNoCount: '',
    // Custom page range
    custom: '',
    // Pages
    rangeLabel: '',
    // e.g. 1-3, 5
    rangePlaceholder: '',
    // File naming
    namingLabel: '',
    // Tokens {tokenName} and {tokenN} — e.g. {example}
    namingHint: '',
    // Download as one ZIP
    zip: '',
    // Recommended for more than one page. Otherwise each image downloads separately.
    zipHint: '',
    // Images ready
    resultTitle: '',
    // Total {size} • {images}
    total: '',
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
    // Convert & Download ZIP ({count})
    runZip: '',
    // Convert & Download {format}
    run: '',
  },
  steps: {
    // Choose at least one page to convert.
    noPages: '',
    // Rendering page {page} ({n} of {total})…
    rendering: '',
    // Packing ZIP…
    packing: '',
    // Your browser could not create an image this large. Try a lower DPI.
    tooLarge: '',
  },
};

export default pdfToImage;
