import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/resize.ts). Missing or '' keys fall back to English. */
const resize: DeepPartial<WorkspaceMessages['resize']> = {
  size: {
    // Target page size
    title: 'Ziel-Seitenformat',
    // Page size
    label: 'Seitenformat',
    // A4 (210 × 297 mm)
    a4: 'A4 (210 × 297 mm)',
    // US Letter (8.5 × 11 in)
    letter: 'US Letter (8,5 × 11 Zoll)',
    // US Legal (8.5 × 14 in)
    legal: 'US Legal (8,5 × 14 Zoll)',
    // A3 (297 × 420 mm)
    a3: 'A3 (297 × 420 mm)',
    // A5 (148 × 210 mm)
    a5: 'A5 (148 × 210 mm)',
    // Tabloid (11 × 17 in)
    tabloid: 'Tabloid (11 × 17 Zoll)',
    // Orientation
    orientation: 'Ausrichtung',
    // Match page
    auto: 'Wie Seite',
    // Portrait
    portrait: 'Hochformat',
    // Landscape
    landscape: 'Querformat',
  },
  preview: {
    // Choose a PDF
    choose: 'PDF auswählen',
    // Now {width} × {height} mm
    now: 'Aktuell {width} × {height} mm',
  },
  export: {
    // Export
    title: 'Export',
    // Each page is scaled proportionally and centred on the new size. Text stays sharp and selectable.
    note: 'Jede Seite wird proportional skaliert und auf dem neuen Format zentriert. Der Text bleibt scharf und markierbar.',
    // Resize & Download
    run: 'Größe ändern & herunterladen',
  },
  steps: {
    // Reading file…
    reading: 'Datei wird gelesen …',
    // Resizing pages…
    resizing: 'Seiten werden angepasst …',
  },
};

export default resize;
