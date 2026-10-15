import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/page-numbers.ts). Missing or '' keys fall back to English. */
const pageNumbers: DeepPartial<WorkspaceMessages['page-numbers']> = {
  empty: {
    // Choose a PDF
    choose: '',
  },
  modes: {
    // Page Numbers
    pageNumbers: '',
    // Header & Footer
    headerFooter: '',
  },
  placement: {
    // Placement
    title: '',
    // Position
    label: '',
    // Top left
    topLeft: '',
    // Top centre
    topCenter: '',
    // Top right
    topRight: '',
    // Bottom left
    bottomLeft: '',
    // Bottom centre
    bottomCenter: '',
    // Bottom right
    bottomRight: '',
    // T left
    shortTopLeft: '',
    // T centre
    shortTopCenter: '',
    // T right
    shortTopRight: '',
    // B left
    shortBottomLeft: '',
    // B centre
    shortBottomCenter: '',
    // B right
    shortBottomRight: '',
  },
  numbering: {
    // Numbering
    title: '',
    // Numbering pattern
    label: '',
    // Pattern
    pattern: '',
    // Page {n} of {total}
    patternPageOfTotal: '',
    // {n} / {total}
    patternSlash: '',
    // — {n} —
    patternDashes: '',
    // Page {n}
    patternPage: '',
    // {n}
    patternPlain: '',
    // Custom pattern
    custom: '',
    // Tokens: {n}, {total}, {date}
    customHint: '',
    // Start counter at
    startAt: '',
    // Start on page
    startOnPage: '',
    // Pages 1–{first} are left without numbers.
    leftBlank: '',
  },
  typography: {
    // Typography
    title: '',
    // Font size
    fontSize: '',
    // Margin
    margin: '',
    // Colour
    color: '',
    // Graphite
    graphite: '',
    // Black
    black: '',
    // Indigo
    indigo: '',
    // Grey
    grey: '',
  },
  headerText: {
    // Header text
    title: '',
    // Top left
    topLeft: '',
    // Top right
    topRight: '',
    // e.g. Q4 Financial Report
    topLeftPlaceholder: '',
    // e.g. Confidential — {date}
    topRightPlaceholder: '',
    // Also supports {n}, {total} and {date}.
    topRightHint: '',
  },
  export: {
    // Export
    title: '',
    // Numbers are added as real text on top of your pages. The original content is not changed.
    note: '',
    // Add Page Numbers & Download
    run: '',
    // Apply Header & Footer & Download
    runHeaderFooter: '',
  },
  steps: {
    // The numbering pattern must include {n}.
    needsToken: '',
    // Reading file…
    reading: '',
    // Adding page numbers…
    numbering: '',
    // Exporting PDF: {done} / {total} pages
    exporting: '',
  },
  headerFooter: {
    // Layout preset
    preset: '',
    // Custom layout
    presetCustom: '',
    // Simple Page Number
    presetSimple: '',
    // Corporate
    presetCorporate: '',
    // Confidential
    presetConfidential: '',
    // Report
    presetReport: '',
    // Signed Document
    presetSigned: '',
    // CONFIDENTIAL
    confidentialText: '',
    // Header
    header: '',
    // Footer
    footer: '',
    // Left
    left: '',
    // Center
    center: '',
    // Right
    right: '',
    // Zone content
    content: '',
    // Empty
    contentEmpty: '',
    // Text
    contentText: '',
    // Page Number
    contentPage: '',
    // Total Pages
    contentTotal: '',
    // Date
    contentDate: '',
    // Time
    contentTime: '',
    // Filename
    contentFilename: '',
    // Document title
    contentTitle: '',
    // Image
    contentImage: '',
    // Logo
    contentLogo: '',
    // Signature
    contentSignature: '',
    // Zone text
    text: '',
    // Tokens: {n}, {total}, {date}, {filename}, {title}
    textHint: '',
    // Document title
    title: '',
    // Upload image
    upload: '',
    // Header/footer image
    uploadLabel: '',
    // This image could not be read. Try a PNG or JPEG.
    imageError: '',
    // Choose / Create Signature
    signature: '',
    // Choose an image or signature to include this zone in the output.
    imageHint: '',
    // Image width (pt)
    imageWidth: '',
    // Image width
    imageWidthLabel: '',
    // Font size
    fontSize: '',
    // Zone font size
    fontSizeLabel: '',
    // Bold
    bold: '',
    // Italic
    italic: '',
    // Color
    color: '',
    // Zone color
    colorLabel: '',
    // Upload the matching font style; synthetic styles are not exported.
    syntheticStyle: '',
    // Alignment
    alignment: '',
    // Zone alignment
    alignmentLabel: '',
    // left
    alignLeft: '',
    // center
    alignCenter: '',
    // right
    alignRight: '',
    // Opacity
    opacity: '',
    // Zone opacity
    opacityLabel: '',
    // Margin (pt)
    margin: '',
    // Zone margin
    marginLabel: '',
    // Page range
    range: '',
    // Header/footer page range
    rangeLabel: '',
    // All pages, or 1-3, 5
    rangePlaceholder: '',
    // Odd/even pages
    parityLabel: '',
    // All pages
    parityAll: '',
    // Odd pages
    parityOdd: '',
    // Even pages
    parityEven: '',
    // Divider lines
    divider: '',
    // Different first page
    differentFirst: '',
    // Edit first-page zones
    editFirst: '',
  },
};

export default pageNumbers;
