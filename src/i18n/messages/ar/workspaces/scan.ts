import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/scan.ts). Missing or '' keys fall back to English. */
const scan: DeepPartial<WorkspaceMessages['scan']> = {
  // scan
  defaultName: '',
  pages: {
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
  // Nothing is uploaded: your photos are scanned on this device.
  privacy: '',
  empty: {
    // Upload photos
    uploadTitle: '',
    // Use your camera
    cameraTitle: '',
    // Photograph pages one after another. Each one is cropped and flattened automatically.
    cameraHint: '',
  },
  upload: {
    // Upload photos
    inputLabel: '',
    // Upload photos
    choose: '',
    // or drop them here. JPG, PNG, WebP or iPhone HEIC photos.
    hint: '',
    // Add photos
    add: '',
    // or drop photos here
    addHint: '',
  },
  camera: {
    // Use camera
    use: '',
    // Take photo
    takePhoto: '',
    // Camera
    title: '',
    // Starting the camera…
    starting: '',
    // Capture page
    capture: '',
    // Stop camera
    stop: '',
    // Hold the phone above the page, in good light, and keep the whole page in view.
    tip: '',
    captured: {
      // zero: {count} pages captured
      zero: '',
      // one: {count} page captured
      one: '',
      // two: {count} pages captured
      two: '',
      // few: {count} pages captured
      few: '',
      // many: {count} pages captured
      many: '',
      // other: {count} pages captured
      other: '',
    },
    // Camera view
    viewLabel: '',
    // Camera access was refused. Allow it in your browser settings, or upload photos instead.
    denied: '',
    // No camera could be started on this device or in this browser. Upload photos instead.
    unavailable: '',
    // The page could not be captured. Try again.
    captureFailed: '',
  },
  queue: {
    // Detecting document
    detecting: '',
    // Correcting perspective and enhancing
    correcting: '',
    // {step} · page {n} of {total}
    progress: '',
  },
  list: {
    // Pages
    title: '',
    items: {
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
    // Pages, in PDF order
    label: '',
    // Page {page}
    page: '',
    // Move page {page}. Drag, or use the arrow keys.
    drag: '',
    // Remove page {page}
    remove: '',
    // Replace the photo of page {page}
    replace: '',
    // Remove all pages
    removeAll: '',
    // Page {page}
    thumbAlt: '',
    status: {
      // Waiting
      queued: '',
      // Scanning…
      processing: '',
      // Ready
      ready: '',
      // Check corners
      check: '',
      // Could not scan
      error: '',
    },
  },
  errors: {
    // This browser cannot open this image format. Take the photo again as JPG or PNG, or use another browser.
    unreadable: '',
    // This photo could not be scanned. The device may have run out of memory: try a smaller photo or fewer pages.
    failed: '',
    // Try again
    retry: '',
  },
  notices: {
    // No page outline was found, so the whole photo is used. Adjust the corners to crop it to the page.
    notFound: '',
    // Check the corners: the page outline may be slightly off.
    check: '',
    // Check corners
    fix: '',
  },
  preview: {
    // Scanned page {page}
    alt: '',
    // Updating…
    updating: '',
    // Preparing the preview…
    placeholder: '',
  },
  toolbar: {
    // Page tools
    label: '',
    // Adjust corners
    adjustCorners: '',
    // Rotate 90° clockwise
    rotate: '',
    // Rotate
    rotateShort: '',
    // Compare
    compare: '',
    // Re-scan automatically
    rescan: '',
  },
  corners: {
    // Adjust corners
    title: '',
    // Drag each corner onto a corner of the page. With the keyboard, select a corner and use the arrow keys (Shift for bigger steps).
    help: '',
    // {name} corner
    handle: '',
    names: {
      // Top left
      tl: '',
      // Top right
      tr: '',
      // Bottom right
      br: '',
      // Bottom left
      bl: '',
    },
    // Original photo with the page outline
    photoLabel: '',
    // Auto
    auto: '',
    // Whole photo
    whole: '',
    // Cancel
    cancel: '',
    // Apply
    apply: '',
  },
  compare: {
    // Original
    original: '',
    // Scan
    scan: '',
    // Comparison divider: original on the left, scan on the right
    divider: '',
    // Zoom
    zoom: '',
    // 1×
    zoom1: '',
    // 2×
    zoom2: '',
    // Show original
    hold: '',
    // Original photo
    originalAlt: '',
    // Scanned page
    scanAlt: '',
  },
  filter: {
    // Filter
    title: '',
    // Scan filters
    label: '',
    // Auto
    auto: '',
    // Original
    original: '',
    // Enhanced colour
    color: '',
    // Grayscale
    gray: '',
    // Black & white
    bw: '',
    // Clean paper
    clean: '',
    // Receipt
    receipt: '',
  },
  adjust: {
    // Adjust
    title: '',
    // Brightness
    brightness: '',
    // Contrast
    contrast: '',
    // Sharpness
    sharpness: '',
    // Filter strength
    strength: '',
    // Reset
    reset: '',
    // The Original filter keeps the photo as it is, so these sliders have no effect.
    originalNote: '',
  },
  applyAll: {
    // Apply to all pages
    title: '',
    // Copies the filter and adjustments of this page to every page. Each page keeps its own corners.
    hint: '',
    // Apply to all pages
    button: '',
  },
  pdf: {
    // PDF
    title: '',
    // File name
    fileName: '',
    // PDF type
    type: '',
    // Standard
    standard: '',
    // Searchable
    searchable: '',
    // Text languages (1 to 3)
    languages: '',
    // Text recognition runs on this device and downloads the language data the first time. It is not perfect: check important text.
    ocrNote: '',
    // Page size
    pageSize: '',
    // Auto (keeps the page proportions)
    sizeAuto: '',
    // A4
    sizeA4: '',
    // US Letter
    sizeLetter: '',
    // US Legal
    sizeLegal: '',
    // Quality
    quality: '',
    // Small file
    qualitySmall: '',
    // Balanced
    qualityBalanced: '',
    // High quality
    qualityHigh: '',
    // Download PDF ({pages})
    run: '',
  },
  languages: {
    // English
    eng: '',
    // French
    fra: '',
    // Arabic
    ara: '',
    // Spanish
    spa: '',
    // German
    deu: '',
    // Italian
    ita: '',
  },
  steps: {
    // Add at least one photo.
    noPages: '',
    // Scanning page {page} of {total}
    page: '',
    // Creating PDF
    pdf: '',
    // Loading text recognition {percent}%
    ocrEngine: '',
    // Reading page {page} of {total}
    ocrPage: '',
    // Adding the text layer
    ocrLayer: '',
  },
  result: {
    reduced: {
      // zero: {count} pages were saved at a lower resolution because this device ran out of memory.
      zero: '',
      // one: {count} page was saved at a lower resolution because this device ran out of memory.
      one: '',
      // two: {count} pages were saved at a lower resolution because this device ran out of memory.
      two: '',
      // few: {count} pages were saved at a lower resolution because this device ran out of memory.
      few: '',
      // many: {count} pages were saved at a lower resolution because this device ran out of memory.
      many: '',
      // other: {count} pages were saved at a lower resolution because this device ran out of memory.
      other: '',
    },
    // Text recognition could not run; the PDF was saved without a text layer.
    ocrFailed: '',
    // No text was recognised, so the PDF has no text layer.
    ocrNone: '',
    ocrDone: {
      // zero: Text layer added to {count} pages.
      zero: '',
      // one: Text layer added to {count} page.
      one: '',
      // two: Text layer added to {count} pages.
      two: '',
      // few: Text layer added to {count} pages.
      few: '',
      // many: Text layer added to {count} pages.
      many: '',
      // other: Text layer added to {count} pages.
      other: '',
    },
    skipped: {
      // zero: {count} photos that could not be scanned were left out.
      zero: '',
      // one: {count} photo that could not be scanned was left out.
      one: '',
      // two: {count} photos that could not be scanned were left out.
      two: '',
      // few: {count} photos that could not be scanned were left out.
      few: '',
      // many: {count} photos that could not be scanned were left out.
      many: '',
      // other: {count} photos that could not be scanned were left out.
      other: '',
    },
    // Share
    share: '',
    // Continue with
    continueWith: '',
    // Edit PDF
    edit: '',
    // Merge PDF
    merge: '',
    // Compress PDF
    compress: '',
  },
};

export default scan;
