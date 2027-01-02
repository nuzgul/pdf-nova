import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/resize.ts). Missing or '' keys fall back to English. */
const resize: DeepPartial<WorkspaceMessages['resize']> = {
  size: {
    // Target page size
    title: 'Format de page cible',
    // Page size
    label: 'Format de page',
    // A4 (210 × 297 mm)
    a4: 'A4 (210 × 297 mm)',
    // US Letter (8.5 × 11 in)
    letter: 'Lettre US (8,5 × 11 po)',
    // US Legal (8.5 × 14 in)
    legal: 'Légal US (8,5 × 14 po)',
    // A3 (297 × 420 mm)
    a3: 'A3 (297 × 420 mm)',
    // A5 (148 × 210 mm)
    a5: 'A5 (148 × 210 mm)',
    // Tabloid (11 × 17 in)
    tabloid: 'Tabloïd (11 × 17 po)',
    // Orientation
    orientation: 'Orientation',
    // Match page
    auto: 'Selon la page',
    // Portrait
    portrait: 'Portrait',
    // Landscape
    landscape: 'Paysage',
  },
  preview: {
    // Choose a PDF
    choose: 'Choisir un PDF',
    // Now {width} × {height} mm
    now: 'Actuellement {width} × {height} mm',
  },
  export: {
    // Export
    title: 'Export',
    // Each page is scaled proportionally and centred on the new size. Text stays sharp and selectable.
    note: 'Chaque page est mise à l’échelle proportionnellement et centrée sur le nouveau format. Le texte reste net et sélectionnable.',
    // Resize & Download
    run: 'Redimensionner et télécharger',
  },
  steps: {
    // Reading file…
    reading: 'Lecture du fichier…',
    // Resizing pages…
    resizing: 'Redimensionnement des pages…',
  },
};

export default resize;
