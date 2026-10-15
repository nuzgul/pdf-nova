import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/extract-images.ts). Missing or '' keys fall back to English. */
const extractImages: DeepPartial<WorkspaceMessages['extract-images']> = {
  // Extract images
  run: 'Bilder extrahieren',
  settings: {
    // Extraction settings
    title: 'Extraktionseinstellungen',
    // Pages to read
    pagesLabel: 'Zu lesende Seiten',
    // Hide pictures smaller than
    minSize: 'Bilder ausblenden, die kleiner sind als',
    // px
    minSizeUnit: 'px',
    // Applies to the shorter side. Icons and bullets are often tiny pictures.
    minSizeHint: 'Gilt für die kürzere Seite. Symbole und Aufzählungspunkte sind oft winzige Bilder.',
    // JPEG pictures are saved exactly as they are stored in the PDF — no re-encoding, no quality loss. Everything else (scans, graphics, CMYK, indexed colours, masked pictures) is decoded and saved as PNG; transparency is kept. Pictures drawn inline in a page's content, and vector graphics, are not extracted.
    info: 'JPEG-Bilder werden genau so gespeichert, wie sie im PDF vorliegen – ohne erneute Kodierung und ohne Qualitätsverlust. Alles andere (Scans, Grafiken, CMYK, indizierte Farben, maskierte Bilder) wird dekodiert und als PNG gespeichert; Transparenz bleibt erhalten. Direkt im Seiteninhalt gezeichnete Bilder und Vektorgrafiken werden nicht extrahiert.',
  },
  // Choose the pages and select {run}. Every picture stored in the PDF is listed here to preview and download.
  intro:
    'Wählen Sie die Seiten aus und klicken Sie auf {run}. Jedes im PDF gespeicherte Bild wird hier zur Vorschau und zum Herunterladen aufgelistet.',
  found: {
    // Images found
    title: 'Gefundene Bilder',
    images: {
      // one: {count} image
      one: '{count} Bild',
      // other: {count} images
      other: '{count} Bilder',
    },
    withHidden: {
      // one: {images} ({count} smaller than {min} px hidden)
      one: '{images} ({count} kleiner als {min} px ausgeblendet)',
      // other: {images} ({count} smaller than {min} px hidden)
      other: '{images} ({count} kleiner als {min} px ausgeblendet)',
    },
    // The pictures of this PDF could not be copied as they are stored (the file is encrypted without an open password, or its structure is unusual). They were decoded and saved as PNG instead, so JPEGs are no longer byte for byte the originals.
    reencoded:
      'Die Bilder dieses PDFs konnten nicht so kopiert werden, wie sie gespeichert sind (die Datei ist ohne Öffnungspasswort verschlüsselt, oder ihre Struktur ist ungewöhnlich). Sie wurden stattdessen dekodiert und als PNG gespeichert, daher entsprechen JPEGs nicht mehr Byte für Byte den Originalen.',
    // Reading stopped early to stay within your browser's memory. Run it again for the remaining pages with a custom page range.
    truncated:
      'Das Lesen wurde vorzeitig beendet, um den Speicher Ihres Browsers nicht zu überlasten. Führen Sie es für die restlichen Seiten mit einem eigenen Seitenbereich erneut aus.',
    skipped: {
      // one: {count} picture could not be extracted:
      one: '{count} Bild konnte nicht extrahiert werden:',
      // other: {count} pictures could not be extracted:
      other: '{count} Bilder konnten nicht extrahiert werden:',
    },
    // {width} × {height} px, {pages}: {reason}
    skippedSized: '{width} × {height} px, {pages}: {reason}',
    // {pages}: {reason}
    skippedUnsized: '{pages}: {reason}',
    pages: {
      // one: {count} page {list}
      one: '{count} Seite {list}',
      // other: {count} pages {list}
      other: '{count} Seiten {list}',
    },
    // No pictures were found on these pages. Pages made only of text and vector graphics contain none; a scanned page holds one picture of the whole page.
    none: 'Auf diesen Seiten wurden keine Bilder gefunden. Seiten, die nur aus Text und Vektorgrafiken bestehen, enthalten keine; eine gescannte Seite enthält ein Bild der gesamten Seite.',
    // Every picture found is smaller than {min} px. Lower the size limit to see them.
    allSmall:
      'Jedes gefundene Bild ist kleiner als {min} px. Verringern Sie die Mindestgröße, um sie anzuzeigen.',
    // Select all
    selectAll: 'Alle auswählen',
    // Select none
    selectNone: 'Auswahl aufheben',
    // Download image
    downloadOne: 'Bild herunterladen',
    downloadMany: {
      // one: Download {count} image (ZIP)
      one: '{count} Bild herunterladen (ZIP)',
      // other: Download {count} images (ZIP)
      other: '{count} Bilder herunterladen (ZIP)',
    },
    // Show more ({count} left)
    showMore: 'Mehr anzeigen ({count} übrig)',
  },
  card: {
    // Image {number}, {width} by {height} pixels
    alt: 'Bild {number}, {width} mal {height} Pixel',
    // Select image {number}
    select: 'Bild {number} auswählen',
    // Image {number}
    title: 'Bild {number}',
    // {width} × {height} px • {size}
    size: '{width} × {height} px • {size}',
    pages: {
      // one: {count} Page {list}
      one: '{count} Seite {list}',
      // other: {count} Pages {list}
      other: '{count} Seiten {list}',
    },
    // JPG, as stored in the PDF
    original: 'JPG, wie im PDF gespeichert',
    // PNG from {source}
    converted: 'PNG aus {source}',
    // Download {name}
    download: '{name} herunterladen',
  },
  colors: {
    // RGB
    rgb: 'RGB',
    // Black and white
    blackWhite: 'Schwarzweiß',
    // Grayscale
    grayscale: 'Graustufen',
    // CMYK → RGB
    cmyk: 'CMYK → RGB',
    // Indexed colours → RGB
    indexed: 'Indizierte Farben → RGB',
    // Spot colours → RGB
    spot: 'Volltonfarben → RGB',
  },
  sources: {
    // Stencil mask
    stencil: 'Schablonenmaske',
    // Uncompressed
    uncompressed: 'Unkomprimiert',
    // Image
    image: 'Bild',
  },
  notes: {
    // Stencil mask: painted in the page colour, saved as black on white.
    stencil: 'Schablonenmaske: in der Seitenfarbe gemalt, als Schwarz auf Weiß gespeichert.',
    // Transparency is kept.
    transparency: 'Transparenz bleibt erhalten.',
  },
  reasons: {
    // Larger than {limit} megapixels, too big to decode in the browser.
    tooLarge: 'Größer als {limit} Megapixel, zu groß zum Dekodieren im Browser.',
    // This picture could not be decoded.
    decode: 'Dieses Bild konnte nicht dekodiert werden.',
    // This picture format is not supported.
    unsupported: 'Dieses Bildformat wird nicht unterstützt.',
  },
  steps: {
    // Looking for pictures…
    looking: 'Bilder werden gesucht …',
    // Decoding pictures on page {page} of {total}…
    decoding: 'Bilder auf Seite {page} von {total} werden dekodiert …',
    // Saving pictures…
    saving: 'Bilder werden gespeichert …',
  },
};

export default extractImages;
