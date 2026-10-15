import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** es: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/watermark.ts). Missing or '' keys fall back to English. */
const watermark: DeepPartial<WorkspaceMessages['watermark']> = {
  empty: {
    // Choose a PDF
    choose: 'Elegir un PDF',
  },
  mark: {
    // Mark configuration
    title: 'Configuración de la marca',
    // Watermark type
    type: 'Tipo de marca de agua',
    // Text
    text: 'Texto',
    // Image
    image: 'Imagen',
  },
  text: {
    // Watermark text
    label: 'Texto de la marca de agua',
    // Tokens: {n} (page number), {date}
    hint: 'Variables: {n} (número de página), {date}',
    // Ink colour
    ink: 'Color de la tinta',
    // Indigo
    indigo: 'Índigo',
    // Red
    red: 'Rojo',
    // Graphite
    graphite: 'Grafito',
    // Green
    green: 'Verde',
  },
  presets: {
    // CONFIDENTIAL
    confidential: 'CONFIDENCIAL',
    // DRAFT
    draft: 'BORRADOR',
    // DO NOT COPY
    doNotCopy: 'NO COPIAR',
    // APPROVED
    approved: 'APROBADO',
    // SAMPLE
    sample: 'MUESTRA',
  },
  logo: {
    // Watermark image
    label: 'Imagen de la marca de agua',
    // Chosen watermark image
    alt: 'Imagen de marca de agua elegida',
    // Remove watermark image
    remove: 'Quitar la imagen de la marca de agua',
    // Choose another image
    chooseAnother: 'Elegir otra imagen',
    // Choose image (PNG or JPG)
    choose: 'Elegir una imagen (PNG o JPG)',
    // Watermark image file
    file: 'Archivo de imagen de la marca de agua',
    // This image could not be read. Use a PNG or JPG file.
    error: 'No se ha podido leer esta imagen. Use un archivo PNG o JPG.',
    // PNG transparency is kept. The picture is embedded in the PDF; it is not uploaded anywhere.
    note: 'Se conserva la transparencia de los PNG. La imagen se incrusta en el PDF; no se sube a ningún sitio.',
  },
  settings: {
    // Transparency
    transparency: 'Transparencia',
    // Size
    size: 'Tamaño',
    // {value} pt
    points: '{value} pt',
    // {percent} of page width
    ofPageWidth: '{percent} del ancho de la página',
    // Image size
    imageSize: 'Tamaño de la imagen',
    // Angle
    angle: 'Ángulo',
    // {label} ({angle}°)
    anglePreset: '{label} ({angle}°)',
    // Horizontal
    horizontal: 'Horizontal',
    // Diagonal
    diagonal: 'Diagonal',
    // Subtle
    subtle: 'Sutil',
  },
  layout: {
    // Layout
    title: 'Disposición',
    // Full repeat
    tile: 'Repetición completa',
    // Center
    center: 'Centrada',
    // Footer band
    footer: 'Banda de pie de página',
    // Top left
    topLeft: 'Arriba a la izquierda',
    // Top right
    topRight: 'Arriba a la derecha',
    // Bottom left
    bottomLeft: 'Abajo a la izquierda',
    // Bottom right
    bottomRight: 'Abajo a la derecha',
  },
  scope: {
    // Application scope
    title: 'Ámbito de aplicación',
    // Pages
    label: 'Páginas',
    // All pages
    all: 'Todas las páginas',
    // All pages ({count})
    allWithCount: 'Todas las páginas ({count})',
    // Same watermark on every page
    allBody: 'La misma marca de agua en todas las páginas',
    // First page only
    first: 'Solo la primera página',
    // Cover page
    firstBody: 'Portada',
    // Custom pages
    custom: 'Páginas personalizadas',
    // e.g. 2-17
    customBody: 'p. ej., 2-17',
    // Pages
    pages: 'Páginas',
    // e.g. 1-5, 8
    pagesPlaceholder: 'p. ej., 1-5, 8',
  },
  export: {
    // Export
    title: 'Exportar',
    // The watermark is drawn into each page's content, so it prints and appears in every PDF reader.
    note: 'La marca de agua se dibuja en el contenido de cada página, por lo que se imprime y aparece en cualquier lector de PDF.',
    // A picture is stored once in the file and reused on every page.
    noteImage: 'La imagen se almacena una sola vez en el archivo y se reutiliza en todas las páginas.',
    // Add Watermark & Download
    run: 'Añadir marca de agua y descargar',
  },
  steps: {
    // Enter the watermark text.
    needsText: 'Introduzca el texto de la marca de agua.',
    // Choose the watermark image.
    needsImage: 'Elija la imagen de la marca de agua.',
    // Reading file…
    reading: 'Leyendo el archivo…',
    // Stamping {pages}…
    stamping: 'Estampando {pages}…',
    pages: {
      // one: {count} page
      one: '{count} página',
      // other: {count} pages
      other: '{count} páginas',
    },
  },
};

export default watermark;
