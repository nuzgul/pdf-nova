import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** it: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/pdf-to-image.ts). Missing or '' keys fall back to English. */
const pdfToImage: DeepPartial<WorkspaceMessages['pdf-to-image']> = {
  // Select all ({count})
  selectAll: 'Seleziona tutte ({count})',
  // Convert {pages} to {format}
  convert: 'Converti {pages} in {format}',
  settings: {
    // Image settings
    title: 'Impostazioni dell’immagine',
    // Image format
    formatLabel: 'Formato immagine',
    // Target image format
    formatHeading: 'Formato immagine di destinazione',
    png: {
      // PNG Lossless
      title: 'PNG senza perdita',
      // Sharp text and line art
      body: 'Testo e disegni al tratto nitidi',
      // LOSSLESS
      badge: 'SENZA PERDITA',
    },
    jpeg: {
      // JPEG
      title: 'JPEG',
      // Smallest files for photos (quality 92%)
      body: 'File più piccoli per le foto (qualità 92%)',
    },
    webp: {
      // WebP
      title: 'WebP',
      // Modern format, small and sharp
      body: 'Formato moderno, leggero e nitido',
      // ECO
      badge: 'ECO',
    },
    // Resolution
    resolution: 'Risoluzione',
    // {dpi} DPI
    dpi: '{dpi} DPI',
    // Screen
    screen: 'Schermo',
    // Documents
    documents: 'Documenti',
    // Print
    print: 'Stampa',
    // High detail
    highDetail: 'Alta definizione',
    // Pixel output (page {page})
    pixelOutput: 'Output in pixel (pagina {page})',
    // {width} × {height} px
    pixels: '{width} × {height} px',
    // Very large pages are capped at about 36 megapixels to stay within browser limits.
    capped: 'Le pagine molto grandi sono limitate a circa 36 megapixel per rispettare i limiti del browser.',
    // Transparent background
    transparent: 'Sfondo trasparente',
    // Leave the page background transparent instead of white.
    transparentHint: 'Lascia trasparente lo sfondo della pagina invece di bianco.',
    // Not available for JPEG.
    transparentJpeg: 'Non disponibile per JPEG.',
  },
  preview: {
    // Preview: Page {page}
    title: 'Anteprima: pagina {page}',
    // Click a page below to preview it
    hint: 'Clicca su una pagina qui sotto per vederne l’anteprima',
    // Preview of page {page}
    alt: 'Anteprima della pagina {page}',
    // Select pages to convert
    selectPages: 'Seleziona le pagine da convertire',
    // {selected} of {total} selected
    selectedOf: '{selected} di {total} selezionate',
  },
  export: {
    // Export
    title: 'Esportazione',
    // Pages to export
    scopeLabel: 'Pagine da esportare',
    // Export scope
    scopeHeading: 'Ambito dell’esportazione',
    // Selected pages ({count})
    selected: 'Pagine selezionate ({count})',
    // Selected pages
    selectedNoCount: 'Pagine selezionate',
    // Custom page range
    custom: 'Intervallo di pagine personalizzato',
    // Pages
    rangeLabel: 'Pagine',
    // e.g. 1-3, 5
    rangePlaceholder: 'es. 1-3, 5',
    // File naming
    namingLabel: 'Nome dei file',
    // Tokens {tokenName} and {tokenN} — e.g. {example}
    namingHint: 'Segnaposto {tokenName} e {tokenN} — es. {example}',
    // Download as one ZIP
    zip: 'Scarica come un unico ZIP',
    // Recommended for more than one page. Otherwise each image downloads separately.
    zipHint: 'Consigliato per più di una pagina. Altrimenti ogni immagine viene scaricata separatamente.',
    // Images ready
    resultTitle: 'Immagini pronte',
    // Total {size} • {images}
    total: 'Totale {size} • {images}',
    images: {
      // one: {count} image
      one: '{count} immagine',
      // other: {count} images
      other: '{count} immagini',
    },
    // Convert & Download ZIP ({count})
    runZip: 'Converti e scarica ZIP ({count})',
    // Convert & Download {format}
    run: 'Converti e scarica {format}',
  },
  steps: {
    // Choose at least one page to convert.
    noPages: 'Scegli almeno una pagina da convertire.',
    // Rendering page {page} ({n} of {total})…
    rendering: 'Rendering della pagina {page} ({n} di {total})…',
    // Packing ZIP…
    packing: 'Creazione dello ZIP in corso…',
    // Your browser could not create an image this large. Try a lower DPI.
    tooLarge:
      'Il browser non è riuscito a creare un’immagine così grande. Prova con un valore DPI più basso.',
  },
};

export default pdfToImage;
