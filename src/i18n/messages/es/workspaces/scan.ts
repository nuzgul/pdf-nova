import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** es: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/scan.ts). Missing or '' keys fall back to English. */
const scan: DeepPartial<WorkspaceMessages['scan']> = {
  // scan
  defaultName: 'escaneo',
  pages: {
    // one: {count} page
    one: '{count} página',
    // other: {count} pages
    other: '{count} páginas',
  },
  // Nothing is uploaded: your photos are scanned on this device.
  privacy: 'No se sube nada: sus fotos se escanean en este dispositivo.',
  empty: {
    // Upload photos
    uploadTitle: 'Subir fotos',
    // Use your camera
    cameraTitle: 'Usar la cámara',
    // Photograph pages one after another. Each one is cropped and flattened automatically.
    cameraHint: 'Fotografíe las páginas una tras otra. Cada una se recorta y se endereza automáticamente.',
  },
  upload: {
    // Upload photos
    inputLabel: 'Subir fotos',
    // Upload photos
    choose: 'Subir fotos',
    // or drop them here. JPG, PNG, WebP or iPhone HEIC photos.
    hint: 'o suéltelas aquí. Fotos JPG, PNG, WebP o HEIC de iPhone.',
    // Add photos
    add: 'Añadir fotos',
    // or drop photos here
    addHint: 'o suelte las fotos aquí',
  },
  camera: {
    // Use camera
    use: 'Usar cámara',
    // Take photo
    takePhoto: 'Hacer foto',
    // Camera
    title: 'Cámara',
    // Starting the camera…
    starting: 'Iniciando la cámara…',
    // Capture page
    capture: 'Capturar página',
    // Stop camera
    stop: 'Detener la cámara',
    // Hold the phone above the page, in good light, and keep the whole page in view.
    tip: 'Sostenga el teléfono sobre la página, con buena luz, y mantenga toda la página a la vista.',
    captured: {
      // one: {count} page captured
      one: '{count} página capturada',
      // other: {count} pages captured
      other: '{count} páginas capturadas',
    },
    // Camera view
    viewLabel: 'Vista de la cámara',
    // Camera access was refused. Allow it in your browser settings, or upload photos instead.
    denied:
      'Se ha denegado el acceso a la cámara. Permítalo en los ajustes del navegador o suba fotos en su lugar.',
    // No camera could be started on this device or in this browser. Upload photos instead.
    unavailable:
      'No se ha podido iniciar ninguna cámara en este dispositivo o navegador. Suba fotos en su lugar.',
    // The page could not be captured. Try again.
    captureFailed: 'No se ha podido capturar la página. Inténtelo de nuevo.',
  },
  queue: {
    // Detecting document
    detecting: 'Detectando el documento',
    // Correcting perspective and enhancing
    correcting: 'Corrigiendo la perspectiva y mejorando',
    // {step} · page {n} of {total}
    progress: '{step} · página {n} de {total}',
  },
  list: {
    // Pages
    title: 'Páginas',
    items: {
      // one: {count} page
      one: '{count} página',
      // other: {count} pages
      other: '{count} páginas',
    },
    // Pages, in PDF order
    label: 'Páginas, en orden del PDF',
    // Page {page}
    page: 'Página {page}',
    // Move page {page}. Drag, or use the arrow keys.
    drag: 'Mover la página {page}. Arrastre o use las teclas de flecha.',
    // Remove page {page}
    remove: 'Quitar la página {page}',
    // Replace the photo of page {page}
    replace: 'Reemplazar la foto de la página {page}',
    // Remove all pages
    removeAll: 'Quitar todas las páginas',
    // Page {page}
    thumbAlt: 'Página {page}',
    status: {
      // Waiting
      queued: 'En espera',
      // Scanning…
      processing: 'Escaneando…',
      // Ready
      ready: 'Lista',
      // Check corners
      check: 'Revisar esquinas',
      // Could not scan
      error: 'No se pudo escanear',
    },
  },
  errors: {
    // This browser cannot open this image format. Take the photo again as JPG or PNG, or use another browser.
    unreadable:
      'Este navegador no puede abrir este formato de imagen. Vuelva a hacer la foto en JPG o PNG, o use otro navegador.',
    // This photo could not be scanned. The device may have run out of memory: try a smaller photo or fewer pages.
    failed:
      'No se ha podido escanear esta foto. Puede que el dispositivo se haya quedado sin memoria: pruebe con una foto más pequeña o con menos páginas.',
    // Try again
    retry: 'Reintentar',
  },
  notices: {
    // No page outline was found, so the whole photo is used. Adjust the corners to crop it to the page.
    notFound:
      'No se ha encontrado el contorno de la página, así que se usa la foto entera. Ajuste las esquinas para recortarla a la página.',
    // Check the corners: the page outline may be slightly off.
    check: 'Revise las esquinas: es posible que el contorno de la página no sea exacto.',
    // Check corners
    fix: 'Revisar esquinas',
    lost: {
      // A reflection has burnt out about {percent}% of this page. The text there is not in the photo: take it again without the reflection.
      glare:
        'Un reflejo ha quemado aproximadamente el {percent} % de esta página. El texto de esa zona no está en la foto: vuelva a tomarla sin el reflejo.',
      // About {percent}% of this page is too dark for its text to show. Take the photo again with more light.
      dark: 'Aproximadamente el {percent} % de esta página está demasiado oscuro para que se vea su texto. Vuelva a tomar la foto con más luz.',
      // This photo is out of focus, so small text may not be readable. Take it again, holding the camera still.
      blur: 'Esta foto está desenfocada, por lo que el texto pequeño puede no ser legible. Vuelva a tomarla manteniendo la cámara quieta.',
    },
  },
  preview: {
    // Scanned page {page}
    alt: 'Página {page} escaneada',
    // Updating…
    updating: 'Actualizando…',
    // Preparing the preview…
    placeholder: 'Preparando la vista previa…',
  },
  toolbar: {
    // Page tools
    label: 'Herramientas de página',
    // Adjust corners
    adjustCorners: 'Ajustar esquinas',
    // Rotate 90° clockwise
    rotate: 'Girar 90° en sentido horario',
    // Rotate
    rotateShort: 'Girar',
    // Compare
    compare: 'Comparar',
    // Re-scan automatically
    rescan: 'Volver a escanear automáticamente',
  },
  corners: {
    // Adjust corners
    title: 'Ajustar esquinas',
    // Drag each corner onto a corner of the page. With the keyboard, select a corner and use the arrow keys (Shift for bigger steps).
    help: 'Arrastre cada esquina hasta una esquina de la página. Con el teclado, seleccione una esquina y use las teclas de flecha (con Mayús, pasos más grandes).',
    // {name} corner
    handle: 'Esquina {name}',
    names: {
      // Top left
      tl: 'superior izquierda',
      // Top right
      tr: 'superior derecha',
      // Bottom right
      br: 'inferior derecha',
      // Bottom left
      bl: 'inferior izquierda',
    },
    // Original photo with the page outline
    photoLabel: 'Foto original con el contorno de la página',
    // Auto
    auto: 'Auto',
    // Whole photo
    whole: 'Foto entera',
    // Cancel
    cancel: 'Cancelar',
    // Apply
    apply: 'Aplicar',
  },
  compare: {
    // Original
    original: 'Original',
    // Scan
    scan: 'Escaneo',
    // Comparison divider: original on the left, scan on the right
    divider: 'Divisor de comparación: original a la izquierda, escaneo a la derecha',
    // Zoom
    zoom: 'Zoom',
    // 1×
    zoom1: '1×',
    // 2×
    zoom2: '2×',
    // Show original
    hold: 'Ver original',
    // Original photo
    originalAlt: 'Foto original',
    // Scanned page
    scanAlt: 'Página escaneada',
  },
  filter: {
    // Filter
    title: 'Filtro',
    // Scan filters
    label: 'Filtros de escaneo',
    // Auto
    auto: 'Auto',
    // Original
    original: 'Original',
    // Enhanced colour
    color: 'Color mejorado',
    // Grayscale
    gray: 'Escala de grises',
    // Black & white
    bw: 'Blanco y negro',
    // Clean paper
    clean: 'Papel limpio',
    // Receipt
    receipt: 'Recibo',
  },
  adjust: {
    // Adjust
    title: 'Ajustes',
    // Brightness
    brightness: 'Brillo',
    // Contrast
    contrast: 'Contraste',
    // Sharpness
    sharpness: 'Nitidez',
    // Filter strength
    strength: 'Intensidad del filtro',
    // Reset
    reset: 'Restablecer',
    // The Original filter keeps the photo as it is, so these sliders have no effect.
    originalNote: 'El filtro Original deja la foto tal cual, así que estos controles no tienen efecto.',
  },
  applyAll: {
    // Apply to all pages
    title: 'Aplicar a todas las páginas',
    // Copies the filter and adjustments of this page to every page. Each page keeps its own corners.
    hint: 'Copia el filtro y los ajustes de esta página a todas las demás. Cada página conserva sus propias esquinas.',
    // Apply to all pages
    button: 'Aplicar a todas las páginas',
  },
  pdf: {
    // PDF
    title: 'PDF',
    // File name
    fileName: 'Nombre del archivo',
    // PDF type
    type: 'Tipo de PDF',
    // Standard
    standard: 'Estándar',
    // Searchable
    searchable: 'Con texto buscable',
    // Text languages (1 to 3)
    languages: 'Idiomas del texto (de 1 a 3)',
    // Text recognition runs on this device and downloads the language data the first time. It is not perfect: check important text.
    ocrNote:
      'El reconocimiento de texto se ejecuta en este dispositivo y descarga los datos del idioma la primera vez. No es infalible: revise el texto importante.',
    // Page size
    pageSize: 'Tamaño de página',
    // Auto (keeps the page proportions)
    sizeAuto: 'Automático (mantiene las proporciones de la página)',
    // A4
    sizeA4: 'A4',
    // US Letter
    sizeLetter: 'US Letter',
    // US Legal
    sizeLegal: 'US Legal',
    // Quality
    quality: 'Calidad',
    // Small file
    qualitySmall: 'Archivo pequeño',
    // Balanced
    qualityBalanced: 'Equilibrada',
    // High quality
    qualityHigh: 'Alta calidad',
    // Download PDF ({pages})
    run: 'Descargar PDF ({pages})',
  },
  languages: {
    // English
    eng: 'Inglés',
    // French
    fra: 'Francés',
    // Arabic
    ara: 'Árabe',
    // Spanish
    spa: 'Español',
    // German
    deu: 'Alemán',
    // Italian
    ita: 'Italiano',
  },
  steps: {
    // Add at least one photo.
    noPages: 'Añada al menos una foto.',
    // Scanning page {page} of {total}
    page: 'Escaneando la página {page} de {total}',
    // Creating PDF
    pdf: 'Creando el PDF',
    // Loading text recognition {percent}%
    ocrEngine: 'Cargando el reconocimiento de texto {percent} %',
    // Reading page {page} of {total}
    ocrPage: 'Leyendo la página {page} de {total}',
    // Adding the text layer
    ocrLayer: 'Añadiendo la capa de texto',
  },
  result: {
    reduced: {
      // one: {count} page was saved at a lower resolution because this device ran out of memory.
      one: '{count} página se guardó con menor resolución porque el dispositivo se quedó sin memoria.',
      // other: {count} pages were saved at a lower resolution because this device ran out of memory.
      other: '{count} páginas se guardaron con menor resolución porque el dispositivo se quedó sin memoria.',
    },
    // Text recognition could not run; the PDF was saved without a text layer.
    ocrFailed:
      'No se ha podido ejecutar el reconocimiento de texto; el PDF se ha guardado sin capa de texto.',
    // No text was recognised, so the PDF has no text layer.
    ocrNone: 'No se ha reconocido ningún texto, así que el PDF no tiene capa de texto.',
    ocrDone: {
      // one: Text layer added to {count} page.
      one: 'Capa de texto añadida a {count} página.',
      // other: Text layer added to {count} pages.
      other: 'Capa de texto añadida a {count} páginas.',
    },
    skipped: {
      // one: {count} photo that could not be scanned was left out.
      one: 'Se ha omitido {count} foto que no se pudo escanear.',
      // other: {count} photos that could not be scanned were left out.
      other: 'Se han omitido {count} fotos que no se pudieron escanear.',
    },
    // Share
    share: 'Compartir',
    // Continue with
    continueWith: 'Continuar con',
    // Edit PDF
    edit: 'Editar PDF',
    // Merge PDF
    merge: 'Unir PDF',
    // Compress PDF
    compress: 'Comprimir PDF',
  },
};

export default scan;
