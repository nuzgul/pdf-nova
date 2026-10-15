import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/merge.ts). Missing or '' keys fall back to English. */
const merge: DeepPartial<WorkspaceMessages['merge']> = {
  summary: {
    // Output file
    outputFile: '',
    files: {
      // one: {count} File
      one: '',
      // other: {count} Files
      other: '',
    },
    pages: {
      // one: {count} Page
      one: '',
      // other: {count} Pages
      other: '',
    },
    // {size} input
    input: '',
  },
  sources: {
    // Source Files
    title: '',
    items: {
      // one: {count} item
      one: '',
      // other: {count} items
      other: '',
    },
    // Sort & Organize
    sortHeading: '',
    // Sort alphabetically
    sortByName: '',
    // Sort by date modified
    sortByDate: '',
    // Reverse order
    reverse: '',
    // Remove all files
    removeAll: '',
    // Files to merge, in order
    listLabel: '',
    skipped: {
      // one: {count} file can’t be merged and will be skipped.
      one: '',
      // other: {count} files can’t be merged and will be skipped.
      other: '',
    },
    // Unlock PDF
    unlockLink: '',
    // Memory footprint
    memory: '',
    // {size} in this tab
    inThisTab: '',
  },
  empty: {
    // Choose PDF files
    choose: '',
    // Reading your files…
    reading: '',
    // or drop them here — they stay on your device
    hint: '',
  },
  // Merging scans? Clean them up first with {removeBlank} or fix sideways pages with {rotate}.
  tip: '',
  // Remove Blank Pages
  tipRemoveBlank: '',
  // Rotate PDF
  tipRotate: '',
  collation: {
    // Visual Collation & Page Flow
    title: '',
    // Preview the merged order, fine-tune page ranges, rotate or leave out pages.
    intro: '',
    // Merge mode
    mode: '',
    // Sequential
    sequential: '',
    // Duplex Interleave
    duplex: '',
    // PRO
    pro: '',
    // Displaying {pages} across {documents}
    displaying: '',
    pages: {
      // one: {count} page
      one: '',
      // other: {count} pages
      other: '',
    },
    documents: {
      // one: {count} document
      one: '',
      // other: {count} documents
      other: '',
    },
    // Page {page} of {name}
    thumbnail: '',
    // Rotate page {page} of document {doc}
    rotate: '',
    // Leave out page {page} of document {doc}
    leaveOut: '',
    // Page {page}
    outputPage: '',
    // Doc {doc} • P{page}
    source: '',
    // More pages in Doc {doc}
    morePages: '',
    // Expand all
    expand: '',
    // Collapse
    collapse: '',
    // Page {end} → Page {next} (Doc {doc} → Doc {nextDoc})
    boundary: '',
    // Document {doc}: {name}
    document: '',
    pageCount: {
      // one: ({count} page)
      one: '',
      // other: ({count} pages)
      other: '',
    },
    // Range:
    range: '',
    // Reset document {doc}
    reset: '',
    // Reset range and rotation
    resetTitle: '',
    // All pages of this document are left out.
    allLeftOut: '',
  },
  settings: {
    // Assembly Settings
    title: '',
    // Local
    local: '',
    // Navigation
    navigation: '',
    // Add bookmarks for each file
    bookmarks: '',
    // Creates a clickable bookmark at the start of every merged document, named after the file.
    bookmarksHint: '',
    // Page normalization
    normalization: '',
    // Continuous page numbers
    pageNumbers: '',
    // Stamps “Page X of {total}” at the bottom centre of every page.
    pageNumbersHint: '',
    // Page {n} of {total}
    stamp: '',
    // Page size
    pageSize: '',
    // Keep original page sizes
    sizeOriginal: '',
    // Standardize to A4 (210 × 297 mm)
    sizeA4: '',
    // Standardize to US Letter (8.5 × 11 in)
    sizeLetter: '',
    // Output
    output: '',
    // File name
    fileName: '',
    // merged
    defaultName: '',
    // Lossless page copy
    lossless: '',
    // Pages are copied exactly — text stays selectable and images keep their quality.
    losslessHint: '',
    // Merge & Download PDF
    run: '',
    // Merged PDF downloaded
    resultTitle: '',
    // Add PDF files to get started.
    addFiles: '',
    // Add another PDF to combine, or export this one with your settings.
    addAnother: '',
    // {pages} from {files} will be merged.
    willMerge: '',
    pages: {
      // one: {count} page
      one: '',
      // other: {count} pages
      other: '',
    },
    files: {
      // one: {count} file
      one: '',
      // other: {count} files
      other: '',
    },
  },
  steps: {
    // Add at least one PDF with pages to merge.
    noPages: '',
    // Reading files…
    reading: '',
    // Merging {pages}…
    merging: '',
    // Standardising page size…
    resizing: '',
    // Adding page numbers…
    numbering: '',
    // Finishing…
    finishing: '',
  },
};

export default merge;
