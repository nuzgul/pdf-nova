import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/extract-images.ts). Missing or '' keys fall back to English. */
const extractImages: DeepPartial<WorkspaceMessages['extract-images']> = {
  // Extract images
  run: '',
  settings: {
    // Extraction settings
    title: '',
    // Pages to read
    pagesLabel: '',
    // Hide pictures smaller than
    minSize: '',
    // px
    minSizeUnit: '',
    // Applies to the shorter side. Icons and bullets are often tiny pictures.
    minSizeHint: '',
    // JPEG pictures are saved exactly as they are stored in the PDF — no re-encoding, no quality loss. Everything else (scans, graphics, CMYK, indexed colours, masked pictures) is decoded and saved as PNG; transparency is kept. Pictures drawn inline in a page's content, and vector graphics, are not extracted.
    info: '',
  },
  // Choose the pages and select {run}. Every picture stored in the PDF is listed here to preview and download.
  intro: '',
  found: {
    // Images found
    title: '',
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
    withHidden: {
      // zero: {images} ({count} smaller than {min} px hidden)
      zero: '',
      // one: {images} ({count} smaller than {min} px hidden)
      one: '',
      // two: {images} ({count} smaller than {min} px hidden)
      two: '',
      // few: {images} ({count} smaller than {min} px hidden)
      few: '',
      // many: {images} ({count} smaller than {min} px hidden)
      many: '',
      // other: {images} ({count} smaller than {min} px hidden)
      other: '',
    },
    // The pictures of this PDF could not be copied as they are stored (the file is encrypted without an open password, or its structure is unusual). They were decoded and saved as PNG instead, so JPEGs are no longer byte for byte the originals.
    reencoded: '',
    // Reading stopped early to stay within your browser's memory. Run it again for the remaining pages with a custom page range.
    truncated: '',
    skipped: {
      // zero: {count} pictures could not be extracted:
      zero: '',
      // one: {count} picture could not be extracted:
      one: '',
      // two: {count} pictures could not be extracted:
      two: '',
      // few: {count} pictures could not be extracted:
      few: '',
      // many: {count} pictures could not be extracted:
      many: '',
      // other: {count} pictures could not be extracted:
      other: '',
    },
    // {width} × {height} px, {pages}: {reason}
    skippedSized: '',
    // {pages}: {reason}
    skippedUnsized: '',
    pages: {
      // zero: {count} pages {list}
      zero: '',
      // one: {count} page {list}
      one: '',
      // two: {count} pages {list}
      two: '',
      // few: {count} pages {list}
      few: '',
      // many: {count} pages {list}
      many: '',
      // other: {count} pages {list}
      other: '',
    },
    // No pictures were found on these pages. Pages made only of text and vector graphics contain none; a scanned page holds one picture of the whole page.
    none: '',
    // Every picture found is smaller than {min} px. Lower the size limit to see them.
    allSmall: '',
    // Select all
    selectAll: '',
    // Select none
    selectNone: '',
    // Download image
    downloadOne: '',
    downloadMany: {
      // zero: Download {count} images (ZIP)
      zero: '',
      // one: Download {count} image (ZIP)
      one: '',
      // two: Download {count} images (ZIP)
      two: '',
      // few: Download {count} images (ZIP)
      few: '',
      // many: Download {count} images (ZIP)
      many: '',
      // other: Download {count} images (ZIP)
      other: '',
    },
    // Show more ({count} left)
    showMore: '',
  },
  card: {
    // Image {number}, {width} by {height} pixels
    alt: '',
    // Select image {number}
    select: '',
    // Image {number}
    title: '',
    // {width} × {height} px • {size}
    size: '',
    pages: {
      // zero: {count} Pages {list}
      zero: '',
      // one: {count} Page {list}
      one: '',
      // two: {count} Pages {list}
      two: '',
      // few: {count} Pages {list}
      few: '',
      // many: {count} Pages {list}
      many: '',
      // other: {count} Pages {list}
      other: '',
    },
    // JPG, as stored in the PDF
    original: '',
    // PNG from {source}
    converted: '',
    // Download {name}
    download: '',
  },
  colors: {
    // RGB
    rgb: '',
    // Black and white
    blackWhite: '',
    // Grayscale
    grayscale: '',
    // CMYK → RGB
    cmyk: '',
    // Indexed colours → RGB
    indexed: '',
    // Spot colours → RGB
    spot: '',
  },
  sources: {
    // Stencil mask
    stencil: '',
    // Uncompressed
    uncompressed: '',
    // Image
    image: '',
  },
  notes: {
    // Stencil mask: painted in the page colour, saved as black on white.
    stencil: '',
    // Transparency is kept.
    transparency: '',
  },
  reasons: {
    // Larger than {limit} megapixels, too big to decode in the browser.
    tooLarge: '',
    // This picture could not be decoded.
    decode: '',
    // This picture format is not supported.
    unsupported: '',
  },
  steps: {
    // Looking for pictures…
    looking: '',
    // Decoding pictures on page {page} of {total}…
    decoding: '',
    // Saving pictures…
    saving: '',
  },
};

export default extractImages;
