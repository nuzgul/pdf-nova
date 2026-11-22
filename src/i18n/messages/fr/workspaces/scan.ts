import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/scan.ts). Missing or '' keys fall back to English. */
const scan: DeepPartial<WorkspaceMessages['scan']> = {
  // scan
  defaultName: 'numerisation',
  pages: {
    // one: {count} page
    one: '{count} page',
    // other: {count} pages
    other: '{count} pages',
  },
  // Nothing is uploaded: your photos are scanned on this device.
  privacy: 'Rien n’est envoyé : vos photos sont numérisées sur cet appareil.',
  empty: {
    // Upload photos
    uploadTitle: 'Importer des photos',
    // Use your camera
    cameraTitle: 'Utiliser l’appareil photo',
    // Photograph pages one after another. Each one is cropped and flattened automatically.
    cameraHint:
      'Photographiez les pages l’une après l’autre. Chacune est rognée et redressée automatiquement.',
  },
  upload: {
    // Upload photos
    inputLabel: 'Importer des photos',
    // Upload photos
    choose: 'Importer des photos',
    // or drop them here. JPG, PNG, WebP or iPhone HEIC photos.
    hint: 'ou déposez-les ici. Photos JPG, PNG, WebP ou HEIC (iPhone).',
    // Add photos
    add: 'Ajouter des photos',
    // or drop photos here
    addHint: 'ou déposez des photos ici',
  },
  camera: {
    // Use camera
    use: 'Utiliser l’appareil photo',
    // Take photo
    takePhoto: 'Prendre une photo',
    // Camera
    title: 'Appareil photo',
    // Starting the camera…
    starting: 'Démarrage de l’appareil photo…',
    // Capture page
    capture: 'Capturer la page',
    // Stop camera
    stop: 'Arrêter l’appareil photo',
    // Hold the phone above the page, in good light, and keep the whole page in view.
    tip: 'Tenez le téléphone au-dessus de la page, dans un bon éclairage, et gardez toute la page dans le cadre.',
    captured: {
      // one: {count} page captured
      one: '{count} page capturée',
      // other: {count} pages captured
      other: '{count} pages capturées',
    },
    // Camera view
    viewLabel: 'Vue de l’appareil photo',
    // Camera access was refused. Allow it in your browser settings, or upload photos instead.
    denied:
      'L’accès à l’appareil photo a été refusé. Autorisez-le dans les paramètres du navigateur, ou importez des photos.',
    // No camera could be started on this device or in this browser. Upload photos instead.
    unavailable:
      'Aucun appareil photo n’a pu être démarré sur cet appareil ou dans ce navigateur. Importez des photos à la place.',
    // The page could not be captured. Try again.
    captureFailed: 'La page n’a pas pu être capturée. Réessayez.',
  },
  queue: {
    // Detecting document
    detecting: 'Détection du document',
    // Correcting perspective and enhancing
    correcting: 'Correction de la perspective et amélioration',
    // {step} · page {n} of {total}
    progress: '{step} · page {n} sur {total}',
  },
  list: {
    // Pages
    title: 'Pages',
    items: {
      // one: {count} page
      one: '{count} page',
      // other: {count} pages
      other: '{count} pages',
    },
    // Pages, in PDF order
    label: 'Pages, dans l’ordre du PDF',
    // Page {page}
    page: 'Page {page}',
    // Move page {page}. Drag, or use the arrow keys.
    drag: 'Déplacer la page {page}. Faites glisser, ou utilisez les touches fléchées.',
    // Remove page {page}
    remove: 'Supprimer la page {page}',
    // Replace the photo of page {page}
    replace: 'Remplacer la photo de la page {page}',
    // Remove all pages
    removeAll: 'Supprimer toutes les pages',
    // Page {page}
    thumbAlt: 'Page {page}',
    status: {
      // Waiting
      queued: 'En attente',
      // Scanning…
      processing: 'Numérisation…',
      // Ready
      ready: 'Prête',
      // Check corners
      check: 'Vérifier les coins',
      // Could not scan
      error: 'Numérisation impossible',
    },
  },
  errors: {
    // This browser cannot open this image format. Take the photo again as JPG or PNG, or use another browser.
    unreadable:
      'Ce navigateur ne peut pas ouvrir ce format d’image. Reprenez la photo en JPG ou PNG, ou utilisez un autre navigateur.',
    // This photo could not be scanned. The device may have run out of memory: try a smaller photo or fewer pages.
    failed:
      'Cette photo n’a pas pu être numérisée. L’appareil manque peut-être de mémoire : essayez une photo plus petite ou moins de pages.',
    // Try again
    retry: 'Réessayer',
  },
  notices: {
    // No page outline was found, so the whole photo is used. Adjust the corners to crop it to the page.
    notFound:
      'Aucun contour de page n’a été trouvé : la photo entière est utilisée. Ajustez les coins pour la rogner à la page.',
    // Check the corners: the page outline may be slightly off.
    check: 'Vérifiez les coins : le contour de la page est peut-être légèrement décalé.',
    // Check corners
    fix: 'Vérifier les coins',
    lost: {
      // A reflection has burnt out about {percent}% of this page. The text there is not in the photo: take it again without the reflection.
      glare:
        'Un reflet a brûlé environ {percent} % de cette page. Le texte à cet endroit n’est pas dans la photo : reprenez-la sans le reflet.',
      // About {percent}% of this page is too dark for its text to show. Take the photo again with more light.
      dark: 'Environ {percent} % de cette page est trop sombre pour que son texte apparaisse. Reprenez la photo avec plus de lumière.',
      // This photo is out of focus, so small text may not be readable. Take it again, holding the camera still.
      blur: 'Cette photo est floue : le petit texte risque d’être illisible. Reprenez-la en tenant l’appareil immobile.',
    },
  },
  preview: {
    // Scanned page {page}
    alt: 'Page numérisée {page}',
    // Updating…
    updating: 'Mise à jour…',
    // Preparing the preview…
    placeholder: 'Préparation de l’aperçu…',
  },
  toolbar: {
    // Page tools
    label: 'Outils de la page',
    // Adjust corners
    adjustCorners: 'Ajuster les coins',
    // Rotate 90° clockwise
    rotate: 'Pivoter de 90° dans le sens horaire',
    // Rotate
    rotateShort: 'Pivoter',
    // Compare
    compare: 'Comparer',
    // Re-scan automatically
    rescan: 'Renumériser automatiquement',
  },
  corners: {
    // Adjust corners
    title: 'Ajuster les coins',
    // Drag each corner onto a corner of the page. With the keyboard, select a corner and use the arrow keys (Shift for bigger steps).
    help: 'Faites glisser chaque coin sur un coin de la page. Au clavier, sélectionnez un coin et utilisez les touches fléchées (Maj pour des pas plus grands).',
    // {name} corner
    handle: 'Coin {name}',
    names: {
      // Top left
      tl: 'supérieur gauche',
      // Top right
      tr: 'supérieur droit',
      // Bottom right
      br: 'inférieur droit',
      // Bottom left
      bl: 'inférieur gauche',
    },
    // Original photo with the page outline
    photoLabel: 'Photo d’origine avec le contour de la page',
    // Auto
    auto: 'Auto',
    // Whole photo
    whole: 'Photo entière',
    // Cancel
    cancel: 'Annuler',
    // Apply
    apply: 'Appliquer',
  },
  compare: {
    // Original
    original: 'Original',
    // Scan
    scan: 'Numérisation',
    // Comparison divider: original on the left, scan on the right
    divider: 'Séparateur de comparaison : original à gauche, numérisation à droite',
    // Zoom
    zoom: 'Zoom',
    // 1×
    zoom1: '1×',
    // 2×
    zoom2: '2×',
    // Show original
    hold: 'Afficher l’original',
    // Original photo
    originalAlt: 'Photo d’origine',
    // Scanned page
    scanAlt: 'Page numérisée',
  },
  filter: {
    // Filter
    title: 'Filtre',
    // Scan filters
    label: 'Filtres de numérisation',
    // Auto
    auto: 'Auto',
    // Original
    original: 'Original',
    // Enhanced colour
    color: 'Couleurs améliorées',
    // Grayscale
    gray: 'Niveaux de gris',
    // Black & white
    bw: 'Noir et blanc',
    // Clean paper
    clean: 'Papier net',
    // Receipt
    receipt: 'Ticket',
  },
  adjust: {
    // Adjust
    title: 'Réglages',
    // Brightness
    brightness: 'Luminosité',
    // Contrast
    contrast: 'Contraste',
    // Sharpness
    sharpness: 'Netteté',
    // Filter strength
    strength: 'Intensité du filtre',
    // Reset
    reset: 'Réinitialiser',
    // The Original filter keeps the photo as it is, so these sliders have no effect.
    originalNote: 'Le filtre Original garde la photo telle quelle : ces curseurs n’ont donc aucun effet.',
  },
  applyAll: {
    // Apply to all pages
    title: 'Appliquer à toutes les pages',
    // Copies the filter and adjustments of this page to every page. Each page keeps its own corners.
    hint: 'Copie le filtre et les réglages de cette page sur toutes les pages. Chaque page garde ses propres coins.',
    // Apply to all pages
    button: 'Appliquer à toutes les pages',
  },
  pdf: {
    // PDF
    title: 'PDF',
    // File name
    fileName: 'Nom du fichier',
    // PDF type
    type: 'Type de PDF',
    // Standard
    standard: 'Standard',
    // Searchable
    searchable: 'Recherchable',
    // Text languages (1 to 3)
    languages: 'Langues du texte (1 à 3)',
    // Text recognition runs on this device and downloads the language data the first time. It is not perfect: check important text.
    ocrNote:
      'La reconnaissance du texte s’exécute sur cet appareil et télécharge les données de langue la première fois. Elle n’est pas parfaite : vérifiez les textes importants.',
    // Page size
    pageSize: 'Format de page',
    // Auto (keeps the page proportions)
    sizeAuto: 'Auto (conserve les proportions de la page)',
    // A4
    sizeA4: 'A4',
    // US Letter
    sizeLetter: 'US Letter',
    // US Legal
    sizeLegal: 'US Legal',
    // Quality
    quality: 'Qualité',
    // Small file
    qualitySmall: 'Fichier léger',
    // Balanced
    qualityBalanced: 'Équilibrée',
    // High quality
    qualityHigh: 'Haute qualité',
    // Download PDF ({pages})
    run: 'Télécharger le PDF ({pages})',
  },
  languages: {
    // English
    eng: 'Anglais',
    // French
    fra: 'Français',
    // Arabic
    ara: 'Arabe',
    // Spanish
    spa: 'Espagnol',
    // German
    deu: 'Allemand',
    // Italian
    ita: 'Italien',
  },
  steps: {
    // Add at least one photo.
    noPages: 'Ajoutez au moins une photo.',
    // Scanning page {page} of {total}
    page: 'Numérisation de la page {page} sur {total}',
    // Creating PDF
    pdf: 'Création du PDF',
    // Loading text recognition {percent}%
    ocrEngine: 'Chargement de la reconnaissance du texte {percent} %',
    // Reading page {page} of {total}
    ocrPage: 'Lecture de la page {page} sur {total}',
    // Adding the text layer
    ocrLayer: 'Ajout de la couche de texte',
  },
  result: {
    reduced: {
      // one: {count} page was saved at a lower resolution because this device ran out of memory.
      one: '{count} page a été enregistrée en résolution réduite, faute de mémoire sur cet appareil.',
      // other: {count} pages were saved at a lower resolution because this device ran out of memory.
      other: '{count} pages ont été enregistrées en résolution réduite, faute de mémoire sur cet appareil.',
    },
    // Text recognition could not run; the PDF was saved without a text layer.
    ocrFailed:
      'La reconnaissance du texte n’a pas pu s’exécuter : le PDF a été enregistré sans couche de texte.',
    // No text was recognised, so the PDF has no text layer.
    ocrNone: 'Aucun texte n’a été reconnu : le PDF n’a donc pas de couche de texte.',
    ocrDone: {
      // one: Text layer added to {count} page.
      one: 'Couche de texte ajoutée à {count} page.',
      // other: Text layer added to {count} pages.
      other: 'Couche de texte ajoutée à {count} pages.',
    },
    skipped: {
      // one: {count} photo that could not be scanned was left out.
      one: '{count} photo impossible à numériser a été ignorée.',
      // other: {count} photos that could not be scanned were left out.
      other: '{count} photos impossibles à numériser ont été ignorées.',
    },
    // Share
    share: 'Partager',
    // Continue with
    continueWith: 'Continuer avec',
    // Edit PDF
    edit: 'Modifier le PDF',
    // Merge PDF
    merge: 'Fusionner des PDF',
    // Compress PDF
    compress: 'Compresser le PDF',
  },
};

export default scan;
