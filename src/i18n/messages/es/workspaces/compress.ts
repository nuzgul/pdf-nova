import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** es: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/compress.ts). Missing or '' keys fall back to English. */
const compress: DeepPartial<WorkspaceMessages['compress']> = {
  empty: {
    // Choose a PDF
    choose: 'Elegir un PDF',
  },
  // Compress & Download
  run: 'Comprimir y descargar',
  // Compress PDF
  runPanel: 'Comprimir PDF',
  presets: {
    // Target optimization presets
    heading: 'Ajustes preestablecidos de optimización',
    // Compression level
    label: 'Nivel de compresión',
    // Image size cap
    imageCap: 'Límite de tamaño de imagen',
    // JPEG quality
    jpegQuality: 'Calidad JPEG',
    // {value} px
    px: '{value} px',
    max: {
      // Maximum Compression
      title: 'Compresión máxima',
      // Smallest file for email and web uploads.
      body: 'El archivo más pequeño para correo electrónico y subidas web.',
      // SMALLEST
      badge: 'MÁS PEQUEÑO',
    },
    balanced: {
      // Recommended Balance
      title: 'Equilibrio recomendado',
      // Clear text and good-looking images for sharing.
      body: 'Texto nítido e imágenes de buen aspecto para compartir.',
      // RECOMMENDED
      badge: 'RECOMENDADO',
    },
    high: {
      // High Quality (Print)
      title: 'Alta calidad (impresión)',
      // Keeps images crisp for printing.
      body: 'Mantiene las imágenes nítidas para imprimir.',
      // PRINT
      badge: 'IMPRESIÓN',
    },
    custom: {
      // Custom Fine-Tuning
      title: 'Ajuste personalizado',
      // Choose image resolution and JPEG quality.
      body: 'Elija la resolución de las imágenes y la calidad JPEG.',
      // EXPERT
      badge: 'EXPERTO',
    },
  },
  images: {
    // Image optimisation
    title: 'Optimización de imágenes',
    // In browser
    local: 'En el navegador',
    // Image resolution cap
    cap: 'Límite de resolución de las imágenes',
    // 800 (smaller)
    capMin: '800 (más pequeño)',
    // 4000 (sharper)
    capMax: '4000 (más nítido)',
    // Text and vector graphics are never rasterised.
    note: 'El texto y los gráficos vectoriales nunca se rasterizan.',
  },
  cleanup: {
    // Structural clean-up
    title: 'Limpieza estructural',
    // Remove embedded thumbnails
    thumbnails: 'Quitar las miniaturas incrustadas',
    // Readers generate previews on the fly.
    thumbnailsHint: 'Los lectores generan las vistas previas al vuelo.',
    // Remove editor data
    editorData: 'Quitar los datos del editor',
    // Drops private application data (PieceInfo) left by design tools.
    editorDataHint:
      'Elimina los datos privados de aplicación (PieceInfo) que dejan las herramientas de diseño.',
    // Remove metadata
    metadata: 'Quitar los metadatos',
    // Clears author, title and dates.
    metadataHint: 'Borra el autor, el título y las fechas.',
  },
  comparison: {
    // Visual comparison
    title: 'Comparación visual',
    // Page {page}
    page: 'Página {page}',
    // Compress to compare the result with the original.
    hint: 'Comprima para comparar el resultado con el original.',
    // Original page
    originalPage: 'Página original',
    // Compressed page
    compressedPage: 'Página comprimida',
    // Original
    original: 'Original',
    // Compressed
    compressed: 'Comprimido',
    // Compare original and compressed
    slider: 'Comparar el original y el comprimido',
  },
  breakdown: {
    // Size breakdown
    title: 'Desglose del tamaño',
    // Before → after
    after: 'Antes → después',
    // Current
    current: 'Actual',
    // Analysing…
    analysing: 'Analizando…',
    // Open a PDF to see what takes up space.
    empty: 'Abra un PDF para ver qué ocupa espacio.',
    // Images
    images: 'Imágenes',
    // Fonts
    fonts: 'Fuentes',
    // Text, vectors & structure
    other: 'Texto, vectores y estructura',
    // {label} ({percent})
    row: '{label} ({percent})',
    // {images} across {pages}.
    contents: '{images} en {pages}.',
    imageCount: {
      // one: {count} image
      one: '{count} imagen',
      // other: {count} images
      other: '{count} imágenes',
    },
    pageCount: {
      // one: {count} page
      one: '{count} página',
      // other: {count} pages
      other: '{count} páginas',
    },
  },
  result: {
    // Result
    title: 'Resultado',
    // {percent} smaller
    smaller: '{percent} más pequeño',
    optimised: {
      // one: {done} of {count} image optimised.
      one: '{done} de {count} imagen optimizada.',
      // other: {done} of {count} images optimised.
      other: '{done} de {count} imágenes optimizadas.',
    },
    // This PDF is already well optimised
    notSmaller: 'Este PDF ya está bien optimizado',
    // We couldn't make it smaller with these settings, so we didn't create a new file. Try {max} or a lower resolution cap.
    notSmallerBody:
      'No hemos podido reducirlo con estos ajustes, así que no hemos creado un archivo nuevo. Pruebe {max} o un límite de resolución más bajo.',
    // Try other settings
    tryOther: 'Probar otros ajustes',
    // Size reduction
    sizeReduction: 'Reducción de tamaño',
    // Original {size}
    original: 'Original: {size}',
    // Result {size}
    resultSize: 'Resultado: {size}',
    // unchanged
    unchanged: 'sin cambios',
  },
  steps: {
    // Reading file…
    reading: 'Leyendo el archivo…',
    // Optimising images and structure…
    optimising: 'Optimizando las imágenes y la estructura…',
    // Checking result…
    checking: 'Comprobando el resultado…',
  },
};

export default compress;
