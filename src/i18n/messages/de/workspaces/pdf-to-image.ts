import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/pdf-to-image.ts). Missing or '' keys fall back to English. */
const pdfToImage: DeepPartial<WorkspaceMessages['pdf-to-image']> = {
  // Select all ({count})
  selectAll: 'Alle auswählen ({count})',
  // Convert {pages} to {format}
  convert: '{pages} in {format} konvertieren',
  settings: {
    // Image settings
    title: 'Bildeinstellungen',
    // Image format
    formatLabel: 'Bildformat',
    // Target image format
    formatHeading: 'Zielformat des Bildes',
    png: {
      // PNG Lossless
      title: 'PNG verlustfrei',
      // Sharp text and line art
      body: 'Scharfer Text und Strichzeichnungen',
      // LOSSLESS
      badge: 'VERLUSTFREI',
    },
    jpeg: {
      // JPEG
      title: 'JPEG',
      // Smallest files for photos (quality 92%)
      body: 'Kleinste Dateien für Fotos (Qualität 92 %)',
    },
    webp: {
      // WebP
      title: 'WebP',
      // Modern format, small and sharp
      body: 'Modernes Format, klein und scharf',
      // ECO
      badge: 'ECO',
    },
    // Resolution
    resolution: 'Auflösung',
    // {dpi} DPI
    dpi: '{dpi} DPI',
    // Screen
    screen: 'Bildschirm',
    // Documents
    documents: 'Dokumente',
    // Print
    print: 'Druck',
    // High detail
    highDetail: 'Hohe Detailtreue',
    // Pixel output (page {page})
    pixelOutput: 'Pixelausgabe (Seite {page})',
    // {width} × {height} px
    pixels: '{width} × {height} px',
    // Very large pages are capped at about 36 megapixels to stay within browser limits.
    capped:
      'Sehr große Seiten werden auf etwa 36 Megapixel begrenzt, um die Grenzen des Browsers einzuhalten.',
    // Transparent background
    transparent: 'Transparenter Hintergrund',
    // Leave the page background transparent instead of white.
    transparentHint: 'Den Seitenhintergrund transparent statt weiß lassen.',
    // Not available for JPEG.
    transparentJpeg: 'Für JPEG nicht verfügbar.',
  },
  preview: {
    // Preview: Page {page}
    title: 'Vorschau: Seite {page}',
    // Click a page below to preview it
    hint: 'Unten auf eine Seite klicken, um sie anzuzeigen',
    // Preview of page {page}
    alt: 'Vorschau von Seite {page}',
    // Select pages to convert
    selectPages: 'Seiten zum Konvertieren auswählen',
    // {selected} of {total} selected
    selectedOf: '{selected} von {total} ausgewählt',
  },
  export: {
    // Export
    title: 'Export',
    // Pages to export
    scopeLabel: 'Zu exportierende Seiten',
    // Export scope
    scopeHeading: 'Exportumfang',
    // Selected pages ({count})
    selected: 'Ausgewählte Seiten ({count})',
    // Selected pages
    selectedNoCount: 'Ausgewählte Seiten',
    // Custom page range
    custom: 'Eigener Seitenbereich',
    // Pages
    rangeLabel: 'Seiten',
    // e.g. 1-3, 5
    rangePlaceholder: 'z. B. 1-3, 5',
    // File naming
    namingLabel: 'Dateibenennung',
    // Tokens {tokenName} and {tokenN} — e.g. {example}
    namingHint: 'Platzhalter {tokenName} und {tokenN} – z. B. {example}',
    // Download as one ZIP
    zip: 'Als ein ZIP herunterladen',
    // Recommended for more than one page. Otherwise each image downloads separately.
    zipHint: 'Empfohlen bei mehr als einer Seite. Sonst wird jedes Bild einzeln heruntergeladen.',
    // Images ready
    resultTitle: 'Bilder fertig',
    // Total {size} • {images}
    total: 'Gesamt {size} • {images}',
    images: {
      // one: {count} image
      one: '{count} Bild',
      // other: {count} images
      other: '{count} Bilder',
    },
    // Convert & Download ZIP ({count})
    runZip: 'Konvertieren & ZIP herunterladen ({count})',
    // Convert & Download {format}
    run: 'Konvertieren & {format} herunterladen',
  },
  steps: {
    // Choose at least one page to convert.
    noPages: 'Wählen Sie mindestens eine Seite zum Konvertieren aus.',
    // Rendering page {page} ({n} of {total})…
    rendering: 'Seite {page} wird gerendert ({n} von {total}) …',
    // Packing ZIP…
    packing: 'ZIP wird erstellt …',
    // Your browser could not create an image this large. Try a lower DPI.
    tooLarge: 'Ihr Browser konnte kein so großes Bild erstellen. Versuchen Sie eine niedrigere DPI-Zahl.',
  },
};

export default pdfToImage;
