import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/resize.ts). Missing or '' keys fall back to English. */
const resize: DeepPartial<WorkspaceMessages['resize']> = {
  size: {
    // Target page size
    title: '',
    // Page size
    label: '',
    // A4 (210 × 297 mm)
    a4: '',
    // US Letter (8.5 × 11 in)
    letter: '',
    // US Legal (8.5 × 14 in)
    legal: '',
    // A3 (297 × 420 mm)
    a3: '',
    // A5 (148 × 210 mm)
    a5: '',
    // Tabloid (11 × 17 in)
    tabloid: '',
    // Orientation
    orientation: '',
    // Match page
    auto: '',
    // Portrait
    portrait: '',
    // Landscape
    landscape: '',
  },
  preview: {
    // Choose a PDF
    choose: '',
    // Now {width} × {height} mm
    now: '',
  },
  export: {
    // Export
    title: '',
    // Each page is scaled proportionally and centred on the new size. Text stays sharp and selectable.
    note: '',
    // Resize & Download
    run: '',
  },
  steps: {
    // Reading file…
    reading: '',
    // Resizing pages…
    resizing: '',
  },
};

export default resize;
