import type { Plural } from '@/i18n/format';

/**
 * Redact PDF workspace (src/features/redact). Redaction is permanent: the text, images and drawings under a
 * marked area are deleted from the file, not covered (unlike a whiteout). Keep that wording exact in every
 * language. Tool names ("OCR PDF") should match the tool names of the language (src/i18n/messages/<locale>/tools).
 */
const redact = {
  /** Buttons above the page. */
  toolbar: {
    clearAll: 'Clear all marks',
    /** Main button while nothing is marked. */
    apply: 'Redact & Download',
    /** Main button once pages are marked: {count} is the number of pages that have marks. */
    applyPages: { one: 'Redact {count} page & Download', other: 'Redact {count} pages & Download' } as Plural,
  },

  /** Left panel: search and detection. */
  find: {
    title: 'Find & mark',
    /** Label of the search field (screen readers). */
    label: 'Text to find',
    placeholder: 'Name, number, phrase…',
    button: 'Find',
    detect: 'Detect',
    /** Buttons that detect a kind of personal data. */
    presets: {
      email: 'Email addresses',
      phone: 'Phone numbers',
      card: 'Card numbers',
    },
    /** What the user typed, shown as the search name. */
    quoted: '“{text}”',
    /** Progress while searching the pages. {label} is `quoted` or a preset name. */
    searching: '{label}: page {page} of {total}…',
    /** Heading of the result list. */
    matches: { one: '{count} match', other: '{count} matches' } as Plural,
    listLabel: 'Matches',
    selectNone: 'Select none',
    selectAll: 'Select all',
    nothingFound: 'Nothing found in the PDF’s text. Scanned pages have no text: draw boxes on them instead.',
    /** One result. {page} is the page number. */
    matchPage: 'Page {page}',
    /** Button that turns the ticked results into marks. */
    markMatches: { one: 'Mark {count} match', other: 'Mark {count} matches' } as Plural,
    markSelected: 'Mark selected',
    dismiss: 'Dismiss',
    hint: 'Check every match on the page before redacting. You can also drag on the page to mark any area.',
  },

  /** Centre column. */
  page: {
    choose: 'Choose a PDF',
    opening: 'Opening PDF…',
    dragHint: 'Drag on the page to mark an area',
    /** aria-label of the page where marks are drawn. {page} is the page number. */
    stage: 'Page {page}: drag to mark an area for redaction',
    /** aria-label of the × button on a mark. {number} is its position; {label} the matched text. */
    removeMark: 'Remove mark {number}',
    removeMarkNamed: 'Remove mark {number} ({label})',
  },

  /** Right column: apply. */
  apply: {
    title: 'Apply',
    /** Exact security wording: what redaction does. */
    explain:
      'Pages with marks are rebuilt as images with the marked areas painted black, so the text, images and drawings under them are deleted from the file. Their remaining text stops being selectable (run OCR PDF afterwards if you need it searchable). Other pages are not changed.',
    quality: 'Quality of redacted pages',
    resolution: 'Resolution',
    /** {value} is 150, 200 or 300. */
    dpi: '{value} DPI',
    removeMetadata: 'Remove title, author and other properties',
    removeMetadataHint: 'Bookmarks, attachments, form fields and scripts are always removed.',
  },

  /** Progress and errors. */
  steps: {
    noMarks: 'Mark at least one area to redact.',
    /** {page} is the page being rebuilt, {index} how many pages are done (starting at 1) of {total}. */
    flattening: 'Flattening page {page} ({index} of {total})…',
    rebuilding: 'Rebuilding the document…',
    checking: 'Checking that nothing is left…',
    verifyFailed: 'The redacted file could not be verified, so it was not saved.',
    textLeft: 'Text was still found on a redacted page, so the file was not saved.',
    /** Detail line of the result file: {count} is the number of redacted pages. */
    redactedDetail: { one: '{count} page redacted', other: '{count} pages redacted' } as Plural,
  },

  /** Result. */
  result: {
    title: 'Redacted and verified',
    /** {count} is the number of redacted pages. */
    verified: {
      one: 'No text remains on the redacted {count} page.',
      other: 'No text remains on the redacted {count} pages.',
    } as Plural,
    /**
     * A searched phrase that is still on pages you did not redact. {value} is the phrase, {pages} the page
     * numbers, e.g. "1, 3".
     */
    leftover: {
      one: '“{value}” still appears on page {pages} (not marked).',
      other: '“{value}” still appears on pages {pages} (not marked).',
    } as Plural,
  },

  /** Right column: list of marks. */
  marks: {
    /** {count} is the number of marks. */
    title: 'Marks ({count})',
    empty: 'No areas marked yet.',
    listLabel: 'Marked areas',
    /** Name of a mark drawn by hand. {number} is its position. */
    area: 'Area {number}',
    /** One row: {page} is the page number, {label} the matched text or `area`. */
    row: 'Page {page} · {label}',
    remove: 'Remove',
    /** aria-label of the remove button. */
    removeOnPage: 'Remove mark on page {page}',
    removeOnPageNamed: 'Remove mark on page {page} ({label})',
  },
};

export default redact;
