import type { Plural } from '@/i18n/format';

/** Remove Blank Pages workspace (src/features/remove-blank). */
const removeBlank = {
  /** Left column: how blank pages are detected. */
  detection: {
    title: 'Detection settings',
    intro:
      'Pages whose ink coverage is at or below the threshold are marked as blank. Review before removing.',
    threshold: 'Ink coverage threshold',
    strict: 'Strict',
    permissive: 'Permissive',
    ignoreEdges: 'Ignore page edges',
    ignoreEdgesHint: 'Skips scanner borders, hole punches and edge shadows.',
    resultTitle: 'Detection result',
    /** Badge. */
    blank: { one: '{count} blank', other: '{count} blanks' } as Plural,
    /** {done} pages analysed so far out of {total}. */
    analysing: 'Analysing pages… {done} of {total}',
    analysed: {
      one: '{count} page analysed on this device.',
      other: '{count} pages analysed on this device.',
    } as Plural,
  },

  /** Centre column. */
  triage: {
    choose: 'Choose a PDF',
    title: 'Page triage',
    hint: 'Click a page to keep or remove it',
    /** Under a page that will be removed. */
    remove: 'Remove',
    /** {coverage} is the share of the page covered by ink, e.g. "0.15%". */
    removeCoverage: 'Remove · {coverage}',
    /** Badge on a page. {coverage} as above. */
    ink: '{coverage} ink',
  },

  /** Right column. */
  summary: {
    title: 'Summary',
    original: 'Original',
    cleaned: 'Cleaned',
    pages: { one: '{count} page', other: '{count} pages' } as Plural,
    toRemove: 'Pages to remove',
    run: {
      one: 'Remove {count} blank page & Download',
      other: 'Remove {count} blank pages & Download',
    } as Plural,
    downloadLog: 'Download removal log',
  },

  /** Progress steps, file names and errors. */
  steps: {
    noneMarked: 'No pages are marked for removal.',
    allBlank: 'Every page is marked blank — keep at least one page.',
    reading: 'Reading file…',
    removing: { one: 'Removing {count} page…', other: 'Removing {count} pages…' } as Plural,
    /** Added to the file names: "scan_cleaned.pdf", "scan_blank_pages_log.txt". Letters without spaces. */
    suffixCleaned: 'cleaned',
    suffixLog: 'blank_pages_log',
    /** File name used when no file is open. */
    defaultName: 'document',
  },

  /** Text file with the detection results ("Download removal log"). Columns are separated by tabs. */
  log: {
    /** {name} is the file name. */
    title: 'Blank page removal log — {name}',
    /** {threshold} is a percentage such as "0.15%". */
    threshold: 'Threshold: ink coverage <= {threshold}',
    thresholdEdges: 'Threshold: ink coverage <= {threshold} (page edges ignored)',
    /** Column headings. */
    columnPage: 'Page',
    columnInk: 'Ink coverage',
    columnAction: 'Action',
    /** Value when a page could not be measured. */
    notAvailable: 'n/a',
    removed: 'REMOVED',
    kept: 'kept',
  },
};

export default removeBlank;
