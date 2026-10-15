import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/ocr.ts). Missing or '' keys fall back to English. */
const ocr: DeepPartial<WorkspaceMessages['ocr']> = {
  empty: {
    // Choose a scanned PDF or images
    choose: '',
    // PDF, JPG, PNG or WebP up to {max} MB — recognised on your device
    hint: '',
  },
  settings: {
    // Recognition engine
    engine: '',
    // Tesseract (LSTM) on this device
    engineValue: '',
    // Pages are rendered at {dpi} DPI; nothing is uploaded.
    engineHint: '',
    // Document languages
    languagesLegend: '',
    // Document languages (up to 3)
    languages: '',
    // Pages to recognise
    pages: '',
    // Skip pages with text
    skip: '',
    // OCR every page
    all: '',
  },
  add: {
    // This PDF is password-protected. Unlock it first.
    encrypted: '',
    // This file could not be read as a PDF.
    unreadable: '',
    // OCR works on one PDF at a time — using the first one.
    onePdf: '',
    // Choose a PDF, or JPG/PNG/WebP images of documents.
    nothingUsable: '',
    // Some files were skipped — only PDFs and images are supported.
    someSkipped: '',
  },
  header: {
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
    words: {
      // zero: {count} words
      zero: '',
      // one: {count} word
      one: '',
      // two: {count} words
      two: '',
      // few: {count} words
      few: '',
      // many: {count} words
      many: '',
      // other: {count} words
      other: '',
    },
    // {pages} • {size}
    summary: '',
    // {words} • {percent}% average confidence
    stats: '',
    // Copy all text
    copyAll: '',
    // Copied
    copied: '',
    // Run OCR again
    runAgain: '',
    // Run OCR ({pages})
    run: '',
  },
  steps: {
    // Choose at least one language.
    noLanguage: '',
    // “{name}” could not be read. Try re-saving it as JPG or PNG.
    imageUnreadable: '',
    // Preparing images…
    preparing: '',
    // Loading the OCR engine…
    loadingEngine: '',
    // Loading the OCR engine… {percent}%
    loadingCore: '',
    // Loading the language model… {percent}%
    loadingLanguage: '',
    // Starting the OCR engine… {percent}%
    startingEngine: '',
    // Recognizing page {page} of {total}…
    recognizing: '',
    // Every page already has text, so there was nothing to recognise. Choose “OCR every page” to redo it.
    allHaveText: '',
    // No text could be recognised. Check the language selection, and that pages are upright and not too blurry.
    noText: '',
    // Adding the searchable text layer…
    addingLayer: '',
    recognisedDetail: {
      // zero: {count} pages recognised
      zero: '',
      // one: {count} page recognised
      one: '',
      // two: {count} pages recognised
      two: '',
      // few: {count} pages recognised
      few: '',
      // many: {count} pages recognised
      many: '',
      // other: {count} pages recognised
      other: '',
    },
  },
  pages: {
    // Pages
    title: '',
    // Page {page}
    page: '',
    // no text
    noText: '',
    // has text
    hasText: '',
    // failed
    failed: '',
  },
  preview: {
    // The preview appears when recognition starts.
    placeholder: '',
    // ≥ 90% confident
    high: '',
    // 70–90%
    medium: '',
    // < 70% — check
    low: '',
    // {text} — {percent}%
    word: '',
  },
  text: {
    // Recognised text
    title: '',
    // Text scope
    scope: '',
    // Page {page}
    thisPage: '',
    // All pages
    allPages: '',
    // This page already has text.
    skippedPlaceholder: '',
    // Run OCR to see the text here.
    emptyPlaceholder: '',
    // Download text (.txt)
    download: '',
    // --- Page {page} ---
    pageMarker: '',
  },
  result: {
    // Searchable PDF
    title: '',
    // Your searchable PDF is ready
    ready: '',
    // {words} in {seconds} s. Pages look the same; the text can now be searched, selected and copied.
    summary: '',
  },
};

export default ocr;
