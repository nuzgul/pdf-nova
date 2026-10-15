import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/image-to-pdf.ts). Missing or '' keys fall back to English. */
const imageToPdf: DeepPartial<WorkspaceMessages['image-to-pdf']> = {
  // images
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
  images: {
    // Images
    title: '',
    items: {
      // zero: {count} items
      zero: '',
      // one: {count} item
      one: '',
      // two: {count} items
      two: '',
      // few: {count} items
      few: '',
      // many: {count} items
      many: '',
      // other: {count} items
      other: '',
    },
    // + Add Images
    add: '',
    // JPG, PNG, WebP, GIF or BMP
    formats: '',
    // Order
    order: '',
    // Sort by name
    sortByName: '',
    // Reverse order
    reverse: '',
    // Remove all images
    removeAll: '',
    // Remove all
    removeAllTitle: '',
    // Images, in page order
    listLabel: '',
    // Page {page} • {size}
    rowMeta: '',
    // Total size
    totalSize: '',
    // {size} in this tab
    inThisTab: '',
  },
  empty: {
    // Choose images
    choose: '',
    // or drop them here — they stay on your device
    hint: '',
  },
  preview: {
    // Page preview
    title: '',
    // Each image becomes one page. Drag images in the list to reorder.
    intro: '',
    // Page {page}: {name}
    alt: '',
    // Rotate page {page} clockwise
    rotate: '',
    // Rotate 90°
    rotateTitle: '',
    // Page {page}
    page: '',
    // {degrees}°
    rotation: '',
  },
  settings: {
    // Page Settings
    title: '',
    // Page size
    pageSize: '',
    // Fit to image size
    fit: '',
    // A4 (210 × 297 mm)
    a4: '',
    // US Letter (8.5 × 11 in)
    letter: '',
    // US Legal (8.5 × 14 in)
    legal: '',
    // A3 (297 × 420 mm)
    a3: '',
    // A5 (148 × 210 mm)
    a5: '',
    // Orientation
    orientation: '',
    // Auto
    auto: '',
    // Portrait
    portrait: '',
    // Landscape
    landscape: '',
    // Image placement
    placement: '',
    // Fit whole image
    contain: '',
    // Fill page
    cover: '',
    // Edges that don’t fit are cropped.
    coverNote: '',
    // Margin
    margin: '',
    // None
    marginNone: '',
    // Small
    marginSmall: '',
    // Large
    marginLarge: '',
    // File name
    fileName: '',
    // JPG and PNG images are embedded without recompression. Phone photos are rotated upright automatically.
    note: '',
    // Create PDF ({pages})
    run: '',
  },
  steps: {
    // Add at least one image.
    noImages: '',
    // Preparing image {n} of {total}…
    preparing: '',
    // “{name}” could not be read. Try re-saving it as JPG or PNG.
    unreadable: '',
    // Creating PDF…
    creating: '',
  },
  scan: {
    // Capture and review
    title: '',
    // Scan crop preview
    previewAlt: '',
    // Start your camera or import a photo. Pages stay on your device.
    idle: '',
    // Start camera
    start: '',
    // Stop camera
    stop: '',
    // Import photo
    importPhoto: '',
    // Import scan photo
    importLabel: '',
    // Crop top
    cropTop: '',
    // Crop right
    cropRight: '',
    // Crop bottom
    cropBottom: '',
    // Crop left
    cropLeft: '',
    // Contrast
    contrast: '',
    // {label}: {value}
    labelValue: '',
    // {value}%
    percent: '',
    // {value}×
    times: '',
    // Scan contrast
    contrastLabel: '',
    // Grayscale scan
    grayscale: '',
    // Add scanned page
    capture: '',
    // Manual edge crop and contrast. Perspective correction is not applied. Rotate and reorder captured pages below.
    note: '',
    // Camera access is unavailable. Allow camera access or import a photo below.
    cameraUnavailable: '',
    // The page could not be captured. Try another image.
    captureFailed: '',
    // This photo could not be decoded. Choose a JPG or PNG.
    photoUnreadable: '',
  },
};

export default imageToPdf;
