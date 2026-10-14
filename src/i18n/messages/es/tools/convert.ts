import type { ToolDictionary } from '@/i18n/tools';

/**
 * es: tool text for the "convert" category. Translate every '' (the English is in the comment above it, and in ../../en/tools/convert.ts).
 * Keys are tool slugs (URLs — never translate them). Lists follow the registry order.
 */
const tools: ToolDictionary['tools'] = {
  'pdf-to-word': {
    // PDF to Word
    name: '',
    // Convert PDFs into editable Word (DOCX) documents.
    summary: '',
    // Convert to DOCX
    cta: '',
    seo: {
      // PDF to Word Converter — Editable DOCX
      title: '',
      // Convert PDF to an editable Word document in your browser. Paragraphs, headings, lists, bold and italic text and images become a DOCX you can edit.
      description: '',
      // Convert PDF to Word
      h1: '',
      // Turn a PDF back into an editable Word document. Text is rebuilt as real paragraphs, headings and lists, and embedded images are copied, so you can revise the content instead of retyping it.
      intro: '',
    },
    howTo: [
      // Open the PDF you want to convert.
      '',
      // Choose the pages and whether to include images.
      '',
      // Download the Word document and open it in Word, Google Docs or LibreOffice.
      '',
    ],
    benefits: [
      {
        // Editable text, not text boxes
        title: '',
        // Lines are joined into flowing paragraphs, with headings, bullet lists, bold and italic text rebuilt as Word formatting.
        body: '',
      },
      {
        // Files stay on your device
        title: '',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: '',
      },
      {
        // Works with Word and Google Docs
        title: '',
        // The DOCX output opens in Microsoft Word, LibreOffice, Pages and Google Docs.
        body: '',
      },
    ],
    faqs: [
      {
        // Are my files uploaded anywhere?
        q: '',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: '',
      },
      {
        // Will the Word file look exactly like the PDF?
        q: '',
        // The text, headings, lists, bold/italic styling and images are kept. Tables, text colours, multi-column layouts and exact positions are not reproduced by the in-browser converter; the text flows as normal Word paragraphs instead.
        a: '',
      },
      {
        // Can I convert a scanned PDF to Word?
        q: '',
        // Scanned PDFs contain pictures of text. Run OCR PDF first so the text is recognised, then convert the result to Word.
        a: '',
      },
    ],
  },
  'word-to-pdf': {
    // Word to PDF
    name: '',
    // Convert DOC and DOCX files into PDFs that look the same everywhere.
    summary: '',
    // Create PDF
    cta: '',
    seo: {
      // Word to PDF Converter — DOCX to PDF Online
      title: '',
      // Convert Word documents (DOC, DOCX, ODT, RTF) to PDF with fonts, images and layout preserved. Share documents that look identical on every device.
      description: '',
      // Convert Word to PDF
      h1: '',
      // Turn Word documents into PDFs that look the same on every screen and printer. Text, images, tables and page layout are kept, and the fonts used are embedded in the PDF.
      intro: '',
    },
    howTo: [
      // Upload a DOC, DOCX, ODT or RTF file.
      '',
      // Wait a moment while it is converted.
      '',
      // Download your PDF.
      '',
    ],
    benefits: [
      {
        // Print-ready output
        title: '',
        // Page size, margins and fonts are fixed in the PDF so the document prints the same everywhere.
        body: '',
      },
      {
        // Secure cloud processing
        title: '',
        // This tool sends your file to a configured conversion service. PDF NOVA does not keep a document history; the selected provider has its own data-handling and retention terms.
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
        // Is Word to PDF free?
        q: '',
        // Yes. Word to PDF is free to use without an account and does not add a watermark to your file.
        a: '',
      },
      {
        // Is it safe to upload my document?
        q: '',
        // Your file is sent to the configured conversion provider to produce the result. PDF NOVA does not save uploads to a document database or application logs. Its local conversion service removes temporary files after each request; external providers have their own retention terms.
        a: '',
      },
      {
        // Which formats are supported?
        q: '',
        // DOC, DOCX, ODT and RTF files.
        a: '',
      },
      {
        // Why does a font look different?
        q: '',
        // If a document uses a font that is not available on the conversion server, a similar font with the same spacing is used instead. Embed fonts in Word (File › Options › Save) for an exact match.
        a: '',
      },
    ],
  },
  'pdf-to-jpg': {
    // PDF to JPG
    name: '',
    // Convert each PDF page into a high-resolution JPG image.
    summary: '',
    // Convert to JPG
    cta: '',
    seo: {
      // PDF to JPG — Convert PDF Pages to Images
      title: '',
      // Convert PDF pages to JPG images at 72, 150 or 300 DPI. Pick pages, set quality and download single images or a ZIP. Runs in your browser, no upload.
      description: '',
      // Convert PDF to JPG
      h1: '',
      // Save PDF pages as JPG images for slides, social posts, websites or messaging apps. Choose the resolution and quality, convert selected pages or the whole document.
      intro: '',
    },
    howTo: [
      // Open the PDF you want to convert.
      '',
      // Choose the resolution (DPI), JPG quality and which pages to convert.
      '',
      // Download each image or all images as a ZIP file.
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
        // Up to 300 DPI
        title: '',
        // Render crisp images suitable for print and presentations, or smaller 72–150 DPI images for the web.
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
        // Is PDF to JPG free?
        q: '',
        // Yes. PDF to JPG is free to use without an account and does not add a watermark to your file.
        a: '',
      },
      {
        // Are my files uploaded anywhere?
        q: '',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: '',
      },
      {
        // Which resolution should I choose?
        q: '',
        // 72–96 DPI is fine for screens and email, 150 DPI suits most documents, and 300 DPI is best for printing or zooming in on detail.
        a: '',
      },
    ],
  },
  'pdf-to-png': {
    // PDF to PNG
    name: '',
    // Convert PDF pages into lossless PNG images.
    summary: '',
    // Convert to PNG
    cta: '',
    seo: {
      // PDF to PNG — Lossless Page Images Online
      title: '',
      // Convert PDF pages to lossless PNG images with sharp text and line art. Choose DPI and pages, download a ZIP. Processing stays on your device.
      description: '',
      // Convert PDF to PNG
      h1: '',
      // PNG keeps text, diagrams and screenshots perfectly sharp with no compression artefacts. Convert whole documents or selected pages at the resolution you need.
      intro: '',
    },
    howTo: [
      // Open the PDF you want to convert.
      '',
      // Choose the resolution and pages to export.
      '',
      // Download the PNG images individually or as a ZIP.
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
        // Crisp text and diagrams
        title: '',
        // Lossless PNG output avoids the blurry edges JPG can introduce around text and line art.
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
        // Is PDF to PNG free?
        q: '',
        // Yes. PDF to PNG is free to use without an account and does not add a watermark to your file.
        a: '',
      },
      {
        // Are my files uploaded anywhere?
        q: '',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: '',
      },
      {
        // PNG or JPG — which should I use?
        q: '',
        // Use PNG for text, charts and diagrams where sharpness matters. Use JPG for photo-heavy pages where a smaller file size matters more.
        a: '',
      },
    ],
  },
  'image-to-pdf': {
    // Image to PDF
    name: '',
    // Combine JPG, PNG and WebP images into a single PDF.
    summary: '',
    // Create PDF
    cta: '',
    seo: {
      // Image to PDF — Convert JPG & PNG to PDF
      title: '',
      // Convert JPG, PNG, WebP and other images into one PDF. Reorder images, choose page size, orientation and margins. Free, fast and private.
      description: '',
      // Convert Images to PDF
      h1: '',
      // Turn photos, screenshots and scanned pages into a single PDF. Arrange the images in order, pick a page size and margin, and download a document that is easy to share or print.
      intro: '',
    },
    howTo: [
      // Add your images (JPG, PNG, WebP, GIF or BMP).
      '',
      // Drag them into order and choose page size, orientation and margins.
      '',
      // Select “Create PDF” to download the document.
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
        // Fit to any page size
        title: '',
        // Keep each image at its natural size or fit it onto A4 or US Letter pages with even margins.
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
        // Is Image to PDF free?
        q: '',
        // Yes. Image to PDF is free to use without an account and does not add a watermark to your file.
        a: '',
      },
      {
        // Are my files uploaded anywhere?
        q: '',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: '',
      },
      {
        // Which image formats can I use?
        q: '',
        // JPG/JPEG, PNG, WebP, GIF (first frame) and BMP. JPG images are embedded without re-compression to preserve quality.
        a: '',
      },
    ],
  },
  'pdf-to-excel': {
    // PDF to Excel
    name: '',
    // Extract tables from PDFs into editable Excel spreadsheets.
    summary: '',
    // Convert to XLSX
    cta: '',
    seo: {
      // PDF to Excel Converter — Tables to XLSX
      title: '',
      // Convert PDF tables into editable Excel spreadsheets in your browser. Rows and columns are detected and numbers become real cells you can sum and sort.
      description: '',
      // Convert PDF to Excel
      h1: '',
      // Stop retyping numbers from bank statements, invoices and reports. Tables are detected from how the text lines up and exported as rows and columns in an Excel workbook — on your device.
      intro: '',
    },
    howTo: [
      // Open the PDF containing tables.
      '',
      // Choose one sheet per page or one sheet for everything, and which pages to convert.
      '',
      // Check the preview and download the XLSX workbook.
      '',
    ],
    benefits: [
      {
        // Real cells, not images
        title: '',
        // Numbers land in separate cells as real numbers (1,250.00, (300) and 12% included), so formulas, sorting and filtering work straight away.
        body: '',
      },
      {
        // Files stay on your device
        title: '',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: '',
      },
    ],
    faqs: [
      {
        // Are my files uploaded anywhere?
        q: '',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: '',
      },
      {
        // Does it work with scanned statements?
        q: '',
        // Scanned PDFs need OCR first so the numbers can be read. Digitally created PDFs convert directly.
        a: '',
      },
      {
        // Will merged cells and borders be kept?
        q: '',
        // No. Columns are found from how the text lines up; cell borders, colours and merged cells are not copied. Text outside tables is kept in column A in reading order.
        a: '',
      },
    ],
  },
  'excel-to-pdf': {
    // Excel to PDF
    name: '',
    // Convert spreadsheets into print-ready PDF pages.
    summary: '',
    // Create PDF
    cta: '',
    seo: {
      // Excel to PDF Converter — XLSX to PDF
      title: '',
      // Convert Excel workbooks (XLS, XLSX, ODS, CSV) to PDF with gridlines, formatting and page breaks intact. Share spreadsheets that anyone can open.
      description: '',
      // Convert Excel to PDF
      h1: '',
      // Share spreadsheets as PDFs that open anywhere and cannot be accidentally edited. Formatting, column widths and page breaks from your workbook are respected.
      intro: '',
    },
    howTo: [
      // Upload an XLS, XLSX, ODS or CSV file.
      '',
      // Wait for the conversion.
      '',
      // Download the PDF.
      '',
    ],
    benefits: [
      {
        // Respects print settings
        title: '',
        // Print areas, page orientation and scaling defined in the workbook are used for the PDF pages.
        body: '',
      },
      {
        // Secure cloud processing
        title: '',
        // This tool sends your file to a configured conversion service. PDF NOVA does not keep a document history; the selected provider has its own data-handling and retention terms.
        body: '',
      },
    ],
    faqs: [
      {
        // Is Excel to PDF free?
        q: '',
        // Yes. Excel to PDF is free to use without an account and does not add a watermark to your file.
        a: '',
      },
      {
        // Is it safe to upload my document?
        q: '',
        // Your file is sent to the configured conversion provider to produce the result. PDF NOVA does not save uploads to a document database or application logs. Its local conversion service removes temporary files after each request; external providers have their own retention terms.
        a: '',
      },
    ],
  },
  'pdf-to-powerpoint': {
    // PDF to PowerPoint
    name: '',
    // Turn PDF pages into PowerPoint slides with editable text boxes.
    summary: '',
    // Convert to PPTX
    cta: '',
    seo: {
      // PDF to PowerPoint — Convert PDF to Editable PPTX
      title: '',
      // Convert PDF pages into PowerPoint slides in your browser. Text comes back as editable text boxes in its original size, weight, colour and position.
      description: '',
      // Convert PDF to PowerPoint
      h1: '',
      // Got a deck only as a PDF? Turn every page into a slide with the text in real text boxes you can edit, while pictures and backgrounds stay exactly where they were. The conversion runs on your device.
      intro: '',
    },
    howTo: [
      // Open the PDF presentation.
      '',
      // Choose editable text or an exact picture of each page, and which pages to convert.
      '',
      // Download the PPTX and open it in PowerPoint, Keynote or Google Slides.
      '',
    ],
    benefits: [
      {
        // Editable slides
        title: '',
        // Text is lifted off the page and placed back in text boxes with the original size, weight and colour, so you can change wording without rebuilding slides.
        body: '',
      },
      {
        // Files stay on your device
        title: '',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: '',
      },
    ],
    faqs: [
      {
        // Are my files uploaded anywhere?
        q: '',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: '',
      },
      {
        // Are pictures, charts and shapes editable too?
        q: '',
        // No. Text becomes editable text boxes; pictures, shapes, charts and backgrounds stay together as one picture behind the text. Choose “Exact look” if you only need to present the pages.
        a: '',
      },
      {
        // Will the fonts match?
        q: '',
        // Fonts embedded in the PDF are replaced by the closest font installed with PowerPoint (for example Helvetica becomes Arial), so line widths can differ slightly from the original.
        a: '',
      },
      {
        // Does it work with scanned PDFs?
        q: '',
        // Scanned pages are kept as pictures. Run OCR PDF first if you need their text to be editable.
        a: '',
      },
    ],
  },
  'powerpoint-to-pdf': {
    // PowerPoint to PDF
    name: '',
    // Publish PPT and PPTX decks as crisp PDF slides.
    summary: '',
    // Create PDF
    cta: '',
    seo: {
      // PowerPoint to PDF — Convert PPTX to PDF
      title: '',
      // Convert PowerPoint presentations (PPT, PPTX, ODP) to PDF. Slides keep their fonts, images and layout — ideal for sharing handouts and board packs.
      description: '',
      // Convert PowerPoint to PDF
      h1: '',
      // Share presentations as PDFs that look the same on every device, even without PowerPoint installed. Each slide becomes one crisp PDF page.
      intro: '',
    },
    howTo: [
      // Upload a PPT, PPTX or ODP file.
      '',
      // Wait for the conversion.
      '',
      // Download the PDF.
      '',
    ],
    benefits: [
      {
        // One slide per page
        title: '',
        // Each slide is converted to a page with vector text, so it stays sharp when zoomed or printed.
        body: '',
      },
      {
        // Secure cloud processing
        title: '',
        // This tool sends your file to a configured conversion service. PDF NOVA does not keep a document history; the selected provider has its own data-handling and retention terms.
        body: '',
      },
    ],
    faqs: [
      {
        // Is PowerPoint to PDF free?
        q: '',
        // Yes. PowerPoint to PDF is free to use without an account and does not add a watermark to your file.
        a: '',
      },
      {
        // Is it safe to upload my document?
        q: '',
        // Your file is sent to the configured conversion provider to produce the result. PDF NOVA does not save uploads to a document database or application logs. Its local conversion service removes temporary files after each request; external providers have their own retention terms.
        a: '',
      },
    ],
  },
  'html-to-pdf': {
    // HTML to PDF
    name: '',
    // Convert an uploaded HTML file into a PDF.
    summary: '',
    // Convert Page
    cta: '',
    seo: {
      // HTML to PDF — Convert an HTML File
      title: '',
      // Upload an HTML file and convert it to PDF through the configured conversion service. Page size and margins use the provider defaults.
      description: '',
      // Convert HTML to PDF
      h1: '',
      // Convert a saved HTML file into a PDF for sharing or offline reading. Upload the file to the configured conversion service; URL capture and custom page settings are not available yet.
      intro: '',
    },
    howTo: [
      // Upload an HTML file.
      '',
      // Select Convert & Download to use the provider defaults.
      '',
      // Review the downloaded PDF.
      '',
    ],
    benefits: [
      {
        // PDF from saved HTML
        title: '',
        // Convert a local HTML file without installing a desktop converter. External images, fonts and styles depend on what the conversion service can access.
        body: '',
      },
      {
        // Secure cloud processing
        title: '',
        // This tool sends your file to a configured conversion service. PDF NOVA does not keep a document history; the selected provider has its own data-handling and retention terms.
        body: '',
      },
    ],
    faqs: [
      {
        // Is HTML to PDF free?
        q: '',
        // Yes. HTML to PDF is free to use without an account and does not add a watermark to your file.
        a: '',
      },
      {
        // Is it safe to upload my document?
        q: '',
        // Your file is sent to the configured conversion provider to produce the result. PDF NOVA does not save uploads to a document database or application logs. Its local conversion service removes temporary files after each request; external providers have their own retention terms.
        a: '',
      },
    ],
  },
  'pdf-to-text': {
    // PDF to Text
    name: '',
    // Extract the text from a PDF as plain text or Markdown.
    summary: '',
    // Extract Text
    cta: '',
    seo: {
      // PDF to Text — Extract Text from PDF Online
      title: '',
      // Extract all text from a PDF as plain text or Markdown, page by page. Copy it or download a .txt/.md file. Runs locally in your browser for privacy.
      description: '',
      // Extract Text from PDF
      h1: '',
      // Pull the text out of a PDF to reuse it in notes, emails, code or AI tools. Choose plain text or Markdown, keep page breaks if you need them, and copy or download the result.
      intro: '',
    },
    howTo: [
      // Open the PDF.
      '',
      // Choose plain text or Markdown and whether to include page separators.
      '',
      // Copy the extracted text or download it as a file.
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
        // Copy-ready output
        title: '',
        // Text is joined into readable lines and paragraphs instead of the broken fragments you get from copy-and-paste.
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
        // Is PDF to Text free?
        q: '',
        // Yes. PDF to Text is free to use without an account and does not add a watermark to your file.
        a: '',
      },
      {
        // Are my files uploaded anywhere?
        q: '',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: '',
      },
      {
        // Why is no text found in my PDF?
        q: '',
        // The PDF is probably a scan, which contains images rather than text. Use OCR PDF to recognise the text first.
        a: '',
      },
    ],
  },
  'extract-pdf-images': {
    // Extract Images from PDF
    name: '',
    // Save the pictures stored inside a PDF as JPG or PNG files.
    summary: '',
    // Extract Images
    cta: '',
    seo: {
      // Extract Images from PDF — JPG and PNG
      title: '',
      // Extract the pictures stored in a PDF in your browser. JPEGs are saved exactly as embedded, other images as PNG with transparency. Download singly or as a ZIP.
      description: '',
      // Extract Images from a PDF
      h1: '',
      // Get the photos, logos and scans out of a PDF at their original size. Every picture is listed once with a preview, its size and the pages it appears on; pick the ones you want and download them individually or as a ZIP.
      intro: '',
    },
    howTo: [
      // Open the PDF and choose which pages to read.
      '',
      // Select “Extract images” and look through the previews. Hide tiny icons with the size filter.
      '',
      // Tick the pictures you want and download them one by one or as a ZIP file.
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
        // JPEGs are not re-encoded
        title: '',
        // A JPEG picture is saved byte for byte as it is stored in the PDF, so there is no second round of compression. Other pictures are written losslessly as PNG, with their transparency.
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
        // Is Extract Images from PDF free?
        q: '',
        // Yes. Extract Images from PDF is free to use without an account and does not add a watermark to your file.
        a: '',
      },
      {
        // Are my files uploaded anywhere?
        q: '',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: '',
      },
      {
        // Which pictures can be extracted?
        q: '',
        // The images stored in the file: photos, logos, scans and masked pictures, including those drawn inside page templates. Vector graphics, charts drawn as lines and text are not pictures and are not listed; pictures embedded directly in a page’s content stream (inline images) are not extracted.
        a: '',
      },
      {
        // Why is a picture a PNG and not a JPG?
        q: '',
        // Only pictures that the PDF stores as ordinary RGB or grey JPEG data can be copied unchanged. CMYK, indexed-colour, black-and-white, JPEG 2000 and masked or transparent pictures are decoded first and saved as PNG. CMYK colours are converted to RGB, so they can differ slightly from the printed colours.
        a: '',
      },
      {
        // Why does a scanned PDF give one big picture per page?
        q: '',
        // A scan stores each page as a single picture of the whole page. Extracting it returns that page image; use OCR PDF if you want the text.
        a: '',
      },
      {
        // Are there limits?
        q: '',
        // Pictures that have to be decoded are skipped above 80 megapixels, and decoding stops once the output reaches about 600 MB so the browser does not run out of memory — extract the remaining pages with a custom page range. JPEGs that are copied unchanged have no size limit. Password-protected PDFs must be unlocked first.
        a: '',
      },
    ],
  },
  'pdf-to-csv': {
    // PDF to CSV
    name: '',
    // Turn tables, statements and receipts in a PDF into CSV files.
    summary: '',
    // Convert to CSV
    cta: '',
    seo: {
      // PDF to CSV — Extract Tables and Receipts
      title: '',
      // Convert tables, bank statements and receipts in a PDF to CSV in your browser. One file per table or page, comma or semicolon, Excel-ready. Nothing is uploaded.
      description: '',
      // Convert PDF Tables to CSV
      h1: '',
      // Pull tables, statements and receipts out of a PDF as CSV for Excel, Google Sheets or an accounting tool. Tables are detected from how the text lines up, shown in a preview, and exported one file per table or per page.
      intro: '',
    },
    howTo: [
      // Open the PDF. The tables on every page are detected on your device.
      '',
      // Check the preview, choose one CSV per table or per page, and set the delimiter and number format.
      '',
      // Download the selected tables as a single CSV or as a ZIP.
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
        // Excel-ready files
        title: '',
        // Fields are quoted correctly, UTF-8 comes with an optional byte order mark so accents survive in Excel, and you can choose comma or semicolon delimiters and a decimal point or comma.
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
        // Is PDF to CSV free?
        q: '',
        // Yes. PDF to CSV is free to use without an account and does not add a watermark to your file.
        a: '',
      },
      {
        // Are my files uploaded anywhere?
        q: '',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: '',
      },
      {
        // How are tables found?
        q: '',
        // Columns are detected from how the text lines up on the page, using the same method as PDF to Excel. Lines with two or more aligned columns form a table; a large vertical gap starts a new one. Borders, colours and merged cells are not used, so check the preview.
        a: '',
      },
      {
        // Does it work with scanned receipts and photos?
        q: '',
        // Not directly: a scan contains an image, not text. Run OCR PDF first to add a text layer, then open the result here.
        a: '',
      },
      {
        // What happens to numbers?
        q: '',
        // By default numbers such as 1,250.00, (84.20) or $1,200 are written as plain numbers (1250, -84.2, 1200) so a spreadsheet can add them up; turn this off to keep the text as printed. Cells that begin with = + - or @ and are not numbers get a leading apostrophe so a spreadsheet does not run them as formulas.
        a: '',
      },
    ],
  },
  'read-pdf-aloud': {
    // Read PDF Aloud
    name: '',
    // Listen to a PDF read aloud, sentence by sentence, with your browser’s voices.
    summary: '',
    // Read Aloud
    cta: '',
    seo: {
      // Read PDF Aloud — Text to Speech for PDFs
      title: '',
      // Listen to a PDF with your browser’s built-in voices. Pick a language and voice, set the speed, skip by sentence or page and follow the highlight. No upload.
      description: '',
      // Read a PDF Aloud
      h1: '',
      // Have a document read to you while you do something else. The text is taken from the PDF in reading order and spoken one sentence at a time with the voices on your device; the sentence being read is highlighted, and you can pause, skip, change the speed and jump to any page.
      intro: '',
    },
    howTo: [
      // Open the PDF. Its text is extracted on your device.
      '',
      // Choose a language, a voice and a speed.
      '',
      // Press Play. Use the skip buttons or select a sentence to jump around; the current sentence is highlighted.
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
        // Your own voices
        title: '',
        // Speech comes from the voices installed in your browser or operating system, in every language they offer, with adjustable speed. PDF NOVA has no speech service.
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
        // Is Read PDF Aloud free?
        q: '',
        // Yes. Read PDF Aloud is free to use without an account and does not add a watermark to your file.
        a: '',
      },
      {
        // Are my files uploaded anywhere?
        q: '',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: '',
      },
      {
        // Is anything sent to a speech service?
        q: '',
        // PDF NOVA never uploads the document. Voices that run on your device read it locally. Some browsers also offer online voices (marked “online” in the list), which send each sentence to the browser’s speech provider; choose a voice without that mark to keep everything on the device.
        a: '',
      },
      {
        // Why is there no voice to choose?
        q: '',
        // Your browser or system has no text-to-speech voices installed. Add a voice in your system’s speech settings, or try another current browser, then reload the page.
        a: '',
      },
      {
        // Why does it say there is no text?
        q: '',
        // The PDF is probably a scan, which holds pictures of pages instead of text. Run OCR PDF first to recognise the text, then open the result here.
        a: '',
      },
      {
        // Where does it resume after a pause?
        q: '',
        // At the start of the sentence that was being read, because not every browser can pause in the middle of a sentence.
        a: '',
      },
    ],
  },
  'pdf-to-pdfa': {
    // PDF to PDF/A
    name: '',
    // Convert PDFs to PDF/A for long-term archiving.
    summary: '',
    // Convert to PDF/A
    cta: '',
    seo: {
      // PDF to PDF/A Converter — Archival PDFs
      title: '',
      // Convert a PDF to PDF/A-2b through the configured Gotenberg service. Verify the result against your archive or filing requirements before submitting it.
      description: '',
      // Convert PDF to PDF/A
      h1: '',
      // Create a PDF that targets the PDF/A-2b archival format using Gotenberg. This tool uses a fixed conformance level; check the output against the requirements of the archive or service receiving it.
      intro: '',
    },
    howTo: [
      // Upload your PDF.
      '',
      // Select Convert & Download to target PDF/A-2b.
      '',
      // Validate the downloaded PDF against your archival requirements.
      '',
    ],
    benefits: [
      {
        // PDF/A-2b target
        title: '',
        // The conversion service is configured for PDF/A-2b. PDF NOVA does not independently certify the output against the standard.
        body: '',
      },
      {
        // Secure cloud processing
        title: '',
        // This tool sends your file to a configured conversion service. PDF NOVA does not keep a document history; the selected provider has its own data-handling and retention terms.
        body: '',
      },
    ],
    faqs: [
      {
        // Is it safe to upload my document?
        q: '',
        // Your file is sent to the configured conversion provider to produce the result. PDF NOVA does not save uploads to a document database or application logs. Its local conversion service removes temporary files after each request; external providers have their own retention terms.
        a: '',
      },
      {
        // Can I choose another PDF/A level?
        q: '',
        // This tool currently targets PDF/A-2b only. Check the receiving archive or service for its required level; PDF/A-1b and PDF/A-3b are not selectable here.
        a: '',
      },
    ],
  },
  'ocr-pdf': {
    // OCR PDF
    name: '',
    // Recognise text in scanned PDFs and images — English, French, Arabic, Spanish, German, Italian.
    summary: '',
    // Recognise Text
    cta: '',
    seo: {
      // OCR PDF — Recognise Text in Scans & Images
      title: '',
      // Free OCR in your browser: recognise text in scanned PDFs and photos in English, French, Arabic, Spanish, German and Italian. Get a searchable PDF or plain text — no upload.
      description: '',
      // OCR PDF — Recognise Text in Scans
      h1: '',
      // Scanned documents are just pictures of text. OCR (optical character recognition) reads the words and adds an invisible text layer, so you can search, select and copy text — or export it as plain text. Recognition runs on your device.
      intro: '',
    },
    howTo: [
      // Open a scanned PDF, or photos/scans of pages (JPG, PNG, WebP).
      '',
      // Choose the document language(s) — up to three.
      '',
      // Run OCR, check the confidence per page, then download the searchable PDF or the text.
      '',
    ],
    benefits: [
      {
        // Searchable PDFs
        title: '',
        // Each page keeps its original look; an invisible text layer is added on top, so the PDF becomes searchable and copyable.
        body: '',
      },
      {
        // Six languages
        title: '',
        // English, French, Arabic, Spanish, German and Italian, including accents and right-to-left Arabic.
        body: '',
      },
      {
        // Files stay on your device
        title: '',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: '',
      },
    ],
    faqs: [
      {
        // Are my files uploaded anywhere?
        q: '',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: '',
      },
      {
        // How accurate is OCR?
        q: '',
        // Clean, upright scans at 300 DPI usually recognise very accurately. Low-resolution photos, handwriting, skewed or sideways pages and decorative fonts reduce accuracy — words with low confidence are highlighted so you can check them.
        a: '',
      },
      {
        // Why is the first run slower?
        q: '',
        // The recognition engine and the language model (1–3 MB per language) are downloaded once, then cached by your browser.
        a: '',
      },
    ],
  },
  'searchable-pdf': {
    // Make PDF Searchable
    name: '',
    // Add a hidden text layer to scanned PDFs so you can search, select and copy text.
    summary: '',
    // Make Searchable
    cta: '',
    seo: {
      // Make PDF Searchable — Add a Text Layer to Scans
      title: '',
      // Turn scanned PDFs into searchable PDFs. OCR adds an invisible text layer so you can find words, select and copy text. Free, private, runs in your browser.
      description: '',
      // Make a Scanned PDF Searchable
      h1: '',
      // Ctrl+F finds nothing in a scanned PDF because the pages are images. This tool recognises the text and adds it as an invisible layer exactly over the words, so search, selection and copy work while the pages look unchanged.
      intro: '',
    },
    howTo: [
      // Open the scanned PDF.
      '',
      // Pick the document language(s) and keep “Skip pages with text” to leave digital pages untouched.
      '',
      // Run OCR and download the searchable PDF.
      '',
    ],
    benefits: [
      {
        // Looks exactly the same
        title: '',
        // The original page content is kept; only an invisible text layer is added.
        body: '',
      },
      {
        // Skips digital pages
        title: '',
        // Pages that already contain real text are detected and left as they are.
        body: '',
      },
      {
        // Files stay on your device
        title: '',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: '',
      },
    ],
    faqs: [
      {
        // Are my files uploaded anywhere?
        q: '',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: '',
      },
      {
        // Will the file get much bigger?
        q: '',
        // Only slightly: the text layer is a few kilobytes per page. The page images are not re-encoded.
        a: '',
      },
    ],
  },
  'scan-to-pdf': {
    // Scan to PDF
    name: '',
    // Capture documents with your camera and save them as PDF.
    summary: '',
    // Scan Document
    cta: '',
    seo: {
      // Scan to PDF — Use Your Camera as a Scanner
      title: '',
      // Scan paper documents with your phone or laptop camera. Crop, rotate and enhance each page, then save a clean multi-page PDF.
      description: '',
      // Scan Documents to PDF
      h1: '',
      // Use your phone or webcam as a document scanner. Capture pages, crop their edges, boost contrast for readability and combine everything into one PDF.
      intro: '',
    },
    howTo: [
      // Allow camera access and capture each page.
      '',
      // Adjust the crop, rotation and enhancement for each page.
      '',
      // Save all pages as a single PDF.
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
        // Readable results
        title: '',
        // Contrast enhancement and grayscale controls improve the readability of your captured pages.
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
        // Are my files uploaded anywhere?
        q: '',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: '',
      },
      {
        // Do I need a scanner?
        q: '',
        // No. Any phone, tablet or laptop camera works. Good lighting and a dark background give the best results.
        a: '',
      },
    ],
  },
};

export default tools;
