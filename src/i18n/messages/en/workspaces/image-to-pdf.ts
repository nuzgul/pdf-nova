import type { Plural } from '@/i18n/format';

/** Image to PDF workspace (src/features/image-to-pdf); Scan to PDF adds the camera panel (`scan`). */
const imageToPdf = {
  /** File name of the PDF (without .pdf). */
  defaultName: 'images',
  /** Pages of the PDF: the result card and the button. */
  pages: { one: '{count} page', other: '{count} pages' } as Plural,

  /** Left column: the images. */
  images: {
    title: 'Images',
    /** Count chip. */
    items: { one: '{count} item', other: '{count} items' } as Plural,
    add: '+ Add Images',
    formats: 'JPG, PNG, WebP, GIF or BMP',
    order: 'Order',
    sortByName: 'Sort by name',
    reverse: 'Reverse order',
    /** aria-label and tooltip of the button that empties the list. */
    removeAll: 'Remove all images',
    removeAllTitle: 'Remove all',
    /** aria-label of the list. */
    listLabel: 'Images, in page order',
    /** Under a file name. {page} is the page number, {size} a formatted size. */
    rowMeta: 'Page {page} • {size}',
    totalSize: 'Total size',
    /** {size} is a formatted size. */
    inThisTab: '{size} in this tab',
  },

  /** Empty centre column. */
  empty: {
    choose: 'Choose images',
    hint: 'or drop them here — they stay on your device',
  },

  /** Centre column: one tile per page. */
  preview: {
    title: 'Page preview',
    intro: 'Each image becomes one page. Drag images in the list to reorder.',
    /** Alternative text of a page tile. {page} is the page number, {name} the file name. */
    alt: 'Page {page}: {name}',
    /** aria-label and tooltip of the rotate button. {page} is the page number. */
    rotate: 'Rotate page {page} clockwise',
    rotateTitle: 'Rotate 90°',
    /** Under a tile. */
    page: 'Page {page}',
    /** After the page label when the image is rotated: {degrees} is 90, 180 or 270. */
    rotation: '{degrees}°',
  },

  /** Right column. */
  settings: {
    title: 'Page Settings',
    pageSize: 'Page size',
    fit: 'Fit to image size',
    a4: 'A4 (210 × 297 mm)',
    letter: 'US Letter (8.5 × 11 in)',
    legal: 'US Legal (8.5 × 14 in)',
    a3: 'A3 (297 × 420 mm)',
    a5: 'A5 (148 × 210 mm)',
    orientation: 'Orientation',
    auto: 'Auto',
    portrait: 'Portrait',
    landscape: 'Landscape',
    placement: 'Image placement',
    contain: 'Fit whole image',
    cover: 'Fill page',
    coverNote: 'Edges that don’t fit are cropped.',
    margin: 'Margin',
    marginNone: 'None',
    marginSmall: 'Small',
    marginLarge: 'Large',
    fileName: 'File name',
    note: 'JPG and PNG images are embedded without recompression. Phone photos are rotated upright automatically.',
    /** Main button. {pages} is the plural text `pages`. */
    run: 'Create PDF ({pages})',
  },

  /** Progress steps and errors. */
  steps: {
    noImages: 'Add at least one image.',
    /** {n} is the image being prepared, {total} the number of images. */
    preparing: 'Preparing image {n} of {total}…',
    /** {name} is the file name. */
    unreadable: '“{name}” could not be read. Try re-saving it as JPG or PNG.',
    creating: 'Creating PDF…',
  },

  /** Scan to PDF: camera and photo panel. */
  scan: {
    title: 'Capture and review',
    previewAlt: 'Scan crop preview',
    idle: 'Start your camera or import a photo. Pages stay on your device.',
    start: 'Start camera',
    stop: 'Stop camera',
    importPhoto: 'Import photo',
    /** aria-label of the file input. */
    importLabel: 'Import scan photo',
    /** Crop sliders: aria-label and visible label (followed by the value). */
    cropTop: 'Crop top',
    cropRight: 'Crop right',
    cropBottom: 'Crop bottom',
    cropLeft: 'Crop left',
    contrast: 'Contrast',
    /** Label of a slider with its value: {label} is one of the labels above, {value} the value. */
    labelValue: '{label}: {value}',
    /** {value} is a number from 0 to 40. */
    percent: '{value}%',
    /** {value} is a number with one decimal, e.g. "1.2". */
    times: '{value}×',
    /** aria-label of the contrast slider. */
    contrastLabel: 'Scan contrast',
    grayscale: 'Grayscale scan',
    capture: 'Add scanned page',
    note: 'Manual edge crop and contrast. Perspective correction is not applied. Rotate and reorder captured pages below.',
    cameraUnavailable: 'Camera access is unavailable. Allow camera access or import a photo below.',
    captureFailed: 'The page could not be captured. Try another image.',
    photoUnreadable: 'This photo could not be decoded. Choose a JPG or PNG.',
  },
};

export default imageToPdf;
