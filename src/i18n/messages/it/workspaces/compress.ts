import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** it: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/compress.ts). Missing or '' keys fall back to English. */
const compress: DeepPartial<WorkspaceMessages['compress']> = {
  empty: {
    // Choose a PDF
    choose: 'Scegli un PDF',
  },
  // Compress & Download
  run: 'Comprimi e scarica',
  // Compress PDF
  runPanel: 'Comprimi PDF',
  presets: {
    // Target optimization presets
    heading: 'Preimpostazioni di ottimizzazione',
    // Compression level
    label: 'Livello di compressione',
    // Image size cap
    imageCap: 'Limite dimensione immagini',
    // JPEG quality
    jpegQuality: 'Qualità JPEG',
    // {value} px
    px: '{value} px',
    max: {
      // Maximum Compression
      title: 'Compressione massima',
      // Smallest file for email and web uploads.
      body: 'Il file più piccolo per l’invio via email e i caricamenti sul web.',
      // SMALLEST
      badge: 'PIÙ PICCOLO',
    },
    balanced: {
      // Recommended Balance
      title: 'Equilibrio consigliato',
      // Clear text and good-looking images for sharing.
      body: 'Testo nitido e immagini gradevoli per la condivisione.',
      // RECOMMENDED
      badge: 'CONSIGLIATO',
    },
    high: {
      // High Quality (Print)
      title: 'Alta qualità (stampa)',
      // Keeps images crisp for printing.
      body: 'Mantiene le immagini nitide per la stampa.',
      // PRINT
      badge: 'STAMPA',
    },
    custom: {
      // Custom Fine-Tuning
      title: 'Regolazione personalizzata',
      // Choose image resolution and JPEG quality.
      body: 'Scegli la risoluzione delle immagini e la qualità JPEG.',
      // EXPERT
      badge: 'ESPERTO',
    },
  },
  images: {
    // Image optimisation
    title: 'Ottimizzazione delle immagini',
    // In browser
    local: 'Nel browser',
    // Image resolution cap
    cap: 'Limite di risoluzione delle immagini',
    // 800 (smaller)
    capMin: '800 (più piccolo)',
    // 4000 (sharper)
    capMax: '4000 (più nitido)',
    // Text and vector graphics are never rasterised.
    note: 'Il testo e la grafica vettoriale non vengono mai rasterizzati.',
  },
  cleanup: {
    // Structural clean-up
    title: 'Pulizia strutturale',
    // Remove embedded thumbnails
    thumbnails: 'Rimuovi le miniature incorporate',
    // Readers generate previews on the fly.
    thumbnailsHint: 'I lettori generano le anteprime al volo.',
    // Remove editor data
    editorData: 'Rimuovi i dati dell’editor',
    // Drops private application data (PieceInfo) left by design tools.
    editorDataHint:
      'Elimina i dati privati delle applicazioni (PieceInfo) lasciati dagli strumenti di progettazione.',
    // Remove metadata
    metadata: 'Rimuovi i metadati',
    // Clears author, title and dates.
    metadataHint: 'Cancella autore, titolo e date.',
  },
  comparison: {
    // Visual comparison
    title: 'Confronto visivo',
    // Page {page}
    page: 'Pagina {page}',
    // Compress to compare the result with the original.
    hint: 'Comprimi per confrontare il risultato con l’originale.',
    // Original page
    originalPage: 'Pagina originale',
    // Compressed page
    compressedPage: 'Pagina compressa',
    // Original
    original: 'Originale',
    // Compressed
    compressed: 'Compresso',
    // Compare original and compressed
    slider: 'Confronta originale e compresso',
  },
  breakdown: {
    // Size breakdown
    title: 'Ripartizione delle dimensioni',
    // Before → after
    after: 'Prima → dopo',
    // Current
    current: 'Attuale',
    // Analysing…
    analysing: 'Analisi in corso…',
    // Open a PDF to see what takes up space.
    empty: 'Apri un PDF per vedere cosa occupa spazio.',
    // Images
    images: 'Immagini',
    // Fonts
    fonts: 'Font',
    // Text, vectors & structure
    other: 'Testo, vettori e struttura',
    // {label} ({percent})
    row: '{label} ({percent})',
    // {images} across {pages}.
    contents: '{images} in {pages}.',
    imageCount: {
      // one: {count} image
      one: '{count} immagine',
      // other: {count} images
      other: '{count} immagini',
    },
    pageCount: {
      // one: {count} page
      one: '{count} pagina',
      // other: {count} pages
      other: '{count} pagine',
    },
  },
  result: {
    // Result
    title: 'Risultato',
    // {percent} smaller
    smaller: '{percent} più piccolo',
    optimised: {
      // one: {done} of {count} image optimised.
      one: '{done} di {count} immagine ottimizzata.',
      // other: {done} of {count} images optimised.
      other: '{done} di {count} immagini ottimizzate.',
    },
    // This PDF is already well optimised
    notSmaller: 'Questo PDF è già ben ottimizzato',
    // We couldn't make it smaller with these settings, so we didn't create a new file. Try {max} or a lower resolution cap.
    notSmallerBody:
      'Con queste impostazioni non siamo riusciti a ridurlo, quindi non è stato creato un nuovo file. Prova {max} o un limite di risoluzione più basso.',
    // Try other settings
    tryOther: 'Prova altre impostazioni',
    // Size reduction
    sizeReduction: 'Riduzione delle dimensioni',
    // Original {size}
    original: 'Originale {size}',
    // Result {size}
    resultSize: 'Risultato {size}',
    // unchanged
    unchanged: 'invariato',
  },
  steps: {
    // Reading file…
    reading: 'Lettura del file in corso…',
    // Optimising images and structure…
    optimising: 'Ottimizzazione di immagini e struttura in corso…',
    // Checking result…
    checking: 'Verifica del risultato in corso…',
  },
};

export default compress;
