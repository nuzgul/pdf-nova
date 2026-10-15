import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/image-to-pdf.ts). Missing or '' keys fall back to English. */
const imageToPdf: DeepPartial<WorkspaceMessages['image-to-pdf']> = {
  // images
  defaultName: 'images',
  pages: {
    // one: {count} page
    one: '{count} page',
    // other: {count} pages
    other: '{count} pages',
  },
  images: {
    // Images
    title: 'Images',
    items: {
      // one: {count} item
      one: '{count} élément',
      // other: {count} items
      other: '{count} éléments',
    },
    // + Add Images
    add: '+ Ajouter des images',
    // JPG, PNG, WebP, GIF or BMP
    formats: 'JPG, PNG, WebP, GIF ou BMP',
    // Order
    order: 'Ordre',
    // Sort by name
    sortByName: 'Trier par nom',
    // Reverse order
    reverse: 'Inverser l’ordre',
    // Remove all images
    removeAll: 'Retirer toutes les images',
    // Remove all
    removeAllTitle: 'Tout retirer',
    // Images, in page order
    listLabel: 'Images, dans l’ordre des pages',
    // Page {page} • {size}
    rowMeta: 'Page {page} • {size}',
    // Total size
    totalSize: 'Taille totale',
    // {size} in this tab
    inThisTab: '{size} dans cet onglet',
  },
  empty: {
    // Choose images
    choose: 'Choisir des images',
    // or drop them here — they stay on your device
    hint: 'ou déposez-les ici : elles restent sur votre appareil',
  },
  preview: {
    // Page preview
    title: 'Aperçu des pages',
    // Each image becomes one page. Drag images in the list to reorder.
    intro: 'Chaque image devient une page. Faites glisser les images dans la liste pour les réorganiser.',
    // Page {page}: {name}
    alt: 'Page {page} : {name}',
    // Rotate page {page} clockwise
    rotate: 'Faire pivoter la page {page} dans le sens des aiguilles d’une montre',
    // Rotate 90°
    rotateTitle: 'Pivoter de 90°',
    // Page {page}
    page: 'Page {page}',
    // {degrees}°
    rotation: '{degrees}°',
  },
  settings: {
    // Page Settings
    title: 'Paramètres des pages',
    // Page size
    pageSize: 'Format de page',
    // Fit to image size
    fit: 'Adapter à la taille de l’image',
    // A4 (210 × 297 mm)
    a4: 'A4 (210 × 297 mm)',
    // US Letter (8.5 × 11 in)
    letter: 'Lettre US (8,5 × 11 po)',
    // US Legal (8.5 × 14 in)
    legal: 'Legal US (8,5 × 14 po)',
    // A3 (297 × 420 mm)
    a3: 'A3 (297 × 420 mm)',
    // A5 (148 × 210 mm)
    a5: 'A5 (148 × 210 mm)',
    // Orientation
    orientation: 'Orientation',
    // Auto
    auto: 'Auto',
    // Portrait
    portrait: 'Portrait',
    // Landscape
    landscape: 'Paysage',
    // Image placement
    placement: 'Placement de l’image',
    // Fit whole image
    contain: 'Image entière',
    // Fill page
    cover: 'Remplir la page',
    // Edges that don’t fit are cropped.
    coverNote: 'Les bords qui dépassent sont rognés.',
    // Margin
    margin: 'Marge',
    // None
    marginNone: 'Aucune',
    // Small
    marginSmall: 'Petite',
    // Large
    marginLarge: 'Grande',
    // File name
    fileName: 'Nom du fichier',
    // JPG and PNG images are embedded without recompression. Phone photos are rotated upright automatically.
    note: 'Les images JPG et PNG sont intégrées sans recompression. Les photos prises au téléphone sont automatiquement redressées.',
    // Create PDF ({pages})
    run: 'Créer le PDF ({pages})',
  },
  steps: {
    // Add at least one image.
    noImages: 'Ajoutez au moins une image.',
    // Preparing image {n} of {total}…
    preparing: 'Préparation de l’image {n} sur {total}…',
    // “{name}” could not be read. Try re-saving it as JPG or PNG.
    unreadable: 'Le fichier « {name} » n’a pas pu être lu. Essayez de le réenregistrer en JPG ou PNG.',
    // Creating PDF…
    creating: 'Création du PDF…',
  },
  scan: {
    // Capture and review
    title: 'Capture et vérification',
    // Scan crop preview
    previewAlt: 'Aperçu du rognage du scan',
    // Start your camera or import a photo. Pages stay on your device.
    idle: 'Démarrez votre caméra ou importez une photo. Les pages restent sur votre appareil.',
    // Start camera
    start: 'Démarrer la caméra',
    // Stop camera
    stop: 'Arrêter la caméra',
    // Import photo
    importPhoto: 'Importer une photo',
    // Import scan photo
    importLabel: 'Importer une photo de scan',
    // Crop top
    cropTop: 'Rogner en haut',
    // Crop right
    cropRight: 'Rogner à droite',
    // Crop bottom
    cropBottom: 'Rogner en bas',
    // Crop left
    cropLeft: 'Rogner à gauche',
    // Contrast
    contrast: 'Contraste',
    // {label}: {value}
    labelValue: '{label} : {value}',
    // {value}%
    percent: '{value} %',
    // {value}×
    times: '{value}×',
    // Scan contrast
    contrastLabel: 'Contraste du scan',
    // Grayscale scan
    grayscale: 'Scan en niveaux de gris',
    // Add scanned page
    capture: 'Ajouter la page numérisée',
    // Manual edge crop and contrast. Perspective correction is not applied. Rotate and reorder captured pages below.
    note: 'Rognage manuel des bords et contraste. La correction de perspective n’est pas appliquée. Faites pivoter et réorganisez les pages capturées ci-dessous.',
    // Camera access is unavailable. Allow camera access or import a photo below.
    cameraUnavailable:
      'L’accès à la caméra n’est pas disponible. Autorisez l’accès à la caméra ou importez une photo ci-dessous.',
    // The page could not be captured. Try another image.
    captureFailed: 'La page n’a pas pu être capturée. Essayez une autre image.',
    // This photo could not be decoded. Choose a JPG or PNG.
    photoUnreadable: 'Cette photo n’a pas pu être décodée. Choisissez un JPG ou un PNG.',
  },
};

export default imageToPdf;
