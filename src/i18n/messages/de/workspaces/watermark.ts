import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/watermark.ts). Missing or '' keys fall back to English. */
const watermark: DeepPartial<WorkspaceMessages['watermark']> = {
  empty: {
    // Choose a PDF
    choose: 'PDF auswählen',
  },
  mark: {
    // Mark configuration
    title: 'Konfiguration des Wasserzeichens',
    // Watermark type
    type: 'Wasserzeichentyp',
    // Text
    text: 'Text',
    // Image
    image: 'Bild',
  },
  text: {
    // Watermark text
    label: 'Wasserzeichentext',
    // Tokens: {n} (page number), {date}
    hint: 'Platzhalter: {n} (Seitenzahl), {date}',
    // Ink colour
    ink: 'Farbe',
    // Indigo
    indigo: 'Indigo',
    // Red
    red: 'Rot',
    // Graphite
    graphite: 'Graphit',
    // Green
    green: 'Grün',
  },
  presets: {
    // CONFIDENTIAL
    confidential: 'VERTRAULICH',
    // DRAFT
    draft: 'ENTWURF',
    // DO NOT COPY
    doNotCopy: 'NICHT KOPIEREN',
    // APPROVED
    approved: 'GENEHMIGT',
    // SAMPLE
    sample: 'MUSTER',
  },
  logo: {
    // Watermark image
    label: 'Wasserzeichenbild',
    // Chosen watermark image
    alt: 'Gewähltes Wasserzeichenbild',
    // Remove watermark image
    remove: 'Wasserzeichenbild entfernen',
    // Choose another image
    chooseAnother: 'Anderes Bild wählen',
    // Choose image (PNG or JPG)
    choose: 'Bild wählen (PNG oder JPG)',
    // Watermark image file
    file: 'Datei des Wasserzeichenbilds',
    // This image could not be read. Use a PNG or JPG file.
    error: 'Dieses Bild konnte nicht gelesen werden. Verwenden Sie eine PNG- oder JPG-Datei.',
    // PNG transparency is kept. The picture is embedded in the PDF; it is not uploaded anywhere.
    note: 'PNG-Transparenz bleibt erhalten. Das Bild wird in das PDF eingebettet; es wird nirgendwohin hochgeladen.',
  },
  settings: {
    // Transparency
    transparency: 'Transparenz',
    // Size
    size: 'Größe',
    // {value} pt
    points: '{value} pt',
    // {percent} of page width
    ofPageWidth: '{percent} der Seitenbreite',
    // Image size
    imageSize: 'Bildgröße',
    // Angle
    angle: 'Winkel',
    // {label} ({angle}°)
    anglePreset: '{label} ({angle}°)',
    // Horizontal
    horizontal: 'Waagerecht',
    // Diagonal
    diagonal: 'Diagonal',
    // Subtle
    subtle: 'Dezent',
  },
  layout: {
    // Layout
    title: 'Anordnung',
    // Full repeat
    tile: 'Gekachelt',
    // Center
    center: 'Mitte',
    // Footer band
    footer: 'Fußzeilenband',
    // Top left
    topLeft: 'Oben links',
    // Top right
    topRight: 'Oben rechts',
    // Bottom left
    bottomLeft: 'Unten links',
    // Bottom right
    bottomRight: 'Unten rechts',
  },
  scope: {
    // Application scope
    title: 'Anwendungsbereich',
    // Pages
    label: 'Seiten',
    // All pages
    all: 'Alle Seiten',
    // All pages ({count})
    allWithCount: 'Alle Seiten ({count})',
    // Same watermark on every page
    allBody: 'Dasselbe Wasserzeichen auf jeder Seite',
    // First page only
    first: 'Nur erste Seite',
    // Cover page
    firstBody: 'Titelseite',
    // Custom pages
    custom: 'Eigene Seiten',
    // e.g. 2-17
    customBody: 'z. B. 2-17',
    // Pages
    pages: 'Seiten',
    // e.g. 1-5, 8
    pagesPlaceholder: 'z. B. 1-5, 8',
  },
  export: {
    // Export
    title: 'Export',
    // The watermark is drawn into each page's content, so it prints and appears in every PDF reader.
    note: 'Das Wasserzeichen wird in den Inhalt jeder Seite gezeichnet, daher wird es mitgedruckt und in jedem PDF-Reader angezeigt.',
    // A picture is stored once in the file and reused on every page.
    noteImage: 'Ein Bild wird einmal in der Datei gespeichert und auf jeder Seite wiederverwendet.',
    // Add Watermark & Download
    run: 'Wasserzeichen hinzufügen & herunterladen',
  },
  steps: {
    // Enter the watermark text.
    needsText: 'Geben Sie den Wasserzeichentext ein.',
    // Choose the watermark image.
    needsImage: 'Wählen Sie das Wasserzeichenbild aus.',
    // Reading file…
    reading: 'Datei wird gelesen …',
    // Stamping {pages}…
    stamping: 'Wasserzeichen wird hinzugefügt ({pages}) …',
    pages: {
      // one: {count} page
      one: '{count} Seite',
      // other: {count} pages
      other: '{count} Seiten',
    },
  },
};

export default watermark;
