import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** es: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/extract-images.ts). Missing or '' keys fall back to English. */
const extractImages: DeepPartial<WorkspaceMessages['extract-images']> = {
  // Extract images
  run: 'Extraer imágenes',
  settings: {
    // Extraction settings
    title: 'Ajustes de extracción',
    // Pages to read
    pagesLabel: 'Páginas que leer',
    // Hide pictures smaller than
    minSize: 'Ocultar las imágenes menores de',
    // px
    minSizeUnit: 'px',
    // Applies to the shorter side. Icons and bullets are often tiny pictures.
    minSizeHint: 'Se aplica al lado más corto. Los iconos y las viñetas suelen ser imágenes diminutas.',
    // JPEG pictures are saved exactly as they are stored in the PDF — no re-encoding, no quality loss. Everything else (scans, graphics, CMYK, indexed colours, masked pictures) is decoded and saved as PNG; transparency is kept. Pictures drawn inline in a page's content, and vector graphics, are not extracted.
    info: 'Las imágenes JPEG se guardan exactamente como están almacenadas en el PDF: sin recodificar y sin pérdida de calidad. Todo lo demás (escaneos, gráficos, CMYK, colores indexados, imágenes con máscara) se decodifica y se guarda como PNG; se conserva la transparencia. Las imágenes dibujadas en línea en el contenido de una página y los gráficos vectoriales no se extraen.',
  },
  // Choose the pages and select {run}. Every picture stored in the PDF is listed here to preview and download.
  intro:
    'Elija las páginas y seleccione {run}. Aquí se enumeran todas las imágenes almacenadas en el PDF para previsualizarlas y descargarlas.',
  found: {
    // Images found
    title: 'Imágenes encontradas',
    images: {
      // one: {count} image
      one: '{count} imagen',
      // other: {count} images
      other: '{count} imágenes',
    },
    withHidden: {
      // one: {images} ({count} smaller than {min} px hidden)
      one: '{images} ({count} menor de {min} px oculta)',
      // other: {images} ({count} smaller than {min} px hidden)
      other: '{images} ({count} menores de {min} px ocultas)',
    },
    // The pictures of this PDF could not be copied as they are stored (the file is encrypted without an open password, or its structure is unusual). They were decoded and saved as PNG instead, so JPEGs are no longer byte for byte the originals.
    reencoded:
      'No se han podido copiar las imágenes de este PDF tal como están almacenadas (el archivo está cifrado sin contraseña de apertura, o su estructura es poco habitual). Se han decodificado y guardado como PNG, por lo que los JPEG ya no son copias idénticas byte a byte de los originales.',
    // Reading stopped early to stay within your browser's memory. Run it again for the remaining pages with a custom page range.
    truncated:
      'La lectura se ha detenido antes de tiempo para no superar la memoria de su navegador. Vuelva a ejecutarla para las páginas restantes con un intervalo de páginas personalizado.',
    skipped: {
      // one: {count} picture could not be extracted:
      one: 'No se ha podido extraer {count} imagen:',
      // other: {count} pictures could not be extracted:
      other: 'No se han podido extraer {count} imágenes:',
    },
    // {width} × {height} px, {pages}: {reason}
    skippedSized: '{width} × {height} px, {pages}: {reason}',
    // {pages}: {reason}
    skippedUnsized: '{pages}: {reason}',
    pages: {
      // one: {count} page {list}
      one: '{count} página ({list})',
      // other: {count} pages {list}
      other: '{count} páginas ({list})',
    },
    // No pictures were found on these pages. Pages made only of text and vector graphics contain none; a scanned page holds one picture of the whole page.
    none: 'No se ha encontrado ninguna imagen en estas páginas. Las páginas formadas solo por texto y gráficos vectoriales no contienen ninguna; una página escaneada contiene una imagen de toda la página.',
    // Every picture found is smaller than {min} px. Lower the size limit to see them.
    allSmall:
      'Todas las imágenes encontradas son menores de {min} px. Reduzca el límite de tamaño para verlas.',
    // Select all
    selectAll: 'Seleccionar todo',
    // Select none
    selectNone: 'No seleccionar nada',
    // Download image
    downloadOne: 'Descargar la imagen',
    downloadMany: {
      // one: Download {count} image (ZIP)
      one: 'Descargar {count} imagen (ZIP)',
      // other: Download {count} images (ZIP)
      other: 'Descargar {count} imágenes (ZIP)',
    },
    // Show more ({count} left)
    showMore: 'Mostrar más (quedan {count})',
  },
  card: {
    // Image {number}, {width} by {height} pixels
    alt: 'Imagen {number}, {width} por {height} píxeles',
    // Select image {number}
    select: 'Seleccionar la imagen {number}',
    // Image {number}
    title: 'Imagen {number}',
    // {width} × {height} px • {size}
    size: '{width} × {height} px • {size}',
    pages: {
      // one: {count} Page {list}
      one: '{count} página ({list})',
      // other: {count} Pages {list}
      other: '{count} páginas ({list})',
    },
    // JPG, as stored in the PDF
    original: 'JPG, tal como está almacenada en el PDF',
    // PNG from {source}
    converted: 'PNG a partir de {source}',
    // Download {name}
    download: 'Descargar {name}',
  },
  colors: {
    // RGB
    rgb: 'RGB',
    // Black and white
    blackWhite: 'Blanco y negro',
    // Grayscale
    grayscale: 'Escala de grises',
    // CMYK → RGB
    cmyk: 'CMYK → RGB',
    // Indexed colours → RGB
    indexed: 'Colores indexados → RGB',
    // Spot colours → RGB
    spot: 'Colores planos → RGB',
  },
  sources: {
    // Stencil mask
    stencil: 'Máscara de plantilla',
    // Uncompressed
    uncompressed: 'Sin comprimir',
    // Image
    image: 'Imagen',
  },
  notes: {
    // Stencil mask: painted in the page colour, saved as black on white.
    stencil: 'Máscara de plantilla: pintada con el color de la página, guardada en negro sobre blanco.',
    // Transparency is kept.
    transparency: 'Se conserva la transparencia.',
  },
  reasons: {
    // Larger than {limit} megapixels, too big to decode in the browser.
    tooLarge: 'Mayor de {limit} megapíxeles, demasiado grande para decodificarla en el navegador.',
    // This picture could not be decoded.
    decode: 'No se ha podido decodificar esta imagen.',
    // This picture format is not supported.
    unsupported: 'Este formato de imagen no es compatible.',
  },
  steps: {
    // Looking for pictures…
    looking: 'Buscando imágenes…',
    // Decoding pictures on page {page} of {total}…
    decoding: 'Decodificando las imágenes de la página {page} de {total}…',
    // Saving pictures…
    saving: 'Guardando las imágenes…',
  },
};

export default extractImages;
