import type { Plural } from '@/i18n/format';

/**
 * Organize PDF, Rotate PDF and Delete PDF Pages workspace (src/features/organize). The three tools share it;
 * the `rotate` panel only appears in Rotate PDF and the `deletePages` panel only in Delete PDF Pages.
 */
const organize = {
  /** Shown before a PDF is open. */
  choose: 'Choose a PDF',

  /** Header card: file name, then a line made of three parts joined with " • ". */
  header: {
    /** {pages} / {files} are the texts below, {size} a formatted size such as "4.2 MB". */
    summary: '{pages} • {files} • {size}',
    pages: { one: '{count} page in output', other: '{count} pages in output' } as Plural,
    files: { one: '{count} source file', other: '{count} source files' } as Plural,
    startOver: 'Start over',
    save: 'Save PDF',
  },

  /** Toolbar above the pages. */
  toolbar: {
    label: 'Page actions',
    /** {count} is the number of pages. */
    selectAll: 'Select all ({count})',
    clear: 'Clear',
    invert: 'Invert',
    /** aria-label when some pages are selected / when none is (then every page is affected). */
    rotateLeftSelected: 'Rotate selected pages left',
    rotateLeftAll: 'Rotate all pages left',
    rotateRightSelected: 'Rotate selected pages right',
    rotateRightAll: 'Rotate all pages right',
    /** Tooltips of the icon buttons. */
    rotateLeftTitle: 'Rotate left',
    rotateRightTitle: 'Rotate right',
    duplicate: 'Duplicate selected pages',
    duplicateTitle: 'Duplicate',
    /** {count} is the number of selected pages. */
    delete: 'Delete ({count})',
    extractSelected: 'Extract selected',
    insert: 'Insert PDF',
    density: 'Density:',
    /** Accessible name of the thumbnail size buttons. */
    thumbnailSize: 'Thumbnail size',
    large: 'Large',
    medium: 'Medium',
    small: 'Small',
  },

  /** Page grid. */
  grid: {
    hint: 'Drag the handle on a page to reorder it (or focus it and use the arrow keys). Shift-click to select a range.',
    /** aria-label of the list. */
    listLabel: 'Pages in output order',
    /** {n} is the position of the page in the output. */
    select: 'Select page {n}',
    /** Label next to the checkbox. {n} is a two-digit position, e.g. "P. 03". */
    position: 'P. {n}',
    move: 'Move page {n}. Use arrow keys to reorder.',
    /** Accessible name of a thumbnail. {n} is the position in the output, {source} the page in the source file. */
    thumbnail: 'Page {n} (source page {source})',
    rotateLeft: 'Rotate page {n} left',
    rotateRight: 'Rotate page {n} right',
    delete: 'Delete page {n}',
    /** Caption under a thumbnail: parts joined with " • " — file name (when several files are open), source page, rotation. */
    sourcePage: 'p. {page}',
    rotation: '{degrees}°',
    appendLabel: 'Append pages',
    appendHint: 'Add another PDF',
  },

  /** Rotate PDF only. */
  rotate: {
    title: 'Rotate',
    /** {count} selected pages. */
    appliesSelected: {
      one: 'Applies to {count} selected page.',
      other: 'Applies to {count} selected pages.',
    } as Plural,
    appliesAll: 'Applies to all pages.',
    left: 'Left',
    half: '180°',
    right: 'Right',
  },

  /** Delete PDF Pages only. */
  deletePages: {
    title: 'Delete pages',
    label: 'Pages to delete',
    /** Keep the typed example. */
    placeholder: 'e.g. 2, 5-7',
    hint: 'Uses the page numbers of the original file.',
    run: 'Delete these pages',
  },

  /** Right column. */
  settings: {
    title: 'Assembly Settings',
    /** Badge. */
    selected: { one: '{count} selected', other: '{count} selected' } as Plural,
    /** {list} is a page list such as "1-3, 5". */
    pages: 'Pages: {list}',
    toFirst: 'To first',
    toLast: 'To last',
    reverseSelected: 'Reverse selected',
    reverseAll: 'Reverse all',
    pageSize: 'Page size',
    pageStandard: 'Page standard',
    sizeOriginal: 'Keep original sizes',
    sizeA4: 'ISO A4 (210 × 297 mm)',
    sizeLetter: 'US Letter (8.5 × 11 in)',
    export: 'Export',
    removeMetadata: 'Remove metadata',
    removeMetadataHint: 'Clear author, title, software and dates from the saved file.',
    sourceFiles: 'Source files',
    removeSource: 'Remove',
    /** Main button: {count} pages. */
    save: { one: 'Save {count} page as PDF', other: 'Save {count} pages as PDF' } as Plural,
  },

  /** Progress steps, file names and errors. */
  steps: {
    noPages: 'There are no pages to save.',
    reading: 'Reading files…',
    assembling: { one: 'Assembling {count} page…', other: 'Assembling {count} pages…' } as Plural,
    resizing: 'Standardising page size…',
    removingMetadata: 'Removing metadata…',
    /** Under the file in the result card. */
    pages: { one: '{count} page', other: '{count} pages' } as Plural,
    /** Added to the file name: "report_organized.pdf". Letters without spaces. */
    suffixExtract: 'extract',
    suffixRotated: 'rotated',
    suffixEdited: 'edited',
    suffixOrganized: 'organized',
    /** File name used when no file is open. */
    defaultName: 'document',
  },
};

export default organize;
