import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** es: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/pdf-to-image.ts). Missing or '' keys fall back to English. */
const pdfToImage: DeepPartial<WorkspaceMessages['pdf-to-image']> = {
  // Select all ({count})
  selectAll: 'Seleccionar todas ({count})',
  // Convert {pages} to {format}
  convert: 'Convertir {pages} a {format}',
  settings: {
    // Image settings
    title: 'Ajustes de imagen',
    // Image format
    formatLabel: 'Formato de imagen',
    // Target image format
    formatHeading: 'Formato de imagen de destino',
    png: {
      // PNG Lossless
      title: 'PNG sin pérdida',
      // Sharp text and line art
      body: 'Texto y dibujos de línea nítidos',
      // LOSSLESS
      badge: 'SIN PÉRDIDA',
    },
    jpeg: {
      // JPEG
      title: 'JPEG',
      // Smallest files for photos (quality 92%)
      body: 'Los archivos más pequeños para fotos (calidad del 92%)',
    },
    webp: {
      // WebP
      title: 'WebP',
      // Modern format, small and sharp
      body: 'Formato moderno, pequeño y nítido',
      // ECO
      badge: 'ECO',
    },
    // Resolution
    resolution: 'Resolución',
    // {dpi} DPI
    dpi: '{dpi} ppp',
    // Screen
    screen: 'Pantalla',
    // Documents
    documents: 'Documentos',
    // Print
    print: 'Impresión',
    // High detail
    highDetail: 'Alto detalle',
    // Pixel output (page {page})
    pixelOutput: 'Salida en píxeles (página {page})',
    // {width} × {height} px
    pixels: '{width} × {height} px',
    // Very large pages are capped at about 36 megapixels to stay within browser limits.
    capped:
      'Las páginas muy grandes se limitan a unos 36 megapíxeles para no superar los límites del navegador.',
    // Transparent background
    transparent: 'Fondo transparente',
    // Leave the page background transparent instead of white.
    transparentHint: 'Deja el fondo de la página transparente en lugar de blanco.',
    // Not available for JPEG.
    transparentJpeg: 'No disponible para JPEG.',
  },
  preview: {
    // Preview: Page {page}
    title: 'Vista previa: página {page}',
    // Click a page below to preview it
    hint: 'Haga clic en una página de abajo para previsualizarla',
    // Preview of page {page}
    alt: 'Vista previa de la página {page}',
    // Select pages to convert
    selectPages: 'Seleccione las páginas que convertir',
    // {selected} of {total} selected
    selectedOf: '{selected} de {total} seleccionadas',
  },
  export: {
    // Export
    title: 'Exportar',
    // Pages to export
    scopeLabel: 'Páginas que exportar',
    // Export scope
    scopeHeading: 'Ámbito de la exportación',
    // Selected pages ({count})
    selected: 'Páginas seleccionadas ({count})',
    // Selected pages
    selectedNoCount: 'Páginas seleccionadas',
    // Custom page range
    custom: 'Intervalo de páginas personalizado',
    // Pages
    rangeLabel: 'Páginas',
    // e.g. 1-3, 5
    rangePlaceholder: 'p. ej., 1-3, 5',
    // File naming
    namingLabel: 'Nombre de los archivos',
    // Tokens {tokenName} and {tokenN} — e.g. {example}
    namingHint: 'Variables {tokenName} y {tokenN}, p. ej., {example}',
    // Download as one ZIP
    zip: 'Descargar como un solo ZIP',
    // Recommended for more than one page. Otherwise each image downloads separately.
    zipHint: 'Recomendado para más de una página. De lo contrario, cada imagen se descarga por separado.',
    // Images ready
    resultTitle: 'Imágenes listas',
    // Total {size} • {images}
    total: 'Total {size} • {images}',
    images: {
      // one: {count} image
      one: '{count} imagen',
      // other: {count} images
      other: '{count} imágenes',
    },
    // Convert & Download ZIP ({count})
    runZip: 'Convertir y descargar ZIP ({count})',
    // Convert & Download {format}
    run: 'Convertir y descargar {format}',
  },
  steps: {
    // Choose at least one page to convert.
    noPages: 'Elija al menos una página que convertir.',
    // Rendering page {page} ({n} of {total})…
    rendering: 'Renderizando la página {page} ({n} de {total})…',
    // Packing ZIP…
    packing: 'Empaquetando el ZIP…',
    // Your browser could not create an image this large. Try a lower DPI.
    tooLarge: 'Su navegador no ha podido crear una imagen tan grande. Pruebe con menos ppp.',
  },
};

export default pdfToImage;
