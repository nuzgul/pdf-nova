import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** es: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/editor.ts). Missing or '' keys fall back to English. */
const editor: DeepPartial<WorkspaceMessages['editor']> = {
  tools: {
    select: {
      // Select & Move
      label: 'Seleccionar y mover',
      // Select, move and resize objects
      hint: 'Seleccionar, mover y cambiar el tamaño de objetos',
    },
    editText: {
      // Edit Text
      label: 'Editar texto',
      // Click existing text to edit the paragraph, or drag it to move it
      hint: 'Haga clic en un texto existente para editar el párrafo, o arrástrelo para moverlo',
    },
    text: {
      // Add Text
      label: 'Añadir texto',
      // Click or drag to add a text box
      hint: 'Haga clic o arrastre para añadir un cuadro de texto',
    },
    highlight: {
      // Highlight
      label: 'Resaltar',
      // Drag over text to highlight it
      hint: 'Arrastre sobre el texto para resaltarlo',
    },
    note: {
      // Comment
      label: 'Comentario',
      // Click to place a comment
      hint: 'Haga clic para colocar un comentario',
    },
    ink: {
      // Draw
      label: 'Dibujar',
      // Draw freehand
      hint: 'Dibujar a mano alzada',
    },
    rect: {
      // Rectangle
      label: 'Rectángulo',
      // Drag to draw a rectangle
      hint: 'Arrastre para dibujar un rectángulo',
    },
    ellipse: {
      // Ellipse
      label: 'Elipse',
      // Drag to draw an ellipse
      hint: 'Arrastre para dibujar una elipse',
    },
    line: {
      // Line
      label: 'Línea',
      // Drag to draw a line
      hint: 'Arrastre para dibujar una línea',
    },
    arrow: {
      // Arrow
      label: 'Flecha',
      // Drag to draw an arrow
      hint: 'Arrastre para dibujar una flecha',
    },
    image: {
      // Image
      label: 'Imagen',
      // Insert a JPG or PNG image
      hint: 'Insertar una imagen JPG o PNG',
    },
    whiteout: {
      // Whiteout
      label: 'Corrector blanco',
      // Cover content with white (visual only)
      hint: 'Cubre el contenido con blanco (solo visual)',
    },
    link: {
      // Link
      label: 'Enlace',
      // Drag over an area to make it a link
      hint: 'Arrastre sobre un área para convertirla en un enlace',
    },
    signature: {
      // Signature
      label: 'Firma',
      // Draw, type or upload a signature
      hint: 'Dibujar, escribir o subir una firma',
    },
    redact: {
      // Redact
      label: 'Censurar',
      // Keep your edits and open permanent redaction settings
      hint: 'Conserva sus ediciones y abre los ajustes de censura permanente',
    },
    date: {
      // Date
      label: 'Fecha',
      // Insert today's date
      hint: 'Insertar la fecha de hoy',
    },
  },
  toolbar: {
    // Undo
    undo: 'Deshacer',
    // Undo (Ctrl+Z)
    undoTitle: 'Deshacer (Ctrl+Z)',
    // Redo
    redo: 'Rehacer',
    // Redo (Ctrl+Shift+Z)
    redoTitle: 'Rehacer (Ctrl+Mayús+Z)',
    // Zoom out
    zoomOut: 'Alejar',
    // Zoom in
    zoomIn: 'Acercar',
    // {value}%
    zoomValue: '{value}%',
    // Fit width
    fitWidth: 'Ajustar al ancho',
    // Save
    save: 'Guardar',
    // Save your changes on this device (no download)
    saveTitle: 'Guardar los cambios en este dispositivo (sin descargar)',
    // Download PDF
    download: 'Descargar PDF',
    // Download the PDF with your changes
    downloadTitle: 'Descargar el PDF con sus cambios',
    // Editing tools
    toolsLabel: 'Herramientas de edición',
    // Scroll tools left
    scrollBack: 'Desplazar las herramientas a la izquierda',
    // Scroll tools right
    scrollForward: 'Desplazar las herramientas a la derecha',
  },
  status: {
    // Unsaved changes
    unsaved: 'Cambios sin guardar',
    // All changes saved on this device
    saved: 'Todos los cambios guardados en este dispositivo',
    // Saved and downloaded
    downloaded: 'Guardado y descargado',
  },
  hintBar: {
    // Select All
    selectAll: 'Seleccionar todo',
    selected: {
      // one: {count} selected
      one: '{count} seleccionado',
      // other: {count} selected
      other: '{count} seleccionados',
    },
    // Duplicate
    duplicate: 'Duplicar',
    // Delete
    delete: 'Eliminar',
    // ‹ Prev
    prev: '‹ Ant.',
    // Next ›
    next: 'Sig. ›',
    // Page {page} of {count}
    pageOf: 'Página {page} de {count}',
  },
  pages: {
    // Pages ({count})
    title: 'Páginas ({count})',
    // Pages
    label: 'Páginas',
    // Go to page
    goTo: 'Ir a la página',
    // Open page {page}
    open: 'Abrir la página {page}',
    // Page {page}
    thumbnail: 'Página {page}',
    // Pg {page}
    short: 'Pág. {page}',
    // Pg {page} · {edits}
    shortWithEdits: 'Pág. {page} · {edits}',
    edits: {
      // one: {count} edit
      one: '{count} edición',
      // other: {count} edits
      other: '{count} ediciones',
    },
  },
  inspector: {
    // Inspector
    title: 'Inspector',
    // Settings for the next object.
    defaults: 'Ajustes del próximo objeto.',
    types: {
      // Text
      text: 'Texto',
      // Image
      image: 'Imagen',
      // Rectangle
      rect: 'Rectángulo',
      // Ellipse
      ellipse: 'Elipse',
      // Line
      line: 'Línea',
      // Drawing
      ink: 'Dibujo',
      // Whiteout
      whiteout: 'Corrector blanco',
      // Highlight
      highlight: 'Resaltado',
      // Link
      link: 'Enlace',
      // Comment
      note: 'Comentario',
      // Signature
      signature: 'Firma',
    },
    // Bring forward
    bringForward: 'Traer adelante',
    // Send backward
    sendBackward: 'Enviar atrás',
    // Duplicate
    duplicate: 'Duplicar',
    // Duplicate (Ctrl+D)
    duplicateTitle: 'Duplicar (Ctrl+D)',
    // Delete
    delete: 'Eliminar',
    // Delete (Del)
    deleteTitle: 'Eliminar (Supr)',
    multi: {
      summary: {
        // one: {count} object selected. Drag it to move it.
        one: '{count} objeto seleccionado. Arrástrelo para moverlo.',
        // other: {count} objects selected. Drag any selected object to move them together.
        other: '{count} objetos seleccionados. Arrastre cualquiera de ellos para moverlos juntos.',
      },
      // Duplicate selected objects
      duplicate: 'Duplicar los objetos seleccionados',
      // Delete selected objects
      delete: 'Eliminar los objetos seleccionados',
      // Align left
      alignLeft: 'Alinear a la izquierda',
      // Align center
      alignCenter: 'Alinear al centro',
      // Align top
      alignTop: 'Alinear arriba',
      // Distribute horizontally
      distribute: 'Distribuir horizontalmente',
    },
    empty: {
      // Click existing text to edit its paragraph. On save the original is removed from the file where possible, else covered; fonts the PDF lacks fall back to the closest available.
      editTextHelp:
        'Haga clic en un texto existente para editar su párrafo. Al guardar, el original se elimina del archivo cuando es posible; si no, se cubre. Las fuentes que le faltan al PDF se sustituyen por la más cercana disponible.',
      // Choose a tool for its defaults, or select an object to edit it.
      chooseTool:
        'Elija una herramienta para ver sus valores predeterminados, o seleccione un objeto para editarlo.',
      // {changes} on {pages}. Shortcuts: Del delete · Ctrl+Z undo · Ctrl+D duplicate · arrows nudge · Enter edit text.
      summary:
        '{changes} en {pages}. Atajos: Supr eliminar · Ctrl+Z deshacer · Ctrl+D duplicar · flechas para mover · Intro para editar el texto.',
      changes: {
        // one: {count} change
        one: '{count} cambio',
        // other: {count} changes
        other: '{count} cambios',
      },
      pagesWithChanges: {
        // one: {count} page
        one: '{count} página',
        // other: {count} pages
        other: '{count} páginas',
      },
    },
    sections: {
      // Transform & geometry
      geometry: 'Transformación y geometría',
      // Typography
      typography: 'Tipografía',
      // Fill, stroke & effects
      fillStroke: 'Relleno, trazo y efectos',
      // Stroke
      stroke: 'Trazo',
      // Whiteout
      whiteout: 'Corrector blanco',
      // Highlight
      highlight: 'Resaltado',
      // Appearance
      appearance: 'Apariencia',
      // Link target
      linkTarget: 'Destino del enlace',
      // Comment
      comment: 'Comentario',
    },
    // X
    x: 'X',
    // Y
    y: 'Y',
    // W
    w: 'An',
    // H
    h: 'Al',
    // Rotation
    rotation: 'Rotación',
    // Opacity
    opacity: 'Opacidad',
    text: {
      // Text content
      content: 'Contenido del texto',
      // Original font: {font}
      originalFont: 'Fuente original: {font}',
      // Closest available font: {font}
      closestFont: 'Fuente disponible más cercana: {font}',
      // Original glyphs kept; characters the original font lacks ({chars}) use {font}.
      mixedFont:
        'Se conservan los glifos originales; los caracteres que faltan en la fuente original ({chars}) usan {font}.',
      // Original text: removed from the file when you save.
      removedOnSave: 'Texto original: se elimina del archivo al guardar.',
      // Covered, original kept underneath. {reason}
      covered: 'Cubierto, original conservado debajo. {reason}',
      // Font
      font: 'Fuente',
      // {family} ({generic})
      standardOption: '{family} ({generic})',
      // Use standard PDF fonts
      useStandard: 'Usar fuentes PDF estándar',
      // Weight
      weight: 'Grosor',
      // Size
      size: 'Tamaño',
      // Bold
      bold: 'Negrita',
      // Italic
      italic: 'Cursiva',
      // Underline
      underline: 'Subrayado',
      // Alignment
      alignment: 'Alineación',
      // Left
      alignLeft: 'Izquierda',
      // Center
      alignCenter: 'Centro',
      // Right
      alignRight: 'Derecha',
      // Justify
      alignJustify: 'Justificado',
      // When text is longer
      overflow: 'Si el texto es más largo',
      // Auto
      overflowAuto: 'Auto',
      // Fit
      overflowFit: 'Ajustar',
      // Expand
      overflowExpand: 'Expandir',
      // Wrap
      overflowWrap: 'Saltos de línea',
      // Layout
      layout: 'Diseño',
      // Keep layout
      layoutLock: 'Mantener el diseño',
      // Reflow paragraph
      layoutReflow: 'Recomponer el párrafo',
      // This change does not fit inside the original lines, so the paragraph is laid out again.
      layoutReflowed:
        'Este cambio no cabe en las líneas originales, por lo que el párrafo se vuelve a componer.',
      // The new text is {points} pt wider than the room on its line and may overlap what follows. Shorten it, or choose Reflow paragraph.
      layoutOverflow:
        'El texto nuevo supera en {points} pt el espacio de su línea y puede solaparse con lo que sigue. Acórtelo o elija «Recomponer el párrafo».',
      // Fitted to the box: {size} pt.
      fitted: 'Ajustado al cuadro: {size} pt.',
      // Fitted to the box: {size} pt at {percent} % width.
      fittedWidth: 'Ajustado al cuadro: {size} pt con un ancho del {percent} %.',
      // Color
      color: 'Color',
      // Letter spacing
      letterSpacing: 'Espaciado entre letras',
      // Line spacing
      lineSpacing: 'Interlineado',
      // Word spacing
      wordSpacing: 'Espaciado entre palabras',
      // Horizontal scale
      horizontalScale: 'Escala horizontal',
      // This font can’t show these characters: {chars}
      badChars: 'Esta fuente no puede mostrar estos caracteres: {chars}',
    },
    // Fill
    fill: 'Relleno',
    // Stroke
    stroke: 'Trazo',
    // Stroke width
    strokeWidth: 'Grosor del trazo',
    // Width
    width: 'Ancho',
    // Color
    color: 'Color',
    // Arrow head
    arrowHead: 'Punta de flecha',
    // Cover color
    coverColor: 'Color de cobertura',
    // Whiteout only covers content visually. The text underneath can still be selected or extracted — use Redact PDF to remove it permanently.
    whiteoutNote:
      'El corrector blanco solo cubre el contenido visualmente. El texto de debajo aún se puede seleccionar o extraer: use Censurar PDF para eliminarlo de forma permanente.',
    // Highlight color
    highlightColor: 'Color del resaltado',
    // Drag a corner to resize — the aspect ratio is kept.
    imageResize: 'Arrastre una esquina para cambiar el tamaño: se mantiene la proporción.',
    // Comment text
    commentText: 'Texto del comentario',
    link: {
      // Opens
      opens: 'Abre',
      // Web address
      web: 'Dirección web',
      // Email
      email: 'Correo electrónico',
      // Phone number
      phone: 'Número de teléfono',
      // Page in this PDF
      page: 'Página de este PDF',
      // Page
      pageField: 'Página',
      // of {count}
      pageOf: 'de {count}',
      // Email address
      emailAddress: 'Dirección de correo electrónico',
    },
  },
  colors: {
    // Saturation and brightness
    saturation: 'Saturación y brillo',
    // Saturation {saturation}%, brightness {brightness}%
    saturationValue: 'Saturación {saturation}%, brillo {brightness}%',
    // Pick a color from the screen
    eyedropper: 'Tomar un color de la pantalla',
    // Hue
    hue: 'Tono',
    // Color opacity
    opacity: 'Opacidad del color',
    // Hex
    hex: 'Hex.',
    // Red
    red: 'Rojo',
    // Green
    green: 'Verde',
    // Blue
    blue: 'Azul',
    // Recent
    recent: 'Recientes',
    // Document colors
    document: 'Colores del documento',
    // Theme
    theme: 'Tema',
    // {label} picker
    picker: 'Selector de {label}',
    // None
    none: 'Ninguno',
    themeNames: {
      // Obsidian
      obsidian: 'Obsidiana',
      // Ink
      ink: 'Tinta',
      // Graphite
      graphite: 'Grafito',
      // Mineral
      mineral: 'Mineral',
      // Clay
      clay: 'Arcilla',
      // Vermilion
      vermilion: 'Bermellón',
      // Signal red
      signalRed: 'Rojo señal',
      // Blush
      blush: 'Rubor',
      // Bone
      bone: 'Hueso',
      // Mist
      mist: 'Bruma',
      // Alabaster
      alabaster: 'Alabastro',
      // White
      white: 'Blanco',
    },
  },
  numberField: {
    // Increase {label}
    increase: 'Aumentar {label}',
    // Decrease {label}
    decrease: 'Disminuir {label}',
  },
  fonts: {
    // Font Library
    library: 'Biblioteca de fuentes',
    // Font Library: {font}
    libraryWith: 'Biblioteca de fuentes: {font}',
    // Search fonts
    searchLabel: 'Buscar fuentes',
    // Search fonts…
    searchPlaceholder: 'Buscar fuentes…',
    // No fonts match “{query}”.
    noMatch: 'Ninguna fuente coincide con «{query}».',
    // I have permission to embed my uploaded font in PDFs.
    licensed: 'Tengo permiso para incrustar en PDF la fuente que he subido.',
    // Upload Font
    upload: 'Subir fuente',
    // TTF, OTF, WOFF or WOFF2, up to 5 MB. Fonts load on demand. Uploaded fonts stay on this device and are embedded in exported PDFs.
    uploadHint:
      'TTF, OTF, WOFF o WOFF2, de hasta 5 MB. Las fuentes se cargan bajo demanda. Las fuentes subidas permanecen en este dispositivo y se incrustan en los PDF exportados.',
    // Loading font…
    loading: 'Cargando la fuente…',
    groups: {
      // Document fonts
      document: 'Fuentes del documento',
      // Recently used
      recent: 'Usadas recientemente',
      // Uploaded
      uploaded: 'Subidas',
      // PDF standard
      standard: 'Estándar de PDF',
      // PDF NOVA fonts
      library: 'Fuentes de PDF NOVA',
    },
    // Reading the fonts in this document…
    readingDocument: 'Leyendo las fuentes de este documento…',
    // No fonts found in this document.
    noDocumentFonts: 'No se han encontrado fuentes en este documento.',
    // Built into every PDF reader ({generic})
    builtIn: 'Integrada en todos los lectores de PDF ({generic})',
    generic: {
      // sans-serif
      sans: 'sin serifa',
      // serif
      serif: 'con serifa',
      // monospace
      monospace: 'monoespaciada',
    },
    // {font}-compatible
    compatible: 'Compatible con {font}',
    // Original font of this text
    originalOfText: 'Fuente original de este texto',
    // Closest available: {font}
    closestAvailable: 'La más cercana disponible: {font}',
    // Uses: {font}
    uses: 'Usa: {font}',
    // {font} (original)
    original: '{font} (original)',
    // {font}, {compatible}-compatible
    triggerCompatible: '{font}, compatible con {compatible}',
  },
  kept: {
    // Part of this text is inside a shared page object (a form XObject), which is not rewritten.
    form: 'Parte de este texto está dentro de un objeto de página compartido (un XObject de formulario), que no se reescribe.',
    // This text also clips other content, so removing it could change the page.
    clip: 'Este texto también recorta otro contenido, así que eliminarlo podría cambiar la página.',
    // The font of this text cannot be read well enough to rewrite it safely.
    font: 'La fuente de este texto no se puede leer lo bastante bien como para reescribirlo con seguridad.',
    // Vertical text is not rewritten.
    vertical: 'El texto vertical no se reescribe.',
    // The original text was not found in the page content.
    notFound: 'No se ha encontrado el texto original en el contenido de la página.',
    // This page’s content could not be read completely.
    page: 'No se ha podido leer por completo el contenido de esta página.',
    // Removing it would have moved other content, so it was not rewritten.
    check: 'Eliminarlo habría desplazado otro contenido, así que no se ha reescrito.',
    // This file could not be read in detail.
    noScan: 'No se ha podido leer este archivo en detalle.',
    // This page is a scanned picture: the new words are drawn over it and the old ones stay in the picture underneath.
    scan: 'Esta página es una imagen escaneada: las palabras nuevas se dibujan encima y las antiguas permanecen en la imagen, debajo.',
  },
  styleWarnings: {
    // Text color could not be matched reliably; check the replacement before saving.
    colorUnmatched:
      'No se ha podido igualar con fiabilidad el color del texto; compruebe el reemplazo antes de guardar.',
    // The original color uses a special color space; the replacement uses the closest screen color.
    colorSpace:
      'El color original usa un espacio de color especial; el reemplazo usa el color de pantalla más cercano.',
    // This paragraph mixes styles; it is edited in its main style.
    mixed: 'Este párrafo mezcla estilos; se edita con su estilo principal.',
    // Font, size and color were estimated from the scanned picture; check the replacement before saving.
    scanned:
      'La fuente, el tamaño y el color se han estimado a partir de la imagen escaneada; revise el reemplazo antes de guardar.',
  },
  fontErrors: {
    // No weights available.
    noWeights: 'No hay grosores disponibles.',
    // Unknown font.
    unknownFont: 'Fuente desconocida.',
    // Invalid font weight.
    invalidWeight: 'Grosor de fuente no válido.',
    // This family does not include that style. Choose another family or regular style.
    noStyle: 'Esta familia no incluye ese estilo. Elija otra familia o el estilo normal.',
    // This font could not be loaded.
    loadFailed: 'No se ha podido cargar esta fuente.',
    // Ten custom fonts are already loaded. Close the document to release them before uploading more.
    tooMany:
      'Ya hay diez fuentes personalizadas cargadas. Cierre el documento para liberarlas antes de subir más.',
    // Choose a TTF, OTF, WOFF or WOFF2 font smaller than 5 MB.
    badFile: 'Elija una fuente TTF, OTF, WOFF o WOFF2 de menos de 5 MB.',
    // Font validation timed out.
    timeout: 'Se ha agotado el tiempo de validación de la fuente.',
    // The font could not be validated.
    notValidated: 'No se ha podido validar la fuente.',
    // Font collections are not supported.
    collections: 'Las colecciones de fuentes no son compatibles.',
    // Unsupported font structure.
    structure: 'Estructura de fuente no compatible.',
    // The font could not be read.
    unreadable: 'No se ha podido leer la fuente.',
    // This font is no longer in the document.
    notInDocument: 'Esta fuente ya no está en el documento.',
    // Upload the matching bold or italic font file to use that style. Synthetic styles are not exported.
    syntheticStyle:
      'Suba el archivo de fuente en negrita o cursiva correspondiente para usar ese estilo. Los estilos sintéticos no se exportan.',
    // An uploaded font has the weight of its own file. Upload another file for another weight.
    uploadedWeight:
      'Una fuente subida tiene el grosor de su propio archivo. Suba otro archivo para otro grosor.',
    // This font prohibits outline embedding. Choose a font licensed for PDF embedding.
    noEmbedding:
      'Esta fuente prohíbe la incrustación de contornos. Elija una fuente con licencia para incrustarse en PDF.',
    // This font permits preview/print embedding only, not editable PDF embedding.
    previewOnly:
      'Esta fuente solo permite la incrustación para vista previa o impresión, no la incrustación editable en PDF.',
    // The font table directory is invalid.
    tableDirectory: 'El directorio de tablas de la fuente no es válido.',
    // This WOFF or WOFF2 font could not be decoded.
    woffDecode: 'No se ha podido decodificar esta fuente WOFF o WOFF2.',
    // This font is larger than 5 MB once decoded. Use a smaller font file.
    tooBigDecoded: 'Esta fuente supera los 5 MB una vez decodificada. Use un archivo de fuente más pequeño.',
    // This font has no readable embedding permissions.
    noPermissions: 'Esta fuente no tiene permisos de incrustación legibles.',
    // Use a TTF, OTF, WOFF or WOFF2 font smaller than 5 MB.
    fileSize: 'Use una fuente TTF, OTF, WOFF o WOFF2 de menos de 5 MB.',
    // This WOFF2 font was not converted to a font program, so it cannot be embedded. Upload a TTF, OTF or WOFF file instead.
    woff2NotConverted:
      'Esta fuente WOFF2 no se ha convertido en un programa de fuente, por lo que no se puede incrustar. Suba en su lugar un archivo TTF, OTF o WOFF.',
    // This WOFF font cannot be subset, so it cannot be embedded. Upload its TTF or OTF file instead.
    woffNoSubset:
      'Esta fuente WOFF no se puede reducir a un subconjunto, por lo que no se puede incrustar. Suba en su lugar su archivo TTF u OTF.',
    // This is not a supported TTF, OTF, WOFF or WOFF2 font.
    unsupportedType: 'No es una fuente TTF, OTF, WOFF o WOFF2 compatible.',
    // The font contains an invalid table.
    invalidTable: 'La fuente contiene una tabla no válida.',
    // The font permissions table is invalid.
    permissionsTable: 'La tabla de permisos de la fuente no es válida.',
    // This WOFF2 font is damaged and could not be decoded.
    woff2Damaged: 'Esta fuente WOFF2 está dañada y no se ha podido decodificar.',
  },
  stage: {
    // Page {page} editing surface
    surface: 'Superficie de edición de la página {page}',
    // Move text box
    moveBox: 'Mover el cuadro de texto',
    // Drag to move this text box
    moveBoxTitle: 'Arrastre para mover este cuadro de texto',
    // Text
    textBox: 'Texto',
    // Rotate
    rotate: 'Girar',
    // Edit this paragraph — click to edit, drag to move
    editParagraph: 'Editar este párrafo: haga clic para editar, arrastre para mover',
    // Edit this text — click to edit, drag to move
    editLine: 'Editar este texto: haga clic para editar, arrastre para mover',
    // Drag to move this text — double-click to edit it
    dragToMove: 'Arrastre para mover este texto; haga doble clic para editarlo',
  },
  notices: {
    // This page has no editable text. You can still add text, whiteout and other objects on top.
    noEditableText:
      'Esta página no tiene texto editable. Aún puede añadir texto, corrector y otros objetos encima.',
    // This page is a scan (a picture of a page). Reading its text on your device…
    scanReading: 'Esta página es un escaneo (una imagen de una página). Leyendo su texto en su dispositivo…',
    // This page is a scan: its lines were read on your device (OCR). Click a line to change it. New words are drawn to look like the scan and the words you leave alone keep their own pixels. OCR can misread, so check the line you change.
    scanRead:
      'Esta página es un escaneo: sus líneas se han leído en su dispositivo (OCR). Haga clic en una línea para cambiarla. Las palabras nuevas se dibujan para parecerse al escaneo y las que no toca conservan sus propios píxeles. El OCR puede equivocarse: revise la línea que cambie.',
    // This page is a picture and no text could be read in it. You can still add text, whiteout and other objects on top.
    scanNoText:
      'Esta página es una imagen y no se ha podido leer ningún texto en ella. Aún puede añadir texto, corrector y otros objetos encima.',
    // This scanned page could not be read (the text reader did not start). You can still add text, whiteout and other objects on top.
    scanFailed:
      'No se ha podido leer esta página escaneada (el lector de texto no se inició). Aún puede añadir texto, corrector y otros objetos encima.',
    // The text of this page was converted to shapes (outlines): no letters are left to edit as text. You can cover it and add new text on top.
    outlinedText:
      'El texto de esta página se convirtió en formas (contornos): no quedan letras que editar como texto. Puede cubrirlo y añadir texto nuevo encima.',
    // The text of this page cannot be read reliably (its fonts carry no usable character codes), so it cannot be edited as text here. You can cover it and add new text on top.
    unreadableText:
      'El texto de esta página no se puede leer de forma fiable (sus fuentes no aportan códigos de caracteres utilizables), por lo que no se puede editar como texto aquí. Puede cubrirlo y añadir texto nuevo encima.',
    // The existing text on this page could not be read. You can still add text and other objects.
    textUnreadable:
      'No se ha podido leer el texto existente de esta página. Aun así puede añadir texto y otros objetos.',
    // That image could not be read. Try a JPG or PNG.
    imageUnreadable: 'No se ha podido leer esa imagen. Pruebe con un JPG o PNG.',
    // Already downloaded — no new changes.
    alreadyDownloaded: 'Ya descargado: no hay cambios nuevos.',
    // Download again
    downloadAgain: 'Descargar de nuevo',
    // Replacing text: when you save, the original text is removed from the file and your text takes its place.
    replacing:
      'Reemplazo de texto: al guardar, el texto original se elimina del archivo y su texto ocupa su lugar.',
    // Covered, original kept underneath: {reason} Use Redact PDF to remove it permanently.
    covered:
      'Cubierto, original conservado debajo: {reason} Use Censurar PDF para eliminarlo de forma permanente.',
    // this text cannot be removed from the file.
    noReason: 'este texto no se puede eliminar del archivo.',
    // Dismiss
    dismiss: 'Descartar',
  },
  export: {
    // Export
    title: 'Exportar',
    // This PDF is digitally signed. Saving any change invalidates its signature: the saved copy will no longer verify as signed.
    signed:
      'Este PDF está firmado digitalmente. Guardar cualquier cambio invalida su firma: la copia guardada ya no se verificará como firmada.',
    // Your changes are written onto the original pages; replaced text is removed where possible and everything else in the PDF is kept. Edits happen on this device.
    note: 'Sus cambios se escriben sobre las páginas originales; el texto reemplazado se elimina cuando es posible y todo lo demás del PDF se conserva. Las ediciones se realizan en este dispositivo.',
    // Opening pages…
    openingPages: 'Abriendo las páginas…',
    // Add something to the document first.
    nothingToSave: 'Añada primero algo al documento.',
    // A link on page {page} needs attention: {problem}
    linkProblem: 'Un enlace de la página {page} requiere atención: {problem}',
    // Text on page {page} contains characters its font can’t show. Choose another font.
    badChars:
      'El texto de la página {page} contiene caracteres que su fuente no puede mostrar. Elija otra fuente.',
    // Reading file…
    reading: 'Leyendo el archivo…',
    applying: {
      // one: Applying {count} change…
      one: 'Aplicando {count} cambio…',
      // other: Applying {count} changes…
      other: 'Aplicando {count} cambios…',
    },
    // Exporting PDF: {done} / {total} pages
    exporting: 'Exportando el PDF: {done} / {total} páginas',
    // Checking the text in the saved PDF…
    checking: 'Comprobando el texto del PDF guardado…',
    pages: {
      // one: {count} page
      one: '{count} página',
      // other: {count} pages
      other: '{count} páginas',
    },
    // edited
    suffixEdited: 'editado',
    // annotated
    suffixAnnotated: 'anotado',
    // signed
    suffixSigned: 'firmado',
    kept: {
      // one: {count} replaced paragraph could not be removed from the file: covered, original kept underneath. {reason}
      one: '{count} párrafo reemplazado no se ha podido eliminar del archivo: cubierto, original conservado debajo. {reason}',
      // other: {count} replaced paragraphs could not be removed from the file: covered, original kept underneath. {reason}
      other:
        '{count} párrafos reemplazados no se han podido eliminar del archivo: cubiertos, con los originales conservados debajo. {reason}',
    },
    overflow: {
      // one: {count} edited line is wider than its room and may overlap other content.
      one: '{count} línea editada es más ancha que su espacio y puede solaparse con otro contenido.',
      // other: {count} edited lines are wider than their room and may overlap other content.
      other: '{count} líneas editadas son más anchas que su espacio y pueden solaparse con otro contenido.',
    },
    // The saved PDF may differ from what you see. {problems}
    differs: 'Es posible que el PDF guardado difiera de lo que ve. {problems}',
    // And {count} more.
    more: 'Y {count} más.',
  },
  verify: {
    // Page {page}, {text}
    where: 'Página {page}, {text}',
    // Page {page}, {text}, line {line}
    whereLine: 'Página {page}, {text}, línea {line}',
    // {where}: {message}
    problem: '{where}: {message}',
    // “{text}”
    quote: '«{text}»',
    // {n} pt
    points: '{n} pt',
    // this text is not in the exported PDF.
    missing: 'este texto no está en el PDF exportado.',
    // the text starts {distance} from where it was placed ({across} across, {down} down).
    moved: 'el texto empieza a {distance} de donde se colocó ({across} en horizontal, {down} en vertical).',
    // the size is {actual} instead of {expected}.
    size: 'el tamaño es {actual} en lugar de {expected}.',
    // the font is {actual} instead of {expected}.
    font: 'la fuente es {actual} en lugar de {expected}.',
    // the exported PDF could not be read back.
    unreadable: 'no se ha podido volver a leer el PDF exportado.',
    // Its layout could not be worked out.
    noLayout: 'No se ha podido determinar su diseño.',
    // Right-to-left text is not checked yet.
    rtl: 'El texto de derecha a izquierda aún no se comprueba.',
    // The original font name is unknown, so the font is not checked.
    noFontName: 'Se desconoce el nombre de la fuente original, por lo que no se comprueba la fuente.',
    // The font name could not be read, so the font is not checked.
    fontUnread: 'No se ha podido leer el nombre de la fuente, por lo que no se comprueba la fuente.',
  },
  signature: {
    // Add your signature
    title: 'Añada su firma',
    // Close
    close: 'Cerrar',
    // Signature Vault — saved in this browser
    vault: 'Almacén de firmas: guardadas en este navegador',
    // Use saved signature {number}
    useSaved: 'Usar la firma guardada {number}',
    // Delete saved signature {number}
    deleteSaved: 'Eliminar la firma guardada {number}',
    // Signature method
    method: 'Método de firma',
    // Draw
    draw: 'Dibujar',
    // Type
    type: 'Escribir',
    // Upload
    upload: 'Subir',
    // Ink colour
    inkGroup: 'Color de la tinta',
    // Ink
    ink: 'Tinta',
    // Black
    inkBlack: 'Negro',
    // Blue
    inkBlue: 'Azul',
    // Navy
    inkNavy: 'Azul marino',
    // Signature drawing pad
    pad: 'Panel de dibujo de la firma',
    // Sign with your mouse, finger or pen.
    padHint: 'Firme con el ratón, el dedo o un lápiz óptico.',
    // Clear
    clear: 'Borrar',
    // Your name
    yourName: 'Su nombre',
    // Jane Doe
    namePlaceholder: 'Ana García',
    // Signature style
    style: 'Estilo de firma',
    // Flowing
    styleFlowing: 'Fluido',
    // Elegant
    styleElegant: 'Elegante',
    // Handwritten
    styleHandwritten: 'Manuscrito',
    // Choose a photo or scan of your signature
    choosePhoto: 'Elija una foto o un escaneo de su firma',
    // Uploaded signature
    uploaded: 'Firma subida',
    // Choose another
    chooseAnother: 'Elegir otra',
    // Choose image
    chooseImage: 'Elegir imagen',
    // Remove white background (applies to the next image you choose)
    removeBackground: 'Quitar el fondo blanco (se aplica a la próxima imagen que elija)',
    // Save for next time (stored only in this browser)
    save: 'Guardar para la próxima vez (se almacena solo en este navegador)',
    // Cancel
    cancel: 'Cancelar',
    // Use signature
    use: 'Usar la firma',
    // This image could not be used. Try a PNG or JPG photo of your signature.
    imageUnusable: 'No se ha podido usar esta imagen. Pruebe con una foto en PNG o JPG de su firma.',
    // Draw your signature first.
    drawFirst: 'Dibuje primero su firma.',
    // Type your name first.
    typeFirst: 'Escriba primero su nombre.',
    // Choose an image first.
    chooseFirst: 'Elija primero una imagen.',
  },
};

export default editor;
