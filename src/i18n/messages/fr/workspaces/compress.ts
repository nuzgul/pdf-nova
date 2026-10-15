import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/compress.ts). Missing or '' keys fall back to English. */
const compress: DeepPartial<WorkspaceMessages['compress']> = {
  empty: {
    // Choose a PDF
    choose: 'Choisir un PDF',
  },
  // Compress & Download
  run: 'Compresser et télécharger',
  // Compress PDF
  runPanel: 'Compresser le PDF',
  presets: {
    // Target optimization presets
    heading: 'Préréglages d’optimisation',
    // Compression level
    label: 'Niveau de compression',
    // Image size cap
    imageCap: 'Taille max. des images',
    // JPEG quality
    jpegQuality: 'Qualité JPEG',
    // {value} px
    px: '{value} px',
    max: {
      // Maximum Compression
      title: 'Compression maximale',
      // Smallest file for email and web uploads.
      body: 'Le fichier le plus léger, pour l’e-mail et les envois en ligne.',
      // SMALLEST
      badge: 'LE PLUS LÉGER',
    },
    balanced: {
      // Recommended Balance
      title: 'Équilibre recommandé',
      // Clear text and good-looking images for sharing.
      body: 'Texte net et belles images, idéal pour partager.',
      // RECOMMENDED
      badge: 'RECOMMANDÉ',
    },
    high: {
      // High Quality (Print)
      title: 'Haute qualité (impression)',
      // Keeps images crisp for printing.
      body: 'Garde des images nettes pour l’impression.',
      // PRINT
      badge: 'IMPRESSION',
    },
    custom: {
      // Custom Fine-Tuning
      title: 'Réglage personnalisé',
      // Choose image resolution and JPEG quality.
      body: 'Choisissez la résolution des images et la qualité JPEG.',
      // EXPERT
      badge: 'EXPERT',
    },
  },
  images: {
    // Image optimisation
    title: 'Optimisation des images',
    // In browser
    local: 'Dans le navigateur',
    // Image resolution cap
    cap: 'Résolution maximale des images',
    // 800 (smaller)
    capMin: '800 (plus léger)',
    // 4000 (sharper)
    capMax: '4000 (plus net)',
    // Text and vector graphics are never rasterised.
    note: 'Le texte et les graphiques vectoriels ne sont jamais convertis en images.',
  },
  cleanup: {
    // Structural clean-up
    title: 'Nettoyage de la structure',
    // Remove embedded thumbnails
    thumbnails: 'Supprimer les miniatures intégrées',
    // Readers generate previews on the fly.
    thumbnailsHint: 'Les lecteurs génèrent les aperçus à la volée.',
    // Remove editor data
    editorData: 'Supprimer les données d’éditeur',
    // Drops private application data (PieceInfo) left by design tools.
    editorDataHint:
      'Retire les données privées d’application (PieceInfo) laissées par les outils de création.',
    // Remove metadata
    metadata: 'Supprimer les métadonnées',
    // Clears author, title and dates.
    metadataHint: 'Efface l’auteur, le titre et les dates.',
  },
  comparison: {
    // Visual comparison
    title: 'Comparaison visuelle',
    // Page {page}
    page: 'Page {page}',
    // Compress to compare the result with the original.
    hint: 'Compressez pour comparer le résultat à l’original.',
    // Original page
    originalPage: 'Page d’origine',
    // Compressed page
    compressedPage: 'Page compressée',
    // Original
    original: 'Original',
    // Compressed
    compressed: 'Compressé',
    // Compare original and compressed
    slider: 'Comparer l’original et la version compressée',
  },
  breakdown: {
    // Size breakdown
    title: 'Répartition de la taille',
    // Before → after
    after: 'Avant → après',
    // Current
    current: 'Actuel',
    // Analysing…
    analysing: 'Analyse en cours…',
    // Open a PDF to see what takes up space.
    empty: 'Ouvrez un PDF pour voir ce qui occupe de la place.',
    // Images
    images: 'Images',
    // Fonts
    fonts: 'Polices',
    // Text, vectors & structure
    other: 'Texte, vecteurs et structure',
    // {label} ({percent})
    row: '{label} ({percent})',
    // {images} across {pages}.
    contents: '{images} sur {pages}.',
    imageCount: {
      // one: {count} image
      one: '{count} image',
      // other: {count} images
      other: '{count} images',
    },
    pageCount: {
      // one: {count} page
      one: '{count} page',
      // other: {count} pages
      other: '{count} pages',
    },
  },
  result: {
    // Result
    title: 'Résultat',
    // {percent} smaller
    smaller: 'Taille réduite de {percent}',
    optimised: {
      // one: {done} of {count} image optimised.
      one: '{done} sur {count} image optimisée.',
      // other: {done} of {count} images optimised.
      other: '{done} sur {count} images optimisées.',
    },
    // This PDF is already well optimised
    notSmaller: 'Ce PDF est déjà bien optimisé',
    // We couldn't make it smaller with these settings, so we didn't create a new file. Try {max} or a lower resolution cap.
    notSmallerBody:
      'Nous n’avons pas pu l’alléger avec ces réglages, donc aucun nouveau fichier n’a été créé. Essayez {max} ou une résolution maximale plus basse.',
    // Try other settings
    tryOther: 'Essayer d’autres réglages',
    // Size reduction
    sizeReduction: 'Réduction de taille',
    // Original {size}
    original: 'Original : {size}',
    // Result {size}
    resultSize: 'Résultat : {size}',
    // unchanged
    unchanged: 'inchangé',
  },
  steps: {
    // Reading file…
    reading: 'Lecture du fichier…',
    // Optimising images and structure…
    optimising: 'Optimisation des images et de la structure…',
    // Checking result…
    checking: 'Vérification du résultat…',
  },
};

export default compress;
