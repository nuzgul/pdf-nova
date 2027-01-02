import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/scan.ts). Missing or '' keys fall back to English. */
const scan: DeepPartial<WorkspaceMessages['scan']> = {
  // scan
  defaultName: 'scan',
  pages: {
    // one: {count} page
    one: '{count} Seite',
    // other: {count} pages
    other: '{count} Seiten',
  },
  // Nothing is uploaded: your photos are scanned on this device.
  privacy: 'Es wird nichts hochgeladen: Ihre Fotos werden auf diesem Gerät gescannt.',
  empty: {
    // Upload photos
    uploadTitle: 'Fotos hochladen',
    // Use your camera
    cameraTitle: 'Kamera verwenden',
    // Photograph pages one after another. Each one is cropped and flattened automatically.
    cameraHint:
      'Fotografieren Sie die Seiten nacheinander. Jede wird automatisch zugeschnitten und begradigt.',
  },
  upload: {
    // Upload photos
    inputLabel: 'Fotos hochladen',
    // Upload photos
    choose: 'Fotos hochladen',
    // or drop them here. JPG, PNG, WebP or iPhone HEIC photos.
    hint: 'oder hier ablegen. JPG-, PNG-, WebP- oder iPhone-HEIC-Fotos.',
    // Add photos
    add: 'Fotos hinzufügen',
    // or drop photos here
    addHint: 'oder Fotos hier ablegen',
  },
  camera: {
    // Use camera
    use: 'Kamera verwenden',
    // Take photo
    takePhoto: 'Foto aufnehmen',
    // Camera
    title: 'Kamera',
    // Starting the camera…
    starting: 'Kamera wird gestartet …',
    // Capture page
    capture: 'Seite aufnehmen',
    // Stop camera
    stop: 'Kamera beenden',
    // Hold the phone above the page, in good light, and keep the whole page in view.
    tip: 'Halten Sie das Handy über die Seite, bei gutem Licht, und behalten Sie die ganze Seite im Bild.',
    captured: {
      // one: {count} page captured
      one: '{count} Seite aufgenommen',
      // other: {count} pages captured
      other: '{count} Seiten aufgenommen',
    },
    // Camera view
    viewLabel: 'Kameraansicht',
    // Camera access was refused. Allow it in your browser settings, or upload photos instead.
    denied:
      'Der Kamerazugriff wurde verweigert. Erlauben Sie ihn in den Browsereinstellungen oder laden Sie stattdessen Fotos hoch.',
    // No camera could be started on this device or in this browser. Upload photos instead.
    unavailable:
      'Auf diesem Gerät oder in diesem Browser konnte keine Kamera gestartet werden. Laden Sie stattdessen Fotos hoch.',
    // The page could not be captured. Try again.
    captureFailed: 'Die Seite konnte nicht aufgenommen werden. Versuchen Sie es erneut.',
  },
  queue: {
    // Detecting document
    detecting: 'Dokument wird erkannt',
    // Correcting perspective and enhancing
    correcting: 'Perspektive wird korrigiert und Bild optimiert',
    // {step} · page {n} of {total}
    progress: '{step} · Seite {n} von {total}',
  },
  list: {
    // Pages
    title: 'Seiten',
    items: {
      // one: {count} page
      one: '{count} Seite',
      // other: {count} pages
      other: '{count} Seiten',
    },
    // Pages, in PDF order
    label: 'Seiten in PDF-Reihenfolge',
    // Page {page}
    page: 'Seite {page}',
    // Move page {page}. Drag, or use the arrow keys.
    drag: 'Seite {page} verschieben. Ziehen Sie sie oder nutzen Sie die Pfeiltasten.',
    // Remove page {page}
    remove: 'Seite {page} entfernen',
    // Replace the photo of page {page}
    replace: 'Foto von Seite {page} ersetzen',
    // Remove all pages
    removeAll: 'Alle Seiten entfernen',
    // Page {page}
    thumbAlt: 'Seite {page}',
    status: {
      // Waiting
      queued: 'Wartet',
      // Scanning…
      processing: 'Wird gescannt …',
      // Ready
      ready: 'Fertig',
      // Check corners
      check: 'Ecken prüfen',
      // Could not scan
      error: 'Scan fehlgeschlagen',
    },
  },
  errors: {
    // This browser cannot open this image format. Take the photo again as JPG or PNG, or use another browser.
    unreadable:
      'Dieser Browser kann dieses Bildformat nicht öffnen. Nehmen Sie das Foto erneut als JPG oder PNG auf oder verwenden Sie einen anderen Browser.',
    // This photo could not be scanned. The device may have run out of memory: try a smaller photo or fewer pages.
    failed:
      'Dieses Foto konnte nicht gescannt werden. Möglicherweise ist dem Gerät der Arbeitsspeicher ausgegangen: Versuchen Sie es mit einem kleineren Foto oder weniger Seiten.',
    // Try again
    retry: 'Erneut versuchen',
  },
  notices: {
    // No page outline was found, so the whole photo is used. Adjust the corners to crop it to the page.
    notFound:
      'Es wurde kein Seitenrand gefunden, daher wird das ganze Foto verwendet. Passen Sie die Ecken an, um es auf die Seite zuzuschneiden.',
    // Check the corners: the page outline may be slightly off.
    check: 'Prüfen Sie die Ecken: Der Seitenrand liegt möglicherweise leicht daneben.',
    // Check corners
    fix: 'Ecken prüfen',
    lost: {
      // A reflection has burnt out about {percent}% of this page. The text there is not in the photo: take it again without the reflection.
      glare:
        'Eine Spiegelung hat etwa {percent} % dieser Seite überstrahlt. Der Text dort ist nicht im Foto: Nehmen Sie es ohne die Spiegelung erneut auf.',
      // About {percent}% of this page is too dark for its text to show. Take the photo again with more light.
      dark: 'Etwa {percent} % dieser Seite sind zu dunkel, als dass ihr Text sichtbar wäre. Nehmen Sie das Foto mit mehr Licht erneut auf.',
      // This photo is out of focus, so small text may not be readable. Take it again, holding the camera still.
      blur: 'Dieses Foto ist unscharf, daher ist kleiner Text möglicherweise nicht lesbar. Nehmen Sie es erneut auf und halten Sie die Kamera ruhig.',
    },
  },
  preview: {
    // Scanned page {page}
    alt: 'Gescannte Seite {page}',
    // Updating…
    updating: 'Wird aktualisiert …',
    // Preparing the preview…
    placeholder: 'Vorschau wird vorbereitet …',
  },
  toolbar: {
    // Page tools
    label: 'Seitenwerkzeuge',
    // Adjust corners
    adjustCorners: 'Ecken anpassen',
    // Rotate 90° clockwise
    rotate: 'Um 90° im Uhrzeigersinn drehen',
    // Rotate
    rotateShort: 'Drehen',
    // Compare
    compare: 'Vergleichen',
    // Re-scan automatically
    rescan: 'Automatisch neu scannen',
  },
  corners: {
    // Adjust corners
    title: 'Ecken anpassen',
    // Drag each corner onto a corner of the page. With the keyboard, select a corner and use the arrow keys (Shift for bigger steps).
    help: 'Ziehen Sie jede Ecke auf eine Ecke der Seite. Mit der Tastatur wählen Sie eine Ecke aus und verwenden die Pfeiltasten (Umschalttaste für größere Schritte).',
    // {name} corner
    handle: 'Ecke {name}',
    names: {
      // Top left
      tl: 'oben links',
      // Top right
      tr: 'oben rechts',
      // Bottom right
      br: 'unten rechts',
      // Bottom left
      bl: 'unten links',
    },
    // Original photo with the page outline
    photoLabel: 'Originalfoto mit Seitenrand',
    // Auto
    auto: 'Automatisch',
    // Whole photo
    whole: 'Ganzes Foto',
    // Cancel
    cancel: 'Abbrechen',
    // Apply
    apply: 'Übernehmen',
  },
  compare: {
    // Original
    original: 'Original',
    // Scan
    scan: 'Scan',
    // Comparison divider: original on the left, scan on the right
    divider: 'Vergleichsregler: Original links, Scan rechts',
    // Zoom
    zoom: 'Zoom',
    // 1×
    zoom1: '1×',
    // 2×
    zoom2: '2×',
    // Show original
    hold: 'Original anzeigen',
    // Original photo
    originalAlt: 'Originalfoto',
    // Scanned page
    scanAlt: 'Gescannte Seite',
  },
  filter: {
    // Filter
    title: 'Filter',
    // Scan filters
    label: 'Scanfilter',
    // Auto
    auto: 'Automatisch',
    // Original
    original: 'Original',
    // Enhanced colour
    color: 'Verbesserte Farbe',
    // Grayscale
    gray: 'Graustufen',
    // Black & white
    bw: 'Schwarzweiß',
    // Clean paper
    clean: 'Sauberes Papier',
    // Receipt
    receipt: 'Kassenbon',
  },
  adjust: {
    // Adjust
    title: 'Anpassen',
    // Brightness
    brightness: 'Helligkeit',
    // Contrast
    contrast: 'Kontrast',
    // Sharpness
    sharpness: 'Schärfe',
    // Filter strength
    strength: 'Filterstärke',
    // Reset
    reset: 'Zurücksetzen',
    // The Original filter keeps the photo as it is, so these sliders have no effect.
    originalNote:
      'Der Filter „Original“ belässt das Foto unverändert, daher haben diese Regler keine Wirkung.',
  },
  applyAll: {
    // Apply to all pages
    title: 'Auf alle Seiten anwenden',
    // Copies the filter and adjustments of this page to every page. Each page keeps its own corners.
    hint: 'Überträgt Filter und Anpassungen dieser Seite auf alle Seiten. Jede Seite behält ihre eigenen Ecken.',
    // Apply to all pages
    button: 'Auf alle Seiten anwenden',
  },
  pdf: {
    // PDF
    title: 'PDF',
    // File name
    fileName: 'Dateiname',
    // PDF type
    type: 'PDF-Typ',
    // Standard
    standard: 'Standard',
    // Searchable
    searchable: 'Durchsuchbar',
    // Text languages (1 to 3)
    languages: 'Textsprachen (1 bis 3)',
    // Text recognition runs on this device and downloads the language data the first time. It is not perfect: check important text.
    ocrNote:
      'Die Texterkennung läuft auf diesem Gerät und lädt beim ersten Mal die Sprachdaten herunter. Sie ist nicht fehlerfrei: Prüfen Sie wichtige Texte.',
    // Page size
    pageSize: 'Seitenformat',
    // Auto (keeps the page proportions)
    sizeAuto: 'Automatisch (Seitenverhältnis bleibt erhalten)',
    // A4
    sizeA4: 'A4',
    // US Letter
    sizeLetter: 'US Letter',
    // US Legal
    sizeLegal: 'US Legal',
    // Quality
    quality: 'Qualität',
    // Small file
    qualitySmall: 'Kleine Datei',
    // Balanced
    qualityBalanced: 'Ausgewogen',
    // High quality
    qualityHigh: 'Hohe Qualität',
    // Download PDF ({pages})
    run: 'PDF herunterladen ({pages})',
  },
  languages: {
    // English
    eng: 'Englisch',
    // French
    fra: 'Französisch',
    // Arabic
    ara: 'Arabisch',
    // Spanish
    spa: 'Spanisch',
    // German
    deu: 'Deutsch',
    // Italian
    ita: 'Italienisch',
  },
  steps: {
    // Add at least one photo.
    noPages: 'Fügen Sie mindestens ein Foto hinzu.',
    // Scanning page {page} of {total}
    page: 'Seite {page} von {total} wird gescannt',
    // Creating PDF
    pdf: 'PDF wird erstellt',
    // Loading text recognition {percent}%
    ocrEngine: 'Texterkennung wird geladen {percent} %',
    // Reading page {page} of {total}
    ocrPage: 'Seite {page} von {total} wird gelesen',
    // Adding the text layer
    ocrLayer: 'Textebene wird hinzugefügt',
  },
  result: {
    reduced: {
      // one: {count} page was saved at a lower resolution because this device ran out of memory.
      one: '{count} Seite wurde mit niedrigerer Auflösung gespeichert, weil dem Gerät der Arbeitsspeicher ausgegangen ist.',
      // other: {count} pages were saved at a lower resolution because this device ran out of memory.
      other:
        '{count} Seiten wurden mit niedrigerer Auflösung gespeichert, weil dem Gerät der Arbeitsspeicher ausgegangen ist.',
    },
    // Text recognition could not run; the PDF was saved without a text layer.
    ocrFailed: 'Die Texterkennung konnte nicht ausgeführt werden; das PDF wurde ohne Textebene gespeichert.',
    // No text was recognised, so the PDF has no text layer.
    ocrNone: 'Es wurde kein Text erkannt, daher hat das PDF keine Textebene.',
    ocrDone: {
      // one: Text layer added to {count} page.
      one: 'Textebene zu {count} Seite hinzugefügt.',
      // other: Text layer added to {count} pages.
      other: 'Textebene zu {count} Seiten hinzugefügt.',
    },
    skipped: {
      // one: {count} photo that could not be scanned was left out.
      one: '{count} Foto, das nicht gescannt werden konnte, wurde ausgelassen.',
      // other: {count} photos that could not be scanned were left out.
      other: '{count} Fotos, die nicht gescannt werden konnten, wurden ausgelassen.',
    },
    // Share
    share: 'Teilen',
    // Continue with
    continueWith: 'Weiter mit',
    // Edit PDF
    edit: 'PDF bearbeiten',
    // Merge PDF
    merge: 'PDF zusammenfügen',
    // Compress PDF
    compress: 'PDF komprimieren',
  },
};

export default scan;
