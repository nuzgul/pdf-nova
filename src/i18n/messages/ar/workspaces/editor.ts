import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/editor.ts). Missing or '' keys fall back to English. */
const editor: DeepPartial<WorkspaceMessages['editor']> = {
  tools: {
    select: {
      // Select & Move
      label: '',
      // Select, move and resize objects
      hint: '',
    },
    editText: {
      // Edit Text
      label: '',
      // Click existing text to edit the paragraph, or drag it to move it
      hint: '',
    },
    text: {
      // Add Text
      label: '',
      // Click or drag to add a text box
      hint: '',
    },
    highlight: {
      // Highlight
      label: '',
      // Drag over text to highlight it
      hint: '',
    },
    note: {
      // Comment
      label: '',
      // Click to place a comment
      hint: '',
    },
    ink: {
      // Draw
      label: '',
      // Draw freehand
      hint: '',
    },
    rect: {
      // Rectangle
      label: '',
      // Drag to draw a rectangle
      hint: '',
    },
    ellipse: {
      // Ellipse
      label: '',
      // Drag to draw an ellipse
      hint: '',
    },
    line: {
      // Line
      label: '',
      // Drag to draw a line
      hint: '',
    },
    arrow: {
      // Arrow
      label: '',
      // Drag to draw an arrow
      hint: '',
    },
    image: {
      // Image
      label: '',
      // Insert a JPG or PNG image
      hint: '',
    },
    whiteout: {
      // Whiteout
      label: '',
      // Cover content with white (visual only)
      hint: '',
    },
    link: {
      // Link
      label: '',
      // Drag over an area to make it a link
      hint: '',
    },
    signature: {
      // Signature
      label: '',
      // Draw, type or upload a signature
      hint: '',
    },
    redact: {
      // Redact
      label: '',
      // Keep your edits and open permanent redaction settings
      hint: '',
    },
    date: {
      // Date
      label: '',
      // Insert today's date
      hint: '',
    },
  },
  toolbar: {
    // Undo
    undo: '',
    // Undo (Ctrl+Z)
    undoTitle: '',
    // Redo
    redo: '',
    // Redo (Ctrl+Shift+Z)
    redoTitle: '',
    // Zoom out
    zoomOut: '',
    // Zoom in
    zoomIn: '',
    // {value}%
    zoomValue: '',
    // Fit width
    fitWidth: '',
    // Save & Download
    save: '',
    // Editing tools
    toolsLabel: '',
    // Scroll tools left
    scrollBack: '',
    // Scroll tools right
    scrollForward: '',
  },
  hintBar: {
    // Select All
    selectAll: '',
    selected: {
      // zero: {count} selected
      zero: '',
      // one: {count} selected
      one: '',
      // two: {count} selected
      two: '',
      // few: {count} selected
      few: '',
      // many: {count} selected
      many: '',
      // other: {count} selected
      other: '',
    },
    // Duplicate
    duplicate: '',
    // Delete
    delete: '',
    // ‹ Prev
    prev: '',
    // Next ›
    next: '',
    // Page {page} of {count}
    pageOf: '',
  },
  pages: {
    // Pages ({count})
    title: '',
    // Pages
    label: '',
    // Go to page
    goTo: '',
    // Open page {page}
    open: '',
    // Page {page}
    thumbnail: '',
    // Pg {page}
    short: '',
    // Pg {page} · {edits}
    shortWithEdits: '',
    edits: {
      // zero: {count} edits
      zero: '',
      // one: {count} edit
      one: '',
      // two: {count} edits
      two: '',
      // few: {count} edits
      few: '',
      // many: {count} edits
      many: '',
      // other: {count} edits
      other: '',
    },
  },
  inspector: {
    // Inspector
    title: '',
    // Settings for the next object.
    defaults: '',
    types: {
      // Text
      text: '',
      // Image
      image: '',
      // Rectangle
      rect: '',
      // Ellipse
      ellipse: '',
      // Line
      line: '',
      // Drawing
      ink: '',
      // Whiteout
      whiteout: '',
      // Highlight
      highlight: '',
      // Link
      link: '',
      // Comment
      note: '',
      // Signature
      signature: '',
    },
    // Bring forward
    bringForward: '',
    // Send backward
    sendBackward: '',
    // Duplicate
    duplicate: '',
    // Duplicate (Ctrl+D)
    duplicateTitle: '',
    // Delete
    delete: '',
    // Delete (Del)
    deleteTitle: '',
    multi: {
      summary: {
        // zero: {count} objects selected. Drag any selected object to move them together.
        zero: '',
        // one: {count} object selected. Drag it to move it.
        one: '',
        // two: {count} objects selected. Drag any selected object to move them together.
        two: '',
        // few: {count} objects selected. Drag any selected object to move them together.
        few: '',
        // many: {count} objects selected. Drag any selected object to move them together.
        many: '',
        // other: {count} objects selected. Drag any selected object to move them together.
        other: '',
      },
      // Duplicate selected objects
      duplicate: '',
      // Delete selected objects
      delete: '',
      // Align left
      alignLeft: '',
      // Align center
      alignCenter: '',
      // Align top
      alignTop: '',
      // Distribute horizontally
      distribute: '',
    },
    empty: {
      // Click existing text to edit its paragraph. On save the original is removed from the file where possible, else covered; fonts the PDF lacks fall back to the closest available.
      editTextHelp: '',
      // Choose a tool for its defaults, or select an object to edit it.
      chooseTool: '',
      // {changes} on {pages}. Shortcuts: Del delete · Ctrl+Z undo · Ctrl+D duplicate · arrows nudge · Enter edit text.
      summary: '',
      changes: {
        // zero: {count} changes
        zero: '',
        // one: {count} change
        one: '',
        // two: {count} changes
        two: '',
        // few: {count} changes
        few: '',
        // many: {count} changes
        many: '',
        // other: {count} changes
        other: '',
      },
      pagesWithChanges: {
        // zero: {count} pages
        zero: '',
        // one: {count} page
        one: '',
        // two: {count} pages
        two: '',
        // few: {count} pages
        few: '',
        // many: {count} pages
        many: '',
        // other: {count} pages
        other: '',
      },
    },
    sections: {
      // Transform & geometry
      geometry: '',
      // Typography
      typography: '',
      // Fill, stroke & effects
      fillStroke: '',
      // Stroke
      stroke: '',
      // Whiteout
      whiteout: '',
      // Highlight
      highlight: '',
      // Appearance
      appearance: '',
      // Link target
      linkTarget: '',
      // Comment
      comment: '',
    },
    // X
    x: '',
    // Y
    y: '',
    // W
    w: '',
    // H
    h: '',
    // Rotation
    rotation: '',
    // Opacity
    opacity: '',
    text: {
      // Text content
      content: '',
      // Original font: {font}
      originalFont: '',
      // Closest available font: {font}
      closestFont: '',
      // Original text: removed from the file when you save.
      removedOnSave: '',
      // Covered, original kept underneath. {reason}
      covered: '',
      // Font
      font: '',
      // {family} ({generic})
      standardOption: '',
      // Use standard PDF fonts
      useStandard: '',
      // Weight
      weight: '',
      // Size
      size: '',
      // Bold
      bold: '',
      // Italic
      italic: '',
      // Underline
      underline: '',
      // Alignment
      alignment: '',
      // Left
      alignLeft: '',
      // Center
      alignCenter: '',
      // Right
      alignRight: '',
      // Justify
      alignJustify: '',
      // When text is longer
      overflow: '',
      // Auto
      overflowAuto: '',
      // Fit
      overflowFit: '',
      // Expand
      overflowExpand: '',
      // Wrap
      overflowWrap: '',
      // Fitted to the box: {size} pt.
      fitted: '',
      // Fitted to the box: {size} pt at {percent} % width.
      fittedWidth: '',
      // Color
      color: '',
      // Letter spacing
      letterSpacing: '',
      // Line spacing
      lineSpacing: '',
      // Word spacing
      wordSpacing: '',
      // Horizontal scale
      horizontalScale: '',
      // This font can’t show these characters: {chars}
      badChars: '',
    },
    // Fill
    fill: '',
    // Stroke
    stroke: '',
    // Stroke width
    strokeWidth: '',
    // Width
    width: '',
    // Color
    color: '',
    // Arrow head
    arrowHead: '',
    // Cover color
    coverColor: '',
    // Whiteout only covers content visually. The text underneath can still be selected or extracted — use Redact PDF to remove it permanently.
    whiteoutNote: '',
    // Highlight color
    highlightColor: '',
    // Drag a corner to resize — the aspect ratio is kept.
    imageResize: '',
    // Comment text
    commentText: '',
    link: {
      // Opens
      opens: '',
      // Web address
      web: '',
      // Email
      email: '',
      // Phone number
      phone: '',
      // Page in this PDF
      page: '',
      // Page
      pageField: '',
      // of {count}
      pageOf: '',
      // Email address
      emailAddress: '',
    },
  },
  colors: {
    // Saturation and brightness
    saturation: '',
    // Saturation {saturation}%, brightness {brightness}%
    saturationValue: '',
    // Pick a color from the screen
    eyedropper: '',
    // Hue
    hue: '',
    // Color opacity
    opacity: '',
    // Hex
    hex: '',
    // Red
    red: '',
    // Green
    green: '',
    // Blue
    blue: '',
    // Recent
    recent: '',
    // Document colors
    document: '',
    // Theme
    theme: '',
    // {label} picker
    picker: '',
    // None
    none: '',
    themeNames: {
      // Obsidian
      obsidian: '',
      // Ink
      ink: '',
      // Graphite
      graphite: '',
      // Mineral
      mineral: '',
      // Clay
      clay: '',
      // Vermilion
      vermilion: '',
      // Signal red
      signalRed: '',
      // Blush
      blush: '',
      // Bone
      bone: '',
      // Mist
      mist: '',
      // Alabaster
      alabaster: '',
      // White
      white: '',
    },
  },
  numberField: {
    // Increase {label}
    increase: '',
    // Decrease {label}
    decrease: '',
  },
  fonts: {
    // Font Library
    library: '',
    // Font Library: {font}
    libraryWith: '',
    // Search fonts
    searchLabel: '',
    // Search fonts…
    searchPlaceholder: '',
    // No fonts match “{query}”.
    noMatch: '',
    // I have permission to embed my uploaded font in PDFs.
    licensed: '',
    // Upload Font
    upload: '',
    // TTF, OTF, WOFF or WOFF2, up to 5 MB. Fonts load on demand. Uploaded fonts stay on this device and are embedded in exported PDFs.
    uploadHint: '',
    // Loading font…
    loading: '',
    groups: {
      // Document fonts
      document: '',
      // Recently used
      recent: '',
      // Uploaded
      uploaded: '',
      // PDF standard
      standard: '',
      // PDF NOVA fonts
      library: '',
    },
    // Reading the fonts in this document…
    readingDocument: '',
    // No fonts found in this document.
    noDocumentFonts: '',
    // Built into every PDF reader ({generic})
    builtIn: '',
    generic: {
      // sans-serif
      sans: '',
      // serif
      serif: '',
      // monospace
      monospace: '',
    },
    // {font}-compatible
    compatible: '',
    // Original font of this text
    originalOfText: '',
    // Closest available: {font}
    closestAvailable: '',
    // Uses: {font}
    uses: '',
    // {font} (original)
    original: '',
    // {font}, {compatible}-compatible
    triggerCompatible: '',
  },
  kept: {
    // Part of this text is inside a shared page object (a form XObject), which is not rewritten.
    form: '',
    // This text also clips other content, so removing it could change the page.
    clip: '',
    // The font of this text cannot be read well enough to rewrite it safely.
    font: '',
    // Vertical text is not rewritten.
    vertical: '',
    // The original text was not found in the page content.
    notFound: '',
    // This page’s content could not be read completely.
    page: '',
    // Removing it would have moved other content, so it was not rewritten.
    check: '',
    // This file could not be read in detail.
    noScan: '',
  },
  styleWarnings: {
    // Text color could not be matched reliably; check the replacement before saving.
    colorUnmatched: '',
    // The original color uses a special color space; the replacement uses the closest screen color.
    colorSpace: '',
    // This paragraph mixes styles; it is edited in its main style.
    mixed: '',
  },
  fontErrors: {
    // No weights available.
    noWeights: '',
    // Unknown font.
    unknownFont: '',
    // Invalid font weight.
    invalidWeight: '',
    // This family does not include that style. Choose another family or regular style.
    noStyle: '',
    // This font could not be loaded.
    loadFailed: '',
    // Ten custom fonts are already loaded. Close the document to release them before uploading more.
    tooMany: '',
    // Choose a TTF, OTF, WOFF or WOFF2 font smaller than 5 MB.
    badFile: '',
    // Font validation timed out.
    timeout: '',
    // The font could not be validated.
    notValidated: '',
    // Font collections are not supported.
    collections: '',
    // Unsupported font structure.
    structure: '',
    // The font could not be read.
    unreadable: '',
    // This font is no longer in the document.
    notInDocument: '',
    // Upload the matching bold or italic font file to use that style. Synthetic styles are not exported.
    syntheticStyle: '',
    // An uploaded font has the weight of its own file. Upload another file for another weight.
    uploadedWeight: '',
    // This font prohibits outline embedding. Choose a font licensed for PDF embedding.
    noEmbedding: '',
    // This font permits preview/print embedding only, not editable PDF embedding.
    previewOnly: '',
    // The font table directory is invalid.
    tableDirectory: '',
    // This WOFF or WOFF2 font could not be decoded.
    woffDecode: '',
    // This font is larger than 5 MB once decoded. Use a smaller font file.
    tooBigDecoded: '',
    // This font has no readable embedding permissions.
    noPermissions: '',
    // Use a TTF, OTF, WOFF or WOFF2 font smaller than 5 MB.
    fileSize: '',
    // This WOFF2 font was not converted to a font program, so it cannot be embedded. Upload a TTF, OTF or WOFF file instead.
    woff2NotConverted: '',
    // This WOFF font cannot be subset, so it cannot be embedded. Upload its TTF or OTF file instead.
    woffNoSubset: '',
    // This is not a supported TTF, OTF, WOFF or WOFF2 font.
    unsupportedType: '',
    // The font contains an invalid table.
    invalidTable: '',
    // The font permissions table is invalid.
    permissionsTable: '',
    // This WOFF2 font is damaged and could not be decoded.
    woff2Damaged: '',
  },
  stage: {
    // Page {page} editing surface
    surface: '',
    // Move text box
    moveBox: '',
    // Drag to move this text box
    moveBoxTitle: '',
    // Text
    textBox: '',
    // Rotate
    rotate: '',
    // Edit this paragraph — click to edit, drag to move
    editParagraph: '',
    // Edit this text — click to edit, drag to move
    editLine: '',
    // Drag to move this text — double-click to edit it
    dragToMove: '',
  },
  notices: {
    // The existing text on this page could not be read. You can still add text and other objects.
    textUnreadable: '',
    // That image could not be read. Try a JPG or PNG.
    imageUnreadable: '',
    // Replacing text: when you save, the original text is removed from the file and your text takes its place.
    replacing: '',
    // Covered, original kept underneath: {reason} Use Redact PDF to remove it permanently.
    covered: '',
    // this text cannot be removed from the file.
    noReason: '',
    // Dismiss
    dismiss: '',
  },
  export: {
    // Export
    title: '',
    // Your changes are written onto the original pages; replaced text is removed where possible and everything else in the PDF is kept. Edits happen on this device.
    note: '',
    // Opening pages…
    openingPages: '',
    // Add something to the document first.
    nothingToSave: '',
    // A link on page {page} needs attention: {problem}
    linkProblem: '',
    // Text on page {page} contains characters its font can’t show. Choose another font.
    badChars: '',
    // Reading file…
    reading: '',
    applying: {
      // zero: Applying {count} changes…
      zero: '',
      // one: Applying {count} change…
      one: '',
      // two: Applying {count} changes…
      two: '',
      // few: Applying {count} changes…
      few: '',
      // many: Applying {count} changes…
      many: '',
      // other: Applying {count} changes…
      other: '',
    },
    // Exporting PDF: {done} / {total} pages
    exporting: '',
    // Checking the text in the saved PDF…
    checking: '',
    pages: {
      // zero: {count} pages
      zero: '',
      // one: {count} page
      one: '',
      // two: {count} pages
      two: '',
      // few: {count} pages
      few: '',
      // many: {count} pages
      many: '',
      // other: {count} pages
      other: '',
    },
    // edited
    suffixEdited: '',
    // annotated
    suffixAnnotated: '',
    // signed
    suffixSigned: '',
    kept: {
      // zero: {count} replaced paragraphs could not be removed from the file: covered, original kept underneath. {reason}
      zero: '',
      // one: {count} replaced paragraph could not be removed from the file: covered, original kept underneath. {reason}
      one: '',
      // two: {count} replaced paragraphs could not be removed from the file: covered, original kept underneath. {reason}
      two: '',
      // few: {count} replaced paragraphs could not be removed from the file: covered, original kept underneath. {reason}
      few: '',
      // many: {count} replaced paragraphs could not be removed from the file: covered, original kept underneath. {reason}
      many: '',
      // other: {count} replaced paragraphs could not be removed from the file: covered, original kept underneath. {reason}
      other: '',
    },
    // The saved PDF may differ from what you see. {problems}
    differs: '',
    // And {count} more.
    more: '',
  },
  verify: {
    // Page {page}, {text}
    where: '',
    // Page {page}, {text}, line {line}
    whereLine: '',
    // {where}: {message}
    problem: '',
    // “{text}”
    quote: '',
    // {n} pt
    points: '',
    // this text is not in the exported PDF.
    missing: '',
    // the text starts {distance} from where it was placed ({across} across, {down} down).
    moved: '',
    // the size is {actual} instead of {expected}.
    size: '',
    // the font is {actual} instead of {expected}.
    font: '',
    // the exported PDF could not be read back.
    unreadable: '',
    // Its layout could not be worked out.
    noLayout: '',
    // Right-to-left text is not checked yet.
    rtl: '',
    // The original font name is unknown, so the font is not checked.
    noFontName: '',
    // The font name could not be read, so the font is not checked.
    fontUnread: '',
  },
  signature: {
    // Add your signature
    title: '',
    // Close
    close: '',
    // Signature Vault — saved in this browser
    vault: '',
    // Use saved signature {number}
    useSaved: '',
    // Delete saved signature {number}
    deleteSaved: '',
    // Signature method
    method: '',
    // Draw
    draw: '',
    // Type
    type: '',
    // Upload
    upload: '',
    // Ink colour
    inkGroup: '',
    // Ink
    ink: '',
    // Black
    inkBlack: '',
    // Blue
    inkBlue: '',
    // Navy
    inkNavy: '',
    // Signature drawing pad
    pad: '',
    // Sign with your mouse, finger or pen.
    padHint: '',
    // Clear
    clear: '',
    // Your name
    yourName: '',
    // Jane Doe
    namePlaceholder: '',
    // Signature style
    style: '',
    // Flowing
    styleFlowing: '',
    // Elegant
    styleElegant: '',
    // Handwritten
    styleHandwritten: '',
    // Choose a photo or scan of your signature
    choosePhoto: '',
    // Uploaded signature
    uploaded: '',
    // Choose another
    chooseAnother: '',
    // Choose image
    chooseImage: '',
    // Remove white background (applies to the next image you choose)
    removeBackground: '',
    // Save for next time (stored only in this browser)
    save: '',
    // Cancel
    cancel: '',
    // Use signature
    use: '',
    // This image could not be used. Try a PNG or JPG photo of your signature.
    imageUnusable: '',
    // Draw your signature first.
    drawFirst: '',
    // Type your name first.
    typeFirst: '',
    // Choose an image first.
    chooseFirst: '',
  },
};

export default editor;
