import type { Plural } from '@/i18n/format';

/**
 * Split PDF and Extract PDF Pages workspace (src/features/split). Both tools share it; strings that only one of
 * them shows say so.
 */
const split = {
  /** Strip above the columns: how many pages are selected and how many files will be created. */
  header: {
    selectedPages: 'Selected pages',
    /** {selected} pages chosen out of {total} pages in the document. */
    selectedOfTotal: '{selected} of {total}',
    outputFiles: 'Output files',
    /** Tooltip and accessible name of the icon button. */
    resetSelection: 'Reset selection',
  },

  /** Left column: how to split. */
  strategy: {
    /** Panel title of Extract PDF Pages. */
    titleExtract: 'Pages to Extract',
    /** Panel title of Split PDF. */
    titleSplit: 'Split Strategy',
    /** Accessible name of the row of mode buttons. */
    modeLabel: 'Split mode',
    /** Mode buttons (short, two per row): page ranges / every N pages / one file per page / odd and even pages. */
    modeRanges: 'Ranges',
    modeEvery: 'Every N',
    modeBurst: 'Burst',
    modeOddEven: 'Odd / Even',
    /** Field label in Extract PDF Pages. */
    pages: 'Pages',
    /** Field label in Split PDF. */
    ranges: 'Ranges (one file per range)',
    /** {last} is the last page number of the document. Keep the typed example "1-3, 5". */
    placeholder: 'e.g. 1-3, 5, 8-{last}',
    /** Shown before a document is open. */
    placeholderEmpty: 'e.g. 1-3, 5, 8-10',
    hintExtract: 'Selected pages are saved into one new PDF.',
    hintSplit: 'Separate ranges with commas.',
    /** Summary under the field. {documents} and {pages} are the texts below (all plural-aware), {leftOut} too. */
    summary: '{documents} • {pages}.',
    summaryLeftOut: '{documents} • {pages} ({leftOut}).',
    documents: { one: '{count} output document', other: '{count} output documents' } as Plural,
    pagesSelected: { one: '{count} page selected', other: '{count} pages selected' } as Plural,
    leftOut: { one: '{count} left out', other: '{count} left out' } as Plural,
    presets: 'Quick presets',
    presetAll: 'All pages',
    presetOdd: 'Odd pages',
    presetEven: 'Even pages',
    presetFirst: 'First page',
    presetLast: 'Last page',
    pagesPerFile: 'Pages per file',
    /** "Every N" mode. {count} is the number of files that will be created. */
    createsFiles: { one: 'Creates {count} file.', other: 'Creates {count} files.' } as Plural,
    /** "Burst" mode, before a document is open. */
    burst: 'Every page becomes its own PDF.',
    /** "Burst" mode. {files} is the text `burstFiles`. */
    burstCount: 'Every page becomes its own PDF — {files}.',
    burstFiles: { one: '{count} file', other: '{count} files' } as Plural,
    oddEven:
      'Creates two PDFs: one with the odd pages and one with the even pages — handy for fixing duplex scans.',
    /** Output file naming. */
    naming: 'File naming',
    /**
     * Hint under the naming field. {tokens} is the literal text "{name} {n} {pages}" (the three tokens people
     * type into the field: do not translate them); {example} is an example file name such as "report_part_01.pdf".
     */
    namingHint: 'Tokens: {tokens} — e.g. {example}',
    /**
     * Initial value of the naming field of Split PDF and of Extract PDF Pages. Keep the tokens {name} (file name),
     * {n} (part number, 01, 02…) and {pages} (page range, e.g. 2_4-5) exactly; translate the words between them
     * (letters without spaces).
     */
    patternSplit: '{name}_part_{n}',
    patternExtract: '{name}_pages_{pages}',
    /** File name used in the example before a document is open. */
    defaultName: 'document',
    /** Added to the file name of the ZIP: "report_split.zip". Letters without spaces. */
    suffixZip: 'split',
    lossless: 'Lossless extraction',
    losslessHint: 'Pages are copied as-is — fonts, images and colour profiles are preserved.',
  },

  /** Centre column. */
  inspector: {
    choose: 'Choose a PDF',
    title: 'Page Layout Inspector',
    hintEditable: 'Click pages to include or exclude them.',
    hintPreview: 'Preview of the files that will be created.',
    selectAll: 'Select all',
    invert: 'Invert',
    /** Colour legend of the parts. {n} is a two-digit part number, {pages} a page list such as "1-3, 5". */
    partRange: 'Part {n} ({pages})',
    /** Label on a page tile and in the manifest. {n} is a two-digit part number. */
    part: 'Part {n}',
    /** After the first 8 parts of the legend. {count} is how many more there are. */
    moreParts: { one: '+{count} more', other: '+{count} more' } as Plural,
  },

  /** Right column: list of files that will be created. */
  manifest: {
    titleExtract: 'Output',
    titleSplit: 'Extraction Manifest',
    ready: 'Ready',
    emptyWithFile: 'Choose pages to see the files that will be created.',
    emptyNoFile: 'Open a PDF to plan your split.',
    /** Under each part. {count} pages, then the page list in brackets. */
    pages: { one: '{count} page', other: '{count} pages' } as Plural,
    /** {pages} is the text above, {list} a page list such as "1-3, 5". */
    pagesList: '{pages} ({list})',
    /** After the first 50 parts. {count} is how many more files there are. */
    moreFiles: { one: '…and {count} more file', other: '…and {count} more files' } as Plural,
    resultZip: 'Split complete — ZIP downloaded',
    resultPdf: 'Your PDF is ready',
    runZip: {
      one: 'Split & Download ZIP ({count} PDF)',
      other: 'Split & Download ZIP ({count} PDFs)',
    } as Plural,
    runExtract: 'Extract & Download PDF',
    runSplit: 'Split & Download PDF',
  },

  /** Progress steps and errors. */
  steps: {
    noPages: 'Select at least one page.',
    reading: 'Reading file…',
    extracting: 'Extracting pages…',
    creating: { one: 'Creating {count} document…', other: 'Creating {count} documents…' } as Plural,
    packing: 'Packing ZIP…',
    /** Under a file in the result card. */
    zipDetail: { one: '{count} PDF', other: '{count} PDFs' } as Plural,
  },
};

export default split;
