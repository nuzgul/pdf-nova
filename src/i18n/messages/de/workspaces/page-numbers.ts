import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/page-numbers.ts). Missing or '' keys fall back to English. */
const pageNumbers: DeepPartial<WorkspaceMessages['page-numbers']> = {
  empty: {
    // Choose a PDF
    choose: 'PDF auswählen',
  },
  modes: {
    // Page Numbers
    pageNumbers: 'Seitenzahlen',
    // Header & Footer
    headerFooter: 'Kopf- & Fußzeile',
  },
  placement: {
    // Placement
    title: 'Platzierung',
    // Position
    label: 'Position',
    // Top left
    topLeft: 'Oben links',
    // Top centre
    topCenter: 'Oben mittig',
    // Top right
    topRight: 'Oben rechts',
    // Bottom left
    bottomLeft: 'Unten links',
    // Bottom centre
    bottomCenter: 'Unten mittig',
    // Bottom right
    bottomRight: 'Unten rechts',
    // T left
    shortTopLeft: 'O. links',
    // T centre
    shortTopCenter: 'O. mittig',
    // T right
    shortTopRight: 'O. rechts',
    // B left
    shortBottomLeft: 'U. links',
    // B centre
    shortBottomCenter: 'U. mittig',
    // B right
    shortBottomRight: 'U. rechts',
  },
  numbering: {
    // Numbering
    title: 'Nummerierung',
    // Numbering pattern
    label: 'Nummerierungsmuster',
    // Pattern
    pattern: 'Muster',
    // Page {n} of {total}
    patternPageOfTotal: 'Seite {n} von {total}',
    // {n} / {total}
    patternSlash: '{n} / {total}',
    // — {n} —
    patternDashes: '— {n} —',
    // Page {n}
    patternPage: 'Seite {n}',
    // {n}
    patternPlain: '{n}',
    // Custom pattern
    custom: 'Eigenes Muster',
    // Tokens: {n}, {total}, {date}
    customHint: 'Platzhalter: {n}, {total}, {date}',
    // Start counter at
    startAt: 'Zähler starten bei',
    // Start on page
    startOnPage: 'Beginnen auf Seite',
    // Pages 1–{first} are left without numbers.
    leftBlank: 'Die Seiten 1–{first} bleiben ohne Nummern.',
  },
  typography: {
    // Typography
    title: 'Typografie',
    // Font size
    fontSize: 'Schriftgröße',
    // Margin
    margin: 'Rand',
    // Colour
    color: 'Farbe',
    // Graphite
    graphite: 'Graphit',
    // Black
    black: 'Schwarz',
    // Indigo
    indigo: 'Indigo',
    // Grey
    grey: 'Grau',
  },
  headerText: {
    // Header text
    title: 'Kopfzeilentext',
    // Top left
    topLeft: 'Oben links',
    // Top right
    topRight: 'Oben rechts',
    // e.g. Q4 Financial Report
    topLeftPlaceholder: 'z. B. Finanzbericht Q4',
    // e.g. Confidential — {date}
    topRightPlaceholder: 'z. B. Vertraulich — {date}',
    // Also supports {n}, {total} and {date}.
    topRightHint: 'Unterstützt auch {n}, {total} und {date}.',
  },
  export: {
    // Export
    title: 'Export',
    // Numbers are added as real text on top of your pages. The original content is not changed.
    note: 'Die Nummern werden als echter Text über Ihre Seiten gesetzt. Der ursprüngliche Inhalt wird nicht verändert.',
    // Add Page Numbers & Download
    run: 'Seitenzahlen hinzufügen & herunterladen',
    // Apply Header & Footer & Download
    runHeaderFooter: 'Kopf- & Fußzeile anwenden & herunterladen',
  },
  steps: {
    // The numbering pattern must include {n}.
    needsToken: 'Das Nummerierungsmuster muss {n} enthalten.',
    // Reading file…
    reading: 'Datei wird gelesen …',
    // Adding page numbers…
    numbering: 'Seitenzahlen werden hinzugefügt …',
    // Exporting PDF: {done} / {total} pages
    exporting: 'PDF wird exportiert: {done} / {total} Seiten',
  },
  headerFooter: {
    // Layout preset
    preset: 'Layout-Vorlage',
    // Custom layout
    presetCustom: 'Eigenes Layout',
    // Simple Page Number
    presetSimple: 'Einfache Seitenzahl',
    // Corporate
    presetCorporate: 'Unternehmen',
    // Confidential
    presetConfidential: 'Vertraulich',
    // Report
    presetReport: 'Bericht',
    // Signed Document
    presetSigned: 'Signiertes Dokument',
    // CONFIDENTIAL
    confidentialText: 'VERTRAULICH',
    // Header
    header: 'Kopfzeile',
    // Footer
    footer: 'Fußzeile',
    // Left
    left: 'Links',
    // Center
    center: 'Mitte',
    // Right
    right: 'Rechts',
    // Zone content
    content: 'Inhalt des Bereichs',
    // Empty
    contentEmpty: 'Leer',
    // Text
    contentText: 'Text',
    // Page Number
    contentPage: 'Seitenzahl',
    // Total Pages
    contentTotal: 'Gesamtseitenzahl',
    // Date
    contentDate: 'Datum',
    // Time
    contentTime: 'Uhrzeit',
    // Filename
    contentFilename: 'Dateiname',
    // Document title
    contentTitle: 'Dokumenttitel',
    // Image
    contentImage: 'Bild',
    // Logo
    contentLogo: 'Logo',
    // Signature
    contentSignature: 'Signatur',
    // Zone text
    text: 'Text des Bereichs',
    // Tokens: {n}, {total}, {date}, {filename}, {title}
    textHint: 'Platzhalter: {n}, {total}, {date}, {filename}, {title}',
    // Document title
    title: 'Dokumenttitel',
    // Upload image
    upload: 'Bild hochladen',
    // Header/footer image
    uploadLabel: 'Bild für Kopf-/Fußzeile',
    // This image could not be read. Try a PNG or JPEG.
    imageError: 'Dieses Bild konnte nicht gelesen werden. Versuchen Sie ein PNG oder JPEG.',
    // Choose / Create Signature
    signature: 'Signatur wählen / erstellen',
    // Choose an image or signature to include this zone in the output.
    imageHint: 'Wählen Sie ein Bild oder eine Signatur, um diesen Bereich in die Ausgabe aufzunehmen.',
    // Image width (pt)
    imageWidth: 'Bildbreite (pt)',
    // Image width
    imageWidthLabel: 'Bildbreite',
    // Font size
    fontSize: 'Schriftgröße',
    // Zone font size
    fontSizeLabel: 'Schriftgröße des Bereichs',
    // Bold
    bold: 'Fett',
    // Italic
    italic: 'Kursiv',
    // Color
    color: 'Farbe',
    // Zone color
    colorLabel: 'Farbe des Bereichs',
    // Upload the matching font style; synthetic styles are not exported.
    syntheticStyle:
      'Laden Sie den passenden Schriftschnitt hoch; synthetische Schriftschnitte werden nicht exportiert.',
    // Alignment
    alignment: 'Ausrichtung',
    // Zone alignment
    alignmentLabel: 'Ausrichtung des Bereichs',
    // left
    alignLeft: 'links',
    // center
    alignCenter: 'zentriert',
    // right
    alignRight: 'rechts',
    // Opacity
    opacity: 'Deckkraft',
    // Zone opacity
    opacityLabel: 'Deckkraft des Bereichs',
    // Margin (pt)
    margin: 'Rand (pt)',
    // Zone margin
    marginLabel: 'Rand des Bereichs',
    // Page range
    range: 'Seitenbereich',
    // Header/footer page range
    rangeLabel: 'Seitenbereich für Kopf-/Fußzeile',
    // All pages, or 1-3, 5
    rangePlaceholder: 'Alle Seiten oder 1-3, 5',
    // Odd/even pages
    parityLabel: 'Ungerade/gerade Seiten',
    // All pages
    parityAll: 'Alle Seiten',
    // Odd pages
    parityOdd: 'Ungerade Seiten',
    // Even pages
    parityEven: 'Gerade Seiten',
    // Divider lines
    divider: 'Trennlinien',
    // Different first page
    differentFirst: 'Andere erste Seite',
    // Edit first-page zones
    editFirst: 'Bereiche der ersten Seite bearbeiten',
  },
};

export default pageNumbers;
