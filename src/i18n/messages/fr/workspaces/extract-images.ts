import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/extract-images.ts). Missing or '' keys fall back to English. */
const extractImages: DeepPartial<WorkspaceMessages['extract-images']> = {
  // Extract images
  run: 'Extraire les images',
  settings: {
    // Extraction settings
    title: 'Paramètres d’extraction',
    // Pages to read
    pagesLabel: 'Pages à lire',
    // Hide pictures smaller than
    minSize: 'Masquer les images plus petites que',
    // px
    minSizeUnit: 'px',
    // Applies to the shorter side. Icons and bullets are often tiny pictures.
    minSizeHint: 'S’applique au plus petit côté. Les icônes et les puces sont souvent de minuscules images.',
    // JPEG pictures are saved exactly as they are stored in the PDF — no re-encoding, no quality loss. Everything else (scans, graphics, CMYK, indexed colours, masked pictures) is decoded and saved as PNG; transparency is kept. Pictures drawn inline in a page's content, and vector graphics, are not extracted.
    info: 'Les images JPEG sont enregistrées telles qu’elles sont stockées dans le PDF : sans nouvel encodage, sans perte de qualité. Tout le reste (scans, graphiques, CMJN, couleurs indexées, images avec masque) est décodé et enregistré en PNG ; la transparence est conservée. Les images dessinées directement dans le contenu d’une page et les graphiques vectoriels ne sont pas extraits.',
  },
  // Choose the pages and select {run}. Every picture stored in the PDF is listed here to preview and download.
  intro:
    'Choisissez les pages, puis sélectionnez {run}. Toutes les images stockées dans le PDF sont listées ici pour être prévisualisées et téléchargées.',
  found: {
    // Images found
    title: 'Images trouvées',
    images: {
      // one: {count} image
      one: '{count} image',
      // other: {count} images
      other: '{count} images',
    },
    withHidden: {
      // one: {images} ({count} smaller than {min} px hidden)
      one: '{images} ({count} masquée : moins de {min} px)',
      // other: {images} ({count} smaller than {min} px hidden)
      other: '{images} ({count} masquées : moins de {min} px)',
    },
    // The pictures of this PDF could not be copied as they are stored (the file is encrypted without an open password, or its structure is unusual). They were decoded and saved as PNG instead, so JPEGs are no longer byte for byte the originals.
    reencoded:
      'Les images de ce PDF n’ont pas pu être copiées telles qu’elles sont stockées (le fichier est chiffré sans mot de passe d’ouverture, ou sa structure est inhabituelle). Elles ont été décodées et enregistrées en PNG ; les JPEG ne sont donc plus les originaux octet pour octet.',
    // Reading stopped early to stay within your browser's memory. Run it again for the remaining pages with a custom page range.
    truncated:
      'La lecture s’est arrêtée plus tôt pour rester dans la mémoire de votre navigateur. Relancez l’extraction pour les pages restantes avec une plage de pages personnalisée.',
    skipped: {
      // one: {count} picture could not be extracted:
      one: '{count} image n’a pas pu être extraite :',
      // other: {count} pictures could not be extracted:
      other: '{count} images n’ont pas pu être extraites :',
    },
    // {width} × {height} px, {pages}: {reason}
    skippedSized: '{width} × {height} px, {pages} : {reason}',
    // {pages}: {reason}
    skippedUnsized: '{pages} : {reason}',
    pages: {
      // one: {count} page {list}
      one: '{count} page ({list})',
      // other: {count} pages {list}
      other: '{count} pages ({list})',
    },
    // No pictures were found on these pages. Pages made only of text and vector graphics contain none; a scanned page holds one picture of the whole page.
    none: 'Aucune image n’a été trouvée sur ces pages. Les pages composées uniquement de texte et de graphiques vectoriels n’en contiennent pas ; une page numérisée contient une seule image : la page entière.',
    // Every picture found is smaller than {min} px. Lower the size limit to see them.
    allSmall:
      'Toutes les images trouvées font moins de {min} px. Réduisez la taille minimale pour les afficher.',
    // Select all
    selectAll: 'Tout sélectionner',
    // Select none
    selectNone: 'Tout désélectionner',
    // Download image
    downloadOne: 'Télécharger l’image',
    downloadMany: {
      // one: Download {count} image (ZIP)
      one: 'Télécharger {count} image (ZIP)',
      // other: Download {count} images (ZIP)
      other: 'Télécharger {count} images (ZIP)',
    },
    // Show more ({count} left)
    showMore: 'Afficher plus ({count} restantes)',
  },
  card: {
    // Image {number}, {width} by {height} pixels
    alt: 'Image {number}, {width} × {height} pixels',
    // Select image {number}
    select: 'Sélectionner l’image {number}',
    // Image {number}
    title: 'Image {number}',
    // {width} × {height} px • {size}
    size: '{width} × {height} px • {size}',
    pages: {
      // one: {count} Page {list}
      one: '{count} page ({list})',
      // other: {count} Pages {list}
      other: '{count} pages ({list})',
    },
    // JPG, as stored in the PDF
    original: 'JPG, tel que stocké dans le PDF',
    // PNG from {source}
    converted: 'PNG depuis {source}',
    // Download {name}
    download: 'Télécharger {name}',
  },
  colors: {
    // RGB
    rgb: 'RVB',
    // Black and white
    blackWhite: 'Noir et blanc',
    // Grayscale
    grayscale: 'Niveaux de gris',
    // CMYK → RGB
    cmyk: 'CMJN → RVB',
    // Indexed colours → RGB
    indexed: 'Couleurs indexées → RVB',
    // Spot colours → RGB
    spot: 'Tons directs → RVB',
  },
  sources: {
    // Stencil mask
    stencil: 'Masque d’image',
    // Uncompressed
    uncompressed: 'Non compressé',
    // Image
    image: 'Image',
  },
  notes: {
    // Stencil mask: painted in the page colour, saved as black on white.
    stencil: 'Masque d’image : peint de la couleur de la page, enregistré en noir sur blanc.',
    // Transparency is kept.
    transparency: 'La transparence est conservée.',
  },
  reasons: {
    // Larger than {limit} megapixels, too big to decode in the browser.
    tooLarge: 'Plus de {limit} mégapixels : trop grande pour être décodée dans le navigateur.',
    // This picture could not be decoded.
    decode: 'Cette image n’a pas pu être décodée.',
    // This picture format is not supported.
    unsupported: 'Ce format d’image n’est pas pris en charge.',
  },
  steps: {
    // Looking for pictures…
    looking: 'Recherche des images…',
    // Decoding pictures on page {page} of {total}…
    decoding: 'Décodage des images de la page {page} sur {total}…',
    // Saving pictures…
    saving: 'Enregistrement des images…',
  },
};

export default extractImages;
