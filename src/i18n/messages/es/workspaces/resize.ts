import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** es: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/resize.ts). Missing or '' keys fall back to English. */
const resize: DeepPartial<WorkspaceMessages['resize']> = {
  size: {
    // Target page size
    title: 'Tamaño de página de destino',
    // Page size
    label: 'Tamaño de página',
    // A4 (210 × 297 mm)
    a4: 'A4 (210 × 297 mm)',
    // US Letter (8.5 × 11 in)
    letter: 'Carta de EE. UU. (8,5 × 11 pulg.)',
    // US Legal (8.5 × 14 in)
    legal: 'Legal de EE. UU. (8,5 × 14 pulg.)',
    // A3 (297 × 420 mm)
    a3: 'A3 (297 × 420 mm)',
    // A5 (148 × 210 mm)
    a5: 'A5 (148 × 210 mm)',
    // Tabloid (11 × 17 in)
    tabloid: 'Tabloide (11 × 17 pulg.)',
    // Orientation
    orientation: 'Orientación',
    // Match page
    auto: 'Igual que la página',
    // Portrait
    portrait: 'Vertical',
    // Landscape
    landscape: 'Horizontal',
  },
  preview: {
    // Choose a PDF
    choose: 'Elegir un PDF',
    // Now {width} × {height} mm
    now: 'Ahora {width} × {height} mm',
  },
  export: {
    // Export
    title: 'Exportar',
    // Each page is scaled proportionally and centred on the new size. Text stays sharp and selectable.
    note: 'Cada página se escala proporcionalmente y se centra en el nuevo tamaño. El texto sigue nítido y seleccionable.',
    // Resize & Download
    run: 'Cambiar tamaño y descargar',
  },
  steps: {
    // Reading file…
    reading: 'Leyendo el archivo…',
    // Resizing pages…
    resizing: 'Cambiando el tamaño de las páginas…',
  },
};

export default resize;
