import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../../en';

/** es: translate every '' — the English is in the comment above it (translator notes in ../en/client/workspace.ts). Missing or '' keys fall back to English. */
const workspace: DeepPartial<Messages['client']['workspace']> = {
  skeleton: {
    // Loading tool
    loading: '',
  },
  addFiles: {
    // Choose files
    chooseFiles: '',
    // Choose a file
    chooseFile: '',
    // or drop files here — up to {max} MB each
    dropFilesHint: '',
    // or drop a file here — up to {max} MB each
    dropFileHint: '',
    // + Add Files from Computer
    addFromComputer: '',
    // or drop files directly here
    dropDirectlyHint: '',
  },
  processing: {
    // On this device
    onDevice: '',
    // On our server
    onServer: '',
    // Cancel
    cancel: '',
  },
  error: {
    // Dismiss
    dismiss: '',
  },
  result: {
    // Your file is ready
    title: '',
    // Download
    download: '',
    // Download {name}
    downloadFile: '',
    // ({percent}% smaller)
    smaller: '',
    // Use this file in another tool
    useFileElsewhere: '',
    // Use these files in another tool
    useFilesElsewhere: '',
    // SHA-256 checksum
    checksumLabel: '',
    // Copy full checksum
    copyChecksum: '',
    // Copied
    copied: '',
    // Created on this device. Your files were not uploaded.
    checksumNote: '',
    // Start over
    startOver: '',
  },
  fileRow: {
    // Reading… • {size}
    reading: '',
    // Password-protected — unlock it first
    encrypted: '',
    // Not a readable PDF
    invalid: '',
    // {count} Page
    pageOne: '',
    // {count} Pages
    pageMany: '',
    // Reorder {name} (position {position}). Use arrow keys to move.
    reorder: '',
    // Remove {name}
    removeLabel: '',
    // Remove File
    remove: '',
  },
  sourceFile: {
    // {count} Page
    pageOne: '',
    // {count} Pages
    pageMany: '',
    // Close Document: {name}
    closeLabel: '',
    // Close Document
    close: '',
    // This PDF is password-protected. Unlock it first, then open it here.
    encrypted: '',
    // This file could not be read as a PDF. It may be damaged.
    invalid: '',
  },
  pageGrid: {
    // Page {number}
    page: '',
    // p. {number}
    pageShort: '',
    // Excluded
    excluded: '',
  },
  pageThumbnail: {
    // Preview unavailable
    previewUnavailable: '',
  },
  stampPreview: {
    // Preview of page {number}
    previewOf: '',
    // Previous page
    previousPage: '',
    // Next page
    nextPage: '',
    // Page {page} of {total}
    pageOf: '',
  },
  task: {
    // Preparing…
    preparing: '',
    // Something went wrong while processing your file. Please try again.
    genericError: '',
  },
  files: {
    // Only PDF files can be added here.
    onlyPdf: '',
    // Only JPG, PNG, WebP, GIF and BMP images can be added here.
    onlyImages: '',
    // Files over {max} MB can't be processed in the browser.
    tooLarge: '',
  },
};

export default workspace;
