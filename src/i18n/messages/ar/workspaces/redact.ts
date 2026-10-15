import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/redact.ts). Missing or '' keys fall back to English. */
const redact: DeepPartial<WorkspaceMessages['redact']> = {
  toolbar: {
    // Clear all marks
    clearAll: '',
    // Redact & Download
    apply: '',
    applyPages: {
      // zero: Redact {count} pages & Download
      zero: '',
      // one: Redact {count} page & Download
      one: '',
      // two: Redact {count} pages & Download
      two: '',
      // few: Redact {count} pages & Download
      few: '',
      // many: Redact {count} pages & Download
      many: '',
      // other: Redact {count} pages & Download
      other: '',
    },
  },
  find: {
    // Find & mark
    title: '',
    // Text to find
    label: '',
    // Name, number, phrase…
    placeholder: '',
    // Find
    button: '',
    // Detect
    detect: '',
    presets: {
      // Email addresses
      email: '',
      // Phone numbers
      phone: '',
      // Card numbers
      card: '',
    },
    // “{text}”
    quoted: '',
    // {label}: page {page} of {total}…
    searching: '',
    matches: {
      // zero: {count} matches
      zero: '',
      // one: {count} match
      one: '',
      // two: {count} matches
      two: '',
      // few: {count} matches
      few: '',
      // many: {count} matches
      many: '',
      // other: {count} matches
      other: '',
    },
    // Matches
    listLabel: '',
    // Select none
    selectNone: '',
    // Select all
    selectAll: '',
    // Nothing found in the PDF’s text. Scanned pages have no text: draw boxes on them instead.
    nothingFound: '',
    // Page {page}
    matchPage: '',
    markMatches: {
      // zero: Mark {count} matches
      zero: '',
      // one: Mark {count} match
      one: '',
      // two: Mark {count} matches
      two: '',
      // few: Mark {count} matches
      few: '',
      // many: Mark {count} matches
      many: '',
      // other: Mark {count} matches
      other: '',
    },
    // Mark selected
    markSelected: '',
    // Dismiss
    dismiss: '',
    // Check every match on the page before redacting. You can also drag on the page to mark any area.
    hint: '',
  },
  page: {
    // Choose a PDF
    choose: '',
    // Opening PDF…
    opening: '',
    // Drag on the page to mark an area
    dragHint: '',
    // Page {page}: drag to mark an area for redaction
    stage: '',
    // Remove mark {number}
    removeMark: '',
    // Remove mark {number} ({label})
    removeMarkNamed: '',
  },
  apply: {
    // Apply
    title: '',
    // Pages with marks are rebuilt as images with the marked areas painted black, so the text, images and drawings under them are deleted from the file. Their remaining text stops being selectable (run OCR PDF afterwards if you need it searchable). Other pages are not changed.
    explain: '',
    // Quality of redacted pages
    quality: '',
    // Resolution
    resolution: '',
    // {value} DPI
    dpi: '',
    // Remove title, author and other properties
    removeMetadata: '',
    // Bookmarks, attachments, form fields and scripts are always removed.
    removeMetadataHint: '',
  },
  steps: {
    // Mark at least one area to redact.
    noMarks: '',
    // Flattening page {page} ({index} of {total})…
    flattening: '',
    // Rebuilding the document…
    rebuilding: '',
    // Checking that nothing is left…
    checking: '',
    // The redacted file could not be verified, so it was not saved.
    verifyFailed: '',
    // Text was still found on a redacted page, so the file was not saved.
    textLeft: '',
    redactedDetail: {
      // zero: {count} pages redacted
      zero: '',
      // one: {count} page redacted
      one: '',
      // two: {count} pages redacted
      two: '',
      // few: {count} pages redacted
      few: '',
      // many: {count} pages redacted
      many: '',
      // other: {count} pages redacted
      other: '',
    },
  },
  result: {
    // Redacted and verified
    title: '',
    verified: {
      // zero: No text remains on the redacted {count} pages.
      zero: '',
      // one: No text remains on the redacted {count} page.
      one: '',
      // two: No text remains on the redacted {count} pages.
      two: '',
      // few: No text remains on the redacted {count} pages.
      few: '',
      // many: No text remains on the redacted {count} pages.
      many: '',
      // other: No text remains on the redacted {count} pages.
      other: '',
    },
    leftover: {
      // zero: “{value}” still appears on pages {pages} (not marked).
      zero: '',
      // one: “{value}” still appears on page {pages} (not marked).
      one: '',
      // two: “{value}” still appears on pages {pages} (not marked).
      two: '',
      // few: “{value}” still appears on pages {pages} (not marked).
      few: '',
      // many: “{value}” still appears on pages {pages} (not marked).
      many: '',
      // other: “{value}” still appears on pages {pages} (not marked).
      other: '',
    },
  },
  marks: {
    // Marks ({count})
    title: '',
    // No areas marked yet.
    empty: '',
    // Marked areas
    listLabel: '',
    // Area {number}
    area: '',
    // Page {page} · {label}
    row: '',
    // Remove
    remove: '',
    // Remove mark on page {page}
    removeOnPage: '',
    // Remove mark on page {page} ({label})
    removeOnPageNamed: '',
  },
};

export default redact;
