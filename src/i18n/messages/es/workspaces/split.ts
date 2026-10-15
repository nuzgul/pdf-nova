import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** es: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/split.ts). Missing or '' keys fall back to English. */
const split: DeepPartial<WorkspaceMessages['split']> = {
  header: {
    // Selected pages
    selectedPages: '',
    // {selected} of {total}
    selectedOfTotal: '',
    // Output files
    outputFiles: '',
    // Reset selection
    resetSelection: '',
  },
  strategy: {
    // Pages to Extract
    titleExtract: '',
    // Split Strategy
    titleSplit: '',
    // Split mode
    modeLabel: '',
    // Ranges
    modeRanges: '',
    // Every N
    modeEvery: '',
    // Burst
    modeBurst: '',
    // Odd / Even
    modeOddEven: '',
    // Pages
    pages: '',
    // Ranges (one file per range)
    ranges: '',
    // e.g. 1-3, 5, 8-{last}
    placeholder: '',
    // e.g. 1-3, 5, 8-10
    placeholderEmpty: '',
    // Selected pages are saved into one new PDF.
    hintExtract: '',
    // Separate ranges with commas.
    hintSplit: '',
    // {documents} • {pages}.
    summary: '',
    // {documents} • {pages} ({leftOut}).
    summaryLeftOut: '',
    documents: {
      // one: {count} output document
      one: '',
      // other: {count} output documents
      other: '',
    },
    pagesSelected: {
      // one: {count} page selected
      one: '',
      // other: {count} pages selected
      other: '',
    },
    leftOut: {
      // one: {count} left out
      one: '',
      // other: {count} left out
      other: '',
    },
    // Quick presets
    presets: '',
    // All pages
    presetAll: '',
    // Odd pages
    presetOdd: '',
    // Even pages
    presetEven: '',
    // First page
    presetFirst: '',
    // Last page
    presetLast: '',
    // Pages per file
    pagesPerFile: '',
    createsFiles: {
      // one: Creates {count} file.
      one: '',
      // other: Creates {count} files.
      other: '',
    },
    // Every page becomes its own PDF.
    burst: '',
    // Every page becomes its own PDF — {files}.
    burstCount: '',
    burstFiles: {
      // one: {count} file
      one: '',
      // other: {count} files
      other: '',
    },
    // Creates two PDFs: one with the odd pages and one with the even pages — handy for fixing duplex scans.
    oddEven: '',
    // File naming
    naming: '',
    // Tokens: {tokens} — e.g. {example}
    namingHint: '',
    // {name}_part_{n}
    patternSplit: '',
    // {name}_pages_{pages}
    patternExtract: '',
    // document
    defaultName: '',
    // split
    suffixZip: '',
    // Lossless extraction
    lossless: '',
    // Pages are copied as-is — fonts, images and colour profiles are preserved.
    losslessHint: '',
  },
  inspector: {
    // Choose a PDF
    choose: '',
    // Page Layout Inspector
    title: '',
    // Click pages to include or exclude them.
    hintEditable: '',
    // Preview of the files that will be created.
    hintPreview: '',
    // Select all
    selectAll: '',
    // Invert
    invert: '',
    // Part {n} ({pages})
    partRange: '',
    // Part {n}
    part: '',
    moreParts: {
      // one: +{count} more
      one: '',
      // other: +{count} more
      other: '',
    },
  },
  manifest: {
    // Output
    titleExtract: '',
    // Extraction Manifest
    titleSplit: '',
    // Ready
    ready: '',
    // Choose pages to see the files that will be created.
    emptyWithFile: '',
    // Open a PDF to plan your split.
    emptyNoFile: '',
    pages: {
      // one: {count} page
      one: '',
      // other: {count} pages
      other: '',
    },
    // {pages} ({list})
    pagesList: '',
    moreFiles: {
      // one: …and {count} more file
      one: '',
      // other: …and {count} more files
      other: '',
    },
    // Split complete — ZIP downloaded
    resultZip: '',
    // Your PDF is ready
    resultPdf: '',
    runZip: {
      // one: Split & Download ZIP ({count} PDF)
      one: '',
      // other: Split & Download ZIP ({count} PDFs)
      other: '',
    },
    // Extract & Download PDF
    runExtract: '',
    // Split & Download PDF
    runSplit: '',
  },
  steps: {
    // Select at least one page.
    noPages: '',
    // Reading file…
    reading: '',
    // Extracting pages…
    extracting: '',
    creating: {
      // one: Creating {count} document…
      one: '',
      // other: Creating {count} documents…
      other: '',
    },
    // Packing ZIP…
    packing: '',
    zipDetail: {
      // one: {count} PDF
      one: '',
      // other: {count} PDFs
      other: '',
    },
  },
};

export default split;
