import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/pdf-to-image.ts). Missing or '' keys fall back to English. */
const pdfToImage: DeepPartial<WorkspaceMessages['pdf-to-image']> = {
  // Select all ({count})
  selectAll: 'Tout sélectionner ({count})',
  // Convert {pages} to {format}
  convert: 'Convertir {pages} en {format}',
  settings: {
    // Image settings
    title: 'Paramètres de l’image',
    // Image format
    formatLabel: 'Format de l’image',
    // Target image format
    formatHeading: 'Format d’image cible',
    png: {
      // PNG Lossless
      title: 'PNG sans perte',
      // Sharp text and line art
      body: 'Texte et tracés nets',
      // LOSSLESS
      badge: 'SANS PERTE',
    },
    jpeg: {
      // JPEG
      title: 'JPEG',
      // Smallest files for photos (quality 92%)
      body: 'Fichiers les plus légers pour les photos (qualité 92 %)',
    },
    webp: {
      // WebP
      title: 'WebP',
      // Modern format, small and sharp
      body: 'Format moderne, léger et net',
      // ECO
      badge: 'ÉCO',
    },
    // Resolution
    resolution: 'Résolution',
    // {dpi} DPI
    dpi: '{dpi} ppp',
    // Screen
    screen: 'Écran',
    // Documents
    documents: 'Documents',
    // Print
    print: 'Impression',
    // High detail
    highDetail: 'Haute précision',
    // Pixel output (page {page})
    pixelOutput: 'Sortie en pixels (page {page})',
    // {width} × {height} px
    pixels: '{width} × {height} px',
    // Very large pages are capped at about 36 megapixels to stay within browser limits.
    capped:
      'Les très grandes pages sont limitées à environ 36 mégapixels pour rester dans les limites du navigateur.',
    // Transparent background
    transparent: 'Arrière-plan transparent',
    // Leave the page background transparent instead of white.
    transparentHint: 'Laisse l’arrière-plan de la page transparent au lieu de blanc.',
    // Not available for JPEG.
    transparentJpeg: 'Indisponible pour le JPEG.',
  },
  preview: {
    // Preview: Page {page}
    title: 'Aperçu : page {page}',
    // Click a page below to preview it
    hint: 'Cliquez sur une page ci-dessous pour l’afficher',
    // Preview of page {page}
    alt: 'Aperçu de la page {page}',
    // Select pages to convert
    selectPages: 'Choisir les pages à convertir',
    // {selected} of {total} selected
    selectedOf: '{selected} sur {total} sélectionnées',
  },
  export: {
    // Export
    title: 'Exporter',
    // Pages to export
    scopeLabel: 'Pages à exporter',
    // Export scope
    scopeHeading: 'Étendue de l’export',
    // Selected pages ({count})
    selected: 'Pages sélectionnées ({count})',
    // Selected pages
    selectedNoCount: 'Pages sélectionnées',
    // Custom page range
    custom: 'Plage de pages personnalisée',
    // Pages
    rangeLabel: 'Pages',
    // e.g. 1-3, 5
    rangePlaceholder: 'ex. 1-3, 5',
    // File naming
    namingLabel: 'Nom des fichiers',
    // Tokens {tokenName} and {tokenN} — e.g. {example}
    namingHint: 'Variables {tokenName} et {tokenN} — p. ex. {example}',
    // Download as one ZIP
    zip: 'Télécharger dans un seul ZIP',
    // Recommended for more than one page. Otherwise each image downloads separately.
    zipHint: 'Recommandé pour plus d’une page. Sinon, chaque image est téléchargée séparément.',
    // Images ready
    resultTitle: 'Images prêtes',
    // Total {size} • {images}
    total: 'Total : {size} • {images}',
    images: {
      // one: {count} image
      one: '{count} image',
      // other: {count} images
      other: '{count} images',
    },
    // Convert & Download ZIP ({count})
    runZip: 'Convertir et télécharger le ZIP ({count})',
    // Convert & Download {format}
    run: 'Convertir et télécharger en {format}',
  },
  steps: {
    // Choose at least one page to convert.
    noPages: 'Choisissez au moins une page à convertir.',
    // Rendering page {page} ({n} of {total})…
    rendering: 'Rendu de la page {page} ({n} sur {total})…',
    // Packing ZIP…
    packing: 'Création du ZIP…',
    // Your browser could not create an image this large. Try a lower DPI.
    tooLarge: 'Votre navigateur n’a pas pu créer une image aussi grande. Essayez une résolution plus basse.',
  },
};

export default pdfToImage;
