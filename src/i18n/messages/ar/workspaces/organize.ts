import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/organize.ts). Missing or '' keys fall back to English. */
const organize: DeepPartial<WorkspaceMessages['organize']> = {
  // Choose a PDF
  choose: '',
  header: {
    // {pages} • {files} • {size}
    summary: '',
    pages: {
      // zero: {count} pages in output
      zero: '',
      // one: {count} page in output
      one: '',
      // two: {count} pages in output
      two: '',
      // few: {count} pages in output
      few: '',
      // many: {count} pages in output
      many: '',
      // other: {count} pages in output
      other: '',
    },
    files: {
      // zero: {count} source files
      zero: '',
      // one: {count} source file
      one: '',
      // two: {count} source files
      two: '',
      // few: {count} source files
      few: '',
      // many: {count} source files
      many: '',
      // other: {count} source files
      other: '',
    },
    // Start over
    startOver: '',
    // Save PDF
    save: '',
  },
  toolbar: {
    // Page actions
    label: '',
    // Select all ({count})
    selectAll: '',
    // Clear
    clear: '',
    // Invert
    invert: '',
    // Rotate selected pages left
    rotateLeftSelected: '',
    // Rotate all pages left
    rotateLeftAll: '',
    // Rotate selected pages right
    rotateRightSelected: '',
    // Rotate all pages right
    rotateRightAll: '',
    // Rotate left
    rotateLeftTitle: '',
    // Rotate right
    rotateRightTitle: '',
    // Duplicate selected pages
    duplicate: '',
    // Duplicate
    duplicateTitle: '',
    // Delete ({count})
    delete: '',
    // Extract selected
    extractSelected: '',
    // Insert PDF
    insert: '',
    // Density:
    density: '',
    // Thumbnail size
    thumbnailSize: '',
    // Large
    large: '',
    // Medium
    medium: '',
    // Small
    small: '',
  },
  grid: {
    // Drag the handle on a page to reorder it (or focus it and use the arrow keys). Shift-click to select a range.
    hint: '',
    // Pages in output order
    listLabel: '',
    // Select page {n}
    select: '',
    // P. {n}
    position: '',
    // Move page {n}. Use arrow keys to reorder.
    move: '',
    // Page {n} (source page {source})
    thumbnail: '',
    // Rotate page {n} left
    rotateLeft: '',
    // Rotate page {n} right
    rotateRight: '',
    // Delete page {n}
    delete: '',
    // p. {page}
    sourcePage: '',
    // {degrees}°
    rotation: '',
    // Append pages
    appendLabel: '',
    // Add another PDF
    appendHint: '',
  },
  rotate: {
    // Rotate
    title: '',
    appliesSelected: {
      // zero: Applies to {count} selected pages.
      zero: '',
      // one: Applies to {count} selected page.
      one: '',
      // two: Applies to {count} selected pages.
      two: '',
      // few: Applies to {count} selected pages.
      few: '',
      // many: Applies to {count} selected pages.
      many: '',
      // other: Applies to {count} selected pages.
      other: '',
    },
    // Applies to all pages.
    appliesAll: '',
    // Left
    left: '',
    // 180°
    half: '',
    // Right
    right: '',
  },
  deletePages: {
    // Delete pages
    title: '',
    // Pages to delete
    label: '',
    // e.g. 2, 5-7
    placeholder: '',
    // Uses the page numbers of the original file.
    hint: '',
    // Delete these pages
    run: '',
  },
  settings: {
    // Assembly Settings
    title: '',
    selected: {
      // zero: {count} selected
      zero: '',
      // one: {count} selected
      one: '',
      // two: {count} selected
      two: '',
      // few: {count} selected
      few: '',
      // many: {count} selected
      many: '',
      // other: {count} selected
      other: '',
    },
    // Pages: {list}
    pages: '',
    // To first
    toFirst: '',
    // To last
    toLast: '',
    // Reverse selected
    reverseSelected: '',
    // Reverse all
    reverseAll: '',
    // Page size
    pageSize: '',
    // Page standard
    pageStandard: '',
    // Keep original sizes
    sizeOriginal: '',
    // ISO A4 (210 × 297 mm)
    sizeA4: '',
    // US Letter (8.5 × 11 in)
    sizeLetter: '',
    // Export
    export: '',
    // Remove metadata
    removeMetadata: '',
    // Clear author, title, software and dates from the saved file.
    removeMetadataHint: '',
    // Source files
    sourceFiles: '',
    // Remove
    removeSource: '',
    save: {
      // zero: Save {count} pages as PDF
      zero: '',
      // one: Save {count} page as PDF
      one: '',
      // two: Save {count} pages as PDF
      two: '',
      // few: Save {count} pages as PDF
      few: '',
      // many: Save {count} pages as PDF
      many: '',
      // other: Save {count} pages as PDF
      other: '',
    },
  },
  steps: {
    // There are no pages to save.
    noPages: '',
    // Reading files…
    reading: '',
    assembling: {
      // zero: Assembling {count} pages…
      zero: '',
      // one: Assembling {count} page…
      one: '',
      // two: Assembling {count} pages…
      two: '',
      // few: Assembling {count} pages…
      few: '',
      // many: Assembling {count} pages…
      many: '',
      // other: Assembling {count} pages…
      other: '',
    },
    // Standardising page size…
    resizing: '',
    // Removing metadata…
    removingMetadata: '',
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
    // extract
    suffixExtract: '',
    // rotated
    suffixRotated: '',
    // edited
    suffixEdited: '',
    // organized
    suffixOrganized: '',
    // document
    defaultName: '',
  },
};

export default organize;
