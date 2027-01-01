import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/editor.ts). Missing or '' keys fall back to English. */
const editor: DeepPartial<WorkspaceMessages['editor']> = {
  tools: {
    select: {
      // Select & Move
      label: 'Sélectionner et déplacer',
      // Click to select. Drag a box or Shift+click to select several, then drag to move them
      hint: 'Cliquez pour sélectionner. Tracez un cadre ou utilisez Maj+clic pour en sélectionner plusieurs, puis faites-les glisser',
    },
    editText: {
      // Edit Text
      label: 'Modifier le texte',
      // Click text to edit it or drag it to move it. Drag a box from an empty spot, or Shift+click, to select several
      hint: 'Cliquez sur un texte pour le modifier ou faites-le glisser. Pour en sélectionner plusieurs, tracez un cadre depuis un endroit vide ou utilisez Maj+clic',
    },
    text: {
      // Add Text
      label: 'Ajouter du texte',
      // Click or drag to add a text box
      hint: 'Cliquez ou faites glisser pour ajouter une zone de texte',
    },
    highlight: {
      // Highlight
      label: 'Surligner',
      // Drag over text to highlight it
      hint: 'Faites glisser sur un texte pour le surligner',
    },
    note: {
      // Comment
      label: 'Commentaire',
      // Click to place a comment
      hint: 'Cliquez pour placer un commentaire',
    },
    ink: {
      // Draw
      label: 'Dessiner',
      // Draw freehand
      hint: 'Dessinez à main levée',
    },
    rect: {
      // Rectangle
      label: 'Rectangle',
      // Drag to draw a rectangle
      hint: 'Faites glisser pour dessiner un rectangle',
    },
    ellipse: {
      // Ellipse
      label: 'Ellipse',
      // Drag to draw an ellipse
      hint: 'Faites glisser pour dessiner une ellipse',
    },
    line: {
      // Line
      label: 'Ligne',
      // Drag to draw a line
      hint: 'Faites glisser pour dessiner une ligne',
    },
    arrow: {
      // Arrow
      label: 'Flèche',
      // Drag to draw an arrow
      hint: 'Faites glisser pour dessiner une flèche',
    },
    image: {
      // Image
      label: 'Image',
      // Insert a JPG or PNG image
      hint: 'Insérez une image JPG ou PNG',
    },
    whiteout: {
      // Whiteout
      label: 'Masquage',
      // Cover content with white (visual only)
      hint: 'Recouvrez du contenu de blanc (visuel uniquement)',
    },
    link: {
      // Link
      label: 'Lien',
      // Drag over an area to make it a link
      hint: 'Faites glisser sur une zone pour en faire un lien',
    },
    signature: {
      // Signature
      label: 'Signature',
      // Draw, type or upload a signature
      hint: 'Dessinez, saisissez ou importez une signature',
    },
    redact: {
      // Redact
      label: 'Caviarder',
      // Keep your edits and open permanent redaction settings
      hint: 'Conservez vos modifications et ouvrez les réglages du caviardage définitif',
    },
    date: {
      // Date
      label: 'Date',
      // Insert today's date
      hint: 'Insérez la date du jour',
    },
  },
  toolbar: {
    // Undo
    undo: 'Annuler',
    // Undo (Ctrl+Z)
    undoTitle: 'Annuler (Ctrl+Z)',
    // Redo
    redo: 'Rétablir',
    // Redo (Ctrl+Shift+Z)
    redoTitle: 'Rétablir (Ctrl+Maj+Z)',
    // Zoom out
    zoomOut: 'Zoom arrière',
    // Zoom in
    zoomIn: 'Zoom avant',
    // {value}%
    zoomValue: '{value} %',
    // Fit width
    fitWidth: 'Ajuster à la largeur',
    // Save
    save: 'Enregistrer',
    // Save your changes on this device (no download)
    saveTitle: 'Enregistrer vos modifications sur cet appareil (sans téléchargement)',
    // Download PDF
    download: 'Télécharger le PDF',
    // Download the PDF with your changes
    downloadTitle: 'Télécharger le PDF avec vos modifications',
    // Editing tools
    toolsLabel: 'Outils d’édition',
    // Scroll tools left
    scrollBack: 'Faire défiler les outils vers la gauche',
    // Scroll tools right
    scrollForward: 'Faire défiler les outils vers la droite',
  },
  status: {
    // Unsaved changes
    unsaved: 'Modifications non enregistrées',
    // All changes saved on this device
    saved: 'Toutes les modifications sont enregistrées sur cet appareil',
    // Saved and downloaded
    downloaded: 'Enregistré et téléchargé',
  },
  bar: {
    // Previous page
    prevPage: 'Page précédente',
    // Next page
    nextPage: 'Page suivante',
    // Page number
    pageNumber: 'Numéro de page',
    // Page thumbnails
    pagesPanel: 'Vignettes des pages',
    // Inspector panel
    inspectorPanel: 'Panneau Inspecteur',
    // Pin Inspector
    pin: 'Épingler l’inspecteur',
    // Unpin Inspector
    unpin: 'Détacher l’inspecteur',
    // Focus mode
    focus: 'Mode concentration',
    // Focus mode (Ctrl+Shift+F)
    focusTitle: 'Mode concentration (Ctrl+Maj+F)',
    // Exit focus
    exitFocus: 'Quitter',
    // Zoom options
    zoomMenu: 'Options de zoom',
    // Fit page
    fitPage: 'Page entière',
    // Actual size (100%)
    actualSize: 'Taille réelle (100 %)',
    // Custom zoom (%)
    customZoom: 'Zoom personnalisé (%)',
    // Reset zoom
    resetZoom: 'Réinitialiser le zoom',
    // Help
    help: 'Aide',
    // More actions
    more: 'Plus d’actions',
    // Shift+click or drag a box from an empty spot to select several things; drag or delete them together.
    selectionTips:
      'Maj+clic ou tracez un cadre depuis une zone vide pour sélectionner plusieurs éléments ; déplacez-les ou supprimez-les ensemble.',
    // Ctrl+A selects all on the page. Ctrl+C copies what is selected, Ctrl+X cuts it and Ctrl+V pastes it, on this page or another. Ctrl with + or − zooms, Ctrl+0 resets the zoom.
    shortcutTips:
      'Ctrl+A sélectionne tout sur la page. Ctrl+C copie la sélection, Ctrl+X la coupe et Ctrl+V la colle, sur cette page ou une autre. Ctrl avec + ou − zoome, Ctrl+0 réinitialise le zoom.',
  },
  hintBar: {
    // Select All
    selectAll: 'Tout sélectionner',
    selected: {
      // one: {count} selected
      one: '{count} sélectionné',
      // other: {count} selected
      other: '{count} sélectionnés',
    },
    // Copy
    copy: 'Copier',
    // Copy (Ctrl+C)
    copyTitle: 'Copier (Ctrl+C)',
    // Paste
    paste: 'Coller',
    // Paste (Ctrl+V)
    pasteTitle: 'Coller (Ctrl+V)',
    // Duplicate
    duplicate: 'Dupliquer',
    // Delete
    delete: 'Supprimer',
  },
  pages: {
    // Pages ({count})
    title: 'Pages ({count})',
    // Pages
    label: 'Pages',
    // Go to page
    goTo: 'Aller à la page',
    // Open page {page}
    open: 'Ouvrir la page {page}',
    // Page {page}
    thumbnail: 'Page {page}',
    // Pg {page}
    short: 'p. {page}',
    // Pg {page} · {edits}
    shortWithEdits: 'p. {page} · {edits}',
    edits: {
      // one: {count} edit
      one: '{count} modif.',
      // other: {count} edits
      other: '{count} modif.',
    },
  },
  inspector: {
    // Inspector
    title: 'Inspecteur',
    // Settings for the next object.
    defaults: 'Réglages du prochain objet.',
    types: {
      // Text
      text: 'Texte',
      // Image
      image: 'Image',
      // Rectangle
      rect: 'Rectangle',
      // Ellipse
      ellipse: 'Ellipse',
      // Line
      line: 'Ligne',
      // Drawing
      ink: 'Dessin',
      // Whiteout
      whiteout: 'Masquage',
      // Highlight
      highlight: 'Surlignage',
      // Link
      link: 'Lien',
      // Comment
      note: 'Commentaire',
      // Signature
      signature: 'Signature',
    },
    // Bring forward
    bringForward: 'Avancer d’un plan',
    // Send backward
    sendBackward: 'Reculer d’un plan',
    // Duplicate
    duplicate: 'Dupliquer',
    // Duplicate (Ctrl+D)
    duplicateTitle: 'Dupliquer (Ctrl+D)',
    // Delete
    delete: 'Supprimer',
    // Delete (Del)
    deleteTitle: 'Supprimer (Suppr)',
    multi: {
      summary: {
        // one: {count} object selected. Drag it to move it.
        one: '{count} objet sélectionné. Faites-le glisser pour le déplacer.',
        // other: {count} objects selected. Drag any selected object to move them together.
        other: '{count} objets sélectionnés. Faites glisser l’un d’eux pour les déplacer ensemble.',
      },
      // Duplicate selected objects
      duplicate: 'Dupliquer les objets sélectionnés',
      // Delete selected objects
      delete: 'Supprimer les objets sélectionnés',
      // Align left
      alignLeft: 'Aligner à gauche',
      // Align center
      alignCenter: 'Aligner au centre',
      // Align top
      alignTop: 'Aligner en haut',
      // Distribute horizontally
      distribute: 'Répartir horizontalement',
    },
    empty: {
      // Click existing text to edit its paragraph. On save the original is removed from the file where possible, else covered; fonts the PDF lacks fall back to the closest available.
      editTextHelp:
        'Cliquez sur un texte existant pour modifier son paragraphe. À l’enregistrement, l’original est supprimé du fichier lorsque c’est possible, sinon recouvert ; les polices absentes du PDF sont remplacées par la plus proche disponible.',
      // Choose a tool for its defaults, or select an object to edit it.
      chooseTool:
        'Choisissez un outil pour régler ses valeurs par défaut, ou sélectionnez un objet pour le modifier.',
      // Click a picture on the page to move, replace or remove it. On a scanned page, Whiteout clears an area and rebuilds the paper under it.
      pictureTip:
        'Cliquez sur une image de la page pour la déplacer, la remplacer ou la retirer. Sur une page scannée, Masquage efface une zone et reconstitue le papier.',
      // {changes} on {pages}. Shortcuts: Del delete · Ctrl+Z undo · Ctrl+D duplicate · arrows nudge · Enter edit text.
      summary:
        '{changes} sur {pages}. Raccourcis : Suppr pour supprimer · Ctrl+Z pour annuler · Ctrl+D pour dupliquer · flèches pour déplacer · Entrée pour modifier le texte.',
      changes: {
        // one: {count} change
        one: '{count} modification',
        // other: {count} changes
        other: '{count} modifications',
      },
      pagesWithChanges: {
        // one: {count} page
        one: '{count} page',
        // other: {count} pages
        other: '{count} pages',
      },
    },
    sections: {
      // Transform & geometry
      geometry: 'Transformation et géométrie',
      // Typography
      typography: 'Typographie',
      // Fill, stroke & effects
      fillStroke: 'Remplissage, contour et effets',
      // Stroke
      stroke: 'Contour',
      // Whiteout
      whiteout: 'Masquage',
      // Cleared area
      area: 'Zone effacée',
      // Removed picture
      pictureGone: 'Image retirée',
      // Page shape
      pageShape: 'Forme de la page',
      // Highlight
      highlight: 'Surlignage',
      // Appearance
      appearance: 'Apparence',
      // Link target
      linkTarget: 'Cible du lien',
      // Comment
      comment: 'Commentaire',
    },
    // X
    x: 'X',
    // Y
    y: 'Y',
    // W
    w: 'L',
    // H
    h: 'H',
    // Rotation
    rotation: 'Rotation',
    // Opacity
    opacity: 'Opacité',
    text: {
      // Text content
      content: 'Contenu du texte',
      // Original font: {font}
      originalFont: 'Police d’origine : {font}',
      // Closest available font: {font}
      closestFont: 'Police disponible la plus proche : {font}',
      // Original glyphs kept; characters the original font lacks ({chars}) use {font}.
      mixedFont:
        'Glyphes d’origine conservés ; les caractères absents de la police d’origine ({chars}) utilisent {font}.',
      // Original text: removed from the file when you save.
      removedOnSave: 'Texte d’origine : supprimé du fichier à l’enregistrement.',
      // Covered, original kept underneath. {reason}
      covered: 'Recouvert, original conservé en dessous. {reason}',
      // Font
      font: 'Police',
      // {family} ({generic})
      standardOption: '{family} ({generic})',
      // Use standard PDF fonts
      useStandard: 'Utiliser les polices PDF standard',
      // Weight
      weight: 'Graisse',
      // Size
      size: 'Taille',
      // Bold
      bold: 'Gras',
      // Italic
      italic: 'Italique',
      // Underline
      underline: 'Souligné',
      // Alignment
      alignment: 'Alignement',
      // Left
      alignLeft: 'Gauche',
      // Center
      alignCenter: 'Centré',
      // Right
      alignRight: 'Droite',
      // Justify
      alignJustify: 'Justifié',
      // When text is longer
      overflow: 'Si le texte est trop long',
      // Auto
      overflowAuto: 'Auto',
      // Fit
      overflowFit: 'Ajuster',
      // Expand
      overflowExpand: 'Élargir',
      // Wrap
      overflowWrap: 'Retour à la ligne',
      // Layout
      layout: 'Mise en page',
      // Keep layout
      layoutLock: 'Conserver la mise en page',
      // Reflow paragraph
      layoutReflow: 'Recomposer le paragraphe',
      // This change does not fit inside the original lines, so the paragraph is laid out again.
      layoutReflowed:
        'Cette modification ne tient pas dans les lignes d’origine : le paragraphe est recomposé.',
      // The new text is {points} pt wider than the room on its line and may overlap what follows. Shorten it, or choose Reflow paragraph.
      layoutOverflow:
        'Le nouveau texte dépasse de {points} pt la place disponible sur sa ligne et peut chevaucher ce qui suit. Raccourcissez-le ou choisissez « Recomposer le paragraphe ».',
      // Fitted to the box: {size} pt.
      fitted: 'Ajusté à la zone : {size} pt.',
      // Fitted to the box: {size} pt at {percent} % width.
      fittedWidth: 'Ajusté à la zone : {size} pt à {percent} % de largeur.',
      // Color
      color: 'Couleur',
      // Letter spacing
      letterSpacing: 'Espacement des lettres',
      // Line spacing
      lineSpacing: 'Interligne',
      // Word spacing
      wordSpacing: 'Espacement des mots',
      // Horizontal scale
      horizontalScale: 'Échelle horizontale',
      // This font can’t show these characters: {chars}
      badChars: 'Cette police ne peut pas afficher ces caractères : {chars}',
    },
    // Fill
    fill: 'Remplissage',
    // Stroke
    stroke: 'Contour',
    // Stroke width
    strokeWidth: 'Épaisseur du contour',
    // Width
    width: 'Épaisseur',
    // Color
    color: 'Couleur',
    // Arrow head
    arrowHead: 'Pointe de flèche',
    // Cover color
    coverColor: 'Couleur de recouvrement',
    // Whiteout only covers content visually. The text underneath can still be selected or extracted — use Redact PDF to remove it permanently.
    whiteoutNote:
      'Le masquage ne fait que recouvrir le contenu visuellement. Le texte en dessous peut toujours être sélectionné ou extrait — utilisez Caviarder un PDF pour le supprimer définitivement.',
    // This area of the scan is cleared and its paper is rebuilt from the paper around it. Ruled lines that cross it are kept.
    areaHelp:
      'Cette zone du scan est effacée et son papier est reconstitué à partir du papier qui l’entoure. Les lignes de réglure qui la traversent sont conservées.',
    // The scan underneath stays in the file: this hides the area, it does not delete it. Use Redact PDF to remove content permanently.
    areaNote:
      'Le scan en dessous reste dans le fichier : cela masque la zone, sans la supprimer. Utilisez Caviarder un PDF pour supprimer définitivement du contenu.',
    // Use a flat color instead
    areaFlat: 'Utiliser plutôt une couleur unie',
    // Replace with a picture…
    replacePicture: 'Remplacer par une image…',
    // Cut from the scan with its own pixels. Move, resize, turn or replace it; delete it to remove it from the page. The paper under it is rebuilt.
    scanPictureHelp:
      'Découpée dans le scan avec ses propres pixels. Déplacez-la, redimensionnez-la, faites-la pivoter ou remplacez-la ; supprimez-la pour la retirer de la page. Le papier en dessous est reconstitué.',
    // This is the page’s own picture. Moved, resized or turned, it is saved as the same picture in the page, not compressed again. Delete it to remove it from the page.
    pagePictureHelp:
      'C’est l’image d’origine de la page. Déplacée, redimensionnée ou pivotée, elle est enregistrée comme la même image dans la page, sans être recompressée. Supprimez-la pour la retirer de la page.',
    // This picture replaces the page’s own picture, in the same place among the page’s content.
    pagePictureReplaced:
      'Cette image remplace l’image d’origine de la page, au même endroit parmi le contenu de la page.',
    // The picture that was here is taken out of the page when you save. Delete this to leave the page’s picture where it was.
    pictureGoneHelp:
      'L’image qui se trouvait ici est retirée de la page à l’enregistrement. Supprimez cet élément pour laisser l’image de la page à sa place.',
    // Highlight color
    highlightColor: 'Couleur du surlignage',
    // Drag a corner to resize — the aspect ratio is kept.
    imageResize: 'Faites glisser un coin pour redimensionner — les proportions sont conservées.',
    // Comment text
    commentText: 'Texte du commentaire',
    link: {
      // Opens
      opens: 'S’ouvre sur',
      // Web address
      web: 'Adresse web',
      // Email
      email: 'E-mail',
      // Phone number
      phone: 'Numéro de téléphone',
      // Page in this PDF
      page: 'Page de ce PDF',
      // Page
      pageField: 'Page',
      // of {count}
      pageOf: 'sur {count}',
      // Email address
      emailAddress: 'Adresse e-mail',
    },
  },
  colors: {
    // Saturation and brightness
    saturation: 'Saturation et luminosité',
    // Saturation {saturation}%, brightness {brightness}%
    saturationValue: 'Saturation {saturation} %, luminosité {brightness} %',
    // Pick a color from the screen
    eyedropper: 'Prélever une couleur à l’écran',
    // Hue
    hue: 'Teinte',
    // Color opacity
    opacity: 'Opacité de la couleur',
    // Hex
    hex: 'Hex',
    // Red
    red: 'Rouge',
    // Green
    green: 'Vert',
    // Blue
    blue: 'Bleu',
    // Recent
    recent: 'Récentes',
    // Document colors
    document: 'Couleurs du document',
    // Theme
    theme: 'Thème',
    // {label} picker
    picker: 'Sélecteur : {label}',
    // None
    none: 'Aucune',
    themeNames: {
      // Obsidian
      obsidian: 'Obsidienne',
      // Ink
      ink: 'Encre',
      // Graphite
      graphite: 'Graphite',
      // Mineral
      mineral: 'Minéral',
      // Clay
      clay: 'Argile',
      // Vermilion
      vermilion: 'Vermillon',
      // Signal red
      signalRed: 'Rouge signal',
      // Blush
      blush: 'Rose poudré',
      // Bone
      bone: 'Écru',
      // Mist
      mist: 'Brume',
      // Alabaster
      alabaster: 'Albâtre',
      // White
      white: 'Blanc',
    },
  },
  numberField: {
    // Increase {label}
    increase: 'Augmenter : {label}',
    // Decrease {label}
    decrease: 'Diminuer : {label}',
  },
  fonts: {
    // Font Library
    library: 'Bibliothèque de polices',
    // Font Library: {font}
    libraryWith: 'Bibliothèque de polices : {font}',
    // Search fonts
    searchLabel: 'Rechercher une police',
    // Search fonts…
    searchPlaceholder: 'Rechercher une police…',
    // No fonts match “{query}”.
    noMatch: 'Aucune police ne correspond à « {query} ».',
    // I have permission to embed my uploaded font in PDFs.
    licensed: 'J’ai l’autorisation d’intégrer ma police importée dans des PDF.',
    // Upload Font
    upload: 'Importer une police',
    // TTF, OTF, WOFF or WOFF2, up to 5 MB. Fonts load on demand. Uploaded fonts stay on this device and are embedded in exported PDFs.
    uploadHint:
      'TTF, OTF, WOFF ou WOFF2, 5 Mo maximum. Les polices se chargent à la demande. Les polices importées restent sur cet appareil et sont intégrées aux PDF exportés.',
    // Loading font…
    loading: 'Chargement de la police…',
    groups: {
      // Document fonts
      document: 'Polices du document',
      // Recently used
      recent: 'Récemment utilisées',
      // Uploaded
      uploaded: 'Importées',
      // On this computer
      device: 'Sur cet ordinateur',
      // PDF standard
      standard: 'Standard PDF',
      // PDF NOVA fonts
      library: 'Polices PDF NOVA',
    },
    // Reading the fonts in this document…
    readingDocument: 'Lecture des polices de ce document…',
    // No fonts found in this document.
    noDocumentFonts: 'Aucune police trouvée dans ce document.',
    // Built into every PDF reader ({generic})
    builtIn: 'Intégrée à tous les lecteurs PDF ({generic})',
    generic: {
      // sans-serif
      sans: 'sans empattement',
      // serif
      serif: 'avec empattement',
      // monospace
      monospace: 'à chasse fixe',
    },
    // {font}-compatible
    compatible: 'compatible {font}',
    // Original font of this text
    originalOfText: 'Police d’origine de ce texte',
    // Closest available: {font}
    closestAvailable: 'La plus proche disponible : {font}',
    // Uses: {font}
    uses: 'Utilise : {font}',
    // {font} (original)
    original: '{font} (d’origine)',
    // {font}, {compatible}-compatible
    triggerCompatible: '{font}, compatible {compatible}',
    // {font} (this computer)
    triggerDevice: '{font} (cet ordinateur)',
    device: {
      // Use this computer’s fonts
      use: 'Utiliser les polices de cet ordinateur',
      // For letters this PDF’s fonts lack, use the same fonts if they are installed here. Your browser asks for permission; fonts are read on this device only.
      hint: 'Pour les lettres qui manquent aux polices de ce PDF, utilise les mêmes polices si elles sont installées ici. Votre navigateur demande l’autorisation ; les polices sont lues uniquement sur cet appareil.',
      // The browser did not allow access to this computer’s fonts.
      denied: 'Le navigateur n’a pas autorisé l’accès aux polices de cet ordinateur.',
      // None of this document’s fonts is installed on this computer.
      none: 'Aucune des polices de ce document n’est installée sur cet ordinateur.',
      // Found on this computer: {fonts}.
      found: 'Trouvées sur cet ordinateur : {fonts}.',
      // {font} cannot be used: {reason}
      refused: '{font} ne peut pas être utilisée : {reason}',
      // Installed on this computer
      note: 'Installées sur cet ordinateur',
    },
  },
  kept: {
    // Part of this text is inside a shared page object (a form XObject), which is not rewritten.
    form: 'Une partie de ce texte se trouve dans un objet de page partagé (un XObject de formulaire), qui n’est pas réécrit.',
    // This text also clips other content, so removing it could change the page.
    clip: 'Ce texte sert aussi de masque de découpe à d’autres contenus : le supprimer pourrait modifier la page.',
    // The font of this text cannot be read well enough to rewrite it safely.
    font: 'La police de ce texte ne peut pas être lue assez précisément pour le réécrire en toute sécurité.',
    // Vertical text is not rewritten.
    vertical: 'Le texte vertical n’est pas réécrit.',
    // The original text was not found in the page content.
    notFound: 'Le texte d’origine est introuvable dans le contenu de la page.',
    // This page’s content could not be read completely.
    page: 'Le contenu de cette page n’a pas pu être lu entièrement.',
    // Removing it would have moved other content, so it was not rewritten.
    check: 'Le supprimer aurait déplacé d’autres contenus : il n’a donc pas été réécrit.',
    // This file could not be read in detail.
    noScan: 'Ce fichier n’a pas pu être lu en détail.',
    // This page is a scanned picture: the new words are drawn over it and the old ones stay in the picture underneath.
    scan: 'Cette page est une image numérisée : les nouveaux mots sont dessinés par-dessus et les anciens restent dans l’image en dessous.',
  },
  keptPictures: {
    // This picture belongs to an annotation, not to the page content.
    annotation: 'Cette image appartient à une annotation, pas au contenu de la page.',
    // This picture is part of a repeating pattern fill.
    pattern: 'Cette image fait partie d’un remplissage en motif répété.',
    // This picture is a character of a Type 3 font.
    type3: 'Cette image est un caractère d’une police Type 3.',
    // This picture has no area on the page.
    flat: 'Cette image n’occupe aucune surface sur la page.',
    // This picture was not found on the page.
    index: 'Cette image est introuvable sur la page.',
    // A picture can only be changed once in one save.
    twice: 'Une image ne peut être modifiée qu’une seule fois par enregistrement.',
    // The new place of the picture is not a valid box.
    box: 'Le nouvel emplacement de l’image n’est pas un cadre valide.',
    // The new picture could not be read.
    image: 'La nouvelle image n’a pas pu être lue.',
    // This picture is clipped, and outside its clip it would lose part of how it is drawn, so it was not moved there.
    raise:
      'Cette image est détourée, et en dehors de ce détourage elle perdrait une partie de son rendu : elle n’a donc pas été déplacée là.',
    // Changing it would have moved other content, so the page was left as it was.
    check: 'La modifier aurait déplacé d’autres contenus, la page a donc été laissée telle quelle.',
  },
  styleWarnings: {
    // Text color could not be matched reliably; check the replacement before saving.
    colorUnmatched:
      'La couleur du texte n’a pas pu être reproduite de façon fiable ; vérifiez le remplacement avant d’enregistrer.',
    // The original color uses a special color space; the replacement uses the closest screen color.
    colorSpace:
      'La couleur d’origine utilise un espace colorimétrique spécial ; le remplacement utilise la couleur d’écran la plus proche.',
    // This paragraph mixes styles; it is edited in its main style.
    mixed: 'Ce paragraphe mélange plusieurs styles ; il est modifié dans son style principal.',
    // Font, size and color were estimated from the scanned picture; check the replacement before saving.
    scanned:
      'La police, la taille et la couleur ont été estimées d’après l’image numérisée ; vérifiez le remplacement avant d’enregistrer.',
  },
  fontErrors: {
    // No weights available.
    noWeights: 'Aucune graisse disponible.',
    // Unknown font.
    unknownFont: 'Police inconnue.',
    // Invalid font weight.
    invalidWeight: 'Graisse de police non valide.',
    // This family does not include that style. Choose another family or regular style.
    noStyle: 'Cette famille n’inclut pas ce style. Choisissez une autre famille ou le style normal.',
    // This font could not be loaded.
    loadFailed: 'Cette police n’a pas pu être chargée.',
    // Ten custom fonts are already loaded. Close the document to release them before uploading more.
    tooMany:
      'Dix polices personnalisées sont déjà chargées. Fermez le document pour les libérer avant d’en importer d’autres.',
    // Choose a TTF, OTF, WOFF or WOFF2 font smaller than 5 MB.
    badFile: 'Choisissez une police TTF, OTF, WOFF ou WOFF2 de moins de 5 Mo.',
    // Font validation timed out.
    timeout: 'La validation de la police a pris trop de temps.',
    // The font could not be validated.
    notValidated: 'La police n’a pas pu être validée.',
    // Font collections are not supported.
    collections: 'Les collections de polices ne sont pas prises en charge.',
    // Unsupported font structure.
    structure: 'Structure de police non prise en charge.',
    // The font could not be read.
    unreadable: 'La police n’a pas pu être lue.',
    // This font is no longer in the document.
    notInDocument: 'Cette police ne figure plus dans le document.',
    // Upload the matching bold or italic font file to use that style. Synthetic styles are not exported.
    syntheticStyle:
      'Importez le fichier de police gras ou italique correspondant pour utiliser ce style. Les styles synthétiques ne sont pas exportés.',
    // An uploaded font has the weight of its own file. Upload another file for another weight.
    uploadedWeight:
      'Une police importée a la graisse de son propre fichier. Importez un autre fichier pour une autre graisse.',
    // This font prohibits outline embedding. Choose a font licensed for PDF embedding.
    noEmbedding:
      'Cette police interdit l’intégration des contours. Choisissez une police dont la licence autorise l’intégration dans un PDF.',
    // This font permits preview/print embedding only, not editable PDF embedding.
    previewOnly:
      'Cette police n’autorise que l’intégration pour l’aperçu et l’impression, pas l’intégration dans un PDF modifiable.',
    // The font table directory is invalid.
    tableDirectory: 'Le répertoire des tables de la police n’est pas valide.',
    // This WOFF or WOFF2 font could not be decoded.
    woffDecode: 'Cette police WOFF ou WOFF2 n’a pas pu être décodée.',
    // This font is larger than 5 MB once decoded. Use a smaller font file.
    tooBigDecoded: 'Une fois décodée, cette police dépasse 5 Mo. Utilisez un fichier de police plus petit.',
    // This font has no readable embedding permissions.
    noPermissions: 'Cette police ne contient aucune autorisation d’intégration lisible.',
    // Use a TTF, OTF, WOFF or WOFF2 font smaller than 5 MB.
    fileSize: 'Utilisez une police TTF, OTF, WOFF ou WOFF2 de moins de 5 Mo.',
    // This WOFF2 font was not converted to a font program, so it cannot be embedded. Upload a TTF, OTF or WOFF file instead.
    woff2NotConverted:
      'Cette police WOFF2 n’a pas été convertie en programme de police : elle ne peut pas être intégrée. Importez plutôt un fichier TTF, OTF ou WOFF.',
    // This WOFF font cannot be subset, so it cannot be embedded. Upload its TTF or OTF file instead.
    woffNoSubset:
      'Cette police WOFF ne permet pas la création d’un sous-ensemble : elle ne peut pas être intégrée. Importez plutôt son fichier TTF ou OTF.',
    // This is not a supported TTF, OTF, WOFF or WOFF2 font.
    unsupportedType: 'Ce fichier n’est pas une police TTF, OTF, WOFF ou WOFF2 prise en charge.',
    // The font contains an invalid table.
    invalidTable: 'La police contient une table non valide.',
    // The font permissions table is invalid.
    permissionsTable: 'La table des autorisations de la police n’est pas valide.',
    // This WOFF2 font is damaged and could not be decoded.
    woff2Damaged: 'Cette police WOFF2 est endommagée et n’a pas pu être décodée.',
    // This installed font is larger than 5 MB, too large to embed.
    deviceTooBig: 'Cette police installée dépasse 5 Mo : trop volumineuse pour être intégrée.',
    // This face was not found in its font collection file.
    deviceCollection: 'Ce style est introuvable dans le fichier de sa collection de polices.',
  },
  stage: {
    // Page {page} editing surface
    surface: 'Surface d’édition de la page {page}',
    // Little plain paper around this area: the fill may show. Put its edges on plain paper.
    areaDoubt:
      'Peu de papier uni autour de cette zone : le remplissage peut se voir. Placez ses bords sur du papier uni.',
    // Move text box
    moveBox: 'Déplacer la zone de texte',
    // Drag to move this text box
    moveBoxTitle: 'Faites glisser pour déplacer cette zone de texte',
    // Text
    textBox: 'Texte',
    // Rotate
    rotate: 'Faire pivoter',
    // Edit this paragraph — click to edit, drag to move
    editParagraph: 'Modifier ce paragraphe — cliquez pour modifier, faites glisser pour déplacer',
    // Edit this text — click to edit, drag to move
    editLine: 'Modifier ce texte — cliquez pour modifier, faites glisser pour déplacer',
    // Drag to move this text — double-click to edit it
    dragToMove: 'Faites glisser pour déplacer ce texte — double-cliquez pour le modifier',
  },
  notices: {
    // This page has no editable text. You can still add text, whiteout and other objects on top.
    noEditableText:
      'Cette page ne contient aucun texte modifiable. Vous pouvez toujours ajouter du texte, du blanc correcteur et d’autres objets par-dessus.',
    // This page is a scan (a picture of a page). Reading its text on your device…
    scanReading:
      'Cette page est une numérisation (une image de page). Lecture de son texte sur votre appareil…',
    // This page is a scan: its lines were read on your device (OCR). Click a line to change it. New words are drawn to look like the scan and the words you leave alone keep their own pixels. OCR can misread, so check the line you change.
    scanRead:
      'Cette page est une numérisation : ses lignes ont été lues sur votre appareil (OCR). Cliquez sur une ligne pour la modifier. Les nouveaux mots sont dessinés pour ressembler à la numérisation et les mots que vous ne touchez pas gardent leurs propres pixels. L’OCR peut se tromper : vérifiez la ligne que vous modifiez.',
    // This page is a picture and no text could be read in it. You can still add text, whiteout and other objects on top.
    scanNoText:
      'Cette page est une image et aucun texte n’a pu y être lu. Vous pouvez toujours ajouter du texte, du blanc correcteur et d’autres objets par-dessus.',
    // This scanned page could not be read (the text reader did not start). You can still add text, whiteout and other objects on top.
    scanFailed:
      'Cette page numérisée n’a pas pu être lue (le lecteur de texte n’a pas démarré). Vous pouvez toujours ajouter du texte, du blanc correcteur et d’autres objets par-dessus.',
    // The text of this page was converted to shapes (outlines): no letters are left to edit as text. You can cover it and add new text on top.
    outlinedText:
      'Le texte de cette page a été converti en formes (vectorisé) : il ne reste aucune lettre à modifier comme du texte. Vous pouvez le recouvrir et ajouter un nouveau texte par-dessus.',
    // The text of this page cannot be read reliably (its fonts carry no usable character codes), so it cannot be edited as text here. You can cover it and add new text on top.
    unreadableText:
      'Le texte de cette page ne peut pas être lu de façon fiable (ses polices ne fournissent pas de codes de caractères utilisables) : il ne peut donc pas être modifié comme du texte ici. Vous pouvez le recouvrir et ajouter un nouveau texte par-dessus.',
    // The existing text on this page could not be read. You can still add text and other objects.
    textUnreadable:
      'Le texte existant de cette page n’a pas pu être lu. Vous pouvez toujours ajouter du texte et d’autres objets.',
    // That image could not be read. Try a JPG or PNG.
    imageUnreadable: 'Cette image n’a pas pu être lue. Essayez un fichier JPG ou PNG.',
    // This page is a scan: the area is cleared and its paper rebuilt from the paper around it. Replace it with a picture in the panel, or leave it empty.
    scanArea:
      'Cette page est un scan : la zone est effacée et son papier reconstitué à partir du papier qui l’entoure. Remplacez-la par une image dans le panneau, ou laissez-la vide.',
    // Reading the text in this picture on your device…
    pictureReading: 'Lecture du texte de cette image sur votre appareil…',
    // The text in this picture was read on your device (OCR). Click a line to change it: new words are drawn to look like the picture, which stays underneath. OCR can misread, so check the line you change.
    pictureRead:
      'Le texte de cette image a été lu sur votre appareil (OCR). Cliquez sur une ligne pour la modifier : les nouveaux mots sont dessinés pour ressembler à l’image, qui reste en dessous. L’OCR peut se tromper : vérifiez la ligne que vous modifiez.',
    // No text could be read in this picture. To move or replace the picture itself, use Select & Move.
    pictureNoText:
      'Aucun texte n’a pu être lu dans cette image. Pour déplacer ou remplacer l’image elle-même, utilisez Sélectionner et déplacer.',
    // This picture was taken off the page. Drag it to move it, pull a corner to resize it, replace it in the panel, or press Delete to remove it. It is saved as the page’s own picture, not compressed again.
    pagePicture:
      'Cette image a été détachée de la page. Faites-la glisser pour la déplacer, tirez un coin pour la redimensionner, remplacez-la dans le panneau ou appuyez sur Suppr pour la retirer. Elle est enregistrée comme l’image d’origine de la page, sans être recompressée.',
    // This shape belongs to the page. Drag it to move it, pull a handle to resize it, change its colours in the panel, or press Delete to remove it. It stays under the text drawn over it. Alt+click selects the shape underneath.
    pageShape:
      'Cette forme fait partie de la page. Faites-la glisser pour la déplacer, tirez une poignée pour la redimensionner, changez ses couleurs dans le panneau ou appuyez sur Suppr pour la retirer. Elle reste sous le texte dessiné par-dessus. Alt+clic sélectionne la forme située en dessous.',
    // A shape of this page could not be changed inside the page, so it stays as it was.
    shapeKept: 'Une forme de cette page n’a pas pu être modifiée dans la page ; elle reste telle quelle.',
    // Only a box-shaped page shape can be copied or duplicated.
    shapeCopy: 'Seule une forme rectangulaire de la page peut être copiée ou dupliquée.',
    copied: {
      // one: {count} item copied. Paste it on this page or another one.
      one: '{count} élément copié. Collez-le sur cette page ou sur une autre.',
      // other: {count} items copied. Paste them on this page or another one.
      other: '{count} éléments copiés. Collez-les sur cette page ou sur une autre.',
    },
    // This picture was taken off the scan. Drag it to move it, pull a corner to resize it, replace it in the panel, or press Delete to remove it.
    scanPicture:
      'Cette image a été détachée du scan. Faites-la glisser pour la déplacer, tirez un coin pour la redimensionner, remplacez-la dans le panneau ou appuyez sur Suppr pour la retirer.',
    // Already downloaded — no new changes.
    alreadyDownloaded: 'Déjà téléchargé — aucune nouvelle modification.',
    // Download again
    downloadAgain: 'Télécharger à nouveau',
    // Replacing text: when you save, the original text is removed from the file and your text takes its place.
    replacing:
      'Remplacement du texte : à l’enregistrement, le texte d’origine est supprimé du fichier et votre texte prend sa place.',
    // Covered, original kept underneath: {reason} Use Redact PDF to remove it permanently.
    covered:
      'Recouvert, original conservé en dessous : {reason} Utilisez Caviarder un PDF pour le supprimer définitivement.',
    // this text cannot be removed from the file.
    noReason: 'ce texte ne peut pas être supprimé du fichier.',
    // Dismiss
    dismiss: 'Fermer',
  },
  export: {
    // Export
    title: 'Export',
    // This PDF is digitally signed. Saving any change invalidates its signature: the saved copy will no longer verify as signed.
    signed:
      'Ce PDF est signé numériquement. Enregistrer une modification invalide sa signature : la copie enregistrée ne sera plus reconnue comme signée.',
    // Your changes are written onto the original pages; replaced text is removed where possible and everything else in the PDF is kept. Edits happen on this device.
    note: 'Vos modifications sont écrites sur les pages d’origine ; le texte remplacé est supprimé lorsque c’est possible et tout le reste du PDF est conservé. Les modifications sont effectuées sur cet appareil.',
    // Opening pages…
    openingPages: 'Ouverture des pages…',
    // Add something to the document first.
    nothingToSave: 'Ajoutez d’abord quelque chose au document.',
    // A link on page {page} needs attention: {problem}
    linkProblem: 'Un lien de la page {page} demande votre attention : {problem}',
    // Text on page {page} contains characters its font can’t show. Choose another font.
    badChars:
      'Le texte de la page {page} contient des caractères que sa police ne peut pas afficher. Choisissez une autre police.',
    // Reading file…
    reading: 'Lecture du fichier…',
    applying: {
      // one: Applying {count} change…
      one: 'Application de {count} modification…',
      // other: Applying {count} changes…
      other: 'Application de {count} modifications…',
    },
    // Exporting PDF: {done} / {total} pages
    exporting: 'Export du PDF : {done} / {total} pages',
    // Checking the text in the saved PDF…
    checking: 'Vérification du texte dans le PDF enregistré…',
    pages: {
      // one: {count} page
      one: '{count} page',
      // other: {count} pages
      other: '{count} pages',
    },
    // edited
    suffixEdited: 'modifié',
    // annotated
    suffixAnnotated: 'annoté',
    // signed
    suffixSigned: 'signé',
    kept: {
      // one: {count} replaced paragraph could not be removed from the file: covered, original kept underneath. {reason}
      one: '{count} paragraphe remplacé n’a pas pu être supprimé du fichier : recouvert, original conservé en dessous. {reason}',
      // other: {count} replaced paragraphs could not be removed from the file: covered, original kept underneath. {reason}
      other:
        '{count} paragraphes remplacés n’ont pas pu être supprimés du fichier : recouverts, originaux conservés en dessous. {reason}',
    },
    keptPictures: {
      // one: {count} picture could not be changed in the page itself: the original is covered and kept underneath, and the picture is drawn on top. {reason}
      one: '{count} image n’a pas pu être modifiée dans la page elle-même : l’original est recouvert et conservé en dessous, et l’image est dessinée par-dessus. {reason}',
      // other: {count} pictures could not be changed in the page itself: the originals are covered and kept underneath, and the pictures are drawn on top. {reason}
      other:
        '{count} images n’ont pas pu être modifiées dans la page elle-même : les originaux sont recouverts et conservés en dessous, et les images sont dessinées par-dessus. {reason}',
    },
    overflow: {
      // one: {count} edited line is wider than its room and may overlap other content.
      one: '{count} ligne modifiée est plus large que la place disponible et peut chevaucher un autre contenu.',
      // other: {count} edited lines are wider than their room and may overlap other content.
      other:
        '{count} lignes modifiées sont plus larges que la place disponible et peuvent chevaucher un autre contenu.',
    },
    // The saved PDF may differ from what you see. {problems}
    differs: 'Le PDF enregistré peut différer de ce que vous voyez. {problems}',
    // And {count} more.
    more: 'Et {count} de plus.',
  },
  verify: {
    // Page {page}, {text}
    where: 'Page {page}, {text}',
    // Page {page}, {text}, line {line}
    whereLine: 'Page {page}, {text}, ligne {line}',
    // {where}: {message}
    problem: '{where} : {message}',
    // “{text}”
    quote: '« {text} »',
    // {n} pt
    points: '{n} pt',
    // this text is not in the exported PDF.
    missing: 'ce texte ne figure pas dans le PDF exporté.',
    // the text starts {distance} from where it was placed ({across} across, {down} down).
    moved:
      'le texte commence à {distance} de l’endroit où il a été placé ({across} en horizontal, {down} en vertical).',
    // the size is {actual} instead of {expected}.
    size: 'la taille est de {actual} au lieu de {expected}.',
    // the font is {actual} instead of {expected}.
    font: 'la police est {actual} au lieu de {expected}.',
    // the exported PDF could not be read back.
    unreadable: 'le PDF exporté n’a pas pu être relu.',
    // Its layout could not be worked out.
    noLayout: 'Sa mise en page n’a pas pu être calculée.',
    // Right-to-left text is not checked yet.
    rtl: 'Le texte de droite à gauche n’est pas encore vérifié.',
    // The original font name is unknown, so the font is not checked.
    noFontName: 'Le nom de la police d’origine est inconnu : la police n’est donc pas vérifiée.',
    // The font name could not be read, so the font is not checked.
    fontUnread: 'Le nom de la police n’a pas pu être lu : la police n’est donc pas vérifiée.',
  },
  signature: {
    // Add your signature
    title: 'Ajouter votre signature',
    // Close
    close: 'Fermer',
    // Signature Vault — saved in this browser
    vault: 'Coffre à signatures — enregistrées dans ce navigateur',
    // Use saved signature {number}
    useSaved: 'Utiliser la signature enregistrée {number}',
    // Delete saved signature {number}
    deleteSaved: 'Supprimer la signature enregistrée {number}',
    // Signature method
    method: 'Méthode de signature',
    // Draw
    draw: 'Dessiner',
    // Type
    type: 'Saisir',
    // Upload
    upload: 'Importer',
    // Ink colour
    inkGroup: 'Couleur de l’encre',
    // Ink
    ink: 'Encre',
    // Black
    inkBlack: 'Noir',
    // Blue
    inkBlue: 'Bleu',
    // Navy
    inkNavy: 'Bleu marine',
    // Signature drawing pad
    pad: 'Zone de dessin de la signature',
    // Sign with your mouse, finger or pen.
    padHint: 'Signez avec votre souris, votre doigt ou un stylet.',
    // Clear
    clear: 'Effacer',
    // Your name
    yourName: 'Votre nom',
    // Jane Doe
    namePlaceholder: 'Marie Dupont',
    // Signature style
    style: 'Style de signature',
    // Flowing
    styleFlowing: 'Fluide',
    // Elegant
    styleElegant: 'Élégant',
    // Handwritten
    styleHandwritten: 'Manuscrit',
    // Choose a photo or scan of your signature
    choosePhoto: 'Choisissez une photo ou un scan de votre signature',
    // Uploaded signature
    uploaded: 'Signature importée',
    // Choose another
    chooseAnother: 'Choisir une autre image',
    // Choose image
    chooseImage: 'Choisir une image',
    // Remove white background (applies to the next image you choose)
    removeBackground: 'Supprimer le fond blanc (s’applique à la prochaine image que vous choisirez)',
    // Save for next time (stored only in this browser)
    save: 'Enregistrer pour la prochaine fois (stocké uniquement dans ce navigateur)',
    // Cancel
    cancel: 'Annuler',
    // Use signature
    use: 'Utiliser la signature',
    // This image could not be used. Try a PNG or JPG photo of your signature.
    imageUnusable:
      'Cette image n’a pas pu être utilisée. Essayez une photo de votre signature au format PNG ou JPG.',
    // Draw your signature first.
    drawFirst: 'Dessinez d’abord votre signature.',
    // Type your name first.
    typeFirst: 'Saisissez d’abord votre nom.',
    // Choose an image first.
    chooseFirst: 'Choisissez d’abord une image.',
  },
  freeLimit: {
    // {left} of {limit} free downloads left today.
    left: 'Encore {left} téléchargement(s) gratuit(s) sur {limit} aujourd’hui.',
    // Unlimited with Pro
    unlimited: 'Illimité avec Pro',
    // You have used today’s {limit} free downloads
    title: 'Vous avez utilisé les {limit} téléchargements gratuits du jour',
    // Your edits are saved in this browser, so nothing is lost. Get a 7-day pass or Pro to download them now, or come back tomorrow: free downloads start again at midnight UTC.
    body: 'Vos modifications sont enregistrées dans ce navigateur : rien n’est perdu. Prenez un pass 7 jours ou Pro pour les télécharger maintenant, ou revenez demain : les téléchargements gratuits repartent à minuit UTC.',
    // 7-day pass
    pass: 'Pass 7 jours',
    // {price} once
    once: '{price} une fois',
    // Pro
    pro: 'Pro',
    // {price} / month
    perMonth: '{price} / mois',
    // Plans open in a new tab. After paying, come back here and press Download again.
    after:
      'Les offres s’ouvrent dans un nouvel onglet. Après le paiement, revenez ici et appuyez de nouveau sur Télécharger.',
    // Not now
    later: 'Plus tard',
    // Close
    close: 'Fermer',
  },
};

export default editor;
