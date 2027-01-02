import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** it: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/extract-images.ts). Missing or '' keys fall back to English. */
const extractImages: DeepPartial<WorkspaceMessages['extract-images']> = {
  // Extract images
  run: 'Estrai immagini',
  settings: {
    // Extraction settings
    title: 'Impostazioni di estrazione',
    // Pages to read
    pagesLabel: 'Pagine da leggere',
    // Hide pictures smaller than
    minSize: 'Nascondi le immagini più piccole di',
    // px
    minSizeUnit: 'px',
    // Applies to the shorter side. Icons and bullets are often tiny pictures.
    minSizeHint: 'Si applica al lato più corto. Icone e punti elenco sono spesso piccole immagini.',
    // JPEG pictures are saved exactly as they are stored in the PDF — no re-encoding, no quality loss. Everything else (scans, graphics, CMYK, indexed colours, masked pictures) is decoded and saved as PNG; transparency is kept. Pictures drawn inline in a page's content, and vector graphics, are not extracted.
    info: 'Le immagini JPEG vengono salvate esattamente come sono memorizzate nel PDF: nessuna ricodifica, nessuna perdita di qualità. Tutto il resto (scansioni, grafica, CMYK, colori indicizzati, immagini con maschera) viene decodificato e salvato come PNG; la trasparenza viene mantenuta. Le immagini inserite direttamente nel contenuto di una pagina (inline) e la grafica vettoriale non vengono estratte.',
  },
  // Choose the pages and select {run}. Every picture stored in the PDF is listed here to preview and download.
  intro:
    'Scegli le pagine e seleziona {run}. Ogni immagine memorizzata nel PDF viene elencata qui per l’anteprima e il download.',
  found: {
    // Images found
    title: 'Immagini trovate',
    images: {
      // one: {count} image
      one: '{count} immagine',
      // other: {count} images
      other: '{count} immagini',
    },
    withHidden: {
      // one: {images} ({count} smaller than {min} px hidden)
      one: '{images} ({count} più piccola di {min} px nascosta)',
      // other: {images} ({count} smaller than {min} px hidden)
      other: '{images} ({count} più piccole di {min} px nascoste)',
    },
    // The pictures of this PDF could not be copied as they are stored (the file is encrypted without an open password, or its structure is unusual). They were decoded and saved as PNG instead, so JPEGs are no longer byte for byte the originals.
    reencoded:
      'Non è stato possibile copiare le immagini di questo PDF così come sono memorizzate (il file è cifrato senza password di apertura, oppure ha una struttura insolita). Sono state invece decodificate e salvate come PNG, quindi i JPEG non sono più identici byte per byte agli originali.',
    // Reading stopped early to stay within your browser's memory. Run it again for the remaining pages with a custom page range.
    truncated:
      'La lettura si è interrotta in anticipo per restare entro i limiti di memoria del browser. Eseguila di nuovo per le pagine rimanenti con un intervallo di pagine personalizzato.',
    skipped: {
      // one: {count} picture could not be extracted:
      one: 'Non è stato possibile estrarre {count} immagine:',
      // other: {count} pictures could not be extracted:
      other: 'Non è stato possibile estrarre {count} immagini:',
    },
    // {width} × {height} px, {pages}: {reason}
    skippedSized: '{width} × {height} px, {pages}: {reason}',
    // {pages}: {reason}
    skippedUnsized: '{pages}: {reason}',
    pages: {
      // one: {count} page {list}
      one: '{count} pagina {list}',
      // other: {count} pages {list}
      other: '{count} pagine {list}',
    },
    // No pictures were found on these pages. Pages made only of text and vector graphics contain none; a scanned page holds one picture of the whole page.
    none: 'Non sono state trovate immagini in queste pagine. Le pagine composte solo da testo e grafica vettoriale non ne contengono; una pagina scansionata contiene un’unica immagine dell’intera pagina.',
    // Every picture found is smaller than {min} px. Lower the size limit to see them.
    allSmall:
      'Tutte le immagini trovate sono più piccole di {min} px. Riduci il limite di dimensione per vederle.',
    // Select all
    selectAll: 'Seleziona tutte',
    // Select none
    selectNone: 'Deseleziona tutte',
    // Download image
    downloadOne: 'Scarica immagine',
    downloadMany: {
      // one: Download {count} image (ZIP)
      one: 'Scarica {count} immagine (ZIP)',
      // other: Download {count} images (ZIP)
      other: 'Scarica {count} immagini (ZIP)',
    },
    // Show more ({count} left)
    showMore: 'Mostra altre ({count} rimanenti)',
  },
  card: {
    // Image {number}, {width} by {height} pixels
    alt: 'Immagine {number}, {width} per {height} pixel',
    // Select image {number}
    select: 'Seleziona l’immagine {number}',
    // Image {number}
    title: 'Immagine {number}',
    // {width} × {height} px • {size}
    size: '{width} × {height} px • {size}',
    pages: {
      // one: {count} Page {list}
      one: '{count} pagina {list}',
      // other: {count} Pages {list}
      other: '{count} pagine {list}',
    },
    // JPG, as stored in the PDF
    original: 'JPG, così come memorizzato nel PDF',
    // PNG from {source}
    converted: 'PNG da {source}',
    // Download {name}
    download: 'Scarica {name}',
  },
  colors: {
    // RGB
    rgb: 'RGB',
    // Black and white
    blackWhite: 'Bianco e nero',
    // Grayscale
    grayscale: 'Scala di grigi',
    // CMYK → RGB
    cmyk: 'CMYK → RGB',
    // Indexed colours → RGB
    indexed: 'Colori indicizzati → RGB',
    // Spot colours → RGB
    spot: 'Colori spot → RGB',
  },
  sources: {
    // Stencil mask
    stencil: 'Maschera stencil',
    // Uncompressed
    uncompressed: 'Non compressa',
    // Image
    image: 'Immagine',
  },
  notes: {
    // Stencil mask: painted in the page colour, saved as black on white.
    stencil: 'Maschera stencil: dipinta con il colore della pagina, salvata in nero su bianco.',
    // Transparency is kept.
    transparency: 'La trasparenza viene mantenuta.',
  },
  reasons: {
    // Larger than {limit} megapixels, too big to decode in the browser.
    tooLarge: 'Più grande di {limit} megapixel, troppo grande per essere decodificata nel browser.',
    // This picture could not be decoded.
    decode: 'Non è stato possibile decodificare questa immagine.',
    // This picture format is not supported.
    unsupported: 'Questo formato di immagine non è supportato.',
  },
  steps: {
    // Looking for pictures…
    looking: 'Ricerca delle immagini in corso…',
    // Decoding pictures on page {page} of {total}…
    decoding: 'Decodifica delle immagini della pagina {page} di {total}…',
    // Saving pictures…
    saving: 'Salvataggio delle immagini in corso…',
  },
};

export default extractImages;
