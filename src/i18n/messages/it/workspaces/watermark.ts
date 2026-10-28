import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** it: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/watermark.ts). Missing or '' keys fall back to English. */
const watermark: DeepPartial<WorkspaceMessages['watermark']> = {
  empty: {
    // Choose a PDF
    choose: 'Scegli un PDF',
  },
  mark: {
    // Mark configuration
    title: 'Configurazione della filigrana',
    // Watermark type
    type: 'Tipo di filigrana',
    // Text
    text: 'Testo',
    // Image
    image: 'Immagine',
  },
  text: {
    // Watermark text
    label: 'Testo della filigrana',
    // Tokens: {n} (page number), {date}
    hint: 'Segnaposto: {n} (numero di pagina), {date}',
    // Ink colour
    ink: 'Colore dell’inchiostro',
    // Indigo
    indigo: 'Indaco',
    // Red
    red: 'Rosso',
    // Graphite
    graphite: 'Grafite',
    // Green
    green: 'Verde',
  },
  presets: {
    // CONFIDENTIAL
    confidential: 'CONFIDENZIALE',
    // DRAFT
    draft: 'BOZZA',
    // DO NOT COPY
    doNotCopy: 'NON COPIARE',
    // APPROVED
    approved: 'APPROVATO',
    // SAMPLE
    sample: 'CAMPIONE',
  },
  logo: {
    // Watermark image
    label: 'Immagine della filigrana',
    // Chosen watermark image
    alt: 'Immagine della filigrana scelta',
    // Remove watermark image
    remove: 'Rimuovi l’immagine della filigrana',
    // Choose another image
    chooseAnother: 'Scegli un’altra immagine',
    // Choose image (PNG or JPG)
    choose: 'Scegli un’immagine (PNG o JPG)',
    // Watermark image file
    file: 'File immagine della filigrana',
    // This image could not be read. Use a PNG or JPG file.
    error: 'Impossibile leggere questa immagine. Usa un file PNG o JPG.',
    // PNG transparency is kept. The picture is embedded in the PDF; it is not uploaded anywhere.
    note: 'La trasparenza dei PNG viene mantenuta. L’immagine viene incorporata nel PDF; non viene caricata da nessuna parte.',
  },
  settings: {
    // Transparency
    transparency: 'Trasparenza',
    // Size
    size: 'Dimensione',
    // {value} pt
    points: '{value} pt',
    // {percent} of page width
    ofPageWidth: '{percent} della larghezza della pagina',
    // Image size
    imageSize: 'Dimensione dell’immagine',
    // Angle
    angle: 'Angolo',
    // {label} ({angle}°)
    anglePreset: '{label} ({angle}°)',
    // Horizontal
    horizontal: 'Orizzontale',
    // Diagonal
    diagonal: 'Diagonale',
    // Subtle
    subtle: 'Leggera',
  },
  layout: {
    // Layout
    title: 'Layout',
    // Full repeat
    tile: 'Ripetizione completa',
    // Center
    center: 'Al centro',
    // Footer band
    footer: 'Fascia a piè di pagina',
    // Top left
    topLeft: 'In alto a sinistra',
    // Top right
    topRight: 'In alto a destra',
    // Bottom left
    bottomLeft: 'In basso a sinistra',
    // Bottom right
    bottomRight: 'In basso a destra',
  },
  scope: {
    // Application scope
    title: 'Ambito di applicazione',
    // Pages
    label: 'Pagine',
    // All pages
    all: 'Tutte le pagine',
    // All pages ({count})
    allWithCount: 'Tutte le pagine ({count})',
    // Same watermark on every page
    allBody: 'Stessa filigrana su ogni pagina',
    // First page only
    first: 'Solo la prima pagina',
    // Cover page
    firstBody: 'Copertina',
    // Custom pages
    custom: 'Pagine personalizzate',
    // e.g. 2-17
    customBody: 'es. 2-17',
    // Pages
    pages: 'Pagine',
    // e.g. 1-5, 8
    pagesPlaceholder: 'es. 1-5, 8',
  },
  export: {
    // Export
    title: 'Esportazione',
    // The watermark is drawn into each page's content, so it prints and appears in every PDF reader.
    note: 'La filigrana viene disegnata nel contenuto di ogni pagina, quindi viene stampata e compare in qualsiasi lettore PDF.',
    // A picture is stored once in the file and reused on every page.
    noteImage: 'Un’immagine viene memorizzata una sola volta nel file e riutilizzata su ogni pagina.',
    // Add Watermark & Download
    run: 'Aggiungi la filigrana e scarica',
  },
  steps: {
    // Enter the watermark text.
    needsText: 'Inserisci il testo della filigrana.',
    // Choose the watermark image.
    needsImage: 'Scegli l’immagine della filigrana.',
    // Reading file…
    reading: 'Lettura del file in corso…',
    // Stamping {pages}…
    stamping: 'Applicazione della filigrana a {pages}…',
    pages: {
      // one: {count} page
      one: '{count} pagina',
      // other: {count} pages
      other: '{count} pagine',
    },
  },
};

export default watermark;
