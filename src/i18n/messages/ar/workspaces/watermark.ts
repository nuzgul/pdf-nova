import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/watermark.ts). Missing or '' keys fall back to English. */
const watermark: DeepPartial<WorkspaceMessages['watermark']> = {
  empty: {
    // Choose a PDF
    choose: '',
  },
  mark: {
    // Mark configuration
    title: '',
    // Watermark type
    type: '',
    // Text
    text: '',
    // Image
    image: '',
  },
  text: {
    // Watermark text
    label: '',
    // Tokens: {n} (page number), {date}
    hint: '',
    // Ink colour
    ink: '',
    // Indigo
    indigo: '',
    // Red
    red: '',
    // Graphite
    graphite: '',
    // Green
    green: '',
  },
  presets: {
    // CONFIDENTIAL
    confidential: '',
    // DRAFT
    draft: '',
    // DO NOT COPY
    doNotCopy: '',
    // APPROVED
    approved: '',
    // SAMPLE
    sample: '',
  },
  logo: {
    // Watermark image
    label: '',
    // Chosen watermark image
    alt: '',
    // Remove watermark image
    remove: '',
    // Choose another image
    chooseAnother: '',
    // Choose image (PNG or JPG)
    choose: '',
    // Watermark image file
    file: '',
    // This image could not be read. Use a PNG or JPG file.
    error: '',
    // PNG transparency is kept. The picture is embedded in the PDF; it is not uploaded anywhere.
    note: '',
  },
  settings: {
    // Transparency
    transparency: '',
    // Size
    size: '',
    // {value} pt
    points: '',
    // {percent} of page width
    ofPageWidth: '',
    // Image size
    imageSize: '',
    // Angle
    angle: '',
    // {label} ({angle}°)
    anglePreset: '',
    // Horizontal
    horizontal: '',
    // Diagonal
    diagonal: '',
    // Subtle
    subtle: '',
  },
  layout: {
    // Layout
    title: '',
    // Full repeat
    tile: '',
    // Center
    center: '',
    // Footer band
    footer: '',
    // Top left
    topLeft: '',
    // Top right
    topRight: '',
    // Bottom left
    bottomLeft: '',
    // Bottom right
    bottomRight: '',
  },
  scope: {
    // Application scope
    title: '',
    // Pages
    label: '',
    // All pages
    all: '',
    // All pages ({count})
    allWithCount: '',
    // Same watermark on every page
    allBody: '',
    // First page only
    first: '',
    // Cover page
    firstBody: '',
    // Custom pages
    custom: '',
    // e.g. 2-17
    customBody: '',
    // Pages
    pages: '',
    // e.g. 1-5, 8
    pagesPlaceholder: '',
  },
  export: {
    // Export
    title: '',
    // The watermark is drawn into each page's content, so it prints and appears in every PDF reader.
    note: '',
    // A picture is stored once in the file and reused on every page.
    noteImage: '',
    // Add Watermark & Download
    run: '',
  },
  steps: {
    // Enter the watermark text.
    needsText: '',
    // Choose the watermark image.
    needsImage: '',
    // Reading file…
    reading: '',
    // Stamping {pages}…
    stamping: '',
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
  },
};

export default watermark;
