import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** es: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/page-numbers.ts). Missing or '' keys fall back to English. */
const pageNumbers: DeepPartial<WorkspaceMessages['page-numbers']> = {
  empty: {
    // Choose a PDF
    choose: 'Elegir un PDF',
  },
  modes: {
    // Page Numbers
    pageNumbers: 'Números de página',
    // Header & Footer
    headerFooter: 'Encabezado y pie de página',
  },
  placement: {
    // Placement
    title: 'Ubicación',
    // Position
    label: 'Posición',
    // Top left
    topLeft: 'Arriba a la izquierda',
    // Top centre
    topCenter: 'Arriba al centro',
    // Top right
    topRight: 'Arriba a la derecha',
    // Bottom left
    bottomLeft: 'Abajo a la izquierda',
    // Bottom centre
    bottomCenter: 'Abajo al centro',
    // Bottom right
    bottomRight: 'Abajo a la derecha',
    // T left
    shortTopLeft: 'Arr. izq.',
    // T centre
    shortTopCenter: 'Arr. centro',
    // T right
    shortTopRight: 'Arr. der.',
    // B left
    shortBottomLeft: 'Abajo izq.',
    // B centre
    shortBottomCenter: 'Abajo centro',
    // B right
    shortBottomRight: 'Abajo der.',
  },
  numbering: {
    // Numbering
    title: 'Numeración',
    // Numbering pattern
    label: 'Patrón de numeración',
    // Pattern
    pattern: 'Patrón',
    // Page {n} of {total}
    patternPageOfTotal: 'Página {n} de {total}',
    // {n} / {total}
    patternSlash: '{n} / {total}',
    // — {n} —
    patternDashes: '— {n} —',
    // Page {n}
    patternPage: 'Página {n}',
    // {n}
    patternPlain: '{n}',
    // Custom pattern
    custom: 'Patrón personalizado',
    // Tokens: {n}, {total}, {date}
    customHint: 'Variables: {n}, {total}, {date}',
    // Start counter at
    startAt: 'Empezar el contador en',
    // Start on page
    startOnPage: 'Empezar en la página',
    // Pages 1–{first} are left without numbers.
    leftBlank: 'Las páginas 1–{first} se dejan sin números.',
  },
  typography: {
    // Typography
    title: 'Tipografía',
    // Font size
    fontSize: 'Tamaño de fuente',
    // Margin
    margin: 'Margen',
    // Colour
    color: 'Color',
    // Graphite
    graphite: 'Grafito',
    // Black
    black: 'Negro',
    // Indigo
    indigo: 'Índigo',
    // Grey
    grey: 'Gris',
  },
  headerText: {
    // Header text
    title: 'Texto del encabezado',
    // Top left
    topLeft: 'Arriba a la izquierda',
    // Top right
    topRight: 'Arriba a la derecha',
    // e.g. Q4 Financial Report
    topLeftPlaceholder: 'p. ej., Informe financiero del 4.º trimestre',
    // e.g. Confidential — {date}
    topRightPlaceholder: 'p. ej., Confidencial — {date}',
    // Also supports {n}, {total} and {date}.
    topRightHint: 'También admite {n}, {total} y {date}.',
  },
  export: {
    // Export
    title: 'Exportar',
    // Numbers are added as real text on top of your pages. The original content is not changed.
    note: 'Los números se añaden como texto real sobre sus páginas. El contenido original no se modifica.',
    // Add Page Numbers & Download
    run: 'Añadir números de página y descargar',
    // Apply Header & Footer & Download
    runHeaderFooter: 'Aplicar encabezado y pie de página y descargar',
  },
  steps: {
    // The numbering pattern must include {n}.
    needsToken: 'El patrón de numeración debe incluir {n}.',
    // Reading file…
    reading: 'Leyendo el archivo…',
    // Adding page numbers…
    numbering: 'Añadiendo números de página…',
    // Exporting PDF: {done} / {total} pages
    exporting: 'Exportando el PDF: {done} / {total} páginas',
  },
  headerFooter: {
    // Layout preset
    preset: 'Diseño predefinido',
    // Custom layout
    presetCustom: 'Diseño personalizado',
    // Simple Page Number
    presetSimple: 'Número de página simple',
    // Corporate
    presetCorporate: 'Corporativo',
    // Confidential
    presetConfidential: 'Confidencial',
    // Report
    presetReport: 'Informe',
    // Signed Document
    presetSigned: 'Documento firmado',
    // CONFIDENTIAL
    confidentialText: 'CONFIDENCIAL',
    // Header
    header: 'Encabezado',
    // Footer
    footer: 'Pie de página',
    // Left
    left: 'Izquierda',
    // Center
    center: 'Centro',
    // Right
    right: 'Derecha',
    // Zone content
    content: 'Contenido de la zona',
    // Empty
    contentEmpty: 'Vacío',
    // Text
    contentText: 'Texto',
    // Page Number
    contentPage: 'Número de página',
    // Total Pages
    contentTotal: 'Total de páginas',
    // Date
    contentDate: 'Fecha',
    // Time
    contentTime: 'Hora',
    // Filename
    contentFilename: 'Nombre de archivo',
    // Document title
    contentTitle: 'Título del documento',
    // Image
    contentImage: 'Imagen',
    // Logo
    contentLogo: 'Logotipo',
    // Signature
    contentSignature: 'Firma',
    // Zone text
    text: 'Texto de la zona',
    // Tokens: {n}, {total}, {date}, {filename}, {title}
    textHint: 'Variables: {n}, {total}, {date}, {filename}, {title}',
    // Document title
    title: 'Título del documento',
    // Upload image
    upload: 'Subir imagen',
    // Header/footer image
    uploadLabel: 'Imagen del encabezado o pie de página',
    // This image could not be read. Try a PNG or JPEG.
    imageError: 'No se ha podido leer esta imagen. Pruebe con un PNG o JPEG.',
    // Choose / Create Signature
    signature: 'Elegir o crear una firma',
    // Choose an image or signature to include this zone in the output.
    imageHint: 'Elija una imagen o una firma para incluir esta zona en la salida.',
    // Image width (pt)
    imageWidth: 'Ancho de la imagen (pt)',
    // Image width
    imageWidthLabel: 'Ancho de la imagen',
    // Font size
    fontSize: 'Tamaño de fuente',
    // Zone font size
    fontSizeLabel: 'Tamaño de fuente de la zona',
    // Bold
    bold: 'Negrita',
    // Italic
    italic: 'Cursiva',
    // Color
    color: 'Color',
    // Zone color
    colorLabel: 'Color de la zona',
    // Upload the matching font style; synthetic styles are not exported.
    syntheticStyle: 'Suba el estilo de fuente correspondiente; los estilos sintéticos no se exportan.',
    // Alignment
    alignment: 'Alineación',
    // Zone alignment
    alignmentLabel: 'Alineación de la zona',
    // left
    alignLeft: 'izquierda',
    // center
    alignCenter: 'centro',
    // right
    alignRight: 'derecha',
    // Opacity
    opacity: 'Opacidad',
    // Zone opacity
    opacityLabel: 'Opacidad de la zona',
    // Margin (pt)
    margin: 'Margen (pt)',
    // Zone margin
    marginLabel: 'Margen de la zona',
    // Page range
    range: 'Intervalo de páginas',
    // Header/footer page range
    rangeLabel: 'Intervalo de páginas del encabezado o pie de página',
    // All pages, or 1-3, 5
    rangePlaceholder: 'Todas las páginas, o 1-3, 5',
    // Odd/even pages
    parityLabel: 'Páginas impares o pares',
    // All pages
    parityAll: 'Todas las páginas',
    // Odd pages
    parityOdd: 'Páginas impares',
    // Even pages
    parityEven: 'Páginas pares',
    // Divider lines
    divider: 'Líneas divisorias',
    // Different first page
    differentFirst: 'Primera página distinta',
    // Edit first-page zones
    editFirst: 'Editar las zonas de la primera página',
  },
};

export default pageNumbers;
