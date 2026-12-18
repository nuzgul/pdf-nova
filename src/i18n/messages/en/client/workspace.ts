import type { Plural } from '@/i18n/format';

/** Shared tool-workspace building blocks: file pickers, file rows, result card, notices, page previews. */
const workspace = {
  /** Placeholder shown while a tool workspace loads. */
  skeleton: {
    /** aria-label of the placeholder. */
    loading: 'Loading tool',
  },

  /** File picker and drop target. */
  /** Shown instead of the tool while an admin has switched it off (any admin note follows below it). */
  maintenance: {
    title: 'Under maintenance — we’ll be back soon with cooler features',
  },

  addFiles: {
    /** Large (empty-state) variant: button label. */
    chooseFiles: 'Choose files',
    chooseFile: 'Choose a file',
    /** Large variant: hint under the button. {max} is the per-file limit in MB. */
    dropFilesHint: 'or drop files here — up to {max} MB each',
    dropFileHint: 'or drop a file here — up to {max} MB each',
    /** Compact variant (sidebar): button label and hint. */
    addFromComputer: '+ Add Files from Computer',
    dropDirectlyHint: 'or drop files directly here',
  },

  /** Progress notice while a tool runs. */
  processing: {
    /** Where the work happens: local tools / cloud tools. */
    onDevice: 'On this device',
    onServer: 'On our server',
    cancel: 'Cancel',
  },

  /** Error notice. */
  error: {
    /** aria-label of the close button. */
    dismiss: 'Dismiss',
    /** Link to the Help & Support page under an error message. */
    getHelp: 'Get help',
  },

  /** Result card shown when a tool has produced its output. */
  result: {
    title: 'Your file is ready',
    download: 'Download',
    /** aria-label of a download button. {name} is the output file name. */
    downloadFile: 'Download {name}',
    /** Size comparison suffix. {percent} is a whole number. */
    smaller: '({percent}% smaller)',
    /** Link to the Files page, for one output / several outputs. */
    useFileElsewhere: 'Use this file in another tool',
    useFilesElsewhere: 'Use these files in another tool',
    checksumLabel: 'SHA-256 checksum',
    /** Tooltip of the button that copies the checksum. */
    copyChecksum: 'Copy full checksum',
    /** Feedback after copying. */
    copied: 'Copied',
    /** Line under the checksum for local tools. */
    checksumNote: 'Created on this device. Your files were not uploaded.',
    startOver: 'Start over',
  },

  /** Row of a source file in a tool's file list. */
  fileRow: {
    /** Secondary line while reading. {size} is a formatted size such as "1.2 MB". */
    reading: 'Reading… • {size}',
    encrypted: 'Password-protected — unlock it first',
    invalid: 'Not a readable PDF',
    /** Page count before the size; the size is appended in code after a bullet. */
    pages: { one: '{count} Page', other: '{count} Pages' } as Plural,
    /** aria-label of the drag handle. {name} is the file name, {position} its 1-based position. */
    reorder: 'Reorder {name} (position {position}). Use arrow keys to move.',
    /** aria-label of the remove button. {name} is the file name. */
    removeLabel: 'Remove {name}',
    remove: 'Remove File',
  },

  /** Current-document chip at the top of a tool. */
  sourceFile: {
    pages: { one: '{count} Page', other: '{count} Pages' } as Plural,
    /** aria-label of the close button. {name} is the file name. */
    closeLabel: 'Close Document: {name}',
    close: 'Close Document',
    /** Messages for files that cannot be processed. */
    encrypted: 'This PDF is password-protected. Unlock it first, then open it here.',
    invalid: 'This file could not be read as a PDF. It may be damaged.',
  },

  /** Grid of page thumbnails. */
  pageGrid: {
    /** Accessible name of a thumbnail. {number} is the page number. */
    page: 'Page {number}',
    /** Short page label under a thumbnail. {number} is the page number. */
    pageShort: 'p. {number}',
    /** Caption of a page that is left out of the output. */
    excluded: 'Excluded',
  },

  pageThumbnail: {
    previewUnavailable: 'Preview unavailable',
  },

  /** Large page preview with a pager. */
  stampPreview: {
    /** aria-label of the page image. {number} is the page number. */
    previewOf: 'Preview of page {number}',
    previousPage: 'Previous page',
    nextPage: 'Next page',
    /** Pager text. {page} is the current page, {total} the page count. */
    pageOf: 'Page {page} of {total}',
  },

  /** Messages of the processing hook. */
  task: {
    /** First step message of every job. */
    preparing: 'Preparing…',
    /** Shown when an unexpected error occurs. */
    genericError: 'Something went wrong while processing your file. Please try again.',
  },

  /** Rejections when adding files. */
  files: {
    onlyPdf: 'Only PDF files can be added here.',
    onlyPdfOrImage: 'Only PDF files and images (JPG, PNG, WebP) can be added here.',
    imageUnreadable: 'That image could not be read. Try a JPG or PNG.',
    onlyImages: 'Only JPG, PNG, WebP, GIF and BMP images can be added here.',
    /** {max} is the limit in MB. */
    tooLarge: "Files over {max} MB can't be processed in the browser.",
  },
};

export default workspace;
