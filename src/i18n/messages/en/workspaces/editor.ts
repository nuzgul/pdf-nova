import type { Plural } from '@/i18n/format';

/**
 * PDF editor workspace (src/features/editor): Edit PDF, PDF Editor, Annotate PDF and Sign PDF share it.
 * The sections `fonts`, `signature`, `stage` and `pages` belong to components that other tools reuse
 * (Create PDF, header/footer, form builder). Tool names in sentences ("Redact PDF") should match the tool
 * names of the language (src/i18n/messages/<locale>/tools). Font family names (Arial, Noto Sans…) and font
 * style names (Regular, Bold, Light, Italic) are typographic terms and stay as they are in font menus.
 */
const editor = {
  /** Tool buttons above the page: `label` on the button, `hint` as its tooltip and the line above the page. */
  tools: {
    select: {
      label: 'Select & Move',
      hint: 'Click to select. Drag a box or Shift+click to select several, then drag to move them',
    },
    editText: {
      label: 'Edit Text',
      hint: 'Click text to edit it or drag it to move it. Drag a box from an empty spot, or Shift+click, to select several',
    },
    text: { label: 'Add Text', hint: 'Click or drag to add a text box' },
    highlight: { label: 'Highlight', hint: 'Drag over text to highlight it' },
    note: { label: 'Comment', hint: 'Click to place a comment' },
    ink: { label: 'Draw', hint: 'Draw freehand' },
    rect: { label: 'Rectangle', hint: 'Drag to draw a rectangle' },
    ellipse: { label: 'Ellipse', hint: 'Drag to draw an ellipse' },
    line: { label: 'Line', hint: 'Drag to draw a line' },
    arrow: { label: 'Arrow', hint: 'Drag to draw an arrow' },
    image: { label: 'Image', hint: 'Insert a JPG or PNG image' },
    /** Whiteout only paints over content; "Redact" removes it for good. */
    whiteout: { label: 'Whiteout', hint: 'Cover content with white (visual only)' },
    link: { label: 'Link', hint: 'Drag over an area to make it a link' },
    signature: { label: 'Signature', hint: 'Draw, type or upload a signature' },
    redact: { label: 'Redact', hint: 'Keep your edits and open permanent redaction settings' },
    date: { label: 'Date', hint: "Insert today's date" },
  },

  /** Top bar: undo/redo, zoom, save. */
  toolbar: {
    undo: 'Undo',
    /** Tooltip. Keep the shortcut. */
    undoTitle: 'Undo (Ctrl+Z)',
    redo: 'Redo',
    redoTitle: 'Redo (Ctrl+Shift+Z)',
    zoomOut: 'Zoom out',
    zoomIn: 'Zoom in',
    /** {value} is the zoom in percent, e.g. "100%". */
    zoomValue: '{value}%',
    fitWidth: 'Fit width',
    /** Saves the changes on this device as a new revision of the document, without downloading anything. */
    save: 'Save',
    saveTitle: 'Save your changes on this device (no download)',
    /** Main button: downloads the saved PDF (saving the changes first). */
    download: 'Download PDF',
    downloadTitle: 'Download the PDF with your changes',
    /** aria-label of the row of tool buttons. */
    toolsLabel: 'Editing tools',
    /** Arrow buttons at the ends of the tool row: scroll towards the first / the last tool. */
    scrollBack: 'Scroll tools left',
    scrollForward: 'Scroll tools right',
  },

  /** Next to Save and Download: where the work stands. */
  status: {
    unsaved: 'Unsaved changes',
    saved: 'All changes saved on this device',
    /** The saved revision was downloaded and nothing changed since. */
    downloaded: 'Saved and downloaded',
  },

  /** Selection actions at the end of the tool row. */
  /** The document bar (page stepper, zoom menu, panels, focus mode) and the help button of the tool row. */
  bar: {
    prevPage: 'Previous page',
    nextPage: 'Next page',
    pageNumber: 'Page number',
    pagesPanel: 'Page thumbnails',
    inspectorPanel: 'Inspector panel',
    pin: 'Pin Inspector',
    unpin: 'Unpin Inspector',
    focus: 'Focus mode',
    focusTitle: 'Focus mode (Ctrl+Shift+F)',
    exitFocus: 'Exit focus',
    zoomMenu: 'Zoom options',
    fitPage: 'Fit page',
    actualSize: 'Actual size (100%)',
    customZoom: 'Custom zoom (%)',
    resetZoom: 'Reset zoom',
    help: 'Help',
    /** The phone's menu button: Select All, Copy, Paste, Duplicate, Delete and the help. */
    more: 'More actions',
    selectionTips:
      'Shift+click or drag a box from an empty spot to select several things; drag or delete them together.',
    shortcutTips:
      'Ctrl+A selects all on the page. Ctrl+C copies what is selected, Ctrl+X cuts it and Ctrl+V pastes it, on this page or another. Ctrl with + or − zooms, Ctrl+0 resets the zoom.',
  },

  hintBar: {
    selectAll: 'Select All',
    /** Shown when several objects are selected (2 or more). */
    selected: { one: '{count} selected', other: '{count} selected' } as Plural,
    copy: 'Copy',
    copyTitle: 'Copy (Ctrl+C)',
    paste: 'Paste',
    pasteTitle: 'Paste (Ctrl+V)',
    duplicate: 'Duplicate',
    delete: 'Delete',
  },

  /** Page list on the left (and the "Go to page" field). */
  pages: {
    /** Panel title. {count} is the number of pages. */
    title: 'Pages ({count})',
    /** aria-label of the panel. */
    label: 'Pages',
    goTo: 'Go to page',
    /** aria-label of a thumbnail button. {page} is the page number. */
    open: 'Open page {page}',
    thumbnail: 'Page {page}',
    /** Under a thumbnail (very narrow column). */
    short: 'Pg {page}',
    /** Same with the number of edits; {edits} is the plural text `edits`. */
    shortWithEdits: 'Pg {page} · {edits}',
    edits: { one: '{count} edit', other: '{count} edits' } as Plural,
  },

  /** Right panel. */
  inspector: {
    /** Panel title and aria-label. */
    title: 'Inspector',
    defaults: 'Settings for the next object.',
    /** Badge with the kind of the selected object. */
    types: {
      text: 'Text',
      image: 'Image',
      rect: 'Rectangle',
      ellipse: 'Ellipse',
      line: 'Line',
      ink: 'Drawing',
      whiteout: 'Whiteout',
      highlight: 'Highlight',
      link: 'Link',
      note: 'Comment',
      signature: 'Signature',
    },
    bringForward: 'Bring forward',
    sendBackward: 'Send backward',
    duplicate: 'Duplicate',
    duplicateTitle: 'Duplicate (Ctrl+D)',
    delete: 'Delete',
    deleteTitle: 'Delete (Del)',

    /** Several objects selected (2 or more). */
    multi: {
      summary: {
        one: '{count} object selected. Drag it to move it.',
        other: '{count} objects selected. Drag any selected object to move them together.',
      } as Plural,
      duplicate: 'Duplicate selected objects',
      delete: 'Delete selected objects',
      alignLeft: 'Align left',
      alignCenter: 'Align center',
      alignTop: 'Align top',
      distribute: 'Distribute horizontally',
    },

    /** Nothing selected and no tool defaults. */
    empty: {
      editTextHelp:
        'Click existing text to edit its paragraph. On save the original is removed from the file where possible, else covered; fonts the PDF lacks fall back to the closest available.',
      chooseTool: 'Choose a tool for its defaults, or select an object to edit it.',
      /** Under it in the editing tools: what a click on a picture and Whiteout on a scan do. */
      pictureTip:
        'Click a picture on the page to move, replace or remove it. On a scanned page, Whiteout clears an area and rebuilds the paper under it.',
      /** {changes} and {pages} are the plural texts below. */
      summary:
        '{changes} on {pages}. Shortcuts: Del delete · Ctrl+Z undo · Ctrl+D duplicate · arrows nudge · Enter edit text.',
      changes: { one: '{count} change', other: '{count} changes' } as Plural,
      pagesWithChanges: { one: '{count} page', other: '{count} pages' } as Plural,
    },

    sections: {
      geometry: 'Transform & geometry',
      typography: 'Typography',
      fillStroke: 'Fill, stroke & effects',
      stroke: 'Stroke',
      whiteout: 'Whiteout',
      area: 'Cleared area',
      pictureGone: 'Removed picture',
      pageShape: 'Page shape',
      highlight: 'Highlight',
      appearance: 'Appearance',
      linkTarget: 'Link target',
      comment: 'Comment',
    },

    /** Geometry fields. `w` and `h` are one-letter labels (width, height) — keep them to one or two letters. */
    x: 'X',
    y: 'Y',
    w: 'W',
    h: 'H',
    rotation: 'Rotation',
    opacity: 'Opacity',

    /** Text object. */
    text: {
      /** Label and aria-label of the text area. */
      content: 'Text content',
      /** {font} is the name of the font the text came from. */
      originalFont: 'Original font: {font}',
      /** {font} is the face used instead of the original font. */
      closestFont: 'Closest available font: {font}',
      /** A text keeping the PDF's own glyphs: {chars} lists the characters written in {font}. */
      mixedFont: 'Original glyphs kept; characters the original font lacks ({chars}) use {font}.',
      removedOnSave: 'Original text: removed from the file when you save.',
      /** {reason} is a sentence from `kept` (may be empty). */
      covered: 'Covered, original kept underneath. {reason}',
      font: 'Font',
      /** Option of the font select. {family} is Helvetica, Times or Courier; {generic} one of `fonts.generic`. */
      standardOption: '{family} ({generic})',
      useStandard: 'Use standard PDF fonts',
      weight: 'Weight',
      size: 'Size',
      bold: 'Bold',
      italic: 'Italic',
      underline: 'Underline',
      alignment: 'Alignment',
      /** Physical alignment of the text inside its box (not start/end). */
      alignLeft: 'Left',
      alignCenter: 'Center',
      alignRight: 'Right',
      alignJustify: 'Justify',
      /** What happens when the text does not fit its box. */
      overflow: 'When text is longer',
      overflowAuto: 'Auto',
      overflowFit: 'Fit',
      overflowExpand: 'Expand',
      overflowWrap: 'Wrap',
      /** How an edit of existing text is laid out: inside its original lines, or as a paragraph laid out again. */
      layout: 'Layout',
      layoutLock: 'Keep layout',
      layoutReflow: 'Reflow paragraph',
      layoutReflowed:
        'This change does not fit inside the original lines, so the paragraph is laid out again.',
      /** {points} is how far the edited line runs past its room, in points. */
      layoutOverflow:
        'The new text is {points} pt wider than the room on its line and may overlap what follows. Shorten it, or choose Reflow paragraph.',
      /** {size} is the font size in points. */
      fitted: 'Fitted to the box: {size} pt.',
      /** {size} in points, {percent} the horizontal scale in percent. */
      fittedWidth: 'Fitted to the box: {size} pt at {percent} % width.',
      color: 'Color',
      letterSpacing: 'Letter spacing',
      lineSpacing: 'Line spacing',
      wordSpacing: 'Word spacing',
      horizontalScale: 'Horizontal scale',
      /** {chars} are up to 8 characters, separated by spaces. */
      badChars: 'This font can’t show these characters: {chars}',
    },

    fill: 'Fill',
    stroke: 'Stroke',
    strokeWidth: 'Stroke width',
    width: 'Width',
    color: 'Color',
    arrowHead: 'Arrow head',
    coverColor: 'Cover color',
    whiteoutNote:
      'Whiteout only covers content visually. The text underneath can still be selected or extracted — use Redact PDF to remove it permanently.',
    /** A cleared area of a scanned page (the Whiteout tool on a scan, or a picture taken off the scan). */
    areaHelp:
      'This area of the scan is cleared and its paper is rebuilt from the paper around it. Ruled lines that cross it are kept.',
    areaNote:
      'The scan underneath stays in the file: this hides the area, it does not delete it. Use Redact PDF to remove content permanently.',
    areaFlat: 'Use a flat color instead',
    replacePicture: 'Replace with a picture…',
    /** A picture taken off a scanned page by clicking it. */
    scanPictureHelp:
      'Cut from the scan with its own pixels. Move, resize, turn or replace it; delete it to remove it from the page. The paper under it is rebuilt.',
    /** An image of the page itself, taken off the page by clicking it. */
    pagePictureHelp:
      'This is the page’s own picture. Moved, resized or turned, it is saved as the same picture in the page, not compressed again. Delete it to remove it from the page.',
    pagePictureReplaced:
      'This picture replaces the page’s own picture, in the same place among the page’s content.',
    /** The place an image of the page was taken from. */
    pictureGoneHelp:
      'The picture that was here is taken out of the page when you save. Delete this to leave the page’s picture where it was.',
    highlightColor: 'Highlight color',
    imageResize: 'Drag a corner to resize — the aspect ratio is kept.',
    commentText: 'Comment text',

    link: {
      opens: 'Opens',
      web: 'Web address',
      email: 'Email',
      phone: 'Phone number',
      page: 'Page in this PDF',
      pageField: 'Page',
      /** Suffix of the page field. {count} is the page count of the document. */
      pageOf: 'of {count}',
      emailAddress: 'Email address',
    },
  },

  /** Colour picker (Inspector colour rows). */
  colors: {
    saturation: 'Saturation and brightness',
    /** Spoken value of the saturation/brightness square. */
    saturationValue: 'Saturation {saturation}%, brightness {brightness}%',
    eyedropper: 'Pick a color from the screen',
    hue: 'Hue',
    opacity: 'Color opacity',
    /** Label of the hexadecimal colour field (#rrggbb). */
    hex: 'Hex',
    red: 'Red',
    green: 'Green',
    blue: 'Blue',
    recent: 'Recent',
    document: 'Document colors',
    theme: 'Theme',
    /** aria-label of the colour button and of its pop-up. {label} is the row name, e.g. "Color". */
    picker: '{label} picker',
    /** Toggle for "no colour" (fill or stroke) and placeholder of the empty colour field. */
    none: 'None',
    /** Names of the PDF NOVA theme swatches. */
    themeNames: {
      obsidian: 'Obsidian',
      ink: 'Ink',
      graphite: 'Graphite',
      mineral: 'Mineral',
      clay: 'Clay',
      vermilion: 'Vermilion',
      signalRed: 'Signal red',
      blush: 'Blush',
      bone: 'Bone',
      mist: 'Mist',
      alabaster: 'Alabaster',
      white: 'White',
    },
  },

  /** Number field with [−]/[+] buttons. */
  numberField: {
    /** aria-label of the buttons. {label} is the lower-case field name, e.g. "size". */
    increase: 'Increase {label}',
    decrease: 'Decrease {label}',
  },

  /** Font picker (also used by Create PDF and header/footer) and the font controls of the Inspector. */
  fonts: {
    /** Button that opens the list. */
    library: 'Font Library',
    /** Same with the font in use. {font} is a font name, e.g. "Arial Bold (original)". */
    libraryWith: 'Font Library: {font}',
    searchLabel: 'Search fonts',
    searchPlaceholder: 'Search fonts…',
    /** {query} is what was typed. */
    noMatch: 'No fonts match “{query}”.',
    licensed: 'I have permission to embed my uploaded font in PDFs.',
    upload: 'Upload Font',
    uploadHint:
      'TTF, OTF, WOFF or WOFF2, up to 5 MB. Fonts load on demand. Uploaded fonts stay on this device and are embedded in exported PDFs.',
    loading: 'Loading font…',
    groups: {
      document: 'Document fonts',
      recent: 'Recently used',
      uploaded: 'Uploaded',
      device: 'On this computer',
      standard: 'PDF standard',
      library: 'PDF NOVA fonts',
    },
    readingDocument: 'Reading the fonts in this document…',
    noDocumentFonts: 'No fonts found in this document.',
    /** Under Helvetica, Times, Courier. {generic} is one of `generic`. */
    builtIn: 'Built into every PDF reader ({generic})',
    generic: { sans: 'sans-serif', serif: 'serif', monospace: 'monospace' },
    /** Under a library font that stands in for a common one: {font} is e.g. "Arial" (Arimo is Arial-compatible). */
    compatible: '{font}-compatible',
    /** Under a document font. */
    originalOfText: 'Original font of this text',
    /** {font} is the face used instead of the original. */
    closestAvailable: 'Closest available: {font}',
    uses: 'Uses: {font}',
    /** Font button label for the PDF’s own font. {font} is its name. */
    original: '{font} (original)',
    /** Font button label for a metric-compatible stand-in: {font} is the face, {compatible} the original family. */
    triggerCompatible: '{font}, {compatible}-compatible',
    /** Font button label for a font installed on this computer (device-fonts.ts). {font} is its name. */
    triggerDevice: '{font} (this computer)',
    /** Using the fonts installed on this computer for letters the PDF’s embedded fonts lack. */
    device: {
      use: 'Use this computer’s fonts',
      hint: 'For letters this PDF’s fonts lack, use the same fonts if they are installed here. Your browser asks for permission; fonts are read on this device only.',
      denied: 'The browser did not allow access to this computer’s fonts.',
      none: 'None of this document’s fonts is installed on this computer.',
      /** {fonts} is a list of face names, e.g. "Arial, Arial Bold". */
      found: 'Found on this computer: {fonts}.',
      /** A face that could not be used. {font} is its name, {reason} one of the font errors. */
      refused: '{font} cannot be used: {reason}',
      /** Note under such a face in the list. */
      note: 'Installed on this computer',
    },
  },

  /** Why saving cannot remove an original text (shown after "Covered, original kept underneath"). */
  kept: {
    form: 'Part of this text is inside a shared page object (a form XObject), which is not rewritten.',
    clip: 'This text also clips other content, so removing it could change the page.',
    font: 'The font of this text cannot be read well enough to rewrite it safely.',
    vertical: 'Vertical text is not rewritten.',
    notFound: 'The original text was not found in the page content.',
    page: 'This page’s content could not be read completely.',
    check: 'Removing it would have moved other content, so it was not rewritten.',
    noScan: 'This file could not be read in detail.',
    scan: 'This page is a scanned picture: the new words are drawn over it and the old ones stay in the picture underneath.',
  },

  /**
   * Why an image of the page could not be changed in the page content (page-images.ts IMAGE_ISSUE and
   * IMAGE_REFUSED, the same sentences), shown after "drawn on top instead".
   */
  keptPictures: {
    annotation: 'This picture belongs to an annotation, not to the page content.',
    pattern: 'This picture is part of a repeating pattern fill.',
    type3: 'This picture is a character of a Type 3 font.',
    flat: 'This picture has no area on the page.',
    index: 'This picture was not found on the page.',
    twice: 'A picture can only be changed once in one save.',
    box: 'The new place of the picture is not a valid box.',
    image: 'The new picture could not be read.',
    raise:
      'This picture is clipped, and outside its clip it would lose part of how it is drawn, so it was not moved there.',
    check: 'Changing it would have moved other content, so the page was left as it was.',
  },

  /** Warnings about the style of replaced text. */
  styleWarnings: {
    colorUnmatched: 'Text color could not be matched reliably; check the replacement before saving.',
    colorSpace:
      'The original color uses a special color space; the replacement uses the closest screen color.',
    mixed: 'This paragraph mixes styles; it is edited in its main style.',
    scanned:
      'Font, size and color were estimated from the scanned picture; check the replacement before saving.',
  },

  /** Errors about fonts shown under the font controls. */
  fontErrors: {
    noWeights: 'No weights available.',
    unknownFont: 'Unknown font.',
    invalidWeight: 'Invalid font weight.',
    noStyle: 'This family does not include that style. Choose another family or regular style.',
    loadFailed: 'This font could not be loaded.',
    tooMany: 'Ten custom fonts are already loaded. Close the document to release them before uploading more.',
    badFile: 'Choose a TTF, OTF, WOFF or WOFF2 font smaller than 5 MB.',
    timeout: 'Font validation timed out.',
    notValidated: 'The font could not be validated.',
    collections: 'Font collections are not supported.',
    structure: 'Unsupported font structure.',
    unreadable: 'The font could not be read.',
    notInDocument: 'This font is no longer in the document.',
    syntheticStyle:
      'Upload the matching bold or italic font file to use that style. Synthetic styles are not exported.',
    uploadedWeight:
      'An uploaded font has the weight of its own file. Upload another file for another weight.',
    noEmbedding: 'This font prohibits outline embedding. Choose a font licensed for PDF embedding.',
    previewOnly: 'This font permits preview/print embedding only, not editable PDF embedding.',
    tableDirectory: 'The font table directory is invalid.',
    woffDecode: 'This WOFF or WOFF2 font could not be decoded.',
    tooBigDecoded: 'This font is larger than 5 MB once decoded. Use a smaller font file.',
    noPermissions: 'This font has no readable embedding permissions.',
    fileSize: 'Use a TTF, OTF, WOFF or WOFF2 font smaller than 5 MB.',
    woff2NotConverted:
      'This WOFF2 font was not converted to a font program, so it cannot be embedded. Upload a TTF, OTF or WOFF file instead.',
    woffNoSubset:
      'This WOFF font cannot be subset, so it cannot be embedded. Upload its TTF or OTF file instead.',
    unsupportedType: 'This is not a supported TTF, OTF, WOFF or WOFF2 font.',
    invalidTable: 'The font contains an invalid table.',
    permissionsTable: 'The font permissions table is invalid.',
    woff2Damaged: 'This WOFF2 font is damaged and could not be decoded.',
    deviceTooBig: 'This installed font is larger than 5 MB, too large to embed.',
    deviceCollection: 'This face was not found in its font collection file.',
  },

  /** Editing surface (also used by the form builder). */
  stage: {
    /** aria-label of the page surface. {page} is the page number. */
    surface: 'Page {page} editing surface',
    /** Beside a cleared area of a scan that sits in a picture or drawing. */
    areaDoubt: 'Little plain paper around this area: the fill may show. Put its edges on plain paper.',
    /** Handle above a text box being typed in. */
    moveBox: 'Move text box',
    moveBoxTitle: 'Drag to move this text box',
    /** aria-label of the text area on the page. */
    textBox: 'Text',
    /** aria-label of the rotation handle. */
    rotate: 'Rotate',
    /** Tooltips on existing text. */
    editParagraph: 'Edit this paragraph — click to edit, drag to move',
    editLine: 'Edit this text — click to edit, drag to move',
    dragToMove: 'Drag to move this text — double-click to edit it',
  },

  /** Notices in the floating message and the replaced-text disclosures. */
  notices: {
    noEditableText:
      'This page has no editable text. You can still add text, whiteout and other objects on top.',
    scanReading: 'This page is a scan (a picture of a page). Reading its text on your device…',
    scanRead:
      'This page is a scan: its lines were read on your device (OCR). Click a line to change it. New words are drawn to look like the scan and the words you leave alone keep their own pixels. OCR can misread, so check the line you change.',
    scanNoText:
      'This page is a picture and no text could be read in it. You can still add text, whiteout and other objects on top.',
    scanFailed:
      'This scanned page could not be read (the text reader did not start). You can still add text, whiteout and other objects on top.',
    outlinedText:
      'The text of this page was converted to shapes (outlines): no letters are left to edit as text. You can cover it and add new text on top.',
    unreadableText:
      'The text of this page cannot be read reliably (its fonts carry no usable character codes), so it cannot be edited as text here. You can cover it and add new text on top.',
    textUnreadable:
      'The existing text on this page could not be read. You can still add text and other objects.',
    imageUnreadable: 'That image could not be read. Try a JPG or PNG.',
    /** The Whiteout tool used on a scanned page. */
    scanArea:
      'This page is a scan: the area is cleared and its paper rebuilt from the paper around it. Replace it with a picture in the panel, or leave it empty.',
    /** Edit Text: a picture on a page with real text was clicked, and is read for the text it shows. */
    pictureReading: 'Reading the text in this picture on your device…',
    pictureRead:
      'The text in this picture was read on your device (OCR). Click a line to change it: new words are drawn to look like the picture, which stays underneath. OCR can misread, so check the line you change.',
    pictureNoText:
      'No text could be read in this picture. To move or replace the picture itself, use Select & Move.',
    /** An image of a page with real text was clicked. */
    pagePicture:
      'This picture was taken off the page. Drag it to move it, pull a corner to resize it, replace it in the panel, or press Delete to remove it. It is saved as the page’s own picture, not compressed again.',
    /** A shape of the page (a band, a box, a rule) was clicked. */
    pageShape:
      'This shape belongs to the page. Drag it to move it, pull a handle to resize it, change its colours in the panel, or press Delete to remove it. It stays under the text drawn over it. Alt+click selects the shape underneath.',
    /** A page shape could not be changed in the page content. */
    shapeKept: 'A shape of this page could not be changed inside the page, so it stays as it was.',
    /** Copy or Duplicate was asked for a page shape that is not a box. */
    shapeCopy: 'Only a box-shaped page shape can be copied or duplicated.',
    /** After Copy. */
    copied: {
      one: '{count} item copied. Paste it on this page or another one.',
      other: '{count} items copied. Paste them on this page or another one.',
    } as Plural,
    /** A picture of a scanned page was clicked. */
    scanPicture:
      'This picture was taken off the scan. Drag it to move it, pull a corner to resize it, replace it in the panel, or press Delete to remove it.',
    /** Download pressed again with no change since the last download. */
    alreadyDownloaded: 'Already downloaded — no new changes.',
    /** Button in that notice. */
    downloadAgain: 'Download again',
    replacing:
      'Replacing text: when you save, the original text is removed from the file and your text takes its place.',
    /** {reason} is a sentence from `kept`, or `noReason`. */
    covered: 'Covered, original kept underneath: {reason} Use Redact PDF to remove it permanently.',
    noReason: 'this text cannot be removed from the file.',
    dismiss: 'Dismiss',
  },

  /** Export panel and the save flow. */
  export: {
    title: 'Export',
    signed:
      'This PDF is digitally signed. Saving any change invalidates its signature: the saved copy will no longer verify as signed.',
    note: 'Your changes are written onto the original pages; replaced text is removed where possible and everything else in the PDF is kept. Edits happen on this device.',
    openingPages: 'Opening pages…',
    nothingToSave: 'Add something to the document first.',
    /** {page} is the page number, {problem} a sentence from the errors namespace (links.*). */
    linkProblem: 'A link on page {page} needs attention: {problem}',
    /** {page} is the page number. */
    badChars: 'Text on page {page} contains characters its font can’t show. Choose another font.',
    reading: 'Reading file…',
    applying: { one: 'Applying {count} change…', other: 'Applying {count} changes…' } as Plural,
    /** {done} and {total} are page numbers. */
    exporting: 'Exporting PDF: {done} / {total} pages',
    checking: 'Checking the text in the saved PDF…',
    /** Under the file in the result card. */
    pages: { one: '{count} page', other: '{count} pages' } as Plural,
    /** Added to the file name: "report_edited.pdf". Use letters without spaces. */
    suffixEdited: 'edited',
    suffixAnnotated: 'annotated',
    suffixSigned: 'signed',
    /** {count} paragraphs; {reason} is a sentence from `kept`. */
    kept: {
      one: '{count} replaced paragraph could not be removed from the file: covered, original kept underneath. {reason}',
      other:
        '{count} replaced paragraphs could not be removed from the file: covered, original kept underneath. {reason}',
    } as Plural,
    /** {count} images of the page; {reason} is a sentence from `keptPictures` (or `kept`). */
    keptPictures: {
      one: '{count} picture could not be changed in the page itself: the original is covered and kept underneath, and the picture is drawn on top. {reason}',
      other:
        '{count} pictures could not be changed in the page itself: the originals are covered and kept underneath, and the pictures are drawn on top. {reason}',
    } as Plural,
    /** After saving: {count} edited lines run past the room they have (Keep layout never re-wraps them). */
    overflow: {
      one: '{count} edited line is wider than its room and may overlap other content.',
      other: '{count} edited lines are wider than their room and may overlap other content.',
    } as Plural,
    /** Opens the check of the saved file. {problems} are the first problems, separated by spaces. */
    differs: 'The saved PDF may differ from what you see. {problems}',
    /** {count} more problems were left out. */
    more: 'And {count} more.',
  },

  /** Check of the saved PDF (what the export really wrote). Quoted text is the start of the user’s own text. */
  verify: {
    /** {page}: page number, {text}: the quoted start of the text. */
    where: 'Page {page}, {text}',
    whereLine: 'Page {page}, {text}, line {line}',
    /** {where} is one of the two above, {message} one of the sentences below. */
    problem: '{where}: {message}',
    /** Quotation marks around the start of the user’s text. */
    quote: '“{text}”',
    /** {n} is a size or distance in points. */
    points: '{n} pt',
    missing: 'this text is not in the exported PDF.',
    /** {distance}, {across}, {down} are distances in points. */
    moved: 'the text starts {distance} from where it was placed ({across} across, {down} down).',
    /** {actual} and {expected} are font sizes in points. */
    size: 'the size is {actual} instead of {expected}.',
    /** {actual} and {expected} are font names. */
    font: 'the font is {actual} instead of {expected}.',
    unreadable: 'the exported PDF could not be read back.',
    noLayout: 'Its layout could not be worked out.',
    rtl: 'Right-to-left text is not checked yet.',
    noFontName: 'The original font name is unknown, so the font is not checked.',
    fontUnread: 'The font name could not be read, so the font is not checked.',
  },

  /** Signature dialog (also used by header/footer). */
  signature: {
    title: 'Add your signature',
    close: 'Close',
    vault: 'Signature Vault — saved in this browser',
    /** {number} is the position in the vault (1 to 5). */
    useSaved: 'Use saved signature {number}',
    deleteSaved: 'Delete saved signature {number}',
    method: 'Signature method',
    draw: 'Draw',
    type: 'Type',
    upload: 'Upload',
    inkGroup: 'Ink colour',
    ink: 'Ink',
    inkBlack: 'Black',
    inkBlue: 'Blue',
    inkNavy: 'Navy',
    pad: 'Signature drawing pad',
    padHint: 'Sign with your mouse, finger or pen.',
    clear: 'Clear',
    yourName: 'Your name',
    /** Example name in the empty field. */
    namePlaceholder: 'Jane Doe',
    style: 'Signature style',
    /** Names of the three handwriting styles, shown in the buttons before a name is typed. */
    styleFlowing: 'Flowing',
    styleElegant: 'Elegant',
    styleHandwritten: 'Handwritten',
    choosePhoto: 'Choose a photo or scan of your signature',
    /** alt text of the preview. */
    uploaded: 'Uploaded signature',
    chooseAnother: 'Choose another',
    chooseImage: 'Choose image',
    removeBackground: 'Remove white background (applies to the next image you choose)',
    save: 'Save for next time (stored only in this browser)',
    cancel: 'Cancel',
    use: 'Use signature',
    imageUnusable: 'This image could not be used. Try a PNG or JPG photo of your signature.',
    drawFirst: 'Draw your signature first.',
    typeFirst: 'Type your name first.',
    chooseFirst: 'Choose an image first.',
  },
  /** Free plan: a few Edit PDF downloads a day (plans.ts dailyEditExports). */
  freeLimit: {
    /** {left}, {limit} = numbers. */
    left: '{left} of {limit} free downloads left today.',
    unlimited: 'Unlimited with Pro',
    title: 'You have used today’s {limit} free downloads',
    body: 'Your edits are saved in this browser, so nothing is lost. Get a 7-day pass or Pro to download them now, or come back tomorrow: free downloads start again at midnight UTC.',
    pass: '7-day pass',
    /** {price} = a formatted price. */
    once: '{price} once',
    pro: 'Pro',
    perMonth: '{price} / month',
    after: 'Plans open in a new tab. After paying, come back here and press Download again.',
    later: 'Not now',
    close: 'Close',
  },
};

export default editor;
