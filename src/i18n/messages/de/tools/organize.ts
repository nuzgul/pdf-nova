import type { ToolDictionary } from '@/i18n/tools';

/**
 * de: tool text for the "organize" category. Translate every '' (the English is in the comment above it, and in ../../en/tools/organize.ts).
 * Keys are tool slugs (URLs — never translate them). Lists follow the registry order.
 */
const tools: ToolDictionary['tools'] = {
  'merge-pdf': {
    // Merge PDF
    name: '',
    // Combine multiple PDFs into a single document in the order you choose.
    summary: '',
    // Merge Files
    cta: '',
    seo: {
      // Merge PDF Files Online — Free & Private
      title: '',
      // Combine multiple PDF files into one document in seconds. Reorder files, pick page ranges and merge in your browser — no upload, no sign-up, no watermark.
      description: '',
      // Merge PDF Files Online
      h1: '',
      // Combine contracts, reports, scans and receipts into one tidy PDF. Drop in your files, drag them into the right order, choose which pages to include and download a single merged document.
      intro: '',
    },
    howTo: [
      // Add two or more PDF files, or drop them onto the page.
      '',
      // Drag the files into the order you want. Optionally limit each file to a page range such as 1-3, 5.
      '',
      // Select “Merge PDF” and download the combined file.
      '',
    ],
    benefits: [
      {
        // Files stay on your device
        title: '',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: '',
      },
      {
        // Pick exactly which pages
        title: '',
        // Use page ranges per file to leave out cover sheets, blank backs or appendices without a separate split step.
        body: '',
      },
      {
        // Keeps pages intact
        title: '',
        // Pages are copied as-is, so text stays selectable and vector graphics stay sharp. Nothing is re-rendered or re-compressed.
        body: '',
      },
      {
        // No sign-up, no watermark
        title: '',
        // Open the page and start working. Results are clean PDFs with no branding added.
        body: '',
      },
    ],
    faqs: [
      {
        // Is Merge PDF free?
        q: '',
        // Yes. Merge PDF is free to use without an account and does not add a watermark to your file.
        a: '',
      },
      {
        // Are my files uploaded anywhere?
        q: '',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: '',
      },
      {
        // How many PDFs can I merge at once?
        q: '',
        // There is no fixed limit. Because merging happens in your browser, the practical limit is your device memory — dozens of typical documents merge in a few seconds.
        a: '',
      },
      {
        // Can I merge only some pages of each PDF?
        q: '',
        // Yes. Enter a page range for any file (for example 1-4, 7, 10-12) and only those pages are added to the merged document.
        a: '',
      },
      {
        // Will merging reduce the quality of my PDFs?
        q: '',
        // No. Pages are copied without re-rendering, so text, images and fonts are preserved exactly as they were.
        a: '',
      },
    ],
  },
  'split-pdf': {
    // Split PDF
    name: '',
    // Extract page ranges or split every page into its own PDF.
    summary: '',
    // Split Pages
    cta: '',
    seo: {
      // Split PDF — Separate Pages Online for Free
      title: '',
      // Split a PDF into multiple files by page range, into fixed-size chunks or into single pages. Runs in your browser, so your document is never uploaded.
      description: '',
      // Split PDF Online
      h1: '',
      // Break a large PDF into smaller documents. Split by custom page ranges, into equal chunks, or burst every page into its own file — then download the parts individually or as a ZIP.
      intro: '',
    },
    howTo: [
      // Choose the PDF you want to split.
      '',
      // Pick a strategy: custom ranges (e.g. 1-5, 8, 12-24), every N pages, or one file per page.
      '',
      // Select “Split PDF” and download the resulting files or a ZIP archive.
      '',
    ],
    benefits: [
      {
        // Files stay on your device
        title: '',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: '',
      },
      {
        // Flexible split modes
        title: '',
        // Custom ranges, fixed-size chunks, odd/even pages or single pages — covering the common ways people need to break up a document.
        body: '',
      },
      {
        // One-click ZIP download
        title: '',
        // When a split produces several files, download them together as a single ZIP archive with clear file names.
        body: '',
      },
      {
        // No sign-up, no watermark
        title: '',
        // Open the page and start working. Results are clean PDFs with no branding added.
        body: '',
      },
    ],
    faqs: [
      {
        // Is Split PDF free?
        q: '',
        // Yes. Split PDF is free to use without an account and does not add a watermark to your file.
        a: '',
      },
      {
        // Are my files uploaded anywhere?
        q: '',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: '',
      },
      {
        // How do I write page ranges?
        q: '',
        // Separate ranges with commas. Use a hyphen for a range: “1-3, 5, 9-12” creates three files containing pages 1–3, page 5 and pages 9–12.
        a: '',
      },
      {
        // Does splitting change the content of my pages?
        q: '',
        // No. Pages are copied without modification, so text remains searchable and images keep their original quality.
        a: '',
      },
    ],
  },
  'organize-pdf': {
    // Organize PDF
    name: '',
    // Reorder, rotate and delete pages with a visual thumbnail grid.
    summary: '',
    // Organize Pages
    cta: '',
    seo: {
      // Organize PDF Pages — Reorder, Rotate & Delete
      title: '',
      // Rearrange PDF pages by drag and drop, rotate sideways scans and remove pages you do not need. Visual page manager that runs privately in your browser.
      description: '',
      // Organize PDF Pages
      h1: '',
      // See every page as a thumbnail, then drag pages into a new order, rotate the ones that are sideways and delete the ones you do not need. Save the result as a new PDF.
      intro: '',
    },
    howTo: [
      // Open your PDF — every page appears as a thumbnail.
      '',
      // Drag pages to reorder them, use the rotate buttons to fix orientation and remove any page you do not need.
      '',
      // Select “Save PDF” to download the reorganized document.
      '',
    ],
    benefits: [
      {
        // Files stay on your device
        title: '',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: '',
      },
      {
        // Visual page grid
        title: '',
        // Work with real page previews instead of page numbers, so it is obvious what you are moving or deleting.
        body: '',
      },
      {
        // Keyboard accessible
        title: '',
        // Every action — move, rotate, delete — is available from the keyboard as well as by drag and drop.
        body: '',
      },
    ],
    faqs: [
      {
        // Is Organize PDF free?
        q: '',
        // Yes. Organize PDF is free to use without an account and does not add a watermark to your file.
        a: '',
      },
      {
        // Are my files uploaded anywhere?
        q: '',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: '',
      },
      {
        // Can I undo a change?
        q: '',
        // Yes. Nothing is written until you save, and you can reset the page order at any time before downloading.
        a: '',
      },
    ],
  },
  'rotate-pdf': {
    // Rotate PDF
    name: '',
    // Rotate all pages or individual pages by 90°, 180° or 270°.
    summary: '',
    // Rotate Pages
    cta: '',
    seo: {
      // Rotate PDF Pages Online — Free & Permanent
      title: '',
      // Rotate PDF pages permanently. Turn every page or just the sideways ones by 90° or 180°, preview the result and download — all in your browser.
      description: '',
      // Rotate PDF Pages
      h1: '',
      // Fix sideways or upside-down scans for good. Rotate the whole document at once or click individual pages to turn them, then save a PDF that opens the right way up everywhere.
      intro: '',
    },
    howTo: [
      // Open the PDF with the pages you want to rotate.
      '',
      // Rotate all pages at once, or select individual pages and rotate them left or right.
      '',
      // Select “Save PDF” to download the corrected file.
      '',
    ],
    benefits: [
      {
        // Files stay on your device
        title: '',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: '',
      },
      {
        // Permanent rotation
        title: '',
        // The rotation is saved in the file itself, so the pages display correctly in every PDF reader and when printed.
        body: '',
      },
      {
        // No sign-up, no watermark
        title: '',
        // Open the page and start working. Results are clean PDFs with no branding added.
        body: '',
      },
    ],
    faqs: [
      {
        // Is Rotate PDF free?
        q: '',
        // Yes. Rotate PDF is free to use without an account and does not add a watermark to your file.
        a: '',
      },
      {
        // Are my files uploaded anywhere?
        q: '',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: '',
      },
      {
        // Is the rotation permanent?
        q: '',
        // Yes. The page rotation is written into the PDF you download, unlike the temporary “rotate view” option in most readers.
        a: '',
      },
    ],
  },
  'delete-pdf-pages': {
    // Delete PDF Pages
    name: '',
    // Remove unwanted pages from a PDF and save the rest.
    summary: '',
    // Delete Pages
    cta: '',
    seo: {
      // Delete Pages from PDF — Remove Pages Online
      title: '',
      // Remove pages from a PDF in a few clicks. Select the pages you do not need from thumbnails and download a clean copy. Private, free and no sign-up.
      description: '',
      // Delete Pages from a PDF
      h1: '',
      // Strip out cover sheets, blank pages, ads or confidential sections. Select pages visually from thumbnails and save a new PDF that contains only what you want to keep.
      intro: '',
    },
    howTo: [
      // Open the PDF you want to edit.
      '',
      // Click the pages you want to remove (or type a range like 2-4, 9).
      '',
      // Select “Save PDF” to download the document without those pages.
      '',
    ],
    benefits: [
      {
        // Files stay on your device
        title: '',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: '',
      },
      {
        // See before you delete
        title: '',
        // Thumbnails make it easy to confirm you are removing the right pages before anything is saved.
        body: '',
      },
      {
        // No sign-up, no watermark
        title: '',
        // Open the page and start working. Results are clean PDFs with no branding added.
        body: '',
      },
    ],
    faqs: [
      {
        // Is Delete PDF Pages free?
        q: '',
        // Yes. Delete PDF Pages is free to use without an account and does not add a watermark to your file.
        a: '',
      },
      {
        // Are my files uploaded anywhere?
        q: '',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: '',
      },
      {
        // Does deleting pages reduce the file size?
        q: '',
        // Usually, yes. Resources that were only used by the deleted pages — such as their images — are dropped from the new file.
        a: '',
      },
    ],
  },
  'extract-pdf-pages': {
    // Extract PDF Pages
    name: '',
    // Pull selected pages out of a PDF into a new document.
    summary: '',
    // Extract Pages
    cta: '',
    seo: {
      // Extract Pages from PDF — Save Selected Pages
      title: '',
      // Extract specific pages from a PDF into a new file. Choose pages by number or range and download instantly. Works offline in your browser, free.
      description: '',
      // Extract Pages from a PDF
      h1: '',
      // Need just a few pages from a long document? Choose the pages you want — for example 3, 7-9 — and save them as a new, smaller PDF while leaving the original untouched.
      intro: '',
    },
    howTo: [
      // Open the PDF that contains the pages you need.
      '',
      // Enter the pages to extract, such as 1-2, 6, 10-12, or select them from the thumbnails.
      '',
      // Select “Extract pages” to download them as one new PDF.
      '',
    ],
    benefits: [
      {
        // Files stay on your device
        title: '',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: '',
      },
      {
        // Original stays untouched
        title: '',
        // A new file is created with the selected pages; your source document is never modified.
        body: '',
      },
      {
        // No sign-up, no watermark
        title: '',
        // Open the page and start working. Results are clean PDFs with no branding added.
        body: '',
      },
    ],
    faqs: [
      {
        // Is Extract PDF Pages free?
        q: '',
        // Yes. Extract PDF Pages is free to use without an account and does not add a watermark to your file.
        a: '',
      },
      {
        // Are my files uploaded anywhere?
        q: '',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: '',
      },
      {
        // What is the difference between extract and split?
        q: '',
        // Extract saves the pages you choose into one new PDF. Split breaks a document into several files, for example one file per range or per page.
        a: '',
      },
    ],
  },
  'remove-blank-pages': {
    // Remove Blank Pages
    name: '',
    // Detect and remove empty pages — ideal for duplex scans.
    summary: '',
    // Remove Blanks
    cta: '',
    seo: {
      // Remove Blank Pages from PDF Automatically
      title: '',
      // Automatically find and delete blank or nearly empty pages in scanned PDFs. Review detected pages, adjust sensitivity and download a clean file.
      description: '',
      // Remove Blank Pages from PDF
      h1: '',
      // Duplex scanners often capture empty backs of single-sided pages. This tool analyses every page, flags the blank ones for your review and removes them in one step.
      intro: '',
    },
    howTo: [
      // Open a scanned or exported PDF.
      '',
      // Review the pages flagged as blank and adjust the sensitivity if needed — you can keep or remove any page manually.
      '',
      // Select “Remove blank pages” and download the cleaned PDF.
      '',
    ],
    benefits: [
      {
        // Files stay on your device
        title: '',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: '',
      },
      {
        // Adjustable sensitivity
        title: '',
        // Pages with only scanner noise, faint bleed-through or a stray mark can still be detected by tuning the ink threshold.
        body: '',
      },
      {
        // You stay in control
        title: '',
        // Detected pages are shown for review first, so nothing important is removed by mistake.
        body: '',
      },
    ],
    faqs: [
      {
        // Is Remove Blank Pages free?
        q: '',
        // Yes. Remove Blank Pages is free to use without an account and does not add a watermark to your file.
        a: '',
      },
      {
        // Are my files uploaded anywhere?
        q: '',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: '',
      },
      {
        // How does blank page detection work?
        q: '',
        // Each page is rendered at low resolution in your browser and the share of non-white pixels is measured. Pages below the threshold you set are marked as blank.
        a: '',
      },
    ],
  },
  'compress-pdf': {
    // Compress PDF
    name: '',
    // Reduce PDF file size by optimising images and file structure.
    summary: '',
    // Reduce Size
    cta: '',
    seo: {
      // Compress PDF — Reduce PDF File Size Online
      title: '',
      // Make PDF files smaller for email and uploads. Choose a compression level, see the exact size saved and download — processed privately in your browser.
      description: '',
      // Compress PDF Files
      h1: '',
      // Shrink PDFs that are too large to email or upload. Images are resampled and recompressed and the file structure is optimised, while text stays sharp and selectable.
      intro: '',
    },
    howTo: [
      // Open the PDF you want to make smaller.
      '',
      // Choose a compression level: high quality, balanced or maximum compression.
      '',
      // Compare the before and after size and download the compressed PDF.
      '',
    ],
    benefits: [
      {
        // Files stay on your device
        title: '',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: '',
      },
      {
        // Smart image recompression
        title: '',
        // Large photos and scans are downsampled to a sensible resolution for the chosen level; text and vector graphics are left untouched.
        body: '',
      },
      {
        // Honest results
        title: '',
        // You see the exact original and new size. If a file is already optimised, we tell you instead of producing a bigger file.
        body: '',
      },
      {
        // No sign-up, no watermark
        title: '',
        // Open the page and start working. Results are clean PDFs with no branding added.
        body: '',
      },
    ],
    faqs: [
      {
        // Is Compress PDF free?
        q: '',
        // Yes. Compress PDF is free to use without an account and does not add a watermark to your file.
        a: '',
      },
      {
        // Are my files uploaded anywhere?
        q: '',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: '',
      },
      {
        // How much smaller will my PDF get?
        q: '',
        // It depends on the content. Scanned and photo-heavy PDFs often shrink by 50–90%. Text-only PDFs are usually already compact and shrink less.
        a: '',
      },
      {
        // Will compression make text blurry?
        q: '',
        // No. Text and vector graphics are not rasterised or resampled — only embedded images are recompressed.
        a: '',
      },
    ],
  },
  'crop-pdf': {
    // Crop PDF
    name: '',
    // Trim margins and white space from PDF pages.
    summary: '',
    // Crop Pages
    cta: '',
    seo: {
      // Crop PDF — Trim Margins & White Space Online
      title: '',
      // Crop PDF pages to remove wide margins, printer marks or white space. Set margins visually or in millimetres and apply to all pages. Free and private.
      description: '',
      // Crop PDF Pages
      h1: '',
      // Trim excess margins so documents read better on phones and tablets, or cut away printer marks and scanner edges. Preview the crop box on your pages before saving.
      intro: '',
    },
    howTo: [
      // Open the PDF you want to crop.
      '',
      // Set the top, bottom, left and right margins to trim, or drag the crop box on the preview.
      '',
      // Apply to all pages or the current page, then download the cropped PDF.
      '',
    ],
    benefits: [
      {
        // Files stay on your device
        title: '',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: '',
      },
      {
        // Precise margins
        title: '',
        // Enter exact values in millimetres or points for consistent results across every page.
        body: '',
      },
      {
        // No sign-up, no watermark
        title: '',
        // Open the page and start working. Results are clean PDFs with no branding added.
        body: '',
      },
    ],
    faqs: [
      {
        // Is Crop PDF free?
        q: '',
        // Yes. Crop PDF is free to use without an account and does not add a watermark to your file.
        a: '',
      },
      {
        // Are my files uploaded anywhere?
        q: '',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: '',
      },
      {
        // Does cropping delete the hidden content?
        q: '',
        // Cropping sets the visible area of each page. Content outside the crop box is hidden in every PDF reader but not permanently erased — use Redact PDF to permanently remove sensitive content.
        a: '',
      },
    ],
  },
  'resize-pdf': {
    // Resize PDF Pages
    name: '',
    // Change page size to A4, US Letter, Legal and more.
    summary: '',
    // Resize Pages
    cta: '',
    seo: {
      // Resize PDF Pages to A4, Letter or Legal
      title: '',
      // Change the page size of a PDF to A4, US Letter, Legal, A3 or a custom size. Content is scaled to fit without distortion. Runs in your browser.
      description: '',
      // Resize PDF Pages
      h1: '',
      // Standardise documents with mixed page sizes, or convert between US Letter and A4 before printing. Each page is scaled proportionally and centred on the new page size.
      intro: '',
    },
    howTo: [
      // Open the PDF you want to resize.
      '',
      // Choose a target page size and orientation.
      '',
      // Select “Resize PDF” and download the result.
      '',
    ],
    benefits: [
      {
        // Files stay on your device
        title: '',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: '',
      },
      {
        // Scaled to fit
        title: '',
        // Content is scaled proportionally and centred, so nothing is stretched or cut off.
        body: '',
      },
      {
        // No sign-up, no watermark
        title: '',
        // Open the page and start working. Results are clean PDFs with no branding added.
        body: '',
      },
    ],
    faqs: [
      {
        // Is Resize PDF free?
        q: '',
        // Yes. Resize PDF is free to use without an account and does not add a watermark to your file.
        a: '',
      },
      {
        // Are my files uploaded anywhere?
        q: '',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: '',
      },
      {
        // Will the text still be selectable?
        q: '',
        // Yes. Pages are scaled as vector content, so text stays sharp and selectable.
        a: '',
      },
    ],
  },
};

export default tools;
