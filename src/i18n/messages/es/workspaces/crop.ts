import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** es: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/crop.ts). Missing or '' keys fall back to English. */
const crop: DeepPartial<WorkspaceMessages['crop']> = {
  margins: {
    // Measurement unit
    title: '',
    // Unit
    unitLabel: '',
    // mm
    unitMm: '',
    // in
    unitIn: '',
    // pt
    unitPt: '',
    // Presets
    presets: '',
    // Auto-detect content
    autoDetect: '',
    // Detecting…
    detecting: '',
    // Trim {mm} mm from every edge
    trim: '',
    // No content found on this page to crop around.
    nothingFound: '',
    // Margins
    heading: '',
    // Linked
    linked: '',
    // Independent
    independent: '',
    // Top
    top: '',
    // Bottom
    bottom: '',
    // Left
    left: '',
    // Right
    right: '',
  },
  preview: {
    // Choose a PDF
    choose: '',
    // Reset bounds
    reset: '',
  },
  scope: {
    // Application scope
    title: '',
    pages: {
      // one: {count} page
      one: '',
      // other: {count} pages
      other: '',
    },
    // Pages to crop
    label: '',
    // Current page only (page {page})
    current: '',
    // All pages
    all: '',
    // All pages ({count})
    allCount: '',
    // Odd pages only
    odd: '',
    // Even pages only
    even: '',
    // Custom range
    custom: '',
    // Pages
    pagesField: '',
    // e.g. 1-8, 12
    placeholder: '',
    // Sets the PDF crop box — lossless and reversible
    lossless: '',
    // Hidden content is not deleted (use Redact for that)
    hiddenNote: '',
    // Apply Crop & Download
    run: '',
  },
  steps: {
    // Choose at least one page to crop.
    noPages: '',
    // Set a crop margin first — drag the edges of the box or enter values.
    noMargin: '',
    // Reading file…
    reading: '',
    cropping: {
      // one: Cropping {count} page…
      one: '',
      // other: Cropping {count} pages…
      other: '',
    },
    // cropped
    suffixCropped: '',
  },
};

export default crop;
