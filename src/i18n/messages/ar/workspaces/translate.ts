import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/translate.ts). Missing or '' keys fall back to English. */
const translate: DeepPartial<WorkspaceMessages['translate']> = {
  // Choose a PDF
  choose: '',
  run: {
    translate: {
      // zero: Translate {count} pages into {language}
      zero: '',
      // one: Translate {count} page into {language}
      one: '',
      // two: Translate {count} pages into {language}
      two: '',
      // few: Translate {count} pages into {language}
      few: '',
      // many: Translate {count} pages into {language}
      many: '',
      // other: Translate {count} pages into {language}
      other: '',
    },
    // Translate again
    again: '',
    // Continue translating
    continue: '',
    progress: {
      // zero: Translated {done} of {count} pages…
      zero: '',
      // one: Translated {done} of {count} page…
      one: '',
      // two: Translated {done} of {count} pages…
      two: '',
      // few: Translated {done} of {count} pages…
      few: '',
      // many: Translated {done} of {count} pages…
      many: '',
      // other: Translated {done} of {count} pages…
      other: '',
    },
  },
  settings: {
    // Translation settings
    title: '',
    // Translate into
    into: '',
    // Translate from
    from: '',
    // Detect automatically
    auto: '',
    // Pages
    pages: '',
    // Pages to translate
    pagesToTranslate: '',
    // All pages ({count})
    allPages: '',
    // All pages
    allPagesNoCount: '',
    // Custom range
    range: '',
    // Page range
    rangeLabel: '',
    // e.g. 1-{end}
    rangeExample: '',
    // e.g. 1
    rangeExampleOne: '',
    // Pages {pages}
    rangeHint: '',
    // {pages} with text • {characters}
    withText: '',
    pagesWithText: {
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
    characters: {
      // zero: {count} characters
      zero: '',
      // one: {count} character
      one: '',
      // two: {count} characters
      two: '',
      // few: {count} characters
      few: '',
      // many: {count} characters
      many: '',
      // other: {count} characters
      other: '',
    },
    // The text is read in your browser. Only that text — not the file — is sent to our AI provider (Anthropic) to translate it. Headings, paragraphs and lists are kept; the page layout, pictures and tables are not recreated. Machine translation can be wrong: have important documents checked by a qualified translator.
    privacy: '',
  },
  notices: {
    // {message} The pages already translated are kept — select “Continue translating” to finish.
    partial: '',
    // The text of this PDF could not be read.
    unreadable: '',
    // No selectable text was found — these pages look like scans. Run {ocr} first, then translate the result.
    scanned: '',
    // OCR PDF
    scannedLink: '',
  },
  done: {
    // Translated into {language}
    into: '',
    // Translated from {source} into {language}
    fromInto: '',
    // Download Word
    downloadWord: '',
    // Download text
    downloadText: '',
    // Copy
    copy: '',
    // Copied
    copied: '',
    // Translation ({language})
    docxTitle: '',
  },
  review: {
    // Side-by-side review
    title: '',
    // Reading the text on this device… {percent}%
    reading: '',
    // Nothing to show.
    nothing: '',
    // Page {page}
    page: '',
    // Original
    original: '',
    // No text on this page.
    noText: '',
    // Translating…
    translating: '',
    // The translation appears here.
    waiting: '',
  },
};

export default translate;
