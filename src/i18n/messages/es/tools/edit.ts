import type { ToolDictionary } from '@/i18n/tools';

/**
 * es: tool text for the "edit" category. Translate every '' (the English is in the comment above it, and in ../../en/tools/edit.ts).
 * Keys are tool slugs (URLs — never translate them). Lists follow the registry order.
 */
const tools: ToolDictionary['tools'] = {
  'pdf-editor': {
    // PDF Editor
    name: '',
    // Full workspace to annotate, add text, images, shapes and signatures.
    summary: '',
    // Open Editor
    cta: '',
    seo: {
      // Online PDF Editor — Annotate, Add Text & Sign
      title: '',
      // A full PDF editor in your browser: add text, images, shapes, highlights, comments, links and signatures. Page thumbnails, zoom and undo — nothing to install.
      description: '',
      // Online PDF Editor
      h1: '',
      // Open any PDF in a desktop-class editing workspace. Add text boxes, images, shapes, highlights, comments, links and signatures, move and resize them, then download the edited PDF — all on your device.
      intro: '',
    },
    howTo: [
      // Open a PDF in the editor.
      '',
      // Choose a tool from the toolbar — text, highlight, draw, shape, image or signature — and click on the page.
      '',
      // Export the edited PDF when you are done.
      '',
    ],
    benefits: [
      {
        // Everything in one place
        title: '',
        // Text, images, shapes, highlights, comments, links, whiteout and signatures share one workspace with undo/redo.
        body: '',
      },
      {
        // Files stay on your device
        title: '',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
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
        // Do I need to install software?
        q: '',
        // No. The editor runs in modern browsers on Windows, macOS, Linux, ChromeOS, iPad and Android tablets.
        a: '',
      },
      {
        // Can I edit the existing text in a PDF?
        q: '',
        // Yes. Click text to edit its whole paragraph. Your new text uses the PDF’s own font when it has every character, else a matching or the closest available font (the editor says which). When you save, the original text is removed from the page; where that is not safe (for example text inside a shared page object) it is covered instead and stays in the file underneath, and the editor tells you so.
        a: '',
      },
    ],
  },
  'edit-pdf': {
    // Edit PDF Text
    name: '',
    // Edit or move existing paragraphs, add new text, fix typos and update details.
    summary: '',
    // Launch Editor
    cta: '',
    seo: {
      // Edit PDF Text Online — Change Words & Fonts
      title: '',
      // Fix typos, update dates, names and prices in a PDF. Click text to edit the whole paragraph, drag it to move it, add new text, and adjust font, size and colour. Runs in your browser.
      description: '',
      // Edit PDF Text
      h1: '',
      // Correct a typo, update a price or change a name. Click any text to edit its whole paragraph, or drag it somewhere else — the editor keeps the original size, colour and line breaks and uses the closest available font.
      intro: '',
    },
    howTo: [
      // Open the PDF you need to change.
      '',
      // With Edit Text selected, click text to edit its paragraph, or drag it to move it; adjust font, size and colour in the Inspector.
      '',
      // Save and download the updated PDF.
      '',
    ],
    benefits: [
      {
        // Edit whole paragraphs
        title: '',
        // Paragraphs are detected on the page; click one to edit it in place with its size, colour and line breaks, or drag it to move it.
        body: '',
      },
      {
        // Files stay on your device
        title: '',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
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
        // Can every PDF be edited?
        q: '',
        // PDFs created from text (for example exported from Word) have detectable paragraphs you can edit or move. Scanned PDFs contain images of text — run OCR first, or use whiteout and Add Text.
        a: '',
      },
      {
        // Is the old text removed?
        q: '',
        // Usually yes: when you save, the original text of a paragraph you replaced is removed from the page content, so it can no longer be selected, searched or extracted. Text the editor cannot rewrite safely (inside a shared page object, text that also clips the page, or fonts it cannot read) is covered in the page colour instead and stays in the file underneath — the editor says “Covered, original kept underneath” before you save. Use Redact PDF when content must be removed permanently from images too.
        a: '',
      },
    ],
  },
  'annotate-pdf': {
    // Annotate PDF
    name: '',
    // Highlight, comment, draw, add shapes, arrows and text on PDF pages.
    summary: '',
    // Annotate
    cta: '',
    seo: {
      // Annotate PDF — Highlight, Comment & Draw
      title: '',
      // Highlight text, add sticky-note comments, draw freehand, and add arrows, shapes and text to PDFs. Comments are standard PDF annotations that open in any reader.
      description: '',
      // Annotate PDF Online
      h1: '',
      // Review documents the way you would on paper: highlight key passages, leave comments, point things out with arrows and sketch notes in the margin.
      intro: '',
    },
    howTo: [
      // Open the PDF you want to review.
      '',
      // Choose Highlight, Comment, Draw, Arrow or a shape, and mark up the page.
      '',
      // Download the annotated PDF to share it.
      '',
    ],
    benefits: [
      {
        // Works in every reader
        title: '',
        // Comments are saved as standard PDF note annotations; highlights, drawings and shapes are drawn onto the page, so they look the same everywhere.
        body: '',
      },
      {
        // Files stay on your device
        title: '',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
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
        // Can other people see my comments?
        q: '',
        // Yes. Everything you add is saved in the downloaded PDF, so anyone who opens it sees your highlights, drawings and comments.
        a: '',
      },
    ],
  },
  'add-page-numbers': {
    // Add Page Numbers
    name: '',
    // Number pages and add headers or footers with custom formats.
    summary: '',
    // Add Numbers
    cta: '',
    seo: {
      // Add Page Numbers to PDF — Headers & Footers
      title: '',
      // Insert page numbers into a PDF with your choice of position, format and starting number. Add header or footer text such as a title or date. Free.
      description: '',
      // Add Page Numbers to a PDF
      h1: '',
      // Number pages for print, legal filings or reports. Choose where numbers appear, the format (1, Page 1, Page 1 of 10) and where numbering starts, and add optional header or footer text.
      intro: '',
    },
    howTo: [
      // Open the PDF you want to number.
      '',
      // Choose the position, format, font size, margin and the page to start from.
      '',
      // Select “Add page numbers” and download the result.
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
        // Flexible formats
        title: '',
        // Use plain numbers, “Page X”, “Page X of Y” or your own pattern, and skip the cover page if you need to.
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
        // Is Add Page Numbers free?
        q: '',
        // Yes. Add Page Numbers is free to use without an account and does not add a watermark to your file.
        a: '',
      },
      {
        // Are my files uploaded anywhere?
        q: '',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: '',
      },
      {
        // Can I start numbering from a page other than 1?
        q: '',
        // Yes. Choose the first page to number and the number to start counting from — useful when a document has a cover or table of contents.
        a: '',
      },
    ],
  },
};

export default tools;
