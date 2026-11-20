import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/editor.ts). Missing or '' keys fall back to English. */
const editor: DeepPartial<WorkspaceMessages['editor']> = {
  tools: {
    select: {
      // Select & Move
      label: 'Auswählen & verschieben',
      // Select, move and resize objects
      hint: 'Objekte auswählen, verschieben und in der Größe ändern',
    },
    editText: {
      // Edit Text
      label: 'Text bearbeiten',
      // Click existing text to edit the paragraph, or drag it to move it
      hint: 'Auf vorhandenen Text klicken, um den Absatz zu bearbeiten, oder ihn ziehen, um ihn zu verschieben',
    },
    text: {
      // Add Text
      label: 'Text hinzufügen',
      // Click or drag to add a text box
      hint: 'Klicken oder ziehen, um ein Textfeld hinzuzufügen',
    },
    highlight: {
      // Highlight
      label: 'Hervorheben',
      // Drag over text to highlight it
      hint: 'Über Text ziehen, um ihn hervorzuheben',
    },
    note: {
      // Comment
      label: 'Kommentar',
      // Click to place a comment
      hint: 'Klicken, um einen Kommentar zu platzieren',
    },
    ink: {
      // Draw
      label: 'Zeichnen',
      // Draw freehand
      hint: 'Freihand zeichnen',
    },
    rect: {
      // Rectangle
      label: 'Rechteck',
      // Drag to draw a rectangle
      hint: 'Ziehen, um ein Rechteck zu zeichnen',
    },
    ellipse: {
      // Ellipse
      label: 'Ellipse',
      // Drag to draw an ellipse
      hint: 'Ziehen, um eine Ellipse zu zeichnen',
    },
    line: {
      // Line
      label: 'Linie',
      // Drag to draw a line
      hint: 'Ziehen, um eine Linie zu zeichnen',
    },
    arrow: {
      // Arrow
      label: 'Pfeil',
      // Drag to draw an arrow
      hint: 'Ziehen, um einen Pfeil zu zeichnen',
    },
    image: {
      // Image
      label: 'Bild',
      // Insert a JPG or PNG image
      hint: 'Ein JPG- oder PNG-Bild einfügen',
    },
    whiteout: {
      // Whiteout
      label: 'Weiß abdecken',
      // Cover content with white (visual only)
      hint: 'Inhalt mit Weiß abdecken (nur optisch)',
    },
    link: {
      // Link
      label: 'Link',
      // Drag over an area to make it a link
      hint: 'Über einen Bereich ziehen, um ihn zu einem Link zu machen',
    },
    signature: {
      // Signature
      label: 'Signatur',
      // Draw, type or upload a signature
      hint: 'Signatur zeichnen, tippen oder hochladen',
    },
    redact: {
      // Redact
      label: 'Schwärzen',
      // Keep your edits and open permanent redaction settings
      hint: 'Änderungen behalten und die Einstellungen zum dauerhaften Schwärzen öffnen',
    },
    date: {
      // Date
      label: 'Datum',
      // Insert today's date
      hint: 'Heutiges Datum einfügen',
    },
  },
  toolbar: {
    // Undo
    undo: 'Rückgängig',
    // Undo (Ctrl+Z)
    undoTitle: 'Rückgängig (Strg+Z)',
    // Redo
    redo: 'Wiederholen',
    // Redo (Ctrl+Shift+Z)
    redoTitle: 'Wiederholen (Strg+Umschalt+Z)',
    // Zoom out
    zoomOut: 'Verkleinern',
    // Zoom in
    zoomIn: 'Vergrößern',
    // {value}%
    zoomValue: '{value} %',
    // Fit width
    fitWidth: 'Breite anpassen',
    // Save
    save: 'Speichern',
    // Save your changes on this device (no download)
    saveTitle: 'Änderungen auf diesem Gerät speichern (ohne Download)',
    // Download PDF
    download: 'PDF herunterladen',
    // Download the PDF with your changes
    downloadTitle: 'Das PDF mit Ihren Änderungen herunterladen',
    // Editing tools
    toolsLabel: 'Bearbeitungswerkzeuge',
    // Scroll tools left
    scrollBack: 'Werkzeuge nach links scrollen',
    // Scroll tools right
    scrollForward: 'Werkzeuge nach rechts scrollen',
  },
  status: {
    // Unsaved changes
    unsaved: 'Ungespeicherte Änderungen',
    // All changes saved on this device
    saved: 'Alle Änderungen auf diesem Gerät gespeichert',
    // Saved and downloaded
    downloaded: 'Gespeichert und heruntergeladen',
  },
  hintBar: {
    // Select All
    selectAll: 'Alles auswählen',
    selected: {
      // one: {count} selected
      one: '{count} ausgewählt',
      // other: {count} selected
      other: '{count} ausgewählt',
    },
    // Duplicate
    duplicate: 'Duplizieren',
    // Delete
    delete: 'Löschen',
    // ‹ Prev
    prev: '‹ Zurück',
    // Next ›
    next: 'Weiter ›',
    // Page {page} of {count}
    pageOf: 'Seite {page} von {count}',
  },
  pages: {
    // Pages ({count})
    title: 'Seiten ({count})',
    // Pages
    label: 'Seiten',
    // Go to page
    goTo: 'Zu Seite springen',
    // Open page {page}
    open: 'Seite {page} öffnen',
    // Page {page}
    thumbnail: 'Seite {page}',
    // Pg {page}
    short: 'S. {page}',
    // Pg {page} · {edits}
    shortWithEdits: 'S. {page} · {edits}',
    edits: {
      // one: {count} edit
      one: '{count} Änderung',
      // other: {count} edits
      other: '{count} Änderungen',
    },
  },
  inspector: {
    // Inspector
    title: 'Inspektor',
    // Settings for the next object.
    defaults: 'Einstellungen für das nächste Objekt.',
    types: {
      // Text
      text: 'Text',
      // Image
      image: 'Bild',
      // Rectangle
      rect: 'Rechteck',
      // Ellipse
      ellipse: 'Ellipse',
      // Line
      line: 'Linie',
      // Drawing
      ink: 'Zeichnung',
      // Whiteout
      whiteout: 'Weiße Abdeckung',
      // Highlight
      highlight: 'Hervorhebung',
      // Link
      link: 'Link',
      // Comment
      note: 'Kommentar',
      // Signature
      signature: 'Signatur',
    },
    // Bring forward
    bringForward: 'Nach vorne',
    // Send backward
    sendBackward: 'Nach hinten',
    // Duplicate
    duplicate: 'Duplizieren',
    // Duplicate (Ctrl+D)
    duplicateTitle: 'Duplizieren (Strg+D)',
    // Delete
    delete: 'Löschen',
    // Delete (Del)
    deleteTitle: 'Löschen (Entf)',
    multi: {
      summary: {
        // one: {count} object selected. Drag it to move it.
        one: '{count} Objekt ausgewählt. Zum Verschieben ziehen.',
        // other: {count} objects selected. Drag any selected object to move them together.
        other:
          '{count} Objekte ausgewählt. Ziehen Sie ein beliebiges ausgewähltes Objekt, um alle gemeinsam zu verschieben.',
      },
      // Duplicate selected objects
      duplicate: 'Ausgewählte Objekte duplizieren',
      // Delete selected objects
      delete: 'Ausgewählte Objekte löschen',
      // Align left
      alignLeft: 'Links ausrichten',
      // Align center
      alignCenter: 'Zentriert ausrichten',
      // Align top
      alignTop: 'Oben ausrichten',
      // Distribute horizontally
      distribute: 'Horizontal verteilen',
    },
    empty: {
      // Click existing text to edit its paragraph. On save the original is removed from the file where possible, else covered; fonts the PDF lacks fall back to the closest available.
      editTextHelp:
        'Klicken Sie auf vorhandenen Text, um seinen Absatz zu bearbeiten. Beim Speichern wird das Original möglichst aus der Datei entfernt, sonst abgedeckt; Schriften, die dem PDF fehlen, werden durch die ähnlichste verfügbare ersetzt.',
      // Choose a tool for its defaults, or select an object to edit it.
      chooseTool: 'Wählen Sie ein Werkzeug für seine Standardwerte oder ein Objekt zum Bearbeiten.',
      // {changes} on {pages}. Shortcuts: Del delete · Ctrl+Z undo · Ctrl+D duplicate · arrows nudge · Enter edit text.
      summary:
        '{changes} auf {pages}. Tastenkürzel: Entf löschen · Strg+Z rückgängig · Strg+D duplizieren · Pfeiltasten verschieben · Eingabe Text bearbeiten.',
      changes: {
        // one: {count} change
        one: '{count} Änderung',
        // other: {count} changes
        other: '{count} Änderungen',
      },
      pagesWithChanges: {
        // one: {count} page
        one: '{count} Seite',
        // other: {count} pages
        other: '{count} Seiten',
      },
    },
    sections: {
      // Transform & geometry
      geometry: 'Transformation & Geometrie',
      // Typography
      typography: 'Typografie',
      // Fill, stroke & effects
      fillStroke: 'Füllung, Kontur & Effekte',
      // Stroke
      stroke: 'Kontur',
      // Whiteout
      whiteout: 'Weiß abdecken',
      // Highlight
      highlight: 'Hervorhebung',
      // Appearance
      appearance: 'Darstellung',
      // Link target
      linkTarget: 'Linkziel',
      // Comment
      comment: 'Kommentar',
    },
    // X
    x: 'X',
    // Y
    y: 'Y',
    // W
    w: 'B',
    // H
    h: 'H',
    // Rotation
    rotation: 'Drehung',
    // Opacity
    opacity: 'Deckkraft',
    text: {
      // Text content
      content: 'Textinhalt',
      // Original font: {font}
      originalFont: 'Originalschrift: {font}',
      // Closest available font: {font}
      closestFont: 'Ähnlichste verfügbare Schrift: {font}',
      // Original glyphs kept; characters the original font lacks ({chars}) use {font}.
      mixedFont:
        'Originalglyphen beibehalten; Zeichen, die der Originalschrift fehlen ({chars}), nutzen {font}.',
      // Original text: removed from the file when you save.
      removedOnSave: 'Originaltext: wird beim Speichern aus der Datei entfernt.',
      // Covered, original kept underneath. {reason}
      covered: 'Abgedeckt, Original bleibt darunter erhalten. {reason}',
      // Font
      font: 'Schrift',
      // {family} ({generic})
      standardOption: '{family} ({generic})',
      // Use standard PDF fonts
      useStandard: 'Standard-PDF-Schriften verwenden',
      // Weight
      weight: 'Schriftstärke',
      // Size
      size: 'Größe',
      // Bold
      bold: 'Fett',
      // Italic
      italic: 'Kursiv',
      // Underline
      underline: 'Unterstrichen',
      // Alignment
      alignment: 'Ausrichtung',
      // Left
      alignLeft: 'Links',
      // Center
      alignCenter: 'Zentriert',
      // Right
      alignRight: 'Rechts',
      // Justify
      alignJustify: 'Blocksatz',
      // When text is longer
      overflow: 'Bei längerem Text',
      // Auto
      overflowAuto: 'Automatisch',
      // Fit
      overflowFit: 'Einpassen',
      // Expand
      overflowExpand: 'Erweitern',
      // Wrap
      overflowWrap: 'Umbrechen',
      // Layout
      layout: 'Layout',
      // Keep layout
      layoutLock: 'Layout beibehalten',
      // Reflow paragraph
      layoutReflow: 'Absatz neu umbrechen',
      // This change does not fit inside the original lines, so the paragraph is laid out again.
      layoutReflowed:
        'Diese Änderung passt nicht in die ursprünglichen Zeilen, daher wird der Absatz neu gesetzt.',
      // The new text is {points} pt wider than the room on its line and may overlap what follows. Shorten it, or choose Reflow paragraph.
      layoutOverflow:
        'Der neue Text ist {points} pt breiter als der Platz in seiner Zeile und kann den folgenden Inhalt überlappen. Kürzen Sie ihn oder wählen Sie „Absatz neu umbrechen“.',
      // Fitted to the box: {size} pt.
      fitted: 'An das Feld angepasst: {size} pt.',
      // Fitted to the box: {size} pt at {percent} % width.
      fittedWidth: 'An das Feld angepasst: {size} pt bei {percent} % Breite.',
      // Color
      color: 'Farbe',
      // Letter spacing
      letterSpacing: 'Zeichenabstand',
      // Line spacing
      lineSpacing: 'Zeilenabstand',
      // Word spacing
      wordSpacing: 'Wortabstand',
      // Horizontal scale
      horizontalScale: 'Horizontale Skalierung',
      // This font can’t show these characters: {chars}
      badChars: 'Diese Schrift kann diese Zeichen nicht darstellen: {chars}',
    },
    // Fill
    fill: 'Füllung',
    // Stroke
    stroke: 'Kontur',
    // Stroke width
    strokeWidth: 'Konturbreite',
    // Width
    width: 'Breite',
    // Color
    color: 'Farbe',
    // Arrow head
    arrowHead: 'Pfeilspitze',
    // Cover color
    coverColor: 'Abdeckfarbe',
    // Whiteout only covers content visually. The text underneath can still be selected or extracted — use Redact PDF to remove it permanently.
    whiteoutNote:
      '„Weiß abdecken“ deckt Inhalt nur optisch ab. Der darunterliegende Text lässt sich weiterhin markieren oder extrahieren – verwenden Sie PDF schwärzen, um ihn dauerhaft zu entfernen.',
    // Highlight color
    highlightColor: 'Hervorhebungsfarbe',
    // Drag a corner to resize — the aspect ratio is kept.
    imageResize: 'Zum Ändern der Größe an einer Ecke ziehen – das Seitenverhältnis bleibt erhalten.',
    // Comment text
    commentText: 'Kommentartext',
    link: {
      // Opens
      opens: 'Öffnet',
      // Web address
      web: 'Webadresse',
      // Email
      email: 'E-Mail',
      // Phone number
      phone: 'Telefonnummer',
      // Page in this PDF
      page: 'Seite in diesem PDF',
      // Page
      pageField: 'Seite',
      // of {count}
      pageOf: 'von {count}',
      // Email address
      emailAddress: 'E-Mail-Adresse',
    },
  },
  colors: {
    // Saturation and brightness
    saturation: 'Sättigung und Helligkeit',
    // Saturation {saturation}%, brightness {brightness}%
    saturationValue: 'Sättigung {saturation} %, Helligkeit {brightness} %',
    // Pick a color from the screen
    eyedropper: 'Farbe vom Bildschirm aufnehmen',
    // Hue
    hue: 'Farbton',
    // Color opacity
    opacity: 'Deckkraft der Farbe',
    // Hex
    hex: 'Hex',
    // Red
    red: 'Rot',
    // Green
    green: 'Grün',
    // Blue
    blue: 'Blau',
    // Recent
    recent: 'Zuletzt verwendet',
    // Document colors
    document: 'Dokumentfarben',
    // Theme
    theme: 'Design',
    // {label} picker
    picker: 'Auswahl: {label}',
    // None
    none: 'Keine',
    themeNames: {
      // Obsidian
      obsidian: 'Obsidian',
      // Ink
      ink: 'Tinte',
      // Graphite
      graphite: 'Graphit',
      // Mineral
      mineral: 'Mineral',
      // Clay
      clay: 'Ton',
      // Vermilion
      vermilion: 'Zinnober',
      // Signal red
      signalRed: 'Signalrot',
      // Blush
      blush: 'Blassrosa',
      // Bone
      bone: 'Elfenbein',
      // Mist
      mist: 'Nebel',
      // Alabaster
      alabaster: 'Alabaster',
      // White
      white: 'Weiß',
    },
  },
  numberField: {
    // Increase {label}
    increase: 'Erhöhen: {label}',
    // Decrease {label}
    decrease: 'Verringern: {label}',
  },
  fonts: {
    // Font Library
    library: 'Schriftbibliothek',
    // Font Library: {font}
    libraryWith: 'Schriftbibliothek: {font}',
    // Search fonts
    searchLabel: 'Schriften suchen',
    // Search fonts…
    searchPlaceholder: 'Schriften suchen …',
    // No fonts match “{query}”.
    noMatch: 'Keine Schriften entsprechen „{query}“.',
    // I have permission to embed my uploaded font in PDFs.
    licensed: 'Ich habe die Erlaubnis, meine hochgeladene Schrift in PDFs einzubetten.',
    // Upload Font
    upload: 'Schrift hochladen',
    // TTF, OTF, WOFF or WOFF2, up to 5 MB. Fonts load on demand. Uploaded fonts stay on this device and are embedded in exported PDFs.
    uploadHint:
      'TTF, OTF, WOFF oder WOFF2, bis 5 MB. Schriften werden bei Bedarf geladen. Hochgeladene Schriften bleiben auf diesem Gerät und werden in exportierte PDFs eingebettet.',
    // Loading font…
    loading: 'Schrift wird geladen …',
    groups: {
      // Document fonts
      document: 'Dokumentschriften',
      // Recently used
      recent: 'Zuletzt verwendet',
      // Uploaded
      uploaded: 'Hochgeladen',
      // PDF standard
      standard: 'PDF-Standard',
      // PDF NOVA fonts
      library: 'PDF-NOVA-Schriften',
    },
    // Reading the fonts in this document…
    readingDocument: 'Schriften in diesem Dokument werden gelesen …',
    // No fonts found in this document.
    noDocumentFonts: 'In diesem Dokument wurden keine Schriften gefunden.',
    // Built into every PDF reader ({generic})
    builtIn: 'In jedem PDF-Reader enthalten ({generic})',
    generic: {
      // sans-serif
      sans: 'serifenlos',
      // serif
      serif: 'mit Serifen',
      // monospace
      monospace: 'Festbreite',
    },
    // {font}-compatible
    compatible: '{font}-kompatibel',
    // Original font of this text
    originalOfText: 'Originalschrift dieses Textes',
    // Closest available: {font}
    closestAvailable: 'Ähnlichste verfügbare: {font}',
    // Uses: {font}
    uses: 'Verwendet: {font}',
    // {font} (original)
    original: '{font} (Original)',
    // {font}, {compatible}-compatible
    triggerCompatible: '{font}, {compatible}-kompatibel',
  },
  kept: {
    // Part of this text is inside a shared page object (a form XObject), which is not rewritten.
    form: 'Ein Teil dieses Textes befindet sich in einem gemeinsam genutzten Seitenobjekt (einem Form-XObject), das nicht neu geschrieben wird.',
    // This text also clips other content, so removing it could change the page.
    clip: 'Dieser Text beschneidet zugleich anderen Inhalt, daher könnte sein Entfernen die Seite verändern.',
    // The font of this text cannot be read well enough to rewrite it safely.
    font: 'Die Schrift dieses Textes lässt sich nicht gut genug lesen, um ihn sicher neu zu schreiben.',
    // Vertical text is not rewritten.
    vertical: 'Vertikaler Text wird nicht neu geschrieben.',
    // The original text was not found in the page content.
    notFound: 'Der Originaltext wurde im Seiteninhalt nicht gefunden.',
    // This page’s content could not be read completely.
    page: 'Der Inhalt dieser Seite konnte nicht vollständig gelesen werden.',
    // Removing it would have moved other content, so it was not rewritten.
    check: 'Das Entfernen hätte anderen Inhalt verschoben, daher wurde nicht neu geschrieben.',
    // This file could not be read in detail.
    noScan: 'Diese Datei konnte nicht im Detail gelesen werden.',
    // This page is a scanned picture: the new words are drawn over it and the old ones stay in the picture underneath.
    scan: 'Diese Seite ist ein gescanntes Bild: Die neuen Wörter werden darübergezeichnet, die alten bleiben im Bild darunter erhalten.',
  },
  styleWarnings: {
    // Text color could not be matched reliably; check the replacement before saving.
    colorUnmatched:
      'Die Textfarbe konnte nicht zuverlässig abgeglichen werden; prüfen Sie den Ersatz vor dem Speichern.',
    // The original color uses a special color space; the replacement uses the closest screen color.
    colorSpace:
      'Die Originalfarbe verwendet einen speziellen Farbraum; der Ersatz verwendet die ähnlichste Bildschirmfarbe.',
    // This paragraph mixes styles; it is edited in its main style.
    mixed: 'Dieser Absatz mischt Stile; er wird in seinem Hauptstil bearbeitet.',
    // Font, size and color were estimated from the scanned picture; check the replacement before saving.
    scanned:
      'Schrift, Größe und Farbe wurden aus dem gescannten Bild geschätzt; prüfen Sie den Ersatz vor dem Speichern.',
  },
  fontErrors: {
    // No weights available.
    noWeights: 'Keine Schriftstärken verfügbar.',
    // Unknown font.
    unknownFont: 'Unbekannte Schrift.',
    // Invalid font weight.
    invalidWeight: 'Ungültige Schriftstärke.',
    // This family does not include that style. Choose another family or regular style.
    noStyle:
      'Diese Schriftfamilie enthält diesen Stil nicht. Wählen Sie eine andere Familie oder den normalen Stil.',
    // This font could not be loaded.
    loadFailed: 'Diese Schrift konnte nicht geladen werden.',
    // Ten custom fonts are already loaded. Close the document to release them before uploading more.
    tooMany:
      'Es sind bereits zehn eigene Schriften geladen. Schließen Sie das Dokument, um sie freizugeben, bevor Sie weitere hochladen.',
    // Choose a TTF, OTF, WOFF or WOFF2 font smaller than 5 MB.
    badFile: 'Wählen Sie eine TTF-, OTF-, WOFF- oder WOFF2-Schrift unter 5 MB.',
    // Font validation timed out.
    timeout: 'Die Schriftprüfung hat das Zeitlimit überschritten.',
    // The font could not be validated.
    notValidated: 'Die Schrift konnte nicht validiert werden.',
    // Font collections are not supported.
    collections: 'Schriftsammlungen werden nicht unterstützt.',
    // Unsupported font structure.
    structure: 'Nicht unterstützte Schriftstruktur.',
    // The font could not be read.
    unreadable: 'Die Schrift konnte nicht gelesen werden.',
    // This font is no longer in the document.
    notInDocument: 'Diese Schrift ist nicht mehr im Dokument.',
    // Upload the matching bold or italic font file to use that style. Synthetic styles are not exported.
    syntheticStyle:
      'Laden Sie die passende fette oder kursive Schriftdatei hoch, um diesen Stil zu verwenden. Synthetische Stile werden nicht exportiert.',
    // An uploaded font has the weight of its own file. Upload another file for another weight.
    uploadedWeight:
      'Eine hochgeladene Schrift hat die Stärke ihrer eigenen Datei. Laden Sie für eine andere Stärke eine andere Datei hoch.',
    // This font prohibits outline embedding. Choose a font licensed for PDF embedding.
    noEmbedding:
      'Diese Schrift verbietet das Einbetten der Umrisse. Wählen Sie eine Schrift, deren Lizenz das Einbetten in PDFs erlaubt.',
    // This font permits preview/print embedding only, not editable PDF embedding.
    previewOnly:
      'Diese Schrift erlaubt nur das Einbetten für Vorschau und Druck, nicht für bearbeitbare PDFs.',
    // The font table directory is invalid.
    tableDirectory: 'Das Tabellenverzeichnis der Schrift ist ungültig.',
    // This WOFF or WOFF2 font could not be decoded.
    woffDecode: 'Diese WOFF- oder WOFF2-Schrift konnte nicht dekodiert werden.',
    // This font is larger than 5 MB once decoded. Use a smaller font file.
    tooBigDecoded:
      'Diese Schrift ist nach dem Dekodieren größer als 5 MB. Verwenden Sie eine kleinere Schriftdatei.',
    // This font has no readable embedding permissions.
    noPermissions: 'Diese Schrift hat keine lesbaren Einbettungsberechtigungen.',
    // Use a TTF, OTF, WOFF or WOFF2 font smaller than 5 MB.
    fileSize: 'Verwenden Sie eine TTF-, OTF-, WOFF- oder WOFF2-Schrift unter 5 MB.',
    // This WOFF2 font was not converted to a font program, so it cannot be embedded. Upload a TTF, OTF or WOFF file instead.
    woff2NotConverted:
      'Diese WOFF2-Schrift wurde nicht in ein Schriftprogramm umgewandelt und kann daher nicht eingebettet werden. Laden Sie stattdessen eine TTF-, OTF- oder WOFF-Datei hoch.',
    // This WOFF font cannot be subset, so it cannot be embedded. Upload its TTF or OTF file instead.
    woffNoSubset:
      'Von dieser WOFF-Schrift lässt sich keine Teilmenge bilden, daher kann sie nicht eingebettet werden. Laden Sie stattdessen ihre TTF- oder OTF-Datei hoch.',
    // This is not a supported TTF, OTF, WOFF or WOFF2 font.
    unsupportedType: 'Dies ist keine unterstützte TTF-, OTF-, WOFF- oder WOFF2-Schrift.',
    // The font contains an invalid table.
    invalidTable: 'Die Schrift enthält eine ungültige Tabelle.',
    // The font permissions table is invalid.
    permissionsTable: 'Die Berechtigungstabelle der Schrift ist ungültig.',
    // This WOFF2 font is damaged and could not be decoded.
    woff2Damaged: 'Diese WOFF2-Schrift ist beschädigt und konnte nicht dekodiert werden.',
  },
  stage: {
    // Page {page} editing surface
    surface: 'Bearbeitungsfläche von Seite {page}',
    // Move text box
    moveBox: 'Textfeld verschieben',
    // Drag to move this text box
    moveBoxTitle: 'Ziehen, um dieses Textfeld zu verschieben',
    // Text
    textBox: 'Text',
    // Rotate
    rotate: 'Drehen',
    // Edit this paragraph — click to edit, drag to move
    editParagraph: 'Diesen Absatz bearbeiten – klicken zum Bearbeiten, ziehen zum Verschieben',
    // Edit this text — click to edit, drag to move
    editLine: 'Diesen Text bearbeiten – klicken zum Bearbeiten, ziehen zum Verschieben',
    // Drag to move this text — double-click to edit it
    dragToMove: 'Ziehen, um diesen Text zu verschieben – Doppelklick zum Bearbeiten',
  },
  notices: {
    // This page has no editable text. You can still add text, whiteout and other objects on top.
    noEditableText:
      'Diese Seite enthält keinen bearbeitbaren Text. Sie können weiterhin Text, Abdeckung und andere Objekte darüber hinzufügen.',
    // This page is a scan (a picture of a page). Reading its text on your device…
    scanReading: 'Diese Seite ist ein Scan (ein Bild einer Seite). Ihr Text wird auf Ihrem Gerät gelesen …',
    // This page is a scan: its lines were read on your device (OCR). Click a line to change it. New words are drawn to look like the scan and the words you leave alone keep their own pixels. OCR can misread, so check the line you change.
    scanRead:
      'Diese Seite ist ein Scan: Ihre Zeilen wurden auf Ihrem Gerät gelesen (OCR). Klicken Sie auf eine Zeile, um sie zu ändern. Neue Wörter werden so gezeichnet, dass sie wie der Scan aussehen; Wörter, die Sie nicht ändern, behalten ihre eigenen Pixel. Die OCR kann sich irren: Prüfen Sie die Zeile, die Sie ändern.',
    // This page is a picture and no text could be read in it. You can still add text, whiteout and other objects on top.
    scanNoText:
      'Diese Seite ist ein Bild, in dem kein Text gelesen werden konnte. Sie können weiterhin Text, Abdeckung und andere Objekte darüber hinzufügen.',
    // This scanned page could not be read (the text reader did not start). You can still add text, whiteout and other objects on top.
    scanFailed:
      'Diese gescannte Seite konnte nicht gelesen werden (die Texterkennung ist nicht gestartet). Sie können weiterhin Text, Abdeckung und andere Objekte darüber hinzufügen.',
    // The text of this page was converted to shapes (outlines): no letters are left to edit as text. You can cover it and add new text on top.
    outlinedText:
      'Der Text dieser Seite wurde in Formen (Pfade) umgewandelt: Es sind keine Buchstaben mehr vorhanden, die sich als Text bearbeiten lassen. Sie können ihn abdecken und neuen Text darüberlegen.',
    // The text of this page cannot be read reliably (its fonts carry no usable character codes), so it cannot be edited as text here. You can cover it and add new text on top.
    unreadableText:
      'Der Text dieser Seite lässt sich nicht zuverlässig lesen (seine Schriften liefern keine verwendbaren Zeichencodes) und kann hier daher nicht als Text bearbeitet werden. Sie können ihn abdecken und neuen Text darüberlegen.',
    // The existing text on this page could not be read. You can still add text and other objects.
    textUnreadable:
      'Der vorhandene Text auf dieser Seite konnte nicht gelesen werden. Sie können weiterhin Text und andere Objekte hinzufügen.',
    // That image could not be read. Try a JPG or PNG.
    imageUnreadable: 'Dieses Bild konnte nicht gelesen werden. Versuchen Sie ein JPG oder PNG.',
    // Already downloaded — no new changes.
    alreadyDownloaded: 'Bereits heruntergeladen – keine neuen Änderungen.',
    // Download again
    downloadAgain: 'Erneut herunterladen',
    // Replacing text: when you save, the original text is removed from the file and your text takes its place.
    replacing:
      'Text ersetzen: Beim Speichern wird der Originaltext aus der Datei entfernt und Ihr Text tritt an seine Stelle.',
    // Covered, original kept underneath: {reason} Use Redact PDF to remove it permanently.
    covered:
      'Abgedeckt, Original bleibt darunter erhalten: {reason} Verwenden Sie PDF schwärzen, um ihn dauerhaft zu entfernen.',
    // this text cannot be removed from the file.
    noReason: 'dieser Text kann nicht aus der Datei entfernt werden.',
    // Dismiss
    dismiss: 'Ausblenden',
  },
  export: {
    // Export
    title: 'Export',
    // This PDF is digitally signed. Saving any change invalidates its signature: the saved copy will no longer verify as signed.
    signed:
      'Dieses PDF ist digital signiert. Jede gespeicherte Änderung macht die Signatur ungültig: Die gespeicherte Kopie wird nicht mehr als signiert bestätigt.',
    // Your changes are written onto the original pages; replaced text is removed where possible and everything else in the PDF is kept. Edits happen on this device.
    note: 'Ihre Änderungen werden auf die Originalseiten geschrieben; ersetzter Text wird nach Möglichkeit entfernt, und alles andere im PDF bleibt erhalten. Die Bearbeitung erfolgt auf diesem Gerät.',
    // Opening pages…
    openingPages: 'Seiten werden geöffnet …',
    // Add something to the document first.
    nothingToSave: 'Fügen Sie dem Dokument zuerst etwas hinzu.',
    // A link on page {page} needs attention: {problem}
    linkProblem: 'Ein Link auf Seite {page} braucht Aufmerksamkeit: {problem}',
    // Text on page {page} contains characters its font can’t show. Choose another font.
    badChars:
      'Text auf Seite {page} enthält Zeichen, die seine Schrift nicht darstellen kann. Wählen Sie eine andere Schrift.',
    // Reading file…
    reading: 'Datei wird gelesen …',
    applying: {
      // one: Applying {count} change…
      one: '{count} Änderung wird angewendet …',
      // other: Applying {count} changes…
      other: '{count} Änderungen werden angewendet …',
    },
    // Exporting PDF: {done} / {total} pages
    exporting: 'PDF wird exportiert: {done} / {total} Seiten',
    // Checking the text in the saved PDF…
    checking: 'Der Text im gespeicherten PDF wird geprüft …',
    pages: {
      // one: {count} page
      one: '{count} Seite',
      // other: {count} pages
      other: '{count} Seiten',
    },
    // edited
    suffixEdited: 'bearbeitet',
    // annotated
    suffixAnnotated: 'annotiert',
    // signed
    suffixSigned: 'signiert',
    kept: {
      // one: {count} replaced paragraph could not be removed from the file: covered, original kept underneath. {reason}
      one: '{count} ersetzter Absatz konnte nicht aus der Datei entfernt werden: abgedeckt, Original bleibt darunter erhalten. {reason}',
      // other: {count} replaced paragraphs could not be removed from the file: covered, original kept underneath. {reason}
      other:
        '{count} ersetzte Absätze konnten nicht aus der Datei entfernt werden: abgedeckt, Original bleibt darunter erhalten. {reason}',
    },
    overflow: {
      // one: {count} edited line is wider than its room and may overlap other content.
      one: '{count} bearbeitete Zeile ist breiter als ihr Platz und kann andere Inhalte überlappen.',
      // other: {count} edited lines are wider than their room and may overlap other content.
      other: '{count} bearbeitete Zeilen sind breiter als ihr Platz und können andere Inhalte überlappen.',
    },
    // The saved PDF may differ from what you see. {problems}
    differs: 'Das gespeicherte PDF kann von dem abweichen, was Sie sehen. {problems}',
    // And {count} more.
    more: 'Und {count} weitere.',
  },
  verify: {
    // Page {page}, {text}
    where: 'Seite {page}, {text}',
    // Page {page}, {text}, line {line}
    whereLine: 'Seite {page}, {text}, Zeile {line}',
    // {where}: {message}
    problem: '{where}: {message}',
    // “{text}”
    quote: '„{text}“',
    // {n} pt
    points: '{n} pt',
    // this text is not in the exported PDF.
    missing: 'dieser Text ist im exportierten PDF nicht enthalten.',
    // the text starts {distance} from where it was placed ({across} across, {down} down).
    moved:
      'der Text beginnt {distance} von der platzierten Position entfernt ({across} horizontal, {down} vertikal).',
    // the size is {actual} instead of {expected}.
    size: 'die Größe beträgt {actual} statt {expected}.',
    // the font is {actual} instead of {expected}.
    font: 'die Schrift ist {actual} statt {expected}.',
    // the exported PDF could not be read back.
    unreadable: 'das exportierte PDF konnte nicht zurückgelesen werden.',
    // Its layout could not be worked out.
    noLayout: 'Sein Layout konnte nicht ermittelt werden.',
    // Right-to-left text is not checked yet.
    rtl: 'Rechts-nach-links-Text wird noch nicht geprüft.',
    // The original font name is unknown, so the font is not checked.
    noFontName: 'Der Name der Originalschrift ist unbekannt, daher wird die Schrift nicht geprüft.',
    // The font name could not be read, so the font is not checked.
    fontUnread: 'Der Schriftname konnte nicht gelesen werden, daher wird die Schrift nicht geprüft.',
  },
  signature: {
    // Add your signature
    title: 'Signatur hinzufügen',
    // Close
    close: 'Schließen',
    // Signature Vault — saved in this browser
    vault: 'Signatur-Tresor – in diesem Browser gespeichert',
    // Use saved signature {number}
    useSaved: 'Gespeicherte Signatur {number} verwenden',
    // Delete saved signature {number}
    deleteSaved: 'Gespeicherte Signatur {number} löschen',
    // Signature method
    method: 'Signaturmethode',
    // Draw
    draw: 'Zeichnen',
    // Type
    type: 'Tippen',
    // Upload
    upload: 'Hochladen',
    // Ink colour
    inkGroup: 'Tintenfarbe',
    // Ink
    ink: 'Tinte',
    // Black
    inkBlack: 'Schwarz',
    // Blue
    inkBlue: 'Blau',
    // Navy
    inkNavy: 'Marineblau',
    // Signature drawing pad
    pad: 'Zeichenfläche für die Signatur',
    // Sign with your mouse, finger or pen.
    padHint: 'Unterschreiben Sie mit Maus, Finger oder Stift.',
    // Clear
    clear: 'Löschen',
    // Your name
    yourName: 'Ihr Name',
    // Jane Doe
    namePlaceholder: 'Erika Mustermann',
    // Signature style
    style: 'Signaturstil',
    // Flowing
    styleFlowing: 'Fließend',
    // Elegant
    styleElegant: 'Elegant',
    // Handwritten
    styleHandwritten: 'Handschriftlich',
    // Choose a photo or scan of your signature
    choosePhoto: 'Foto oder Scan Ihrer Signatur auswählen',
    // Uploaded signature
    uploaded: 'Hochgeladene Signatur',
    // Choose another
    chooseAnother: 'Andere wählen',
    // Choose image
    chooseImage: 'Bild auswählen',
    // Remove white background (applies to the next image you choose)
    removeBackground: 'Weißen Hintergrund entfernen (gilt für das nächste gewählte Bild)',
    // Save for next time (stored only in this browser)
    save: 'Für das nächste Mal speichern (nur in diesem Browser gespeichert)',
    // Cancel
    cancel: 'Abbrechen',
    // Use signature
    use: 'Signatur verwenden',
    // This image could not be used. Try a PNG or JPG photo of your signature.
    imageUnusable:
      'Dieses Bild konnte nicht verwendet werden. Versuchen Sie ein PNG- oder JPG-Foto Ihrer Signatur.',
    // Draw your signature first.
    drawFirst: 'Zeichnen Sie zuerst Ihre Signatur.',
    // Type your name first.
    typeFirst: 'Geben Sie zuerst Ihren Namen ein.',
    // Choose an image first.
    chooseFirst: 'Wählen Sie zuerst ein Bild aus.',
  },
};

export default editor;
