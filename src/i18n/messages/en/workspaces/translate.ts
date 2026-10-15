import type { Plural } from '@/i18n/format';

/**
 * Translate PDF (src/features/translate/TranslateWorkspace.tsx). The text of the PDF (not the file) is sent to
 * an AI provider: keep the privacy disclosure exact. Language names are not listed here: the picker shows each
 * language's name in the page language (Intl.DisplayNames) next to its own name. "OCR PDF" should match the
 * tool name of the language (src/i18n/messages/<locale>/tools). The "plan needed" notice is shared (`cloud-shared`).
 * Texts written into the downloaded Word and text files are not translated here.
 */
const translate = {
  /** Picker and drop target. */
  choose: 'Choose a PDF',

  /** Main button above the review. {language} is the target language name (lowercase in French, etc.). */
  run: {
    /** {count} pages with text will be translated. */
    translate: {
      one: 'Translate {count} page into {language}',
      other: 'Translate {count} pages into {language}',
    } as Plural,
    again: 'Translate again',
    /** After a failed or interrupted run: the pages already translated are kept. */
    continue: 'Continue translating',
    /** Progress message. {done} pages of {count} are translated. */
    progress: {
      one: 'Translated {done} of {count} page…',
      other: 'Translated {done} of {count} pages…',
    } as Plural,
  },

  /** Left column. */
  settings: {
    title: 'Translation settings',
    into: 'Translate into',
    from: 'Translate from',
    auto: 'Detect automatically',
    pages: 'Pages',
    /** aria-label of the switch between all pages and a range. */
    pagesToTranslate: 'Pages to translate',
    /** {count} is the number of pages of the document. */
    allPages: 'All pages ({count})',
    allPagesNoCount: 'All pages',
    range: 'Custom range',
    rangeLabel: 'Page range',
    /** Typed examples: {end} is a page number. */
    rangeExample: 'e.g. 1-{end}',
    rangeExampleOne: 'e.g. 1',
    /** {pages} is a list of page numbers such as "1-3, 5". */
    rangeHint: 'Pages {pages}',
    /** {pages} and {characters} are the plural texts below. */
    withText: '{pages} with text • {characters}',
    pagesWithText: { one: '{count} page', other: '{count} pages' } as Plural,
    characters: { one: '{count} character', other: '{count} characters' } as Plural,
    /** Disclosure under the settings: what is sent to the AI provider, and the limits. Keep exact. */
    privacy:
      'The text is read in your browser. Only that text — not the file — is sent to our AI provider (Anthropic) to translate it. Headings, paragraphs and lists are kept; the page layout, pictures and tables are not recreated. Machine translation can be wrong: have important documents checked by a qualified translator.',
  },

  /** Notices above the review. */
  notices: {
    /** {message} is the reason (an error text). "Continue translating" is the button `run.continue`. */
    partial: '{message} The pages already translated are kept — select “Continue translating” to finish.',
    unreadable: 'The text of this PDF could not be read.',
    /** {ocr} becomes a link labelled `scannedLink`. */
    scanned:
      'No selectable text was found — these pages look like scans. Run {ocr} first, then translate the result.',
    scannedLink: 'OCR PDF',
  },

  /** Bar shown when the whole translation is done. */
  done: {
    /** {language} is the target language; {source} the detected or chosen source language. */
    into: 'Translated into {language}',
    fromInto: 'Translated from {source} into {language}',
    downloadWord: 'Download Word',
    downloadText: 'Download text',
    copy: 'Copy',
    copied: 'Copied',
    /** Title inside the Word file. {language} is the target language name. */
    docxTitle: 'Translation ({language})',
  },

  /** Side-by-side review. */
  review: {
    title: 'Side-by-side review',
    /** {percent} is a whole number while the text of the PDF is read in the browser. */
    reading: 'Reading the text on this device… {percent}%',
    nothing: 'Nothing to show.',
    /** Heading and accessible name of a page. {page} is a page number. */
    page: 'Page {page}',
    original: 'Original',
    noText: 'No text on this page.',
    translating: 'Translating…',
    waiting: 'The translation appears here.',
  },
};

export default translate;
