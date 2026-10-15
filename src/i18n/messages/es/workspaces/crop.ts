import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** es: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/crop.ts). Missing or '' keys fall back to English. */
const crop: DeepPartial<WorkspaceMessages['crop']> = {
  margins: {
    // Measurement unit
    title: 'Unidad de medida',
    // Unit
    unitLabel: 'Unidad',
    // mm
    unitMm: 'mm',
    // in
    unitIn: 'pulg.',
    // pt
    unitPt: 'pt',
    // Presets
    presets: 'Ajustes preestablecidos',
    // Auto-detect content
    autoDetect: 'Detectar el contenido automáticamente',
    // Detecting…
    detecting: 'Detectando…',
    // Trim {mm} mm from every edge
    trim: 'Recortar {mm} mm de cada borde',
    // No content found on this page to crop around.
    nothingFound: 'No se ha encontrado contenido en esta página alrededor del cual recortar.',
    // Margins
    heading: 'Márgenes',
    // Linked
    linked: 'Vinculados',
    // Independent
    independent: 'Independientes',
    // Top
    top: 'Superior',
    // Bottom
    bottom: 'Inferior',
    // Left
    left: 'Izquierdo',
    // Right
    right: 'Derecho',
  },
  preview: {
    // Choose a PDF
    choose: 'Elegir un PDF',
    // Reset bounds
    reset: 'Restablecer los límites',
  },
  scope: {
    // Application scope
    title: 'Ámbito de aplicación',
    pages: {
      // one: {count} page
      one: '{count} página',
      // other: {count} pages
      other: '{count} páginas',
    },
    // Pages to crop
    label: 'Páginas que recortar',
    // Current page only (page {page})
    current: 'Solo la página actual (página {page})',
    // All pages
    all: 'Todas las páginas',
    // All pages ({count})
    allCount: 'Todas las páginas ({count})',
    // Odd pages only
    odd: 'Solo las páginas impares',
    // Even pages only
    even: 'Solo las páginas pares',
    // Custom range
    custom: 'Intervalo personalizado',
    // Pages
    pagesField: 'Páginas',
    // e.g. 1-8, 12
    placeholder: 'p. ej., 1-8, 12',
    // Sets the PDF crop box — lossless and reversible
    lossless: 'Define el cuadro de recorte del PDF: sin pérdida y reversible',
    // Hidden content is not deleted (use Redact for that)
    hiddenNote: 'El contenido oculto no se elimina (use Censurar PDF para eso)',
    // Apply Crop & Download
    run: 'Aplicar el recorte y descargar',
  },
  steps: {
    // Choose at least one page to crop.
    noPages: 'Elija al menos una página que recortar.',
    // Set a crop margin first — drag the edges of the box or enter values.
    noMargin: 'Defina primero un margen de recorte: arrastre los bordes del cuadro o introduzca valores.',
    // Reading file…
    reading: 'Leyendo el archivo…',
    cropping: {
      // one: Cropping {count} page…
      one: 'Recortando {count} página…',
      // other: Cropping {count} pages…
      other: 'Recortando {count} páginas…',
    },
    // cropped
    suffixCropped: 'recortado',
  },
};

export default crop;
