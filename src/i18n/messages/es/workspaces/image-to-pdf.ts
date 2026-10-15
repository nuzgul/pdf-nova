import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** es: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/image-to-pdf.ts). Missing or '' keys fall back to English. */
const imageToPdf: DeepPartial<WorkspaceMessages['image-to-pdf']> = {
  // images
  defaultName: 'imagenes',
  pages: {
    // one: {count} page
    one: '{count} página',
    // other: {count} pages
    other: '{count} páginas',
  },
  images: {
    // Images
    title: 'Imágenes',
    items: {
      // one: {count} item
      one: '{count} elemento',
      // other: {count} items
      other: '{count} elementos',
    },
    // + Add Images
    add: '+ Añadir imágenes',
    // JPG, PNG, WebP, GIF or BMP
    formats: 'JPG, PNG, WebP, GIF o BMP',
    // Order
    order: 'Orden',
    // Sort by name
    sortByName: 'Ordenar por nombre',
    // Reverse order
    reverse: 'Invertir el orden',
    // Remove all images
    removeAll: 'Quitar todas las imágenes',
    // Remove all
    removeAllTitle: 'Quitar todas',
    // Images, in page order
    listLabel: 'Imágenes, en orden de página',
    // Page {page} • {size}
    rowMeta: 'Página {page} • {size}',
    // Total size
    totalSize: 'Tamaño total',
    // {size} in this tab
    inThisTab: '{size} en esta pestaña',
  },
  empty: {
    // Choose images
    choose: 'Elegir imágenes',
    // or drop them here — they stay on your device
    hint: 'o suéltelas aquí: permanecen en su dispositivo',
  },
  preview: {
    // Page preview
    title: 'Vista previa de las páginas',
    // Each image becomes one page. Drag images in the list to reorder.
    intro: 'Cada imagen se convierte en una página. Arrastre las imágenes de la lista para reordenarlas.',
    // Page {page}: {name}
    alt: 'Página {page}: {name}',
    // Rotate page {page} clockwise
    rotate: 'Girar la página {page} en sentido horario',
    // Rotate 90°
    rotateTitle: 'Girar 90°',
    // Page {page}
    page: 'Página {page}',
    // {degrees}°
    rotation: '{degrees}°',
  },
  settings: {
    // Page Settings
    title: 'Ajustes de página',
    // Page size
    pageSize: 'Tamaño de página',
    // Fit to image size
    fit: 'Ajustar al tamaño de la imagen',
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
    // Orientation
    orientation: 'Orientación',
    // Auto
    auto: 'Automática',
    // Portrait
    portrait: 'Vertical',
    // Landscape
    landscape: 'Horizontal',
    // Image placement
    placement: 'Colocación de la imagen',
    // Fit whole image
    contain: 'Ajustar la imagen completa',
    // Fill page
    cover: 'Rellenar la página',
    // Edges that don’t fit are cropped.
    coverNote: 'Los bordes que no caben se recortan.',
    // Margin
    margin: 'Margen',
    // None
    marginNone: 'Ninguno',
    // Small
    marginSmall: 'Pequeño',
    // Large
    marginLarge: 'Grande',
    // File name
    fileName: 'Nombre del archivo',
    // JPG and PNG images are embedded without recompression. Phone photos are rotated upright automatically.
    note: 'Las imágenes JPG y PNG se incrustan sin recomprimirlas. Las fotos de teléfono se giran automáticamente para quedar derechas.',
    // Create PDF ({pages})
    run: 'Crear PDF ({pages})',
  },
  steps: {
    // Add at least one image.
    noImages: 'Añada al menos una imagen.',
    // Preparing image {n} of {total}…
    preparing: 'Preparando la imagen {n} de {total}…',
    // “{name}” could not be read. Try re-saving it as JPG or PNG.
    unreadable: 'No se ha podido leer «{name}». Pruebe a volver a guardarla como JPG o PNG.',
    // Creating PDF…
    creating: 'Creando el PDF…',
  },
  scan: {
    // Capture and review
    title: 'Captura y revisión',
    // Scan crop preview
    previewAlt: 'Vista previa del recorte del escaneo',
    // Start your camera or import a photo. Pages stay on your device.
    idle: 'Inicie la cámara o importe una foto. Las páginas permanecen en su dispositivo.',
    // Start camera
    start: 'Iniciar la cámara',
    // Stop camera
    stop: 'Detener la cámara',
    // Import photo
    importPhoto: 'Importar foto',
    // Import scan photo
    importLabel: 'Importar foto de escaneo',
    // Crop top
    cropTop: 'Recortar arriba',
    // Crop right
    cropRight: 'Recortar a la derecha',
    // Crop bottom
    cropBottom: 'Recortar abajo',
    // Crop left
    cropLeft: 'Recortar a la izquierda',
    // Contrast
    contrast: 'Contraste',
    // {label}: {value}
    labelValue: '{label}: {value}',
    // {value}%
    percent: '{value}%',
    // {value}×
    times: '{value}×',
    // Scan contrast
    contrastLabel: 'Contraste del escaneo',
    // Grayscale scan
    grayscale: 'Escaneo en escala de grises',
    // Add scanned page
    capture: 'Añadir página escaneada',
    // Manual edge crop and contrast. Perspective correction is not applied. Rotate and reorder captured pages below.
    note: 'Recorte manual de bordes y contraste. No se aplica corrección de perspectiva. Gire y reordene abajo las páginas capturadas.',
    // Camera access is unavailable. Allow camera access or import a photo below.
    cameraUnavailable:
      'El acceso a la cámara no está disponible. Permita el acceso a la cámara o importe una foto abajo.',
    // The page could not be captured. Try another image.
    captureFailed: 'No se ha podido capturar la página. Pruebe con otra imagen.',
    // This photo could not be decoded. Choose a JPG or PNG.
    photoUnreadable: 'No se ha podido decodificar esta foto. Elija un JPG o PNG.',
  },
};

export default imageToPdf;
