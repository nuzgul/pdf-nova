import type { Plural } from '@/i18n/format';

/** Scan to PDF workspace (src/features/scan): photos of documents → cropped, flattened, cleaned pages → one PDF. */
const scan = {
  /** File name of the PDF (without .pdf). */
  defaultName: 'scan',
  /** Pages of the PDF: the button and the result card. */
  pages: { one: '{count} page', other: '{count} pages' } as Plural,
  /** One line under the first screen and next to the page list: nothing leaves the device. */
  privacy: 'Nothing is uploaded: your photos are scanned on this device.',

  /** First screen: the two ways to add pages. */
  empty: {
    uploadTitle: 'Upload photos',
    cameraTitle: 'Use your camera',
    cameraHint: 'Photograph pages one after another. Each one is cropped and flattened automatically.',
  },

  upload: {
    /** aria-label of the file input (the visible button says the same). */
    inputLabel: 'Upload photos',
    choose: 'Upload photos',
    hint: 'or drop them here. JPG, PNG, WebP or iPhone HEIC photos.',
    /** Compact button in the page list. */
    add: 'Add photos',
    addHint: 'or drop photos here',
  },

  camera: {
    use: 'Use camera',
    /** Phone only: opens the phone's own camera app (sharpest pages). */
    takePhoto: 'Take photo',
    title: 'Camera',
    starting: 'Starting the camera…',
    capture: 'Capture page',
    stop: 'Stop camera',
    tip: 'Hold the phone above the page, in good light, and keep the whole page in view.',
    /** Under the live view: pages captured since the camera opened. */
    captured: { one: '{count} page captured', other: '{count} pages captured' } as Plural,
    /** aria-label of the live camera view. */
    viewLabel: 'Camera view',
    denied: 'Camera access was refused. Allow it in your browser settings, or upload photos instead.',
    unavailable: 'No camera could be started on this device or in this browser. Upload photos instead.',
    captureFailed: 'The page could not be captured. Try again.',
  },

  /** Progress of the automatic scan queue. {step} is one of `queue.detecting` / `queue.correcting`. */
  queue: {
    detecting: 'Detecting document',
    correcting: 'Correcting perspective and enhancing',
    /** {step} is the step text, {n} the page being scanned, {total} the pages in this batch. */
    progress: '{step} · page {n} of {total}',
  },

  /** Page list (left column on large screens, a strip on phones). */
  list: {
    title: 'Pages',
    items: { one: '{count} page', other: '{count} pages' } as Plural,
    /** aria-label of the list. */
    label: 'Pages, in PDF order',
    /** {page} is the page number. */
    page: 'Page {page}',
    /** aria-label of the drag handle: {page} is the page number. */
    drag: 'Move page {page}. Drag, or use the arrow keys.',
    remove: 'Remove page {page}',
    replace: 'Replace the photo of page {page}',
    removeAll: 'Remove all pages',
    /** Alternative text of a page thumbnail. */
    thumbAlt: 'Page {page}',
    /** Page states, under the page number. */
    status: {
      queued: 'Waiting',
      processing: 'Scanning…',
      ready: 'Ready',
      check: 'Check corners',
      error: 'Could not scan',
    },
  },

  /** Per-page errors. */
  errors: {
    unreadable:
      'This browser cannot open this image format. Take the photo again as JPG or PNG, or use another browser.',
    failed:
      'This photo could not be scanned. The device may have run out of memory: try a smaller photo or fewer pages.',
    retry: 'Try again',
  },

  /** Notices over the preview. */
  notices: {
    notFound:
      'No page outline was found, so the whole photo is used. Adjust the corners to crop it to the page.',
    check: 'Check the corners: the page outline may be slightly off.',
    /** Button in the notice (opens the corner editor). */
    fix: 'Check corners',
    /**
     * What the photo itself has lost; the scanner does not invent it. {percent} is the share of the page.
     */
    lost: {
      glare:
        'A reflection has burnt out about {percent}% of this page. The text there is not in the photo: take it again without the reflection.',
      dark: 'About {percent}% of this page is too dark for its text to show. Take the photo again with more light.',
      blur: 'This photo is out of focus, so small text may not be readable. Take it again, holding the camera still.',
    },
  },

  /** Preview and its toolbar. */
  preview: {
    /** Alternative text of the scanned page. {page} is the page number. */
    alt: 'Scanned page {page}',
    updating: 'Updating…',
    placeholder: 'Preparing the preview…',
  },
  toolbar: {
    /** aria-label of the toolbar. */
    label: 'Page tools',
    adjustCorners: 'Adjust corners',
    /** Starts with "Rotate". */
    rotate: 'Rotate 90° clockwise',
    /** Visible text of the rotate button. */
    rotateShort: 'Rotate',
    compare: 'Compare',
    rescan: 'Re-scan automatically',
  },

  /** Corner editor. */
  corners: {
    title: 'Adjust corners',
    help: 'Drag each corner onto a corner of the page. With the keyboard, select a corner and use the arrow keys (Shift for bigger steps).',
    /** aria-label of a corner handle. {name} is one of the four names below. */
    handle: '{name} corner',
    names: { tl: 'Top left', tr: 'Top right', br: 'Bottom right', bl: 'Bottom left' },
    /** aria-label of the original photo with its outline. */
    photoLabel: 'Original photo with the page outline',
    auto: 'Auto',
    whole: 'Whole photo',
    cancel: 'Cancel',
    apply: 'Apply',
  },

  /** Before / after. */
  compare: {
    original: 'Original',
    scan: 'Scan',
    /** aria-label of the divider. */
    divider: 'Comparison divider: original on the left, scan on the right',
    zoom: 'Zoom',
    zoom1: '1×',
    zoom2: '2×',
    /** Press and hold (phones). */
    hold: 'Show original',
    /** aria-label of the original photo and of the scan. */
    originalAlt: 'Original photo',
    scanAlt: 'Scanned page',
  },

  /** Filters. */
  filter: {
    title: 'Filter',
    /** aria-label of the filter list. */
    label: 'Scan filters',
    auto: 'Auto',
    original: 'Original',
    color: 'Enhanced colour',
    gray: 'Grayscale',
    bw: 'Black & white',
    clean: 'Clean paper',
    receipt: 'Receipt',
  },

  adjust: {
    title: 'Adjust',
    brightness: 'Brightness',
    contrast: 'Contrast',
    sharpness: 'Sharpness',
    strength: 'Filter strength',
    reset: 'Reset',
    /** Shown when the Original filter is selected. */
    originalNote: 'The Original filter keeps the photo as it is, so these sliders have no effect.',
  },

  applyAll: {
    title: 'Apply to all pages',
    hint: 'Copies the filter and adjustments of this page to every page. Each page keeps its own corners.',
    button: 'Apply to all pages',
  },

  /** PDF settings. */
  pdf: {
    title: 'PDF',
    fileName: 'File name',
    type: 'PDF type',
    standard: 'Standard',
    searchable: 'Searchable',
    /** Legend of the language buttons. */
    languages: 'Text languages (1 to 3)',
    ocrNote:
      'Text recognition runs on this device and downloads the language data the first time. It is not perfect: check important text.',
    pageSize: 'Page size',
    sizeAuto: 'Auto (keeps the page proportions)',
    sizeA4: 'A4',
    sizeLetter: 'US Letter',
    sizeLegal: 'US Legal',
    quality: 'Quality',
    qualitySmall: 'Small file',
    qualityBalanced: 'Balanced',
    qualityHigh: 'High quality',
    /** Main button. {pages} is the plural text `pages`. */
    run: 'Download PDF ({pages})',
  },
  /** Language names (keys are the OCR language codes). */
  languages: {
    eng: 'English',
    fra: 'French',
    ara: 'Arabic',
    spa: 'Spanish',
    deu: 'German',
    ita: 'Italian',
  },

  /** Export progress. */
  steps: {
    noPages: 'Add at least one photo.',
    /** {page} is the page being scanned, {total} the number of pages. */
    page: 'Scanning page {page} of {total}',
    pdf: 'Creating PDF',
    /** {percent} is 0 to 100. */
    ocrEngine: 'Loading text recognition {percent}%',
    ocrPage: 'Reading page {page} of {total}',
    ocrLayer: 'Adding the text layer',
  },

  /** Result card extras. */
  result: {
    reduced: {
      one: '{count} page was saved at a lower resolution because this device ran out of memory.',
      other: '{count} pages were saved at a lower resolution because this device ran out of memory.',
    } as Plural,
    ocrFailed: 'Text recognition could not run; the PDF was saved without a text layer.',
    ocrNone: 'No text was recognised, so the PDF has no text layer.',
    ocrDone: {
      one: 'Text layer added to {count} page.',
      other: 'Text layer added to {count} pages.',
    } as Plural,
    skipped: {
      one: '{count} photo that could not be scanned was left out.',
      other: '{count} photos that could not be scanned were left out.',
    } as Plural,
    share: 'Share',
    continueWith: 'Continue with',
    edit: 'Edit PDF',
    merge: 'Merge PDF',
    compress: 'Compress PDF',
  },
};

export default scan;
