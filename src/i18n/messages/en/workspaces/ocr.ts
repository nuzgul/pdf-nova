import type { Plural } from '@/i18n/format';

/**
 * OCR PDF workspace (src/features/ocr). Recognition runs on the visitor's device. Language names are not here: the
 * page writes them with Intl.DisplayNames. "OCR PDF" is a tool name (src/i18n/messages/<locale>/tools).
 */
const ocr = {
  /** First screen, before a file is added. */
  empty: {
    choose: 'Choose a scanned PDF or images',
    /** {max} is the file size limit in MB. */
    hint: 'PDF, JPG, PNG or WebP up to {max} MB — recognised on your device',
  },

  /** Three setting cards. */
  settings: {
    engine: 'Recognition engine',
    engineValue: 'Tesseract (LSTM) on this device',
    /** {dpi} is a resolution (300). */
    engineHint: 'Pages are rendered at {dpi} DPI; nothing is uploaded.',
    /** Screen-reader legend of the language buttons. */
    languagesLegend: 'Document languages',
    languages: 'Document languages (up to 3)',
    pages: 'Pages to recognise',
    skip: 'Skip pages with text',
    all: 'OCR every page',
  },

  /** Messages when adding files. */
  add: {
    encrypted: 'This PDF is password-protected. Unlock it first.',
    unreadable: 'This file could not be read as a PDF.',
    onePdf: 'OCR works on one PDF at a time — using the first one.',
    nothingUsable: 'Choose a PDF, or JPG/PNG/WebP images of documents.',
    someSkipped: 'Some files were skipped — only PDFs and images are supported.',
  },

  /** Header card. */
  header: {
    images: { one: '{count} image', other: '{count} images' } as Plural,
    pages: { one: '{count} page', other: '{count} pages' } as Plural,
    words: { one: '{count} word', other: '{count} words' } as Plural,
    /** {pages} and {size} are formatted texts, e.g. "3 pages" and "1.2 MB". */
    summary: '{pages} • {size}',
    /** After the summary once pages are recognised. {words} is the plural text `words`, {percent} a number 0–100. */
    stats: '{words} • {percent}% average confidence',
    copyAll: 'Copy all text',
    copied: 'Copied',
    runAgain: 'Run OCR again',
    /** {pages} is the plural text `pages`. */
    run: 'Run OCR ({pages})',
  },

  /** Progress and errors. */
  steps: {
    noLanguage: 'Choose at least one language.',
    /** {name} is an image file name. */
    imageUnreadable: '“{name}” could not be read. Try re-saving it as JPG or PNG.',
    preparing: 'Preparing images…',
    loadingEngine: 'Loading the OCR engine…',
    /** {percent} is a number 0–100. */
    loadingCore: 'Loading the OCR engine… {percent}%',
    loadingLanguage: 'Loading the language model… {percent}%',
    startingEngine: 'Starting the OCR engine… {percent}%',
    recognizing: 'Recognizing page {page} of {total}…',
    allHaveText:
      'Every page already has text, so there was nothing to recognise. Choose “OCR every page” to redo it.',
    noText:
      'No text could be recognised. Check the language selection, and that pages are upright and not too blurry.',
    addingLayer: 'Adding the searchable text layer…',
    /** Detail line of the result file; {count} is the number of recognised pages. */
    recognisedDetail: { one: '{count} page recognised', other: '{count} pages recognised' } as Plural,
  },

  /** Page list. */
  pages: {
    title: 'Pages',
    page: 'Page {page}',
    /** Badge of a page where no text was found. */
    noText: 'no text',
    /** Badge of a page that already has a text layer and is skipped. */
    hasText: 'has text',
    failed: 'failed',
  },

  /** Page preview. */
  preview: {
    /** Appears before recognition starts. */
    placeholder: 'The preview appears when recognition starts.',
    /** Legend of the box colours (confidence). */
    high: '≥ 90% confident',
    medium: '70–90%',
    low: '< 70% — check',
    /** Tooltip of a recognised word. {text} is the word, {percent} its confidence 0–100. */
    word: '{text} — {percent}%',
  },

  /** Recognised text panel. */
  text: {
    title: 'Recognised text',
    scope: 'Text scope',
    thisPage: 'Page {page}',
    allPages: 'All pages',
    skippedPlaceholder: 'This page already has text.',
    emptyPlaceholder: 'Run OCR to see the text here.',
    download: 'Download text (.txt)',
    /** Line between pages in the copied / downloaded text. {page} is the page number. */
    pageMarker: '--- Page {page} ---',
  },

  /** Result card. */
  result: {
    title: 'Searchable PDF',
    ready: 'Your searchable PDF is ready',
    /** {words} is the plural text `header.words`, {seconds} the duration with one decimal. */
    summary:
      '{words} in {seconds} s. Pages look the same; the text can now be searched, selected and copied.',
  },
};

export default ocr;
