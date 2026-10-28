import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** it: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/image-to-pdf.ts). Missing or '' keys fall back to English. */
const imageToPdf: DeepPartial<WorkspaceMessages['image-to-pdf']> = {
  // images
  defaultName: 'immagini',
  pages: {
    // one: {count} page
    one: '{count} pagina',
    // other: {count} pages
    other: '{count} pagine',
  },
  images: {
    // Images
    title: 'Immagini',
    items: {
      // one: {count} item
      one: '{count} elemento',
      // other: {count} items
      other: '{count} elementi',
    },
    // + Add Images
    add: '+ Aggiungi immagini',
    // JPG, PNG, WebP, GIF or BMP
    formats: 'JPG, PNG, WebP, GIF o BMP',
    // Order
    order: 'Ordine',
    // Sort by name
    sortByName: 'Ordina per nome',
    // Reverse order
    reverse: 'Inverti l’ordine',
    // Remove all images
    removeAll: 'Rimuovi tutte le immagini',
    // Remove all
    removeAllTitle: 'Rimuovi tutto',
    // Images, in page order
    listLabel: 'Immagini, in ordine di pagina',
    // Page {page} • {size}
    rowMeta: 'Pagina {page} • {size}',
    // Total size
    totalSize: 'Dimensione totale',
    // {size} in this tab
    inThisTab: '{size} in questa scheda',
  },
  empty: {
    // Choose images
    choose: 'Scegli le immagini',
    // or drop them here — they stay on your device
    hint: 'oppure trascinale qui — restano sul tuo dispositivo',
  },
  preview: {
    // Page preview
    title: 'Anteprima della pagina',
    // Each image becomes one page. Drag images in the list to reorder.
    intro: 'Ogni immagine diventa una pagina. Trascina le immagini nell’elenco per riordinarle.',
    // Page {page}: {name}
    alt: 'Pagina {page}: {name}',
    // Rotate page {page} clockwise
    rotate: 'Ruota la pagina {page} in senso orario',
    // Rotate 90°
    rotateTitle: 'Ruota di 90°',
    // Page {page}
    page: 'Pagina {page}',
    // {degrees}°
    rotation: '{degrees}°',
  },
  settings: {
    // Page Settings
    title: 'Impostazioni della pagina',
    // Page size
    pageSize: 'Formato pagina',
    // Fit to image size
    fit: 'Adatta alla dimensione dell’immagine',
    // A4 (210 × 297 mm)
    a4: 'A4 (210 × 297 mm)',
    // US Letter (8.5 × 11 in)
    letter: 'US Letter (8,5 × 11 in)',
    // US Legal (8.5 × 14 in)
    legal: 'US Legal (8,5 × 14 in)',
    // A3 (297 × 420 mm)
    a3: 'A3 (297 × 420 mm)',
    // A5 (148 × 210 mm)
    a5: 'A5 (148 × 210 mm)',
    // Orientation
    orientation: 'Orientamento',
    // Auto
    auto: 'Automatico',
    // Portrait
    portrait: 'Verticale',
    // Landscape
    landscape: 'Orizzontale',
    // Image placement
    placement: 'Posizionamento dell’immagine',
    // Fit whole image
    contain: 'Adatta l’intera immagine',
    // Fill page
    cover: 'Riempi la pagina',
    // Edges that don’t fit are cropped.
    coverNote: 'I bordi che non entrano vengono ritagliati.',
    // Margin
    margin: 'Margine',
    // None
    marginNone: 'Nessuno',
    // Small
    marginSmall: 'Piccolo',
    // Large
    marginLarge: 'Grande',
    // File name
    fileName: 'Nome del file',
    // JPG and PNG images are embedded without recompression. Phone photos are rotated upright automatically.
    note: 'Le immagini JPG e PNG vengono incorporate senza ricompressione. Le foto scattate con il telefono vengono ruotate automaticamente in posizione dritta.',
    // Create PDF ({pages})
    run: 'Crea PDF ({pages})',
  },
  steps: {
    // Add at least one image.
    noImages: 'Aggiungi almeno un’immagine.',
    // Preparing image {n} of {total}…
    preparing: 'Preparazione dell’immagine {n} di {total}…',
    // “{name}” could not be read. Try re-saving it as JPG or PNG.
    unreadable: 'Impossibile leggere “{name}”. Prova a salvarlo di nuovo come JPG o PNG.',
    // Creating PDF…
    creating: 'Creazione del PDF in corso…',
  },
  scan: {
    // Capture and review
    title: 'Acquisizione e revisione',
    // Scan crop preview
    previewAlt: 'Anteprima del ritaglio della scansione',
    // Start your camera or import a photo. Pages stay on your device.
    idle: 'Avvia la fotocamera o importa una foto. Le pagine restano sul tuo dispositivo.',
    // Start camera
    start: 'Avvia la fotocamera',
    // Stop camera
    stop: 'Arresta la fotocamera',
    // Import photo
    importPhoto: 'Importa foto',
    // Import scan photo
    importLabel: 'Importa foto da scansionare',
    // Crop top
    cropTop: 'Ritaglia in alto',
    // Crop right
    cropRight: 'Ritaglia a destra',
    // Crop bottom
    cropBottom: 'Ritaglia in basso',
    // Crop left
    cropLeft: 'Ritaglia a sinistra',
    // Contrast
    contrast: 'Contrasto',
    // {label}: {value}
    labelValue: '{label}: {value}',
    // {value}%
    percent: '{value}%',
    // {value}×
    times: '{value}×',
    // Scan contrast
    contrastLabel: 'Contrasto della scansione',
    // Grayscale scan
    grayscale: 'Scansione in scala di grigi',
    // Add scanned page
    capture: 'Aggiungi la pagina scansionata',
    // Manual edge crop and contrast. Perspective correction is not applied. Rotate and reorder captured pages below.
    note: 'Ritaglio manuale dei bordi e contrasto. La correzione della prospettiva non viene applicata. Ruota e riordina qui sotto le pagine acquisite.',
    // Camera access is unavailable. Allow camera access or import a photo below.
    cameraUnavailable:
      'L’accesso alla fotocamera non è disponibile. Consenti l’accesso alla fotocamera oppure importa una foto qui sotto.',
    // The page could not be captured. Try another image.
    captureFailed: 'Impossibile acquisire la pagina. Prova con un’altra immagine.',
    // This photo could not be decoded. Choose a JPG or PNG.
    photoUnreadable: 'Impossibile decodificare questa foto. Scegli un file JPG o PNG.',
  },
};

export default imageToPdf;
