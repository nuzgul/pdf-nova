import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** it: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/page-numbers.ts). Missing or '' keys fall back to English. */
const pageNumbers: DeepPartial<WorkspaceMessages['page-numbers']> = {
  empty: {
    // Choose a PDF
    choose: 'Scegli un PDF',
  },
  modes: {
    // Page Numbers
    pageNumbers: 'Numeri di pagina',
    // Header & Footer
    headerFooter: 'Intestazione e piè di pagina',
  },
  placement: {
    // Placement
    title: 'Posizione',
    // Position
    label: 'Posizione',
    // Top left
    topLeft: 'In alto a sinistra',
    // Top centre
    topCenter: 'In alto al centro',
    // Top right
    topRight: 'In alto a destra',
    // Bottom left
    bottomLeft: 'In basso a sinistra',
    // Bottom centre
    bottomCenter: 'In basso al centro',
    // Bottom right
    bottomRight: 'In basso a destra',
    // T left
    shortTopLeft: 'Alto sx',
    // T centre
    shortTopCenter: 'Alto centro',
    // T right
    shortTopRight: 'Alto dx',
    // B left
    shortBottomLeft: 'Basso sx',
    // B centre
    shortBottomCenter: 'Basso centro',
    // B right
    shortBottomRight: 'Basso dx',
  },
  numbering: {
    // Numbering
    title: 'Numerazione',
    // Numbering pattern
    label: 'Modello di numerazione',
    // Pattern
    pattern: 'Modello',
    // Page {n} of {total}
    patternPageOfTotal: 'Pagina {n} di {total}',
    // {n} / {total}
    patternSlash: '{n} / {total}',
    // — {n} —
    patternDashes: '— {n} —',
    // Page {n}
    patternPage: 'Pagina {n}',
    // {n}
    patternPlain: '{n}',
    // Custom pattern
    custom: 'Modello personalizzato',
    // Tokens: {n}, {total}, {date}
    customHint: 'Segnaposto: {n}, {total}, {date}',
    // Start counter at
    startAt: 'Inizia il conteggio da',
    // Start on page
    startOnPage: 'Inizia dalla pagina',
    // Pages 1–{first} are left without numbers.
    leftBlank: 'Le pagine 1–{first} restano senza numeri.',
  },
  typography: {
    // Typography
    title: 'Tipografia',
    // Font size
    fontSize: 'Dimensione font',
    // Margin
    margin: 'Margine',
    // Colour
    color: 'Colore',
    // Graphite
    graphite: 'Grafite',
    // Black
    black: 'Nero',
    // Indigo
    indigo: 'Indaco',
    // Grey
    grey: 'Grigio',
  },
  headerText: {
    // Header text
    title: 'Testo dell’intestazione',
    // Top left
    topLeft: 'In alto a sinistra',
    // Top right
    topRight: 'In alto a destra',
    // e.g. Q4 Financial Report
    topLeftPlaceholder: 'es. Relazione finanziaria Q4',
    // e.g. Confidential — {date}
    topRightPlaceholder: 'es. Riservato — {date}',
    // Also supports {n}, {total} and {date}.
    topRightHint: 'Supporta anche {n}, {total} e {date}.',
  },
  export: {
    // Export
    title: 'Esportazione',
    // Numbers are added as real text on top of your pages. The original content is not changed.
    note: 'I numeri vengono aggiunti come testo vero sopra le tue pagine. Il contenuto originale non viene modificato.',
    // Add Page Numbers & Download
    run: 'Aggiungi i numeri di pagina e scarica',
    // Apply Header & Footer & Download
    runHeaderFooter: 'Applica intestazione e piè di pagina e scarica',
  },
  steps: {
    // The numbering pattern must include {n}.
    needsToken: 'Il modello di numerazione deve includere {n}.',
    // Reading file…
    reading: 'Lettura del file in corso…',
    // Adding page numbers…
    numbering: 'Aggiunta dei numeri di pagina in corso…',
    // Exporting PDF: {done} / {total} pages
    exporting: 'Esportazione del PDF: {done} / {total} pagine',
  },
  headerFooter: {
    // Layout preset
    preset: 'Preimpostazione del layout',
    // Custom layout
    presetCustom: 'Layout personalizzato',
    // Simple Page Number
    presetSimple: 'Numero di pagina semplice',
    // Corporate
    presetCorporate: 'Aziendale',
    // Confidential
    presetConfidential: 'Confidenziale',
    // Report
    presetReport: 'Relazione',
    // Signed Document
    presetSigned: 'Documento firmato',
    // CONFIDENTIAL
    confidentialText: 'CONFIDENZIALE',
    // Header
    header: 'Intestazione',
    // Footer
    footer: 'Piè di pagina',
    // Left
    left: 'Sinistra',
    // Center
    center: 'Centro',
    // Right
    right: 'Destra',
    // Zone content
    content: 'Contenuto della zona',
    // Empty
    contentEmpty: 'Vuoto',
    // Text
    contentText: 'Testo',
    // Page Number
    contentPage: 'Numero di pagina',
    // Total Pages
    contentTotal: 'Pagine totali',
    // Date
    contentDate: 'Data',
    // Time
    contentTime: 'Ora',
    // Filename
    contentFilename: 'Nome del file',
    // Document title
    contentTitle: 'Titolo del documento',
    // Image
    contentImage: 'Immagine',
    // Logo
    contentLogo: 'Logo',
    // Signature
    contentSignature: 'Firma',
    // Zone text
    text: 'Testo della zona',
    // Tokens: {n}, {total}, {date}, {filename}, {title}
    textHint: 'Segnaposto: {n}, {total}, {date}, {filename}, {title}',
    // Document title
    title: 'Titolo del documento',
    // Upload image
    upload: 'Carica un’immagine',
    // Header/footer image
    uploadLabel: 'Immagine di intestazione/piè di pagina',
    // This image could not be read. Try a PNG or JPEG.
    imageError: 'Impossibile leggere questa immagine. Prova con un PNG o un JPEG.',
    // Choose / Create Signature
    signature: 'Scegli / crea firma',
    // Choose an image or signature to include this zone in the output.
    imageHint: 'Scegli un’immagine o una firma per includere questa zona nel risultato.',
    // Image width (pt)
    imageWidth: 'Larghezza immagine (pt)',
    // Image width
    imageWidthLabel: 'Larghezza immagine',
    // Font size
    fontSize: 'Dimensione font',
    // Zone font size
    fontSizeLabel: 'Dimensione font della zona',
    // Bold
    bold: 'Grassetto',
    // Italic
    italic: 'Corsivo',
    // Color
    color: 'Colore',
    // Zone color
    colorLabel: 'Colore della zona',
    // Upload the matching font style; synthetic styles are not exported.
    syntheticStyle: 'Carica lo stile di font corrispondente; gli stili sintetici non vengono esportati.',
    // Alignment
    alignment: 'Allineamento',
    // Zone alignment
    alignmentLabel: 'Allineamento della zona',
    // left
    alignLeft: 'a sinistra',
    // center
    alignCenter: 'al centro',
    // right
    alignRight: 'a destra',
    // Opacity
    opacity: 'Opacità',
    // Zone opacity
    opacityLabel: 'Opacità della zona',
    // Margin (pt)
    margin: 'Margine (pt)',
    // Zone margin
    marginLabel: 'Margine della zona',
    // Page range
    range: 'Intervallo di pagine',
    // Header/footer page range
    rangeLabel: 'Intervallo di pagine di intestazione/piè di pagina',
    // All pages, or 1-3, 5
    rangePlaceholder: 'Tutte le pagine, oppure 1-3, 5',
    // Odd/even pages
    parityLabel: 'Pagine pari/dispari',
    // All pages
    parityAll: 'Tutte le pagine',
    // Odd pages
    parityOdd: 'Pagine dispari',
    // Even pages
    parityEven: 'Pagine pari',
    // Divider lines
    divider: 'Linee di separazione',
    // Different first page
    differentFirst: 'Prima pagina diversa',
    // Edit first-page zones
    editFirst: 'Modifica le zone della prima pagina',
  },
};

export default pageNumbers;
