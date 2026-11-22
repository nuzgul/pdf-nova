import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** it: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/scan.ts). Missing or '' keys fall back to English. */
const scan: DeepPartial<WorkspaceMessages['scan']> = {
  // scan
  defaultName: 'scansione',
  pages: {
    // one: {count} page
    one: '{count} pagina',
    // other: {count} pages
    other: '{count} pagine',
  },
  // Nothing is uploaded: your photos are scanned on this device.
  privacy: 'Non viene caricato nulla: le foto vengono scansionate su questo dispositivo.',
  empty: {
    // Upload photos
    uploadTitle: 'Carica foto',
    // Use your camera
    cameraTitle: 'Usa la fotocamera',
    // Photograph pages one after another. Each one is cropped and flattened automatically.
    cameraHint:
      'Fotografa le pagine una dopo l’altra. Ognuna viene ritagliata e raddrizzata automaticamente.',
  },
  upload: {
    // Upload photos
    inputLabel: 'Carica foto',
    // Upload photos
    choose: 'Carica foto',
    // or drop them here. JPG, PNG, WebP or iPhone HEIC photos.
    hint: 'oppure trascinale qui. Foto JPG, PNG, WebP o HEIC di iPhone.',
    // Add photos
    add: 'Aggiungi foto',
    // or drop photos here
    addHint: 'oppure trascina qui le foto',
  },
  camera: {
    // Use camera
    use: 'Usa la fotocamera',
    // Take photo
    takePhoto: 'Scatta una foto',
    // Camera
    title: 'Fotocamera',
    // Starting the camera…
    starting: 'Avvio della fotocamera…',
    // Capture page
    capture: 'Acquisisci la pagina',
    // Stop camera
    stop: 'Ferma la fotocamera',
    // Hold the phone above the page, in good light, and keep the whole page in view.
    tip: 'Tieni il telefono sopra la pagina, con una buona luce, e inquadra la pagina intera.',
    captured: {
      // one: {count} page captured
      one: '{count} pagina acquisita',
      // other: {count} pages captured
      other: '{count} pagine acquisite',
    },
    // Camera view
    viewLabel: 'Vista della fotocamera',
    // Camera access was refused. Allow it in your browser settings, or upload photos instead.
    denied:
      'L’accesso alla fotocamera è stato negato. Consentilo nelle impostazioni del browser, oppure carica delle foto.',
    // No camera could be started on this device or in this browser. Upload photos instead.
    unavailable:
      'Non è stato possibile avviare alcuna fotocamera su questo dispositivo o in questo browser. Carica delle foto.',
    // The page could not be captured. Try again.
    captureFailed: 'Non è stato possibile acquisire la pagina. Riprova.',
  },
  queue: {
    // Detecting document
    detecting: 'Rilevamento del documento',
    // Correcting perspective and enhancing
    correcting: 'Correzione della prospettiva e miglioramento',
    // {step} · page {n} of {total}
    progress: '{step} · pagina {n} di {total}',
  },
  list: {
    // Pages
    title: 'Pagine',
    items: {
      // one: {count} page
      one: '{count} pagina',
      // other: {count} pages
      other: '{count} pagine',
    },
    // Pages, in PDF order
    label: 'Pagine, in ordine nel PDF',
    // Page {page}
    page: 'Pagina {page}',
    // Move page {page}. Drag, or use the arrow keys.
    drag: 'Sposta la pagina {page}. Trascina, oppure usa i tasti freccia.',
    // Remove page {page}
    remove: 'Rimuovi la pagina {page}',
    // Replace the photo of page {page}
    replace: 'Sostituisci la foto della pagina {page}',
    // Remove all pages
    removeAll: 'Rimuovi tutte le pagine',
    // Page {page}
    thumbAlt: 'Pagina {page}',
    status: {
      // Waiting
      queued: 'In attesa',
      // Scanning…
      processing: 'Scansione…',
      // Ready
      ready: 'Pronta',
      // Check corners
      check: 'Controlla gli angoli',
      // Could not scan
      error: 'Scansione non riuscita',
    },
  },
  errors: {
    // This browser cannot open this image format. Take the photo again as JPG or PNG, or use another browser.
    unreadable:
      'Questo browser non riesce ad aprire questo formato di immagine. Scatta di nuovo la foto in JPG o PNG, oppure usa un altro browser.',
    // This photo could not be scanned. The device may have run out of memory: try a smaller photo or fewer pages.
    failed:
      'Non è stato possibile scansionare questa foto. Il dispositivo potrebbe aver esaurito la memoria: prova con una foto più piccola o con meno pagine.',
    // Try again
    retry: 'Riprova',
  },
  notices: {
    // No page outline was found, so the whole photo is used. Adjust the corners to crop it to the page.
    notFound:
      'Non è stato trovato il contorno della pagina, quindi viene usata l’intera foto. Regola gli angoli per ritagliarla sulla pagina.',
    // Check the corners: the page outline may be slightly off.
    check: 'Controlla gli angoli: il contorno della pagina potrebbe essere leggermente impreciso.',
    // Check corners
    fix: 'Controlla gli angoli',
    lost: {
      // A reflection has burnt out about {percent}% of this page. The text there is not in the photo: take it again without the reflection.
      glare:
        'Un riflesso ha bruciato circa il {percent}% di questa pagina. Il testo in quel punto non è nella foto: scattala di nuovo senza il riflesso.',
      // About {percent}% of this page is too dark for its text to show. Take the photo again with more light.
      dark: 'Circa il {percent}% di questa pagina è troppo scuro perché il suo testo si veda. Scatta di nuovo la foto con più luce.',
      // This photo is out of focus, so small text may not be readable. Take it again, holding the camera still.
      blur: 'Questa foto è sfocata, quindi il testo piccolo potrebbe non essere leggibile. Scattala di nuovo tenendo ferma la fotocamera.',
    },
  },
  preview: {
    // Scanned page {page}
    alt: 'Pagina {page} scansionata',
    // Updating…
    updating: 'Aggiornamento…',
    // Preparing the preview…
    placeholder: 'Preparazione dell’anteprima…',
  },
  toolbar: {
    // Page tools
    label: 'Strumenti della pagina',
    // Adjust corners
    adjustCorners: 'Regola gli angoli',
    // Rotate 90° clockwise
    rotate: 'Ruota di 90° in senso orario',
    // Rotate
    rotateShort: 'Ruota',
    // Compare
    compare: 'Confronta',
    // Re-scan automatically
    rescan: 'Scansiona di nuovo in automatico',
  },
  corners: {
    // Adjust corners
    title: 'Regola gli angoli',
    // Drag each corner onto a corner of the page. With the keyboard, select a corner and use the arrow keys (Shift for bigger steps).
    help: 'Trascina ogni angolo su un angolo della pagina. Con la tastiera, seleziona un angolo e usa i tasti freccia (Maiusc per passi più grandi).',
    // {name} corner
    handle: 'Angolo {name}',
    names: {
      // Top left
      tl: 'in alto a sinistra',
      // Top right
      tr: 'in alto a destra',
      // Bottom right
      br: 'in basso a destra',
      // Bottom left
      bl: 'in basso a sinistra',
    },
    // Original photo with the page outline
    photoLabel: 'Foto originale con il contorno della pagina',
    // Auto
    auto: 'Automatico',
    // Whole photo
    whole: 'Foto intera',
    // Cancel
    cancel: 'Annulla',
    // Apply
    apply: 'Applica',
  },
  compare: {
    // Original
    original: 'Originale',
    // Scan
    scan: 'Scansione',
    // Comparison divider: original on the left, scan on the right
    divider: 'Divisore del confronto: originale a sinistra, scansione a destra',
    // Zoom
    zoom: 'Zoom',
    // 1×
    zoom1: '1×',
    // 2×
    zoom2: '2×',
    // Show original
    hold: 'Mostra l’originale',
    // Original photo
    originalAlt: 'Foto originale',
    // Scanned page
    scanAlt: 'Pagina scansionata',
  },
  filter: {
    // Filter
    title: 'Filtro',
    // Scan filters
    label: 'Filtri di scansione',
    // Auto
    auto: 'Automatico',
    // Original
    original: 'Originale',
    // Enhanced colour
    color: 'Colore migliorato',
    // Grayscale
    gray: 'Scala di grigi',
    // Black & white
    bw: 'Bianco e nero',
    // Clean paper
    clean: 'Carta pulita',
    // Receipt
    receipt: 'Scontrino',
  },
  adjust: {
    // Adjust
    title: 'Regola',
    // Brightness
    brightness: 'Luminosità',
    // Contrast
    contrast: 'Contrasto',
    // Sharpness
    sharpness: 'Nitidezza',
    // Filter strength
    strength: 'Intensità del filtro',
    // Reset
    reset: 'Reimposta',
    // The Original filter keeps the photo as it is, so these sliders have no effect.
    originalNote: 'Il filtro Originale lascia la foto così com’è, quindi questi cursori non hanno effetto.',
  },
  applyAll: {
    // Apply to all pages
    title: 'Applica a tutte le pagine',
    // Copies the filter and adjustments of this page to every page. Each page keeps its own corners.
    hint: 'Copia il filtro e le regolazioni di questa pagina su tutte le pagine. Ogni pagina mantiene i propri angoli.',
    // Apply to all pages
    button: 'Applica a tutte le pagine',
  },
  pdf: {
    // PDF
    title: 'PDF',
    // File name
    fileName: 'Nome del file',
    // PDF type
    type: 'Tipo di PDF',
    // Standard
    standard: 'Standard',
    // Searchable
    searchable: 'Ricercabile',
    // Text languages (1 to 3)
    languages: 'Lingue del testo (da 1 a 3)',
    // Text recognition runs on this device and downloads the language data the first time. It is not perfect: check important text.
    ocrNote:
      'Il riconoscimento del testo avviene su questo dispositivo e la prima volta scarica i dati della lingua. Non è perfetto: controlla i testi importanti.',
    // Page size
    pageSize: 'Formato pagina',
    // Auto (keeps the page proportions)
    sizeAuto: 'Automatico (mantiene le proporzioni della pagina)',
    // A4
    sizeA4: 'A4',
    // US Letter
    sizeLetter: 'US Letter',
    // US Legal
    sizeLegal: 'US Legal',
    // Quality
    quality: 'Qualità',
    // Small file
    qualitySmall: 'File piccolo',
    // Balanced
    qualityBalanced: 'Bilanciata',
    // High quality
    qualityHigh: 'Alta qualità',
    // Download PDF ({pages})
    run: 'Scarica il PDF ({pages})',
  },
  languages: {
    // English
    eng: 'Inglese',
    // French
    fra: 'Francese',
    // Arabic
    ara: 'Arabo',
    // Spanish
    spa: 'Spagnolo',
    // German
    deu: 'Tedesco',
    // Italian
    ita: 'Italiano',
  },
  steps: {
    // Add at least one photo.
    noPages: 'Aggiungi almeno una foto.',
    // Scanning page {page} of {total}
    page: 'Scansione della pagina {page} di {total}',
    // Creating PDF
    pdf: 'Creazione del PDF',
    // Loading text recognition {percent}%
    ocrEngine: 'Caricamento del riconoscimento del testo {percent}%',
    // Reading page {page} of {total}
    ocrPage: 'Lettura della pagina {page} di {total}',
    // Adding the text layer
    ocrLayer: 'Aggiunta del livello di testo',
  },
  result: {
    reduced: {
      // one: {count} page was saved at a lower resolution because this device ran out of memory.
      one: '{count} pagina è stata salvata a una risoluzione inferiore perché il dispositivo ha esaurito la memoria.',
      // other: {count} pages were saved at a lower resolution because this device ran out of memory.
      other:
        '{count} pagine sono state salvate a una risoluzione inferiore perché il dispositivo ha esaurito la memoria.',
    },
    // Text recognition could not run; the PDF was saved without a text layer.
    ocrFailed:
      'Non è stato possibile eseguire il riconoscimento del testo: il PDF è stato salvato senza livello di testo.',
    // No text was recognised, so the PDF has no text layer.
    ocrNone: 'Non è stato riconosciuto alcun testo, quindi il PDF non ha un livello di testo.',
    ocrDone: {
      // one: Text layer added to {count} page.
      one: 'Livello di testo aggiunto a {count} pagina.',
      // other: Text layer added to {count} pages.
      other: 'Livello di testo aggiunto a {count} pagine.',
    },
    skipped: {
      // one: {count} photo that could not be scanned was left out.
      one: '{count} foto che non è stato possibile scansionare è stata esclusa.',
      // other: {count} photos that could not be scanned were left out.
      other: '{count} foto che non è stato possibile scansionare sono state escluse.',
    },
    // Share
    share: 'Condividi',
    // Continue with
    continueWith: 'Continua con',
    // Edit PDF
    edit: 'Modifica PDF',
    // Merge PDF
    merge: 'Unisci PDF',
    // Compress PDF
    compress: 'Comprimi PDF',
  },
};

export default scan;
