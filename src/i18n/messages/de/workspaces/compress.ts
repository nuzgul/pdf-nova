import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/compress.ts). Missing or '' keys fall back to English. */
const compress: DeepPartial<WorkspaceMessages['compress']> = {
  empty: {
    // Choose a PDF
    choose: 'PDF auswählen',
  },
  // Compress & Download
  run: 'Komprimieren & herunterladen',
  // Compress PDF
  runPanel: 'PDF komprimieren',
  presets: {
    // Target optimization presets
    heading: 'Voreinstellungen zur Zieloptimierung',
    // Compression level
    label: 'Komprimierungsstufe',
    // Image size cap
    imageCap: 'Max. Bildgröße',
    // JPEG quality
    jpegQuality: 'JPEG-Qualität',
    // {value} px
    px: '{value} px',
    max: {
      // Maximum Compression
      title: 'Maximale Komprimierung',
      // Smallest file for email and web uploads.
      body: 'Kleinste Datei für E-Mail und Web-Uploads.',
      // SMALLEST
      badge: 'KLEINSTE',
    },
    balanced: {
      // Recommended Balance
      title: 'Empfohlene Balance',
      // Clear text and good-looking images for sharing.
      body: 'Klarer Text und ansehnliche Bilder zum Teilen.',
      // RECOMMENDED
      badge: 'EMPFOHLEN',
    },
    high: {
      // High Quality (Print)
      title: 'Hohe Qualität (Druck)',
      // Keeps images crisp for printing.
      body: 'Hält Bilder für den Druck gestochen scharf.',
      // PRINT
      badge: 'DRUCK',
    },
    custom: {
      // Custom Fine-Tuning
      title: 'Individuelle Feinabstimmung',
      // Choose image resolution and JPEG quality.
      body: 'Bildauflösung und JPEG-Qualität wählen.',
      // EXPERT
      badge: 'EXPERTE',
    },
  },
  images: {
    // Image optimisation
    title: 'Bildoptimierung',
    // In browser
    local: 'Im Browser',
    // Image resolution cap
    cap: 'Obergrenze der Bildauflösung',
    // 800 (smaller)
    capMin: '800 (kleiner)',
    // 4000 (sharper)
    capMax: '4000 (schärfer)',
    // Text and vector graphics are never rasterised.
    note: 'Text und Vektorgrafiken werden nie gerastert.',
  },
  cleanup: {
    // Structural clean-up
    title: 'Strukturbereinigung',
    // Remove embedded thumbnails
    thumbnails: 'Eingebettete Vorschaubilder entfernen',
    // Readers generate previews on the fly.
    thumbnailsHint: 'PDF-Programme erzeugen Vorschauen bei Bedarf selbst.',
    // Remove editor data
    editorData: 'Editor-Daten entfernen',
    // Drops private application data (PieceInfo) left by design tools.
    editorDataHint:
      'Entfernt private Anwendungsdaten (PieceInfo), die von Designprogrammen hinterlassen wurden.',
    // Remove metadata
    metadata: 'Metadaten entfernen',
    // Clears author, title and dates.
    metadataHint: 'Löscht Autor, Titel und Datumsangaben.',
  },
  comparison: {
    // Visual comparison
    title: 'Visueller Vergleich',
    // Page {page}
    page: 'Seite {page}',
    // Compress to compare the result with the original.
    hint: 'Komprimieren, um das Ergebnis mit dem Original zu vergleichen.',
    // Original page
    originalPage: 'Originalseite',
    // Compressed page
    compressedPage: 'Komprimierte Seite',
    // Original
    original: 'Original',
    // Compressed
    compressed: 'Komprimiert',
    // Compare original and compressed
    slider: 'Original und komprimierte Seite vergleichen',
  },
  breakdown: {
    // Size breakdown
    title: 'Größenaufschlüsselung',
    // Before → after
    after: 'Vorher → nachher',
    // Current
    current: 'Aktuell',
    // Analysing…
    analysing: 'Wird analysiert …',
    // Open a PDF to see what takes up space.
    empty: 'Öffnen Sie ein PDF, um zu sehen, was Speicherplatz belegt.',
    // Images
    images: 'Bilder',
    // Fonts
    fonts: 'Schriften',
    // Text, vectors & structure
    other: 'Text, Vektoren & Struktur',
    // {label} ({percent})
    row: '{label} ({percent})',
    // {images} across {pages}.
    contents: '{images} auf {pages}.',
    imageCount: {
      // one: {count} image
      one: '{count} Bild',
      // other: {count} images
      other: '{count} Bilder',
    },
    pageCount: {
      // one: {count} page
      one: '{count} Seite',
      // other: {count} pages
      other: '{count} Seiten',
    },
  },
  result: {
    // Result
    title: 'Ergebnis',
    // {percent} smaller
    smaller: '{percent} kleiner',
    optimised: {
      // one: {done} of {count} image optimised.
      one: '{done} von {count} Bild optimiert.',
      // other: {done} of {count} images optimised.
      other: '{done} von {count} Bildern optimiert.',
    },
    // This PDF is already well optimised
    notSmaller: 'Dieses PDF ist bereits gut optimiert',
    // We couldn't make it smaller with these settings, so we didn't create a new file. Try {max} or a lower resolution cap.
    notSmallerBody:
      'Mit diesen Einstellungen ließ es sich nicht verkleinern, daher haben wir keine neue Datei erstellt. Versuchen Sie {max} oder eine niedrigere Obergrenze der Auflösung.',
    // Try other settings
    tryOther: 'Andere Einstellungen ausprobieren',
    // Size reduction
    sizeReduction: 'Größenreduzierung',
    // Original {size}
    original: 'Original {size}',
    // Result {size}
    resultSize: 'Ergebnis {size}',
    // unchanged
    unchanged: 'unverändert',
  },
  steps: {
    // Reading file…
    reading: 'Datei wird gelesen …',
    // Optimising images and structure…
    optimising: 'Bilder und Struktur werden optimiert …',
    // Checking result…
    checking: 'Ergebnis wird geprüft …',
  },
};

export default compress;
