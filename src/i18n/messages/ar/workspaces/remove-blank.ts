import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/remove-blank.ts). Missing or '' keys fall back to English. */
const removeBlank: DeepPartial<WorkspaceMessages['remove-blank']> = {
  detection: {
    // Detection settings
    title: '',
    // Pages whose ink coverage is at or below the threshold are marked as blank. Review before removing.
    intro: '',
    // Ink coverage threshold
    threshold: '',
    // Strict
    strict: '',
    // Permissive
    permissive: '',
    // Ignore page edges
    ignoreEdges: '',
    // Skips scanner borders, hole punches and edge shadows.
    ignoreEdgesHint: '',
    // Detection result
    resultTitle: '',
    blank: {
      // zero: {count} blanks
      zero: '',
      // one: {count} blank
      one: '',
      // two: {count} blanks
      two: '',
      // few: {count} blanks
      few: '',
      // many: {count} blanks
      many: '',
      // other: {count} blanks
      other: '',
    },
    // Analysing pages… {done} of {total}
    analysing: '',
    analysed: {
      // zero: {count} pages analysed on this device.
      zero: '',
      // one: {count} page analysed on this device.
      one: '',
      // two: {count} pages analysed on this device.
      two: '',
      // few: {count} pages analysed on this device.
      few: '',
      // many: {count} pages analysed on this device.
      many: '',
      // other: {count} pages analysed on this device.
      other: '',
    },
  },
  triage: {
    // Choose a PDF
    choose: '',
    // Page triage
    title: '',
    // Click a page to keep or remove it
    hint: '',
    // Remove
    remove: '',
    // Remove · {coverage}
    removeCoverage: '',
    // {coverage} ink
    ink: '',
  },
  summary: {
    // Summary
    title: '',
    // Original
    original: '',
    // Cleaned
    cleaned: '',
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
    // Pages to remove
    toRemove: '',
    run: {
      // zero: Remove {count} blank pages & Download
      zero: '',
      // one: Remove {count} blank page & Download
      one: '',
      // two: Remove {count} blank pages & Download
      two: '',
      // few: Remove {count} blank pages & Download
      few: '',
      // many: Remove {count} blank pages & Download
      many: '',
      // other: Remove {count} blank pages & Download
      other: '',
    },
    // Download removal log
    downloadLog: '',
  },
  steps: {
    // No pages are marked for removal.
    noneMarked: '',
    // Every page is marked blank — keep at least one page.
    allBlank: '',
    // Reading file…
    reading: '',
    removing: {
      // zero: Removing {count} pages…
      zero: '',
      // one: Removing {count} page…
      one: '',
      // two: Removing {count} pages…
      two: '',
      // few: Removing {count} pages…
      few: '',
      // many: Removing {count} pages…
      many: '',
      // other: Removing {count} pages…
      other: '',
    },
    // cleaned
    suffixCleaned: '',
    // blank_pages_log
    suffixLog: '',
    // document
    defaultName: '',
  },
  log: {
    // Blank page removal log — {name}
    title: '',
    // Threshold: ink coverage <= {threshold}
    threshold: '',
    // Threshold: ink coverage <= {threshold} (page edges ignored)
    thresholdEdges: '',
    // Page
    columnPage: '',
    // Ink coverage
    columnInk: '',
    // Action
    columnAction: '',
    // n/a
    notAvailable: '',
    // REMOVED
    removed: '',
    // kept
    kept: '',
  },
};

export default removeBlank;
