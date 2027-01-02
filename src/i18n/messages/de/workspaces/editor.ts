import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/editor.ts). Missing or '' keys fall back to English. */
const editor: DeepPartial<WorkspaceMessages['editor']> = {
  tools: {
    select: {
      // Select & Move
      label: 'Auswählen & verschieben',
      // Click to select. Drag a box or Shift+click to select several, then drag to move them
      hint: 'Zum Auswählen klicken. Mehrere mit einem Rahmen oder Umschalt+Klick auswählen und dann ziehen, um sie zu verschieben',
    },
    editText: {
      // Edit Text
      label: 'Text bearbeiten',
      // Click text to edit it or drag it to move it. Drag a box from an empty spot, or Shift+click, to select several
      hint: 'Text anklicken, um ihn zu bearbeiten, oder ziehen, um ihn zu verschieben. Mehrere auswählen: an einer leeren Stelle einen Rahmen ziehen oder Umschalt+Klick',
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
  bar: {
    // Previous page
    prevPage: 'Vorherige Seite',
    // Next page
    nextPage: 'Nächste Seite',
    // Page number
    pageNumber: 'Seitenzahl',
    // Page thumbnails
    pagesPanel: 'Seitenminiaturen',
    // Inspector panel
    inspectorPanel: 'Inspektor-Bereich',
    // Pin Inspector
    pin: 'Inspektor anheften',
    // Unpin Inspector
    unpin: 'Inspektor lösen',
    // Focus mode
    focus: 'Fokusmodus',
    // Focus mode (Ctrl+Shift+F)
    focusTitle: 'Fokusmodus (Strg+Umschalt+F)',
    // Exit focus
    exitFocus: 'Fokus beenden',
    // Zoom options
    zoomMenu: 'Zoomoptionen',
    // Fit page
    fitPage: 'Ganze Seite',
    // Actual size (100%)
    actualSize: 'Originalgröße (100 %)',
    // Custom zoom (%)
    customZoom: 'Eigener Zoom (%)',
    // Reset zoom
    resetZoom: 'Zoom zurücksetzen',
    // Help
    help: 'Hilfe',
    // More actions
    more: 'Weitere Aktionen',
    // Shift+click or drag a box from an empty spot to select several things; drag or delete them together.
    selectionTips:
      'Umschalt+Klick oder einen Rahmen von einer leeren Stelle aufziehen, um mehrere Elemente auszuwählen; gemeinsam verschieben oder löschen.',
    // Ctrl+A selects all on the page. Ctrl+C copies what is selected, Ctrl+X cuts it and Ctrl+V pastes it, on this page or another. Ctrl with + or − zooms, Ctrl+0 resets the zoom.
    shortcutTips:
      'Strg+A wählt alles auf der Seite aus. Strg+C kopiert die Auswahl, Strg+X schneidet sie aus und Strg+V fügt sie ein, auf dieser oder einer anderen Seite. Strg mit + oder − zoomt, Strg+0 setzt den Zoom zurück.',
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
    // Copy
    copy: 'Kopieren',
    // Copy (Ctrl+C)
    copyTitle: 'Kopieren (Strg+C)',
    // Paste
    paste: 'Einfügen',
    // Paste (Ctrl+V)
    pasteTitle: 'Einfügen (Strg+V)',
    // Duplicate
    duplicate: 'Duplizieren',
    // Delete
    delete: 'Löschen',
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
      // Click a picture on the page to move, replace or remove it. On a scanned page, Whiteout clears an area and rebuilds the paper under it.
      pictureTip:
        'Klicken Sie auf ein Bild der Seite, um es zu verschieben, zu ersetzen oder zu entfernen. Auf einer gescannten Seite leert „Weiß abdecken“ einen Bereich und baut das Papier neu auf.',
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
      // Cleared area
      area: 'Geleerter Bereich',
      // Removed picture
      pictureGone: 'Entferntes Bild',
      // Page shape
      pageShape: 'Form der Seite',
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
    // This area of the scan is cleared and its paper is rebuilt from the paper around it. Ruled lines that cross it are kept.
    areaHelp:
      'Dieser Bereich des Scans ist geleert, sein Papier wird aus dem umgebenden Papier neu aufgebaut. Linien, die ihn kreuzen, bleiben erhalten.',
    // The scan underneath stays in the file: this hides the area, it does not delete it. Use Redact PDF to remove content permanently.
    areaNote:
      'Der Scan darunter bleibt in der Datei: Das blendet den Bereich nur aus, es löscht ihn nicht. Verwenden Sie PDF schwärzen, um Inhalt dauerhaft zu entfernen.',
    // Use a flat color instead
    areaFlat: 'Stattdessen eine einfarbige Fläche verwenden',
    // Replace with a picture…
    replacePicture: 'Durch ein Bild ersetzen …',
    // Cut from the scan with its own pixels. Move, resize, turn or replace it; delete it to remove it from the page. The paper under it is rebuilt.
    scanPictureHelp:
      'Mit den eigenen Pixeln aus dem Scan herausgelöst. Verschieben, skalieren, drehen oder ersetzen Sie es; löschen Sie es, um es von der Seite zu entfernen. Das Papier darunter wird neu aufgebaut.',
    // This is the page’s own picture. Moved, resized or turned, it is saved as the same picture in the page, not compressed again. Delete it to remove it from the page.
    pagePictureHelp:
      'Dies ist das eigene Bild der Seite. Wenn Sie es verschieben, skalieren oder drehen, wird es als dasselbe Bild in der Seite gespeichert, ohne erneut komprimiert zu werden. Löschen Sie es, um es von der Seite zu entfernen.',
    // This picture replaces the page’s own picture, in the same place among the page’s content.
    pagePictureReplaced:
      'Dieses Bild ersetzt das eigene Bild der Seite, an derselben Stelle im Seiteninhalt.',
    // The picture that was here is taken out of the page when you save. Delete this to leave the page’s picture where it was.
    pictureGoneHelp:
      'Das Bild, das hier war, wird beim Speichern aus der Seite entfernt. Löschen Sie dies, um das Bild der Seite an seinem Platz zu lassen.',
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
      // On this computer
      device: 'Auf diesem Computer',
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
    // {font} (this computer)
    triggerDevice: '{font} (dieser Computer)',
    device: {
      // Use this computer’s fonts
      use: 'Schriften dieses Computers verwenden',
      // For letters this PDF’s fonts lack, use the same fonts if they are installed here. Your browser asks for permission; fonts are read on this device only.
      hint: 'Für Buchstaben, die den Schriften dieses PDFs fehlen, werden dieselben Schriften verwendet, sofern sie hier installiert sind. Ihr Browser fragt um Erlaubnis; die Schriften werden nur auf diesem Gerät gelesen.',
      // The browser did not allow access to this computer’s fonts.
      denied: 'Der Browser hat den Zugriff auf die Schriften dieses Computers nicht erlaubt.',
      // None of this document’s fonts is installed on this computer.
      none: 'Keine der Schriften dieses Dokuments ist auf diesem Computer installiert.',
      // Found on this computer: {fonts}.
      found: 'Auf diesem Computer gefunden: {fonts}.',
      // {font} cannot be used: {reason}
      refused: '{font} kann nicht verwendet werden: {reason}',
      // Installed on this computer
      note: 'Auf diesem Computer installiert',
    },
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
  keptPictures: {
    // This picture belongs to an annotation, not to the page content.
    annotation: 'Dieses Bild gehört zu einer Anmerkung, nicht zum Seiteninhalt.',
    // This picture is part of a repeating pattern fill.
    pattern: 'Dieses Bild ist Teil einer sich wiederholenden Musterfüllung.',
    // This picture is a character of a Type 3 font.
    type3: 'Dieses Bild ist ein Zeichen einer Type-3-Schrift.',
    // This picture has no area on the page.
    flat: 'Dieses Bild hat keine Fläche auf der Seite.',
    // This picture was not found on the page.
    index: 'Dieses Bild wurde auf der Seite nicht gefunden.',
    // A picture can only be changed once in one save.
    twice: 'Ein Bild kann bei einem Speichervorgang nur einmal geändert werden.',
    // The new place of the picture is not a valid box.
    box: 'Der neue Platz des Bildes ist kein gültiger Rahmen.',
    // The new picture could not be read.
    image: 'Das neue Bild konnte nicht gelesen werden.',
    // This picture is clipped, and outside its clip it would lose part of how it is drawn, so it was not moved there.
    raise:
      'Dieses Bild ist beschnitten und würde außerhalb seines Beschnitts einen Teil seiner Darstellung verlieren, daher wurde es nicht dorthin verschoben.',
    // Changing it would have moved other content, so the page was left as it was.
    check: 'Die Änderung hätte anderen Inhalt verschoben, daher wurde die Seite unverändert gelassen.',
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
    // This installed font is larger than 5 MB, too large to embed.
    deviceTooBig: 'Diese installierte Schrift ist größer als 5 MB und zu groß zum Einbetten.',
    // This face was not found in its font collection file.
    deviceCollection: 'Dieser Schriftschnitt wurde in seiner Schriftsammlungsdatei nicht gefunden.',
  },
  stage: {
    // Page {page} editing surface
    surface: 'Bearbeitungsfläche von Seite {page}',
    // Little plain paper around this area: the fill may show. Put its edges on plain paper.
    areaDoubt:
      'Um diesen Bereich ist wenig einfarbiges Papier: Die Füllung könnte sichtbar sein. Legen Sie seine Ränder auf einfarbiges Papier.',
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
    // This page is a scan: the area is cleared and its paper rebuilt from the paper around it. Replace it with a picture in the panel, or leave it empty.
    scanArea:
      'Diese Seite ist ein Scan: Der Bereich ist geleert und sein Papier aus dem umgebenden Papier neu aufgebaut. Ersetzen Sie ihn im Inspektor durch ein Bild oder lassen Sie ihn leer.',
    // Reading the text in this picture on your device…
    pictureReading: 'Der Text in diesem Bild wird auf Ihrem Gerät gelesen …',
    // The text in this picture was read on your device (OCR). Click a line to change it: new words are drawn to look like the picture, which stays underneath. OCR can misread, so check the line you change.
    pictureRead:
      'Der Text in diesem Bild wurde auf Ihrem Gerät gelesen (OCR). Klicken Sie auf eine Zeile, um sie zu ändern: Neue Wörter werden so gezeichnet, dass sie wie das Bild aussehen, das darunter erhalten bleibt. Die OCR kann sich irren: Prüfen Sie die Zeile, die Sie ändern.',
    // No text could be read in this picture. To move or replace the picture itself, use Select & Move.
    pictureNoText:
      'In diesem Bild konnte kein Text gelesen werden. Um das Bild selbst zu verschieben oder zu ersetzen, verwenden Sie Auswählen & verschieben.',
    // This picture was taken off the page. Drag it to move it, pull a corner to resize it, replace it in the panel, or press Delete to remove it. It is saved as the page’s own picture, not compressed again.
    pagePicture:
      'Dieses Bild wurde von der Seite abgelöst. Ziehen Sie es zum Verschieben, ziehen Sie an einer Ecke zum Skalieren, ersetzen Sie es im Inspektor oder drücken Sie Entf, um es zu entfernen. Es wird als eigenes Bild der Seite gespeichert, ohne erneut komprimiert zu werden.',
    // This shape belongs to the page. Drag it to move it, pull a handle to resize it, change its colours in the panel, or press Delete to remove it. It stays under the text drawn over it. Alt+click selects the shape underneath.
    pageShape:
      'Diese Form gehört zur Seite. Ziehen Sie sie zum Verschieben, ziehen Sie an einem Griff zum Skalieren, ändern Sie ihre Farben im Inspektor oder drücken Sie Entf, um sie zu entfernen. Sie bleibt unter dem darüber gezeichneten Text. Alt+Klick wählt die darunterliegende Form aus.',
    // A shape of this page could not be changed inside the page, so it stays as it was.
    shapeKept: 'Eine Form dieser Seite konnte nicht in der Seite geändert werden und bleibt, wie sie war.',
    // Only a box-shaped page shape can be copied or duplicated.
    shapeCopy: 'Nur eine rechteckige Form der Seite kann kopiert oder dupliziert werden.',
    copied: {
      // one: {count} item copied. Paste it on this page or another one.
      one: '{count} Element kopiert. Fügen Sie es auf dieser oder einer anderen Seite ein.',
      // other: {count} items copied. Paste them on this page or another one.
      other: '{count} Elemente kopiert. Fügen Sie sie auf dieser oder einer anderen Seite ein.',
    },
    // This picture was taken off the scan. Drag it to move it, pull a corner to resize it, replace it in the panel, or press Delete to remove it.
    scanPicture:
      'Dieses Bild wurde aus dem Scan herausgelöst. Ziehen Sie es zum Verschieben, ziehen Sie an einer Ecke zum Skalieren, ersetzen Sie es im Inspektor oder drücken Sie Entf, um es zu entfernen.',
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
    keptPictures: {
      // one: {count} picture could not be changed in the page itself: the original is covered and kept underneath, and the picture is drawn on top. {reason}
      one: '{count} Bild konnte nicht in der Seite selbst geändert werden: Das Original wird abgedeckt und bleibt darunter erhalten, das Bild wird darübergezeichnet. {reason}',
      // other: {count} pictures could not be changed in the page itself: the originals are covered and kept underneath, and the pictures are drawn on top. {reason}
      other:
        '{count} Bilder konnten nicht in der Seite selbst geändert werden: Die Originale werden abgedeckt und bleiben darunter erhalten, die Bilder werden darübergezeichnet. {reason}',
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
  freeLimit: {
    // {left} of {limit} free downloads left today.
    left: 'Heute noch {left} von {limit} kostenlosen Downloads.',
    // Unlimited with Pro
    unlimited: 'Unbegrenzt mit Pro',
    // You have used today’s {limit} free downloads
    title: 'Sie haben die {limit} kostenlosen Downloads von heute genutzt',
    // Your edits are saved in this browser, so nothing is lost. Get a 7-day pass or Pro to download them now, or come back tomorrow: free downloads start again at midnight UTC.
    body: 'Ihre Änderungen sind in diesem Browser gespeichert, es geht nichts verloren. Laden Sie sie jetzt mit einem 7-Tage-Pass oder Pro herunter, oder kommen Sie morgen wieder: Die kostenlosen Downloads starten um Mitternacht UTC neu.',
    // 7-day pass
    pass: '7-Tage-Pass',
    // {price} once
    once: '{price} einmalig',
    // Pro
    pro: 'Pro',
    // {price} / month
    perMonth: '{price} / Monat',
    // Plans open in a new tab. After paying, come back here and press Download again.
    after:
      'Die Tarife öffnen sich in einem neuen Tab. Kommen Sie nach der Zahlung hierher zurück und tippen Sie erneut auf Herunterladen.',
    // Not now
    later: 'Nicht jetzt',
    // Close
    close: 'Schließen',
  },
};

export default editor;
