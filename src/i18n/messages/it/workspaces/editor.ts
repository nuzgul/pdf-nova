import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** it: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/editor.ts). Missing or '' keys fall back to English. */
const editor: DeepPartial<WorkspaceMessages['editor']> = {
  tools: {
    select: {
      // Select & Move
      label: 'Seleziona e sposta',
      // Click to select. Drag a box or Shift+click to select several, then drag to move them
      hint: 'Clicca per selezionare. Traccia un riquadro o usa Maiusc+clic per selezionarne più di uno, poi trascinali',
    },
    editText: {
      // Edit Text
      label: 'Modifica testo',
      // Click text to edit it or drag it to move it. Drag a box from an empty spot, or Shift+click, to select several
      hint: 'Clicca su un testo per modificarlo o trascinalo per spostarlo. Per selezionarne più di uno, traccia un riquadro da un punto vuoto o usa Maiusc+clic',
    },
    text: {
      // Add Text
      label: 'Aggiungi testo',
      // Click or drag to add a text box
      hint: 'Clicca o trascina per aggiungere una casella di testo',
    },
    highlight: {
      // Highlight
      label: 'Evidenzia',
      // Drag over text to highlight it
      hint: 'Trascina sul testo per evidenziarlo',
    },
    note: {
      // Comment
      label: 'Commento',
      // Click to place a comment
      hint: 'Clicca per inserire un commento',
    },
    ink: {
      // Draw
      label: 'Disegna',
      // Draw freehand
      hint: 'Disegna a mano libera',
    },
    rect: {
      // Rectangle
      label: 'Rettangolo',
      // Drag to draw a rectangle
      hint: 'Trascina per disegnare un rettangolo',
    },
    ellipse: {
      // Ellipse
      label: 'Ellisse',
      // Drag to draw an ellipse
      hint: 'Trascina per disegnare un’ellisse',
    },
    line: {
      // Line
      label: 'Linea',
      // Drag to draw a line
      hint: 'Trascina per disegnare una linea',
    },
    arrow: {
      // Arrow
      label: 'Freccia',
      // Drag to draw an arrow
      hint: 'Trascina per disegnare una freccia',
    },
    image: {
      // Image
      label: 'Immagine',
      // Insert a JPG or PNG image
      hint: 'Inserisci un’immagine JPG o PNG',
    },
    whiteout: {
      // Whiteout
      label: 'Copertura bianca',
      // Cover content with white (visual only)
      hint: 'Copri il contenuto con il bianco (solo visivo)',
    },
    link: {
      // Link
      label: 'Link',
      // Drag over an area to make it a link
      hint: 'Trascina su un’area per trasformarla in un link',
    },
    signature: {
      // Signature
      label: 'Firma',
      // Draw, type or upload a signature
      hint: 'Disegna, digita o carica una firma',
    },
    redact: {
      // Redact
      label: 'Oscura',
      // Keep your edits and open permanent redaction settings
      hint: 'Mantieni le tue modifiche e apri le impostazioni di oscuramento permanente',
    },
    date: {
      // Date
      label: 'Data',
      // Insert today's date
      hint: 'Inserisci la data di oggi',
    },
  },
  toolbar: {
    // Undo
    undo: 'Annulla',
    // Undo (Ctrl+Z)
    undoTitle: 'Annulla (Ctrl+Z)',
    // Redo
    redo: 'Ripristina',
    // Redo (Ctrl+Shift+Z)
    redoTitle: 'Ripristina (Ctrl+Maiusc+Z)',
    // Zoom out
    zoomOut: 'Riduci zoom',
    // Zoom in
    zoomIn: 'Aumenta zoom',
    // {value}%
    zoomValue: '{value}%',
    // Fit width
    fitWidth: 'Adatta alla larghezza',
    // Save
    save: 'Salva',
    // Save your changes on this device (no download)
    saveTitle: 'Salva le modifiche su questo dispositivo (senza download)',
    // Download PDF
    download: 'Scarica PDF',
    // Download the PDF with your changes
    downloadTitle: 'Scarica il PDF con le tue modifiche',
    // Editing tools
    toolsLabel: 'Strumenti di modifica',
    // Scroll tools left
    scrollBack: 'Scorri gli strumenti a sinistra',
    // Scroll tools right
    scrollForward: 'Scorri gli strumenti a destra',
  },
  status: {
    // Unsaved changes
    unsaved: 'Modifiche non salvate',
    // All changes saved on this device
    saved: 'Tutte le modifiche salvate su questo dispositivo',
    // Saved and downloaded
    downloaded: 'Salvato e scaricato',
  },
  bar: {
    // Previous page
    prevPage: 'Pagina precedente',
    // Next page
    nextPage: 'Pagina successiva',
    // Page number
    pageNumber: 'Numero di pagina',
    // Page thumbnails
    pagesPanel: 'Miniature delle pagine',
    // Inspector panel
    inspectorPanel: 'Pannello Ispettore',
    // Pin Inspector
    pin: 'Fissa l’ispettore',
    // Unpin Inspector
    unpin: 'Sblocca l’ispettore',
    // Focus mode
    focus: 'Modalità concentrazione',
    // Focus mode (Ctrl+Shift+F)
    focusTitle: 'Modalità concentrazione (Ctrl+Maiusc+F)',
    // Exit focus
    exitFocus: 'Esci',
    // Zoom options
    zoomMenu: 'Opzioni zoom',
    // Fit page
    fitPage: 'Adatta alla pagina',
    // Actual size (100%)
    actualSize: 'Dimensioni reali (100%)',
    // Custom zoom (%)
    customZoom: 'Zoom personalizzato (%)',
    // Reset zoom
    resetZoom: 'Reimposta zoom',
    // Help
    help: 'Aiuto',
    // More actions
    more: 'Altre azioni',
    // Shift+click or drag a box from an empty spot to select several things; drag or delete them together.
    selectionTips:
      'Maiusc+clic o trascina un riquadro da un punto vuoto per selezionare più elementi; spostali o eliminali insieme.',
    // Ctrl+A selects all on the page. Ctrl+C copies what is selected, Ctrl+X cuts it and Ctrl+V pastes it, on this page or another. Ctrl with + or − zooms, Ctrl+0 resets the zoom.
    shortcutTips:
      'Ctrl+A seleziona tutto nella pagina. Ctrl+C copia la selezione, Ctrl+X la taglia e Ctrl+V la incolla, in questa pagina o in un’altra. Ctrl con + o − cambia lo zoom, Ctrl+0 lo reimposta.',
  },
  hintBar: {
    // Select All
    selectAll: 'Seleziona tutto',
    selected: {
      // one: {count} selected
      one: '{count} selezionato',
      // other: {count} selected
      other: '{count} selezionati',
    },
    // Copy
    copy: 'Copia',
    // Copy (Ctrl+C)
    copyTitle: 'Copia (Ctrl+C)',
    // Paste
    paste: 'Incolla',
    // Paste (Ctrl+V)
    pasteTitle: 'Incolla (Ctrl+V)',
    // Duplicate
    duplicate: 'Duplica',
    // Delete
    delete: 'Elimina',
  },
  pages: {
    // Pages ({count})
    title: 'Pagine ({count})',
    // Pages
    label: 'Pagine',
    // Go to page
    goTo: 'Vai alla pagina',
    // Open page {page}
    open: 'Apri la pagina {page}',
    // Page {page}
    thumbnail: 'Pagina {page}',
    // Pg {page}
    short: 'Pag. {page}',
    // Pg {page} · {edits}
    shortWithEdits: 'Pag. {page} · {edits}',
    edits: {
      // one: {count} edit
      one: '{count} modifica',
      // other: {count} edits
      other: '{count} modifiche',
    },
  },
  inspector: {
    // Inspector
    title: 'Ispettore',
    // Settings for the next object.
    defaults: 'Impostazioni per il prossimo oggetto.',
    types: {
      // Text
      text: 'Testo',
      // Image
      image: 'Immagine',
      // Rectangle
      rect: 'Rettangolo',
      // Ellipse
      ellipse: 'Ellisse',
      // Line
      line: 'Linea',
      // Drawing
      ink: 'Disegno',
      // Whiteout
      whiteout: 'Copertura bianca',
      // Highlight
      highlight: 'Evidenziazione',
      // Link
      link: 'Link',
      // Comment
      note: 'Commento',
      // Signature
      signature: 'Firma',
    },
    // Bring forward
    bringForward: 'Porta avanti',
    // Send backward
    sendBackward: 'Manda indietro',
    // Duplicate
    duplicate: 'Duplica',
    // Duplicate (Ctrl+D)
    duplicateTitle: 'Duplica (Ctrl+D)',
    // Delete
    delete: 'Elimina',
    // Delete (Del)
    deleteTitle: 'Elimina (Canc)',
    multi: {
      summary: {
        // one: {count} object selected. Drag it to move it.
        one: '{count} oggetto selezionato. Trascinalo per spostarlo.',
        // other: {count} objects selected. Drag any selected object to move them together.
        other:
          '{count} oggetti selezionati. Trascina uno qualsiasi degli oggetti selezionati per spostarli insieme.',
      },
      // Duplicate selected objects
      duplicate: 'Duplica gli oggetti selezionati',
      // Delete selected objects
      delete: 'Elimina gli oggetti selezionati',
      // Align left
      alignLeft: 'Allinea a sinistra',
      // Align center
      alignCenter: 'Allinea al centro',
      // Align top
      alignTop: 'Allinea in alto',
      // Distribute horizontally
      distribute: 'Distribuisci orizzontalmente',
    },
    empty: {
      // Click existing text to edit its paragraph. On save the original is removed from the file where possible, else covered; fonts the PDF lacks fall back to the closest available.
      editTextHelp:
        'Clicca sul testo esistente per modificarne il paragrafo. Al salvataggio l’originale viene rimosso dal file dove possibile, altrimenti coperto; i font che mancano nel PDF vengono sostituiti dal più simile disponibile.',
      // Choose a tool for its defaults, or select an object to edit it.
      chooseTool:
        'Scegli uno strumento per vederne le impostazioni predefinite, oppure seleziona un oggetto per modificarlo.',
      // Click a picture on the page to move, replace or remove it. On a scanned page, Whiteout clears an area and rebuilds the paper under it.
      pictureTip:
        'Fai clic su un’immagine della pagina per spostarla, sostituirla o rimuoverla. In una pagina scansionata, Copertura bianca cancella un’area e ricostruisce la carta.',
      // {changes} on {pages}. Shortcuts: Del delete · Ctrl+Z undo · Ctrl+D duplicate · arrows nudge · Enter edit text.
      summary:
        '{changes} su {pages}. Scorciatoie: Canc elimina · Ctrl+Z annulla · Ctrl+D duplica · frecce spostano · Invio modifica il testo.',
      changes: {
        // one: {count} change
        one: '{count} modifica',
        // other: {count} changes
        other: '{count} modifiche',
      },
      pagesWithChanges: {
        // one: {count} page
        one: '{count} pagina',
        // other: {count} pages
        other: '{count} pagine',
      },
    },
    sections: {
      // Transform & geometry
      geometry: 'Trasformazione e geometria',
      // Typography
      typography: 'Tipografia',
      // Fill, stroke & effects
      fillStroke: 'Riempimento, contorno ed effetti',
      // Stroke
      stroke: 'Contorno',
      // Whiteout
      whiteout: 'Copertura bianca',
      // Cleared area
      area: 'Area cancellata',
      // Removed picture
      pictureGone: 'Immagine rimossa',
      // Page shape
      pageShape: 'Forma della pagina',
      // Highlight
      highlight: 'Evidenziazione',
      // Appearance
      appearance: 'Aspetto',
      // Link target
      linkTarget: 'Destinazione del link',
      // Comment
      comment: 'Commento',
    },
    // X
    x: 'X',
    // Y
    y: 'Y',
    // W
    w: 'L',
    // H
    h: 'A',
    // Rotation
    rotation: 'Rotazione',
    // Opacity
    opacity: 'Opacità',
    text: {
      // Text content
      content: 'Contenuto del testo',
      // Original font: {font}
      originalFont: 'Font originale: {font}',
      // Closest available font: {font}
      closestFont: 'Font più simile disponibile: {font}',
      // Original glyphs kept; characters the original font lacks ({chars}) use {font}.
      mixedFont: 'Glifi originali mantenuti; i caratteri assenti nel font originale ({chars}) usano {font}.',
      // Original text: removed from the file when you save.
      removedOnSave: 'Testo originale: rimosso dal file al salvataggio.',
      // Covered, original kept underneath. {reason}
      covered: 'Coperto, originale conservato sotto. {reason}',
      // Font
      font: 'Font',
      // {family} ({generic})
      standardOption: '{family} ({generic})',
      // Use standard PDF fonts
      useStandard: 'Usa i font PDF standard',
      // Weight
      weight: 'Peso',
      // Size
      size: 'Dimensione',
      // Bold
      bold: 'Grassetto',
      // Italic
      italic: 'Corsivo',
      // Underline
      underline: 'Sottolineato',
      // Alignment
      alignment: 'Allineamento',
      // Left
      alignLeft: 'Sinistra',
      // Center
      alignCenter: 'Centro',
      // Right
      alignRight: 'Destra',
      // Justify
      alignJustify: 'Giustificato',
      // When text is longer
      overflow: 'Quando il testo è più lungo',
      // Auto
      overflowAuto: 'Auto',
      // Fit
      overflowFit: 'Adatta',
      // Expand
      overflowExpand: 'Espandi',
      // Wrap
      overflowWrap: 'A capo',
      // Layout
      layout: 'Layout',
      // Keep layout
      layoutLock: 'Mantieni il layout',
      // Reflow paragraph
      layoutReflow: 'Ricomponi il paragrafo',
      // This change does not fit inside the original lines, so the paragraph is laid out again.
      layoutReflowed:
        'Questa modifica non rientra nelle righe originali, quindi il paragrafo viene ricomposto.',
      // The new text is {points} pt wider than the room on its line and may overlap what follows. Shorten it, or choose Reflow paragraph.
      layoutOverflow:
        'Il nuovo testo supera di {points} pt lo spazio della sua riga e può sovrapporsi a ciò che segue. Accorcialo oppure scegli «Ricomponi il paragrafo».',
      // Fitted to the box: {size} pt.
      fitted: 'Adattato alla casella: {size} pt.',
      // Fitted to the box: {size} pt at {percent} % width.
      fittedWidth: 'Adattato alla casella: {size} pt al {percent} % di larghezza.',
      // Color
      color: 'Colore',
      // Letter spacing
      letterSpacing: 'Spaziatura tra le lettere',
      // Line spacing
      lineSpacing: 'Interlinea',
      // Word spacing
      wordSpacing: 'Spaziatura tra le parole',
      // Horizontal scale
      horizontalScale: 'Scala orizzontale',
      // This font can’t show these characters: {chars}
      badChars: 'Questo font non può mostrare questi caratteri: {chars}',
    },
    // Fill
    fill: 'Riempimento',
    // Stroke
    stroke: 'Contorno',
    // Stroke width
    strokeWidth: 'Spessore del contorno',
    // Width
    width: 'Larghezza',
    // Color
    color: 'Colore',
    // Arrow head
    arrowHead: 'Punta della freccia',
    // Cover color
    coverColor: 'Colore di copertura',
    // Whiteout only covers content visually. The text underneath can still be selected or extracted — use Redact PDF to remove it permanently.
    whiteoutNote:
      'La copertura bianca copre il contenuto solo visivamente. Il testo sottostante può comunque essere selezionato o estratto: usa Oscura PDF per rimuoverlo in modo permanente.',
    // This area of the scan is cleared and its paper is rebuilt from the paper around it. Ruled lines that cross it are kept.
    areaHelp:
      'Quest’area della scansione è cancellata e la sua carta è ricostruita a partire dalla carta che la circonda. Le righe che la attraversano vengono mantenute.',
    // The scan underneath stays in the file: this hides the area, it does not delete it. Use Redact PDF to remove content permanently.
    areaNote:
      'La scansione sottostante resta nel file: questo nasconde l’area, non la elimina. Usa Oscura PDF per rimuovere il contenuto in modo permanente.',
    // Use a flat color instead
    areaFlat: 'Usa invece un colore uniforme',
    // Replace with a picture…
    replacePicture: 'Sostituisci con un’immagine…',
    // Cut from the scan with its own pixels. Move, resize, turn or replace it; delete it to remove it from the page. The paper under it is rebuilt.
    scanPictureHelp:
      'Ritagliata dalla scansione con i suoi stessi pixel. Spostala, ridimensionala, ruotala o sostituiscila; eliminala per toglierla dalla pagina. La carta sotto viene ricostruita.',
    // This is the page’s own picture. Moved, resized or turned, it is saved as the same picture in the page, not compressed again. Delete it to remove it from the page.
    pagePictureHelp:
      'Questa è l’immagine originale della pagina. Se la sposti, la ridimensioni o la ruoti, viene salvata come la stessa immagine nella pagina, senza essere compressa di nuovo. Eliminala per toglierla dalla pagina.',
    // This picture replaces the page’s own picture, in the same place among the page’s content.
    pagePictureReplaced:
      'Questa immagine sostituisce l’immagine originale della pagina, nella stessa posizione tra i contenuti della pagina.',
    // The picture that was here is taken out of the page when you save. Delete this to leave the page’s picture where it was.
    pictureGoneHelp:
      'L’immagine che si trovava qui viene tolta dalla pagina al salvataggio. Elimina questo elemento per lasciare l’immagine della pagina dov’era.',
    // Highlight color
    highlightColor: 'Colore dell’evidenziazione',
    // Drag a corner to resize — the aspect ratio is kept.
    imageResize: 'Trascina un angolo per ridimensionare: le proporzioni vengono mantenute.',
    // Comment text
    commentText: 'Testo del commento',
    link: {
      // Opens
      opens: 'Apre',
      // Web address
      web: 'Indirizzo web',
      // Email
      email: 'Email',
      // Phone number
      phone: 'Numero di telefono',
      // Page in this PDF
      page: 'Pagina in questo PDF',
      // Page
      pageField: 'Pagina',
      // of {count}
      pageOf: 'di {count}',
      // Email address
      emailAddress: 'Indirizzo email',
    },
  },
  colors: {
    // Saturation and brightness
    saturation: 'Saturazione e luminosità',
    // Saturation {saturation}%, brightness {brightness}%
    saturationValue: 'Saturazione {saturation}%, luminosità {brightness}%',
    // Pick a color from the screen
    eyedropper: 'Preleva un colore dallo schermo',
    // Hue
    hue: 'Tonalità',
    // Color opacity
    opacity: 'Opacità del colore',
    // Hex
    hex: 'Hex',
    // Red
    red: 'Rosso',
    // Green
    green: 'Verde',
    // Blue
    blue: 'Blu',
    // Recent
    recent: 'Recenti',
    // Document colors
    document: 'Colori del documento',
    // Theme
    theme: 'Tema',
    // {label} picker
    picker: '{label}: selettore',
    // None
    none: 'Nessuno',
    themeNames: {
      // Obsidian
      obsidian: 'Ossidiana',
      // Ink
      ink: 'Inchiostro',
      // Graphite
      graphite: 'Grafite',
      // Mineral
      mineral: 'Minerale',
      // Clay
      clay: 'Argilla',
      // Vermilion
      vermilion: 'Vermiglio',
      // Signal red
      signalRed: 'Rosso segnale',
      // Blush
      blush: 'Rosa tenue',
      // Bone
      bone: 'Osso',
      // Mist
      mist: 'Foschia',
      // Alabaster
      alabaster: 'Alabastro',
      // White
      white: 'Bianco',
    },
  },
  numberField: {
    // Increase {label}
    increase: 'Aumenta {label}',
    // Decrease {label}
    decrease: 'Diminuisci {label}',
  },
  fonts: {
    // Font Library
    library: 'Libreria font',
    // Font Library: {font}
    libraryWith: 'Libreria font: {font}',
    // Search fonts
    searchLabel: 'Cerca font',
    // Search fonts…
    searchPlaceholder: 'Cerca font…',
    // No fonts match “{query}”.
    noMatch: 'Nessun font corrisponde a “{query}”.',
    // I have permission to embed my uploaded font in PDFs.
    licensed: 'Ho il permesso di incorporare nei PDF il font che ho caricato.',
    // Upload Font
    upload: 'Carica font',
    // TTF, OTF, WOFF or WOFF2, up to 5 MB. Fonts load on demand. Uploaded fonts stay on this device and are embedded in exported PDFs.
    uploadHint:
      'TTF, OTF, WOFF o WOFF2, fino a 5 MB. I font vengono caricati su richiesta. I font caricati restano su questo dispositivo e vengono incorporati nei PDF esportati.',
    // Loading font…
    loading: 'Caricamento del font in corso…',
    groups: {
      // Document fonts
      document: 'Font del documento',
      // Recently used
      recent: 'Usati di recente',
      // Uploaded
      uploaded: 'Caricati',
      // On this computer
      device: 'Su questo computer',
      // PDF standard
      standard: 'Standard PDF',
      // PDF NOVA fonts
      library: 'Font PDF NOVA',
    },
    // Reading the fonts in this document…
    readingDocument: 'Lettura dei font di questo documento in corso…',
    // No fonts found in this document.
    noDocumentFonts: 'Nessun font trovato in questo documento.',
    // Built into every PDF reader ({generic})
    builtIn: 'Integrato in ogni lettore PDF ({generic})',
    generic: {
      // sans-serif
      sans: 'senza grazie',
      // serif
      serif: 'con grazie',
      // monospace
      monospace: 'a spaziatura fissa',
    },
    // {font}-compatible
    compatible: 'compatibile con {font}',
    // Original font of this text
    originalOfText: 'Font originale di questo testo',
    // Closest available: {font}
    closestAvailable: 'Più simile disponibile: {font}',
    // Uses: {font}
    uses: 'Usa: {font}',
    // {font} (original)
    original: '{font} (originale)',
    // {font}, {compatible}-compatible
    triggerCompatible: '{font}, compatibile con {compatible}',
    // {font} (this computer)
    triggerDevice: '{font} (questo computer)',
    device: {
      // Use this computer’s fonts
      use: 'Usa i font di questo computer',
      // For letters this PDF’s fonts lack, use the same fonts if they are installed here. Your browser asks for permission; fonts are read on this device only.
      hint: 'Per le lettere che mancano ai font di questo PDF, usa gli stessi font se sono installati qui. Il browser chiede il permesso; i font vengono letti solo su questo dispositivo.',
      // The browser did not allow access to this computer’s fonts.
      denied: 'Il browser non ha consentito l’accesso ai font di questo computer.',
      // None of this document’s fonts is installed on this computer.
      none: 'Nessuno dei font di questo documento è installato su questo computer.',
      // Found on this computer: {fonts}.
      found: 'Trovati su questo computer: {fonts}.',
      // {font} cannot be used: {reason}
      refused: 'Impossibile usare {font}: {reason}',
      // Installed on this computer
      note: 'Installati su questo computer',
    },
  },
  kept: {
    // Part of this text is inside a shared page object (a form XObject), which is not rewritten.
    form: 'Parte di questo testo si trova all’interno di un oggetto di pagina condiviso (un form XObject), che non viene riscritto.',
    // This text also clips other content, so removing it could change the page.
    clip: 'Questo testo ritaglia anche altro contenuto, quindi rimuoverlo potrebbe cambiare la pagina.',
    // The font of this text cannot be read well enough to rewrite it safely.
    font: 'Il font di questo testo non può essere letto abbastanza bene da riscriverlo in sicurezza.',
    // Vertical text is not rewritten.
    vertical: 'Il testo verticale non viene riscritto.',
    // The original text was not found in the page content.
    notFound: 'Il testo originale non è stato trovato nel contenuto della pagina.',
    // This page’s content could not be read completely.
    page: 'Il contenuto di questa pagina non ha potuto essere letto per intero.',
    // Removing it would have moved other content, so it was not rewritten.
    check: 'Rimuoverlo avrebbe spostato altro contenuto, quindi non è stato riscritto.',
    // This file could not be read in detail.
    noScan: 'Questo file non ha potuto essere letto nel dettaglio.',
    // This page is a scanned picture: the new words are drawn over it and the old ones stay in the picture underneath.
    scan: 'Questa pagina è un’immagine scansionata: le nuove parole vengono disegnate sopra e quelle vecchie restano nell’immagine sottostante.',
  },
  keptPictures: {
    // This picture belongs to an annotation, not to the page content.
    annotation: 'Questa immagine appartiene a un’annotazione, non al contenuto della pagina.',
    // This picture is part of a repeating pattern fill.
    pattern: 'Questa immagine fa parte di un riempimento a motivo ripetuto.',
    // This picture is a character of a Type 3 font.
    type3: 'Questa immagine è un carattere di un font Type 3.',
    // This picture has no area on the page.
    flat: 'Questa immagine non occupa alcuna superficie nella pagina.',
    // This picture was not found on the page.
    index: 'Questa immagine non è stata trovata nella pagina.',
    // A picture can only be changed once in one save.
    twice: 'Un’immagine può essere modificata una sola volta per ogni salvataggio.',
    // The new place of the picture is not a valid box.
    box: 'La nuova posizione dell’immagine non è un riquadro valido.',
    // The new picture could not be read.
    image: 'Non è stato possibile leggere la nuova immagine.',
    // This picture is clipped, and outside its clip it would lose part of how it is drawn, so it was not moved there.
    raise:
      'Questa immagine è ritagliata e, fuori da quel ritaglio, perderebbe parte del suo aspetto, quindi non è stata spostata lì.',
    // Changing it would have moved other content, so the page was left as it was.
    check: 'Modificarla avrebbe spostato altro contenuto, quindi la pagina è stata lasciata com’era.',
  },
  styleWarnings: {
    // Text color could not be matched reliably; check the replacement before saving.
    colorUnmatched:
      'Non è stato possibile abbinare in modo affidabile il colore del testo; controlla la sostituzione prima di salvare.',
    // The original color uses a special color space; the replacement uses the closest screen color.
    colorSpace:
      'Il colore originale usa uno spazio colore speciale; la sostituzione usa il colore da schermo più vicino.',
    // This paragraph mixes styles; it is edited in its main style.
    mixed: 'Questo paragrafo mescola più stili; viene modificato nel suo stile principale.',
    // Font, size and color were estimated from the scanned picture; check the replacement before saving.
    scanned:
      'Carattere, dimensione e colore sono stati stimati dall’immagine scansionata; controlla la sostituzione prima di salvare.',
  },
  fontErrors: {
    // No weights available.
    noWeights: 'Nessun peso disponibile.',
    // Unknown font.
    unknownFont: 'Font sconosciuto.',
    // Invalid font weight.
    invalidWeight: 'Peso del font non valido.',
    // This family does not include that style. Choose another family or regular style.
    noStyle: 'Questa famiglia non include quello stile. Scegli un’altra famiglia o lo stile normale.',
    // This font could not be loaded.
    loadFailed: 'Impossibile caricare questo font.',
    // Ten custom fonts are already loaded. Close the document to release them before uploading more.
    tooMany:
      'Sono già caricati dieci font personalizzati. Chiudi il documento per rilasciarli prima di caricarne altri.',
    // Choose a TTF, OTF, WOFF or WOFF2 font smaller than 5 MB.
    badFile: 'Scegli un font TTF, OTF, WOFF o WOFF2 inferiore a 5 MB.',
    // Font validation timed out.
    timeout: 'La convalida del font è scaduta.',
    // The font could not be validated.
    notValidated: 'Non è stato possibile convalidare il font.',
    // Font collections are not supported.
    collections: 'Le raccolte di font non sono supportate.',
    // Unsupported font structure.
    structure: 'Struttura del font non supportata.',
    // The font could not be read.
    unreadable: 'Impossibile leggere il font.',
    // This font is no longer in the document.
    notInDocument: 'Questo font non è più nel documento.',
    // Upload the matching bold or italic font file to use that style. Synthetic styles are not exported.
    syntheticStyle:
      'Carica il file del font in grassetto o corsivo corrispondente per usare quello stile. Gli stili sintetici non vengono esportati.',
    // An uploaded font has the weight of its own file. Upload another file for another weight.
    uploadedWeight: 'Un font caricato ha il peso del proprio file. Carica un altro file per un altro peso.',
    // This font prohibits outline embedding. Choose a font licensed for PDF embedding.
    noEmbedding:
      'Questo font vieta l’incorporamento dei contorni. Scegli un font con licenza per l’incorporamento nei PDF.',
    // This font permits preview/print embedding only, not editable PDF embedding.
    previewOnly:
      'Questo font consente solo l’incorporamento per anteprima/stampa, non l’incorporamento modificabile nei PDF.',
    // The font table directory is invalid.
    tableDirectory: 'La directory delle tabelle del font non è valida.',
    // This WOFF or WOFF2 font could not be decoded.
    woffDecode: 'Impossibile decodificare questo font WOFF o WOFF2.',
    // This font is larger than 5 MB once decoded. Use a smaller font file.
    tooBigDecoded: 'Questo font supera i 5 MB una volta decodificato. Usa un file font più piccolo.',
    // This font has no readable embedding permissions.
    noPermissions: 'Questo font non ha permessi di incorporamento leggibili.',
    // Use a TTF, OTF, WOFF or WOFF2 font smaller than 5 MB.
    fileSize: 'Usa un font TTF, OTF, WOFF o WOFF2 inferiore a 5 MB.',
    // This WOFF2 font was not converted to a font program, so it cannot be embedded. Upload a TTF, OTF or WOFF file instead.
    woff2NotConverted:
      'Questo font WOFF2 non è stato convertito in un programma di font, quindi non può essere incorporato. Carica invece un file TTF, OTF o WOFF.',
    // This WOFF font cannot be subset, so it cannot be embedded. Upload its TTF or OTF file instead.
    woffNoSubset:
      'Questo font WOFF non può essere ridotto a sottoinsieme, quindi non può essere incorporato. Carica invece il suo file TTF o OTF.',
    // This is not a supported TTF, OTF, WOFF or WOFF2 font.
    unsupportedType: 'Questo non è un font TTF, OTF, WOFF o WOFF2 supportato.',
    // The font contains an invalid table.
    invalidTable: 'Il font contiene una tabella non valida.',
    // The font permissions table is invalid.
    permissionsTable: 'La tabella dei permessi del font non è valida.',
    // This WOFF2 font is damaged and could not be decoded.
    woff2Damaged: 'Questo font WOFF2 è danneggiato e non ha potuto essere decodificato.',
    // This installed font is larger than 5 MB, too large to embed.
    deviceTooBig: 'Questo font installato supera i 5 MB, troppo grande per essere incorporato.',
    // This face was not found in its font collection file.
    deviceCollection: 'Questo stile non è stato trovato nel file della sua raccolta di font.',
  },
  stage: {
    // Page {page} editing surface
    surface: 'Area di modifica della pagina {page}',
    // Little plain paper around this area: the fill may show. Put its edges on plain paper.
    areaDoubt:
      'Poca carta uniforme intorno a quest’area: il riempimento potrebbe notarsi. Porta i suoi bordi su carta uniforme.',
    // Move text box
    moveBox: 'Sposta la casella di testo',
    // Drag to move this text box
    moveBoxTitle: 'Trascina per spostare questa casella di testo',
    // Text
    textBox: 'Testo',
    // Rotate
    rotate: 'Ruota',
    // Edit this paragraph — click to edit, drag to move
    editParagraph: 'Modifica questo paragrafo — clicca per modificare, trascina per spostare',
    // Edit this text — click to edit, drag to move
    editLine: 'Modifica questo testo — clicca per modificare, trascina per spostare',
    // Drag to move this text — double-click to edit it
    dragToMove: 'Trascina per spostare questo testo — doppio clic per modificarlo',
  },
  notices: {
    // This page has no editable text. You can still add text, whiteout and other objects on top.
    noEditableText:
      'Questa pagina non contiene testo modificabile. Puoi comunque aggiungere testo, bianchetto e altri oggetti sopra.',
    // This page is a scan (a picture of a page). Reading its text on your device…
    scanReading:
      'Questa pagina è una scansione (l’immagine di una pagina). Lettura del testo sul tuo dispositivo…',
    // This page is a scan: its lines were read on your device (OCR). Click a line to change it. New words are drawn to look like the scan and the words you leave alone keep their own pixels. OCR can misread, so check the line you change.
    scanRead:
      'Questa pagina è una scansione: le sue righe sono state lette sul tuo dispositivo (OCR). Fai clic su una riga per modificarla. Le nuove parole vengono disegnate in modo da somigliare alla scansione e le parole che non tocchi conservano i propri pixel. L’OCR può sbagliare: controlla la riga che modifichi.',
    // This page is a picture and no text could be read in it. You can still add text, whiteout and other objects on top.
    scanNoText:
      'Questa pagina è un’immagine e non è stato possibile leggervi alcun testo. Puoi comunque aggiungere testo, bianchetto e altri oggetti sopra.',
    // This scanned page could not be read (the text reader did not start). You can still add text, whiteout and other objects on top.
    scanFailed:
      'Non è stato possibile leggere questa pagina scansionata (il lettore di testo non si è avviato). Puoi comunque aggiungere testo, bianchetto e altri oggetti sopra.',
    // The text of this page was converted to shapes (outlines): no letters are left to edit as text. You can cover it and add new text on top.
    outlinedText:
      'Il testo di questa pagina è stato convertito in forme (tracciati): non restano lettere da modificare come testo. Puoi coprirlo e aggiungere nuovo testo sopra.',
    // The text of this page cannot be read reliably (its fonts carry no usable character codes), so it cannot be edited as text here. You can cover it and add new text on top.
    unreadableText:
      'Il testo di questa pagina non può essere letto in modo affidabile (i suoi font non forniscono codici di carattere utilizzabili), quindi qui non può essere modificato come testo. Puoi coprirlo e aggiungere nuovo testo sopra.',
    // The existing text on this page could not be read. You can still add text and other objects.
    textUnreadable:
      'Non è stato possibile leggere il testo esistente in questa pagina. Puoi comunque aggiungere testo e altri oggetti.',
    // That image could not be read. Try a JPG or PNG.
    imageUnreadable: 'Impossibile leggere quell’immagine. Prova con un JPG o PNG.',
    // This page is a scan: the area is cleared and its paper rebuilt from the paper around it. Replace it with a picture in the panel, or leave it empty.
    scanArea:
      'Questa pagina è una scansione: l’area è cancellata e la sua carta ricostruita a partire dalla carta circostante. Sostituiscila con un’immagine nel pannello oppure lasciala vuota.',
    // Reading the text in this picture on your device…
    pictureReading: 'Lettura del testo di questa immagine sul tuo dispositivo…',
    // The text in this picture was read on your device (OCR). Click a line to change it: new words are drawn to look like the picture, which stays underneath. OCR can misread, so check the line you change.
    pictureRead:
      'Il testo di questa immagine è stato letto sul tuo dispositivo (OCR). Fai clic su una riga per modificarla: le nuove parole vengono disegnate in modo da somigliare all’immagine, che resta sotto. L’OCR può sbagliare, quindi controlla la riga che modifichi.',
    // No text could be read in this picture. To move or replace the picture itself, use Select & Move.
    pictureNoText:
      'Non è stato possibile leggere alcun testo in questa immagine. Per spostare o sostituire l’immagine stessa, usa Seleziona e sposta.',
    // This picture was taken off the page. Drag it to move it, pull a corner to resize it, replace it in the panel, or press Delete to remove it. It is saved as the page’s own picture, not compressed again.
    pagePicture:
      'Questa immagine è stata staccata dalla pagina. Trascinala per spostarla, tira un angolo per ridimensionarla, sostituiscila nel pannello o premi Canc per rimuoverla. Viene salvata come l’immagine originale della pagina, senza essere compressa di nuovo.',
    // This shape belongs to the page. Drag it to move it, pull a handle to resize it, change its colours in the panel, or press Delete to remove it. It stays under the text drawn over it. Alt+click selects the shape underneath.
    pageShape:
      'Questa forma fa parte della pagina. Trascinala per spostarla, tira una maniglia per ridimensionarla, cambia i suoi colori nel pannello o premi Canc per rimuoverla. Resta sotto il testo disegnato sopra. Alt+clic seleziona la forma sottostante.',
    // A shape of this page could not be changed inside the page, so it stays as it was.
    shapeKept: 'Una forma di questa pagina non può essere modificata nella pagina, quindi resta com’era.',
    // Only a box-shaped page shape can be copied or duplicated.
    shapeCopy: 'Solo una forma rettangolare della pagina può essere copiata o duplicata.',
    copied: {
      // one: {count} item copied. Paste it on this page or another one.
      one: '{count} elemento copiato. Incollalo in questa pagina o in un’altra.',
      // other: {count} items copied. Paste them on this page or another one.
      other: '{count} elementi copiati. Incollali in questa pagina o in un’altra.',
    },
    // This picture was taken off the scan. Drag it to move it, pull a corner to resize it, replace it in the panel, or press Delete to remove it.
    scanPicture:
      'Questa immagine è stata staccata dalla scansione. Trascinala per spostarla, tira un angolo per ridimensionarla, sostituiscila nel pannello o premi Canc per rimuoverla.',
    // Already downloaded — no new changes.
    alreadyDownloaded: 'Già scaricato: nessuna nuova modifica.',
    // Download again
    downloadAgain: 'Scarica di nuovo',
    // Replacing text: when you save, the original text is removed from the file and your text takes its place.
    replacing:
      'Sostituzione del testo: al salvataggio il testo originale viene rimosso dal file e il tuo testo ne prende il posto.',
    // Covered, original kept underneath: {reason} Use Redact PDF to remove it permanently.
    covered:
      'Coperto, originale conservato sotto: {reason} Usa Oscura PDF per rimuoverlo in modo permanente.',
    // this text cannot be removed from the file.
    noReason: 'questo testo non può essere rimosso dal file.',
    // Dismiss
    dismiss: 'Chiudi',
  },
  export: {
    // Export
    title: 'Esportazione',
    // This PDF is digitally signed. Saving any change invalidates its signature: the saved copy will no longer verify as signed.
    signed:
      'Questo PDF è firmato digitalmente. Salvare qualsiasi modifica invalida la firma: la copia salvata non risulterà più firmata.',
    // Your changes are written onto the original pages; replaced text is removed where possible and everything else in the PDF is kept. Edits happen on this device.
    note: 'Le tue modifiche vengono scritte sulle pagine originali; il testo sostituito viene rimosso dove possibile e tutto il resto del PDF viene mantenuto. Le modifiche avvengono su questo dispositivo.',
    // Opening pages…
    openingPages: 'Apertura delle pagine in corso…',
    // Add something to the document first.
    nothingToSave: 'Prima aggiungi qualcosa al documento.',
    // A link on page {page} needs attention: {problem}
    linkProblem: 'Un link a pagina {page} richiede attenzione: {problem}',
    // Text on page {page} contains characters its font can’t show. Choose another font.
    badChars:
      'Il testo a pagina {page} contiene caratteri che il suo font non può mostrare. Scegli un altro font.',
    // Reading file…
    reading: 'Lettura del file in corso…',
    applying: {
      // one: Applying {count} change…
      one: 'Applicazione di {count} modifica in corso…',
      // other: Applying {count} changes…
      other: 'Applicazione di {count} modifiche in corso…',
    },
    // Exporting PDF: {done} / {total} pages
    exporting: 'Esportazione del PDF: {done} / {total} pagine',
    // Checking the text in the saved PDF…
    checking: 'Verifica del testo nel PDF salvato in corso…',
    pages: {
      // one: {count} page
      one: '{count} pagina',
      // other: {count} pages
      other: '{count} pagine',
    },
    // edited
    suffixEdited: 'modificato',
    // annotated
    suffixAnnotated: 'annotato',
    // signed
    suffixSigned: 'firmato',
    kept: {
      // one: {count} replaced paragraph could not be removed from the file: covered, original kept underneath. {reason}
      one: '{count} paragrafo sostituito non ha potuto essere rimosso dal file: coperto, originale conservato sotto. {reason}',
      // other: {count} replaced paragraphs could not be removed from the file: covered, original kept underneath. {reason}
      other:
        '{count} paragrafi sostituiti non hanno potuto essere rimossi dal file: coperti, originali conservati sotto. {reason}',
    },
    keptPictures: {
      // one: {count} picture could not be changed in the page itself: the original is covered and kept underneath, and the picture is drawn on top. {reason}
      one: '{count} immagine non ha potuto essere modificata nella pagina stessa: l’originale è coperto e conservato sotto, e l’immagine è disegnata sopra. {reason}',
      // other: {count} pictures could not be changed in the page itself: the originals are covered and kept underneath, and the pictures are drawn on top. {reason}
      other:
        '{count} immagini non hanno potuto essere modificate nella pagina stessa: gli originali sono coperti e conservati sotto, e le immagini sono disegnate sopra. {reason}',
    },
    overflow: {
      // one: {count} edited line is wider than its room and may overlap other content.
      one: '{count} riga modificata è più larga del suo spazio e può sovrapporsi ad altri contenuti.',
      // other: {count} edited lines are wider than their room and may overlap other content.
      other:
        '{count} righe modificate sono più larghe del loro spazio e possono sovrapporsi ad altri contenuti.',
    },
    // The saved PDF may differ from what you see. {problems}
    differs: 'Il PDF salvato potrebbe differire da ciò che vedi. {problems}',
    // And {count} more.
    more: 'E altri {count}.',
  },
  verify: {
    // Page {page}, {text}
    where: 'Pagina {page}, {text}',
    // Page {page}, {text}, line {line}
    whereLine: 'Pagina {page}, {text}, riga {line}',
    // {where}: {message}
    problem: '{where}: {message}',
    // “{text}”
    quote: '“{text}”',
    // {n} pt
    points: '{n} pt',
    // this text is not in the exported PDF.
    missing: 'questo testo non è nel PDF esportato.',
    // the text starts {distance} from where it was placed ({across} across, {down} down).
    moved:
      'il testo inizia a {distance} da dove era stato posizionato ({across} in orizzontale, {down} in verticale).',
    // the size is {actual} instead of {expected}.
    size: 'la dimensione è {actual} invece di {expected}.',
    // the font is {actual} instead of {expected}.
    font: 'il font è {actual} invece di {expected}.',
    // the exported PDF could not be read back.
    unreadable: 'non è stato possibile rileggere il PDF esportato.',
    // Its layout could not be worked out.
    noLayout: 'Non è stato possibile determinarne il layout.',
    // Right-to-left text is not checked yet.
    rtl: 'Il testo da destra a sinistra non è ancora controllato.',
    // The original font name is unknown, so the font is not checked.
    noFontName: 'Il nome del font originale è sconosciuto, quindi il font non viene controllato.',
    // The font name could not be read, so the font is not checked.
    fontUnread: 'Non è stato possibile leggere il nome del font, quindi il font non viene controllato.',
  },
  signature: {
    // Add your signature
    title: 'Aggiungi la tua firma',
    // Close
    close: 'Chiudi',
    // Signature Vault — saved in this browser
    vault: 'Archivio firme — salvato in questo browser',
    // Use saved signature {number}
    useSaved: 'Usa la firma salvata {number}',
    // Delete saved signature {number}
    deleteSaved: 'Elimina la firma salvata {number}',
    // Signature method
    method: 'Metodo di firma',
    // Draw
    draw: 'Disegna',
    // Type
    type: 'Digita',
    // Upload
    upload: 'Carica',
    // Ink colour
    inkGroup: 'Colore dell’inchiostro',
    // Ink
    ink: 'Inchiostro',
    // Black
    inkBlack: 'Nero',
    // Blue
    inkBlue: 'Blu',
    // Navy
    inkNavy: 'Blu navy',
    // Signature drawing pad
    pad: 'Area di disegno della firma',
    // Sign with your mouse, finger or pen.
    padHint: 'Firma con il mouse, il dito o la penna.',
    // Clear
    clear: 'Cancella',
    // Your name
    yourName: 'Il tuo nome',
    // Jane Doe
    namePlaceholder: 'Mario Rossi',
    // Signature style
    style: 'Stile della firma',
    // Flowing
    styleFlowing: 'Fluido',
    // Elegant
    styleElegant: 'Elegante',
    // Handwritten
    styleHandwritten: 'A mano',
    // Choose a photo or scan of your signature
    choosePhoto: 'Scegli una foto o una scansione della tua firma',
    // Uploaded signature
    uploaded: 'Firma caricata',
    // Choose another
    chooseAnother: 'Scegline un’altra',
    // Choose image
    chooseImage: 'Scegli un’immagine',
    // Remove white background (applies to the next image you choose)
    removeBackground: 'Rimuovi lo sfondo bianco (si applica alla prossima immagine che scegli)',
    // Save for next time (stored only in this browser)
    save: 'Salva per la prossima volta (memorizzata solo in questo browser)',
    // Cancel
    cancel: 'Annulla',
    // Use signature
    use: 'Usa la firma',
    // This image could not be used. Try a PNG or JPG photo of your signature.
    imageUnusable: 'Impossibile usare questa immagine. Prova con una foto PNG o JPG della tua firma.',
    // Draw your signature first.
    drawFirst: 'Disegna prima la tua firma.',
    // Type your name first.
    typeFirst: 'Digita prima il tuo nome.',
    // Choose an image first.
    chooseFirst: 'Scegli prima un’immagine.',
  },
  freeLimit: {
    // {left} of {limit} free downloads left today.
    left: 'Ti restano {left} download gratuiti su {limit} oggi.',
    // Unlimited with Pro
    unlimited: 'Illimitati con Pro',
    // You have used today’s {limit} free downloads
    title: 'Hai usato i {limit} download gratuiti di oggi',
    // Your edits are saved in this browser, so nothing is lost. Get a 7-day pass or Pro to download them now, or come back tomorrow: free downloads start again at midnight UTC.
    body: 'Le tue modifiche sono salvate in questo browser, quindi non perdi nulla. Prendi un pass di 7 giorni o Pro per scaricarle subito, oppure torna domani: i download gratuiti ripartono a mezzanotte UTC.',
    // 7-day pass
    pass: 'Pass 7 giorni',
    // {price} once
    once: '{price} una volta',
    // Pro
    pro: 'Pro',
    // {price} / month
    perMonth: '{price} / mese',
    // Plans open in a new tab. After paying, come back here and press Download again.
    after: 'I piani si aprono in una nuova scheda. Dopo il pagamento, torna qui e premi di nuovo Scarica.',
    // Not now
    later: 'Non ora',
    // Close
    close: 'Chiudi',
  },
};

export default editor;
