import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** es: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/redact.ts). Missing or '' keys fall back to English. */
const redact: DeepPartial<WorkspaceMessages['redact']> = {
  toolbar: {
    // Clear all marks
    clearAll: '',
    // Redact & Download
    apply: '',
    applyPages: {
      // one: Redact {count} page & Download
      one: '',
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
      // one: {count} match
      one: '',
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
      // one: Mark {count} match
      one: '',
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
      // one: {count} page redacted
      one: '',
      // other: {count} pages redacted
      other: '',
    },
  },
  result: {
    // Redacted and verified
    title: '',
    verified: {
      // one: No text remains on the redacted {count} page.
      one: '',
      // other: No text remains on the redacted {count} pages.
      other: '',
    },
    leftover: {
      // one: “{value}” still appears on page {pages} (not marked).
      one: '',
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
