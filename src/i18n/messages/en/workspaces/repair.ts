import type { Plural } from '@/i18n/format';

/**
 * Repair PDF workspace (src/features/repair). The repair engine (src/lib/pdf/repair.ts) reports what it found and
 * did in English; the page shows the translation when the text matches one of the `report` entries below
 * (`{count}` stands for a number in the engine's text). Keep each English `report` text identical to the engine's
 * wording ("bytes" is always plural there).
 */
const repair = {
  choose: 'Choose a damaged PDF',
  button: 'Repair PDF',
  steps: {
    repairing: 'Reading the file and rebuilding its structure…',
  },

  /** Centre column before the repair. */
  status: {
    invalid: 'This file can’t be opened as it is.',
    encrypted: 'This PDF is password-protected.',
    ready: 'This PDF opens, but it may still have structural problems.',
    checking: 'Checking the file…',
    encryptedHint: 'Unlock it first with its password, then repair the unlocked copy.',
    hint: 'Repair rebuilds the file’s structure and tells you what it found. Nothing is uploaded.',
  },

  /** After the repair. */
  recovered: 'Recovered pages',

  /** Right column. */
  panel: {
    title: 'Repair report',
    found: 'Found',
    noProblems: 'No structural problems. The file was rewritten cleanly.',
    problemsLabel: 'Problems found',
    done: 'Done',
    repairsLabel: 'Repairs made',
    /** Result title; {count} is the number of recovered pages. */
    resultTitle: { one: '{count} page recovered', other: '{count} pages recovered' } as Plural,
    /** Detail line of the result file. */
    pages: { one: '{count} page', other: '{count} pages' } as Plural,
    hint: 'Fixes wrong or missing cross-reference data, cut-off endings, junk before the header and lost page lists. Content that is missing from the file can’t be brought back.',
  },

  /**
   * What the engine found (problems) and did (repairs). "Cross-reference table" is the PDF index that tells
   * readers where each object is; the header is the "%PDF-" line at the start of the file.
   */
  report: {
    headerMissing: 'The PDF header is missing.',
    /** {count} is a number of bytes. English keeps the engine's wording for 1 as well. */
    headerJunk: {
      one: 'There are {count} bytes of unexpected data before the PDF header.',
      other: 'There are {count} bytes of unexpected data before the PDF header.',
    } as Plural,
    endMissing: 'The end of the file is missing (it may have been cut off).',
    xrefPointerMissing: 'The cross-reference pointer is missing.',
    xrefWrongPlace:
      'The cross-reference table points to the wrong place, so readers cannot find the objects.',
    xrefEntriesWrong: 'Some cross-reference entries point to the wrong place.',
    endDamaged: 'The end of the file is damaged.',
    pageListMissing: 'The list of pages is missing.',
    removedHeaderData: 'Removed the data before the header.',
    /** {count} is a number of bytes. English keeps the engine's wording for 1 as well. */
    removedEndData: {
      one: 'Removed {count} bytes of damaged data at the end.',
      other: 'Removed {count} bytes of damaged data at the end.',
    } as Plural,
    /** {count} is a number of pages. */
    foundPages: {
      one: 'Found {count} page and put them back in file order (check the order).',
      other: 'Found {count} pages and put them back in file order (check the order).',
    } as Plural,
    copiedPages: 'Copied the pages into a new file (bookmarks and form fields could not be kept).',
    newXref: 'Wrote a new cross-reference table and file trailer.',
  },
};

export default repair;
