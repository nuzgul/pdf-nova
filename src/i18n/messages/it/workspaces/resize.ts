import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** it: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/resize.ts). Missing or '' keys fall back to English. */
const resize: DeepPartial<WorkspaceMessages['resize']> = {
  size: {
    // Target page size
    title: 'Formato pagina di destinazione',
    // Page size
    label: 'Formato pagina',
    // A4 (210 × 297 mm)
    a4: 'A4 (210 × 297 mm)',
    // US Letter (8.5 × 11 in)
    letter: 'US Letter (8,5 × 11 in)',
    // US Legal (8.5 × 14 in)
    legal: 'US Legal (8,5 × 14 in)',
    // A3 (297 × 420 mm)
    a3: 'A3 (297 × 420 mm)',
    // A5 (148 × 210 mm)
    a5: 'A5 (148 × 210 mm)',
    // Tabloid (11 × 17 in)
    tabloid: 'Tabloid (11 × 17 in)',
    // Orientation
    orientation: 'Orientamento',
    // Match page
    auto: 'Come la pagina',
    // Portrait
    portrait: 'Verticale',
    // Landscape
    landscape: 'Orizzontale',
  },
  preview: {
    // Choose a PDF
    choose: 'Scegli un PDF',
    // Now {width} × {height} mm
    now: 'Attuale: {width} × {height} mm',
  },
  export: {
    // Export
    title: 'Esportazione',
    // Each page is scaled proportionally and centred on the new size. Text stays sharp and selectable.
    note: 'Ogni pagina viene scalata proporzionalmente e centrata sul nuovo formato. Il testo resta nitido e selezionabile.',
    // Resize & Download
    run: 'Ridimensiona e scarica',
  },
  steps: {
    // Reading file…
    reading: 'Lettura del file in corso…',
    // Resizing pages…
    resizing: 'Ridimensionamento delle pagine in corso…',
  },
};

export default resize;
