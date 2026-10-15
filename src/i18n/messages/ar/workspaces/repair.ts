import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/repair.ts). Missing or '' keys fall back to English. */
const repair: DeepPartial<WorkspaceMessages['repair']> = {
  // Choose a damaged PDF
  choose: '',
  // Repair PDF
  button: '',
  steps: {
    // Reading the file and rebuilding its structure…
    repairing: '',
  },
  status: {
    // This file can’t be opened as it is.
    invalid: '',
    // This PDF is password-protected.
    encrypted: '',
    // This PDF opens, but it may still have structural problems.
    ready: '',
    // Checking the file…
    checking: '',
    // Unlock it first with its password, then repair the unlocked copy.
    encryptedHint: '',
    // Repair rebuilds the file’s structure and tells you what it found. Nothing is uploaded.
    hint: '',
  },
  // Recovered pages
  recovered: '',
  panel: {
    // Repair report
    title: '',
    // Found
    found: '',
    // No structural problems. The file was rewritten cleanly.
    noProblems: '',
    // Problems found
    problemsLabel: '',
    // Done
    done: '',
    // Repairs made
    repairsLabel: '',
    resultTitle: {
      // zero: {count} pages recovered
      zero: '',
      // one: {count} page recovered
      one: '',
      // two: {count} pages recovered
      two: '',
      // few: {count} pages recovered
      few: '',
      // many: {count} pages recovered
      many: '',
      // other: {count} pages recovered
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
    // Fixes wrong or missing cross-reference data, cut-off endings, junk before the header and lost page lists. Content that is missing from the file can’t be brought back.
    hint: '',
  },
  report: {
    // The PDF header is missing.
    headerMissing: '',
    headerJunk: {
      // zero: There are {count} bytes of unexpected data before the PDF header.
      zero: '',
      // one: There are {count} bytes of unexpected data before the PDF header.
      one: '',
      // two: There are {count} bytes of unexpected data before the PDF header.
      two: '',
      // few: There are {count} bytes of unexpected data before the PDF header.
      few: '',
      // many: There are {count} bytes of unexpected data before the PDF header.
      many: '',
      // other: There are {count} bytes of unexpected data before the PDF header.
      other: '',
    },
    // The end of the file is missing (it may have been cut off).
    endMissing: '',
    // The cross-reference pointer is missing.
    xrefPointerMissing: '',
    // The cross-reference table points to the wrong place, so readers cannot find the objects.
    xrefWrongPlace: '',
    // Some cross-reference entries point to the wrong place.
    xrefEntriesWrong: '',
    // The end of the file is damaged.
    endDamaged: '',
    // The list of pages is missing.
    pageListMissing: '',
    // Removed the data before the header.
    removedHeaderData: '',
    removedEndData: {
      // zero: Removed {count} bytes of damaged data at the end.
      zero: '',
      // one: Removed {count} bytes of damaged data at the end.
      one: '',
      // two: Removed {count} bytes of damaged data at the end.
      two: '',
      // few: Removed {count} bytes of damaged data at the end.
      few: '',
      // many: Removed {count} bytes of damaged data at the end.
      many: '',
      // other: Removed {count} bytes of damaged data at the end.
      other: '',
    },
    foundPages: {
      // zero: Found {count} pages and put them back in file order (check the order).
      zero: '',
      // one: Found {count} page and put them back in file order (check the order).
      one: '',
      // two: Found {count} pages and put them back in file order (check the order).
      two: '',
      // few: Found {count} pages and put them back in file order (check the order).
      few: '',
      // many: Found {count} pages and put them back in file order (check the order).
      many: '',
      // other: Found {count} pages and put them back in file order (check the order).
      other: '',
    },
    // Copied the pages into a new file (bookmarks and form fields could not be kept).
    copiedPages: '',
    // Wrote a new cross-reference table and file trailer.
    newXref: '',
  },
};

export default repair;
