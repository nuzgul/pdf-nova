import type { Plural } from '@/i18n/format';

/**
 * Merge PDF workspace (src/features/merge). Tool names in links ("Unlock PDF", "Remove Blank Pages",
 * "Rotate PDF") should match the tool names of the language (src/i18n/messages/<locale>/tools).
 */
const merge = {
  /** Summary strip above the columns. */
  summary: {
    outputFile: 'Output file',
    files: { one: '{count} File', other: '{count} Files' } as Plural,
    pages: { one: '{count} Page', other: '{count} Pages' } as Plural,
    /** {size} is a formatted size, e.g. "4.2 MB". */
    input: '{size} input',
  },

  /** Left column. */
  sources: {
    title: 'Source Files',
    /** Count chip. */
    items: { one: '{count} item', other: '{count} items' } as Plural,
    sortHeading: 'Sort & Organize',
    sortByName: 'Sort alphabetically',
    sortByDate: 'Sort by date modified',
    reverse: 'Reverse order',
    removeAll: 'Remove all files',
    /** aria-label of the file list. */
    listLabel: 'Files to merge, in order',
    /** {count} files are encrypted or unreadable. */
    skipped: {
      one: '{count} file can’t be merged and will be skipped.',
      other: '{count} files can’t be merged and will be skipped.',
    } as Plural,
    unlockLink: 'Unlock PDF',
    memory: 'Memory footprint',
    /** {size} is a formatted size. */
    inThisTab: '{size} in this tab',
  },

  /** Empty centre column. */
  empty: {
    choose: 'Choose PDF files',
    reading: 'Reading your files…',
    hint: 'or drop them here — they stay on your device',
  },

  /** Tip card under the centre column: {removeBlank} and {rotate} become links labelled with the next two keys. */
  tip: 'Merging scans? Clean them up first with {removeBlank} or fix sideways pages with {rotate}.',
  tipRemoveBlank: 'Remove Blank Pages',
  tipRotate: 'Rotate PDF',

  /** Centre column: page flow preview. */
  collation: {
    title: 'Visual Collation & Page Flow',
    intro: 'Preview the merged order, fine-tune page ranges, rotate or leave out pages.',
    mode: 'Merge mode',
    sequential: 'Sequential',
    duplex: 'Duplex Interleave',
    /** Plan badge. */
    pro: 'PRO',
    /** "Displaying {pages} across {documents}": both are the plural texts below. */
    displaying: 'Displaying {pages} across {documents}',
    pages: { one: '{count} page', other: '{count} pages' } as Plural,
    documents: { one: '{count} document', other: '{count} documents' } as Plural,
    /** Accessible name of a thumbnail. {page} is the page number, {name} the file name. */
    thumbnail: 'Page {page} of {name}',
    /** {page} is a page number, {doc} the document number. */
    rotate: 'Rotate page {page} of document {doc}',
    leaveOut: 'Leave out page {page} of document {doc}',
    /** Position in the merged output. {page} is the page number. */
    outputPage: 'Page {page}',
    /** Source of a thumbnail: {doc} is a two-digit document number, {page} the page in that document. */
    source: 'Doc {doc} • P{page}',
    /** Tile for hidden pages. {doc} is a two-digit document number. */
    morePages: 'More pages in Doc {doc}',
    expand: 'Expand all',
    collapse: 'Collapse',
    /** Divider between documents: page numbers and two-digit document numbers. */
    boundary: 'Page {end} → Page {next} (Doc {doc} → Doc {nextDoc})',
    /** Document header. {doc} is a two-digit number. */
    document: 'Document {doc}: {name}',
    /** Page count in brackets after the name. */
    pageCount: { one: '({count} page)', other: '({count} pages)' } as Plural,
    range: 'Range:',
    /** {doc} is the document number. */
    reset: 'Reset document {doc}',
    resetTitle: 'Reset range and rotation',
    allLeftOut: 'All pages of this document are left out.',
  },

  /** Right column. */
  settings: {
    title: 'Assembly Settings',
    /** Badge: processing happens on this device. */
    local: 'Local',
    navigation: 'Navigation',
    bookmarks: 'Add bookmarks for each file',
    bookmarksHint:
      'Creates a clickable bookmark at the start of every merged document, named after the file.',
    normalization: 'Page normalization',
    pageNumbers: 'Continuous page numbers',
    /** {total} is the page count, or "N" before files are added. */
    pageNumbersHint: 'Stamps “Page X of {total}” at the bottom centre of every page.',
    /**
     * Text stamped into the PDF: {n} = page number, {total} = page count (keep both). Written with a
     * standard PDF font, so use Latin characters only (for Arabic, use "{n} / {total}").
     */
    stamp: 'Page {n} of {total}',
    pageSize: 'Page size',
    sizeOriginal: 'Keep original page sizes',
    sizeA4: 'Standardize to A4 (210 × 297 mm)',
    sizeLetter: 'Standardize to US Letter (8.5 × 11 in)',
    output: 'Output',
    fileName: 'File name',
    /** Default output file name (without .pdf). */
    defaultName: 'merged',
    lossless: 'Lossless page copy',
    losslessHint: 'Pages are copied exactly — text stays selectable and images keep their quality.',
    run: 'Merge & Download PDF',
    resultTitle: 'Merged PDF downloaded',
    /** Status under the button. */
    addFiles: 'Add PDF files to get started.',
    addAnother: 'Add another PDF to combine, or export this one with your settings.',
    /** {pages} and {files} are the plural texts below. */
    willMerge: '{pages} from {files} will be merged.',
    pages: { one: '{count} page', other: '{count} pages' } as Plural,
    files: { one: '{count} file', other: '{count} files' } as Plural,
  },

  /** Progress steps and errors. */
  steps: {
    noPages: 'Add at least one PDF with pages to merge.',
    reading: 'Reading files…',
    /** {pages} is the plural text `settings.pages`. */
    merging: 'Merging {pages}…',
    resizing: 'Standardising page size…',
    numbering: 'Adding page numbers…',
    finishing: 'Finishing…',
  },
};

export default merge;
