import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/split.ts). Missing or '' keys fall back to English. */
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
      // zero: {count} output documents
      zero: '',
      // one: {count} output document
      one: '',
      // two: {count} output documents
      two: '',
      // few: {count} output documents
      few: '',
      // many: {count} output documents
      many: '',
      // other: {count} output documents
      other: '',
    },
    pagesSelected: {
      // zero: {count} pages selected
      zero: '',
      // one: {count} page selected
      one: '',
      // two: {count} pages selected
      two: '',
      // few: {count} pages selected
      few: '',
      // many: {count} pages selected
      many: '',
      // other: {count} pages selected
      other: '',
    },
    leftOut: {
      // zero: {count} left out
      zero: '',
      // one: {count} left out
      one: '',
      // two: {count} left out
      two: '',
      // few: {count} left out
      few: '',
      // many: {count} left out
      many: '',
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
      // zero: Creates {count} files.
      zero: '',
      // one: Creates {count} file.
      one: '',
      // two: Creates {count} files.
      two: '',
      // few: Creates {count} files.
      few: '',
      // many: Creates {count} files.
      many: '',
      // other: Creates {count} files.
      other: '',
    },
    // Every page becomes its own PDF.
    burst: '',
    // Every page becomes its own PDF — {files}.
    burstCount: '',
    burstFiles: {
      // zero: {count} files
      zero: '',
      // one: {count} file
      one: '',
      // two: {count} files
      two: '',
      // few: {count} files
      few: '',
      // many: {count} files
      many: '',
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
      // zero: +{count} more
      zero: '',
      // one: +{count} more
      one: '',
      // two: +{count} more
      two: '',
      // few: +{count} more
      few: '',
      // many: +{count} more
      many: '',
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
    // {pages} ({list})
    pagesList: '',
    moreFiles: {
      // zero: …and {count} more files
      zero: '',
      // one: …and {count} more file
      one: '',
      // two: …and {count} more files
      two: '',
      // few: …and {count} more files
      few: '',
      // many: …and {count} more files
      many: '',
      // other: …and {count} more files
      other: '',
    },
    // Split complete — ZIP downloaded
    resultZip: '',
    // Your PDF is ready
    resultPdf: '',
    runZip: {
      // zero: Split & Download ZIP ({count} PDFs)
      zero: '',
      // one: Split & Download ZIP ({count} PDF)
      one: '',
      // two: Split & Download ZIP ({count} PDFs)
      two: '',
      // few: Split & Download ZIP ({count} PDFs)
      few: '',
      // many: Split & Download ZIP ({count} PDFs)
      many: '',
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
      // zero: Creating {count} documents…
      zero: '',
      // one: Creating {count} document…
      one: '',
      // two: Creating {count} documents…
      two: '',
      // few: Creating {count} documents…
      few: '',
      // many: Creating {count} documents…
      many: '',
      // other: Creating {count} documents…
      other: '',
    },
    // Packing ZIP…
    packing: '',
    zipDetail: {
      // zero: {count} PDFs
      zero: '',
      // one: {count} PDF
      one: '',
      // two: {count} PDFs
      two: '',
      // few: {count} PDFs
      few: '',
      // many: {count} PDFs
      many: '',
      // other: {count} PDFs
      other: '',
    },
  },
};

export default split;
