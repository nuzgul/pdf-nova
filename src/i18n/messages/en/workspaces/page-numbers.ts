/**
 * Add Page Numbers workspace (src/features/page-numbers): the "Page Numbers" mode and the "Header & Footer"
 * mode (HeaderFooterControls). The font picker and the signature dialog of the header/footer mode use the
 * editor's `fonts`, `fontErrors` and `signature` sections (sent with this namespace, see BORROWED in the tool
 * page).
 *
 * The tokens {n} (page number), {total} (page count), {date}, {filename} and {title} are replaced when the PDF
 * is written: keep them exactly as they are in every language. Text that ends up inside the PDF (the patterns,
 * "CONFIDENTIAL") is drawn with a standard PDF font, so use Latin characters only (for Arabic, use
 * "{n} / {total}" style patterns).
 */
const pageNumbers = {
  empty: {
    choose: 'Choose a PDF',
  },

  /** The two modes (buttons above the columns). The second is also the title of its panel. */
  modes: {
    pageNumbers: 'Page Numbers',
    headerFooter: 'Header & Footer',
  },

  /** Where the number goes. */
  placement: {
    title: 'Placement',
    /** aria-label of the group of six positions. */
    label: 'Position',
    /** Name of each position: badge and aria-label of its button. */
    topLeft: 'Top left',
    topCenter: 'Top centre',
    topRight: 'Top right',
    bottomLeft: 'Bottom left',
    bottomCenter: 'Bottom centre',
    bottomRight: 'Bottom right',
    /** Very short visible label of each button (T = top, B = bottom); the full name is its aria-label. */
    shortTopLeft: 'T left',
    shortTopCenter: 'T centre',
    shortTopRight: 'T right',
    shortBottomLeft: 'B left',
    shortBottomCenter: 'B centre',
    shortBottomRight: 'B right',
  },

  numbering: {
    title: 'Numbering',
    /** aria-label of the group of patterns. */
    label: 'Numbering pattern',
    pattern: 'Pattern',
    /** Written into the PDF: Latin characters only. {n} is the page number, {total} the number of pages. */
    patternPageOfTotal: 'Page {n} of {total}',
    patternSlash: '{n} / {total}',
    patternDashes: '— {n} —',
    patternPage: 'Page {n}',
    patternPlain: '{n}',
    custom: 'Custom pattern',
    customHint: 'Tokens: {n}, {total}, {date}',
    startAt: 'Start counter at',
    startOnPage: 'Start on page',
    /** {first} is the last page left without a number. */
    leftBlank: 'Pages 1–{first} are left without numbers.',
  },

  typography: {
    title: 'Typography',
    fontSize: 'Font size',
    margin: 'Margin',
    /** Label and aria-label of the colour swatches. */
    color: 'Colour',
    graphite: 'Graphite',
    black: 'Black',
    indigo: 'Indigo',
    grey: 'Grey',
  },

  /** Right column, "Page Numbers" mode. */
  headerText: {
    title: 'Header text',
    topLeft: 'Top left',
    topRight: 'Top right',
    topLeftPlaceholder: 'e.g. Q4 Financial Report',
    topRightPlaceholder: 'e.g. Confidential — {date}',
    topRightHint: 'Also supports {n}, {total} and {date}.',
  },

  /** Right column. */
  export: {
    title: 'Export',
    note: 'Numbers are added as real text on top of your pages. The original content is not changed.',
    run: 'Add Page Numbers & Download',
    runHeaderFooter: 'Apply Header & Footer & Download',
  },

  /** Progress steps and errors. */
  steps: {
    needsToken: 'The numbering pattern must include {n}.',
    reading: 'Reading file…',
    numbering: 'Adding page numbers…',
    /** Progress of the header/footer export: {done} of {total} pages. */
    exporting: 'Exporting PDF: {done} / {total} pages',
  },

  /** The controls of the "Header & Footer" mode. */
  headerFooter: {
    /** Label and aria-label of the preset menu. */
    preset: 'Layout preset',
    presetCustom: 'Custom layout',
    presetSimple: 'Simple Page Number',
    presetCorporate: 'Corporate',
    presetConfidential: 'Confidential',
    presetReport: 'Report',
    presetSigned: 'Signed Document',
    /** Written into the PDF by the Corporate and Confidential presets: Latin capital letters only. */
    confidentialText: 'CONFIDENTIAL',
    header: 'Header',
    footer: 'Footer',
    left: 'Left',
    center: 'Center',
    right: 'Right',
    /** Label and aria-label of the menu that chooses what a zone shows. */
    content: 'Zone content',
    contentEmpty: 'Empty',
    contentText: 'Text',
    contentPage: 'Page Number',
    contentTotal: 'Total Pages',
    contentDate: 'Date',
    contentTime: 'Time',
    contentFilename: 'Filename',
    contentTitle: 'Document title',
    contentImage: 'Image',
    contentLogo: 'Logo',
    contentSignature: 'Signature',
    /** Label and aria-label of the text box of a zone. */
    text: 'Zone text',
    textHint: 'Tokens: {n}, {total}, {date}, {filename}, {title}',
    /** Label and aria-label of the field for the document title. */
    title: 'Document title',
    upload: 'Upload image',
    /** aria-label of the file input. */
    uploadLabel: 'Header/footer image',
    imageError: 'This image could not be read. Try a PNG or JPEG.',
    signature: 'Choose / Create Signature',
    imageHint: 'Choose an image or signature to include this zone in the output.',
    /** Label (with the unit, points) and aria-label. */
    imageWidth: 'Image width (pt)',
    imageWidthLabel: 'Image width',
    fontSize: 'Font size',
    fontSizeLabel: 'Zone font size',
    bold: 'Bold',
    italic: 'Italic',
    color: 'Color',
    colorLabel: 'Zone color',
    /** Shown when a bold/italic style needs a font file that is not there. */
    syntheticStyle: 'Upload the matching font style; synthetic styles are not exported.',
    alignment: 'Alignment',
    alignmentLabel: 'Zone alignment',
    alignLeft: 'left',
    alignCenter: 'center',
    alignRight: 'right',
    opacity: 'Opacity',
    opacityLabel: 'Zone opacity',
    margin: 'Margin (pt)',
    marginLabel: 'Zone margin',
    range: 'Page range',
    rangeLabel: 'Header/footer page range',
    rangePlaceholder: 'All pages, or 1-3, 5',
    /** aria-label of the odd/even menu. */
    parityLabel: 'Odd/even pages',
    parityAll: 'All pages',
    parityOdd: 'Odd pages',
    parityEven: 'Even pages',
    divider: 'Divider lines',
    differentFirst: 'Different first page',
    editFirst: 'Edit first-page zones',
  },
};

export default pageNumbers;
