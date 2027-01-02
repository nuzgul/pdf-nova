import type { ToolDefinition } from '../types';
import {
  ACCEPT_EXCEL,
  ACCEPT_IMAGES,
  ACCEPT_OCR_IMAGES,
  ACCEPT_SCAN_PHOTOS,
  ACCEPT_PDF,
  ACCEPT_POWERPOINT,
  ACCEPT_WORD,
  benefitCloud,
  benefitLocal,
  benefitNoAccount,
  faqCloudPrivacy,
  faqFree,
  faqLocalPrivacy,
} from './shared';

export const convertTools: ToolDefinition[] = [
  {
    slug: 'pdf-to-word',
    name: 'PDF to Word',
    icon: 'description',
    category: 'convert',
    feature: 'convert.word-local',
    processing: 'local',
    status: 'live',
    workspace: 'pdf-to-word',
    summary: 'Convert PDFs into editable Word (DOCX) documents.',
    cta: 'Convert to DOCX',
    accept: ACCEPT_PDF,
    stitchScreen: 'pdf_now_convert_export_matrix_hub',
    featured: 3,
    seo: {
      title: 'PDF to Word Converter — Editable DOCX',
      description:
        'Convert PDF to an editable Word document in your browser. Paragraphs, headings, lists, bold and italic text and images become a DOCX you can edit.',
      h1: 'Convert PDF to Word',
      intro:
        'Turn a PDF back into an editable Word document. Text is rebuilt as real paragraphs, headings and lists, and embedded images are copied, so you can revise the content instead of retyping it.',
    },
    howTo: [
      'Open the PDF you want to convert.',
      'Choose the pages and whether to include images.',
      'Download the Word document and open it in Word, Google Docs or LibreOffice.',
    ],
    benefits: [
      {
        icon: 'edit_document',
        title: 'Editable text, not text boxes',
        body: 'Lines are joined into flowing paragraphs, with headings, bullet lists, bold and italic text rebuilt as Word formatting.',
      },
      benefitLocal,
      {
        icon: 'devices',
        title: 'Works with Word and Google Docs',
        body: 'The DOCX output opens in Microsoft Word, LibreOffice, Pages and Google Docs.',
      },
    ],
    faqs: [
      faqLocalPrivacy,
      {
        q: 'Will the Word file look exactly like the PDF?',
        a: 'The text, headings, lists, bold/italic styling and images are kept. Tables, text colours, multi-column layouts and exact positions are not reproduced by the in-browser converter; the text flows as normal Word paragraphs instead.',
      },
      {
        q: 'Can I convert a scanned PDF to Word?',
        a: 'Scanned PDFs contain pictures of text. Run OCR PDF first so the text is recognised, then convert the result to Word.',
      },
    ],
    related: ['word-to-pdf', 'ocr-pdf', 'pdf-to-text', 'edit-pdf'],
  },
  {
    slug: 'word-to-pdf',
    name: 'Word to PDF',
    icon: 'picture_as_pdf',
    category: 'convert',
    feature: 'convert.to-pdf',
    processing: 'cloud',
    backend: 'conversion',
    status: 'needs-backend',
    workspace: 'cloud-convert',
    summary: 'Convert DOC and DOCX files into PDFs that look the same everywhere.',
    cta: 'Create PDF',
    accept: ACCEPT_WORD,
    stitchScreen: 'pdf_now_office_to_pdf_conversion_pipeline',
    featured: 4,
    seo: {
      title: 'Word to PDF Converter — DOCX to PDF Online',
      description:
        'Convert Word documents (DOC, DOCX, ODT, RTF) to PDF with fonts, images and layout preserved. Share documents that look identical on every device.',
      h1: 'Convert Word to PDF',
      intro:
        'Turn Word documents into PDFs that look the same on every screen and printer. Text, images, tables and page layout are kept, and the fonts used are embedded in the PDF.',
    },
    howTo: [
      'Upload a DOC, DOCX, ODT or RTF file.',
      'Wait a moment while it is converted.',
      'Download your PDF.',
    ],
    benefits: [
      {
        icon: 'print',
        title: 'Print-ready output',
        body: 'Page size, margins and fonts are fixed in the PDF so the document prints the same everywhere.',
      },
      benefitCloud,
      benefitNoAccount,
    ],
    faqs: [
      faqFree('Word to PDF'),
      faqCloudPrivacy,
      {
        q: 'Which formats are supported?',
        a: 'DOC, DOCX, ODT and RTF files.',
      },
      {
        q: 'Why does a font look different?',
        a: 'If a document uses a font that is not available on the conversion server, a similar font with the same spacing is used instead. Embed fonts in Word (File › Options › Save) for an exact match.',
      },
    ],
    related: ['pdf-to-word', 'merge-pdf', 'compress-pdf', 'protect-pdf'],
  },
  {
    slug: 'pdf-to-jpg',
    name: 'PDF to JPG',
    icon: 'image',
    category: 'convert',
    feature: 'convert.image',
    processing: 'local',
    status: 'live',
    workspace: 'pdf-to-image',
    summary: 'Convert each PDF page into a high-resolution JPG image.',
    cta: 'Convert to JPG',
    accept: ACCEPT_PDF,
    stitchScreen: 'pdf_now_pdf_to_image_high_res_raster_studio',
    featured: 10,
    seo: {
      title: 'PDF to JPG — Convert PDF Pages to Images',
      description:
        'Convert PDF pages to JPG images at 72, 150 or 300 DPI. Pick pages, set quality and download single images or a ZIP. Runs in your browser, no upload.',
      h1: 'Convert PDF to JPG',
      intro:
        'Save PDF pages as JPG images for slides, social posts, websites or messaging apps. Choose the resolution and quality, convert selected pages or the whole document.',
    },
    howTo: [
      'Open the PDF you want to convert.',
      'Choose the resolution (DPI), JPG quality and which pages to convert.',
      'Download each image or all images as a ZIP file.',
    ],
    benefits: [
      benefitLocal,
      {
        icon: 'high_quality',
        title: 'Up to 300 DPI',
        body: 'Render crisp images suitable for print and presentations, or smaller 72–150 DPI images for the web.',
      },
      benefitNoAccount,
    ],
    faqs: [
      faqFree('PDF to JPG'),
      faqLocalPrivacy,
      {
        q: 'Which resolution should I choose?',
        a: '72–96 DPI is fine for screens and email, 150 DPI suits most documents, and 300 DPI is best for printing or zooming in on detail.',
      },
    ],
    related: ['pdf-to-png', 'image-to-pdf', 'compress-pdf', 'extract-pdf-pages'],
  },
  {
    slug: 'pdf-to-png',
    name: 'PDF to PNG',
    icon: 'photo_library',
    category: 'convert',
    feature: 'convert.image',
    processing: 'local',
    status: 'live',
    workspace: 'pdf-to-image',
    summary: 'Convert PDF pages into lossless PNG images.',
    cta: 'Convert to PNG',
    accept: ACCEPT_PDF,
    stitchScreen: 'pdf_now_pdf_to_image_high_res_raster_studio',
    seo: {
      title: 'PDF to PNG — Lossless Page Images Online',
      description:
        'Convert PDF pages to lossless PNG images with sharp text and line art. Choose DPI and pages, download a ZIP. Processing stays on your device.',
      h1: 'Convert PDF to PNG',
      intro:
        'PNG keeps text, diagrams and screenshots perfectly sharp with no compression artefacts. Convert whole documents or selected pages at the resolution you need.',
    },
    howTo: [
      'Open the PDF you want to convert.',
      'Choose the resolution and pages to export.',
      'Download the PNG images individually or as a ZIP.',
    ],
    benefits: [
      benefitLocal,
      {
        icon: 'text_fields',
        title: 'Crisp text and diagrams',
        body: 'Lossless PNG output avoids the blurry edges JPG can introduce around text and line art.',
      },
      benefitNoAccount,
    ],
    faqs: [
      faqFree('PDF to PNG'),
      faqLocalPrivacy,
      {
        q: 'PNG or JPG — which should I use?',
        a: 'Use PNG for text, charts and diagrams where sharpness matters. Use JPG for photo-heavy pages where a smaller file size matters more.',
      },
    ],
    related: ['pdf-to-jpg', 'image-to-pdf', 'pdf-to-text', 'split-pdf'],
  },
  {
    slug: 'image-to-pdf',
    name: 'Image to PDF',
    icon: 'collections',
    category: 'convert',
    feature: 'convert.image',
    processing: 'local',
    status: 'live',
    workspace: 'image-to-pdf',
    summary: 'Combine JPG, PNG and WebP images into a single PDF.',
    cta: 'Create PDF',
    accept: ACCEPT_IMAGES,
    multiple: true,
    seo: {
      title: 'Image to PDF — Convert JPG & PNG to PDF',
      description:
        'Convert JPG, PNG, WebP and other images into one PDF. Reorder images, choose page size, orientation and margins. Free, fast and private.',
      h1: 'Convert Images to PDF',
      intro:
        'Turn photos, screenshots and scanned pages into a single PDF. Arrange the images in order, pick a page size and margin, and download a document that is easy to share or print.',
    },
    howTo: [
      'Add your images (JPG, PNG, WebP, GIF or BMP).',
      'Drag them into order and choose page size, orientation and margins.',
      'Select “Create PDF” to download the document.',
    ],
    benefits: [
      benefitLocal,
      {
        icon: 'photo_size_select_large',
        title: 'Fit to any page size',
        body: 'Keep each image at its natural size or fit it onto A4 or US Letter pages with even margins.',
      },
      benefitNoAccount,
    ],
    faqs: [
      faqFree('Image to PDF'),
      faqLocalPrivacy,
      {
        q: 'Which image formats can I use?',
        a: 'JPG/JPEG, PNG, WebP, GIF (first frame) and BMP. JPG images are embedded without re-compression to preserve quality.',
      },
    ],
    related: ['pdf-to-jpg', 'merge-pdf', 'compress-pdf', 'scan-to-pdf'],
  },
  {
    slug: 'pdf-to-excel',
    name: 'PDF to Excel',
    icon: 'table_chart',
    category: 'convert',
    feature: 'convert.office-local',
    processing: 'local',
    status: 'live',
    workspace: 'pdf-to-excel',
    summary: 'Extract tables from PDFs into editable Excel spreadsheets.',
    cta: 'Convert to XLSX',
    accept: ACCEPT_PDF,
    stitchScreen: 'pdf_now_convert_export_matrix_hub',
    seo: {
      title: 'PDF to Excel Converter — Tables to XLSX',
      description:
        'Convert PDF tables into editable Excel spreadsheets in your browser. Rows and columns are detected and numbers become real cells you can sum and sort.',
      h1: 'Convert PDF to Excel',
      intro:
        'Stop retyping numbers from bank statements, invoices and reports. Tables are detected from how the text lines up and exported as rows and columns in an Excel workbook — on your device.',
    },
    howTo: [
      'Open the PDF containing tables.',
      'Choose one sheet per page or one sheet for everything, and which pages to convert.',
      'Check the preview and download the XLSX workbook.',
    ],
    benefits: [
      {
        icon: 'grid_on',
        title: 'Real cells, not images',
        body: 'Numbers land in separate cells as real numbers (1,250.00, (300) and 12% included), so formulas, sorting and filtering work straight away.',
      },
      benefitLocal,
    ],
    faqs: [
      faqLocalPrivacy,
      {
        q: 'Does it work with scanned statements?',
        a: 'Scanned PDFs need OCR first so the numbers can be read. Digitally created PDFs convert directly.',
      },
      {
        q: 'Will merged cells and borders be kept?',
        a: 'No. Columns are found from how the text lines up; cell borders, colours and merged cells are not copied. Text outside tables is kept in column A in reading order.',
      },
    ],
    related: ['excel-to-pdf', 'pdf-to-word', 'ocr-pdf', 'pdf-to-text'],
  },
  {
    slug: 'excel-to-pdf',
    name: 'Excel to PDF',
    icon: 'grid_on',
    category: 'convert',
    feature: 'convert.to-pdf',
    processing: 'cloud',
    backend: 'conversion',
    status: 'needs-backend',
    workspace: 'cloud-convert',
    summary: 'Convert spreadsheets into print-ready PDF pages.',
    cta: 'Create PDF',
    accept: ACCEPT_EXCEL,
    stitchScreen: 'pdf_now_office_to_pdf_conversion_pipeline',
    seo: {
      title: 'Excel to PDF Converter — XLSX to PDF',
      description:
        'Convert Excel workbooks (XLS, XLSX, ODS, CSV) to PDF with gridlines, formatting and page breaks intact. Share spreadsheets that anyone can open.',
      h1: 'Convert Excel to PDF',
      intro:
        'Share spreadsheets as PDFs that open anywhere and cannot be accidentally edited. Formatting, column widths and page breaks from your workbook are respected.',
    },
    howTo: ['Upload an XLS, XLSX, ODS or CSV file.', 'Wait for the conversion.', 'Download the PDF.'],
    benefits: [
      {
        icon: 'view_column',
        title: 'Respects print settings',
        body: 'Print areas, page orientation and scaling defined in the workbook are used for the PDF pages.',
      },
      benefitCloud,
    ],
    faqs: [faqFree('Excel to PDF'), faqCloudPrivacy],
    related: ['pdf-to-excel', 'word-to-pdf', 'merge-pdf', 'compress-pdf'],
  },
  {
    slug: 'pdf-to-powerpoint',
    name: 'PDF to PowerPoint',
    icon: 'slideshow',
    category: 'convert',
    feature: 'convert.office-local',
    processing: 'local',
    status: 'live',
    workspace: 'pdf-to-powerpoint',
    summary: 'Turn PDF pages into PowerPoint slides with editable text boxes.',
    cta: 'Convert to PPTX',
    accept: ACCEPT_PDF,
    stitchScreen: 'pdf_now_convert_export_matrix_hub',
    seo: {
      title: 'PDF to PowerPoint — Convert PDF to Editable PPTX',
      description:
        'Convert PDF pages into PowerPoint slides in your browser. Text comes back as editable text boxes in its original size, weight, colour and position.',
      h1: 'Convert PDF to PowerPoint',
      intro:
        'Got a deck only as a PDF? Turn every page into a slide with the text in real text boxes you can edit, while pictures and backgrounds stay exactly where they were. The conversion runs on your device.',
    },
    howTo: [
      'Open the PDF presentation.',
      'Choose editable text or an exact picture of each page, and which pages to convert.',
      'Download the PPTX and open it in PowerPoint, Keynote or Google Slides.',
    ],
    benefits: [
      {
        icon: 'edit_note',
        title: 'Editable slides',
        body: 'Text is lifted off the page and placed back in text boxes with the original size, weight and colour, so you can change wording without rebuilding slides.',
      },
      benefitLocal,
    ],
    faqs: [
      faqLocalPrivacy,
      {
        q: 'Are pictures, charts and shapes editable too?',
        a: 'No. Text becomes editable text boxes; pictures, shapes, charts and backgrounds stay together as one picture behind the text. Choose “Exact look” if you only need to present the pages.',
      },
      {
        q: 'Will the fonts match?',
        a: 'Fonts embedded in the PDF are replaced by the closest font installed with PowerPoint (for example Helvetica becomes Arial), so line widths can differ slightly from the original.',
      },
      {
        q: 'Does it work with scanned PDFs?',
        a: 'Scanned pages are kept as pictures. Run OCR PDF first if you need their text to be editable.',
      },
    ],
    related: ['powerpoint-to-pdf', 'pdf-to-word', 'pdf-to-jpg', 'compress-pdf'],
  },
  {
    slug: 'powerpoint-to-pdf',
    name: 'PowerPoint to PDF',
    icon: 'co_present',
    category: 'convert',
    feature: 'convert.to-pdf',
    processing: 'cloud',
    backend: 'conversion',
    status: 'needs-backend',
    workspace: 'cloud-convert',
    summary: 'Publish PPT and PPTX decks as crisp PDF slides.',
    cta: 'Create PDF',
    accept: ACCEPT_POWERPOINT,
    stitchScreen: 'pdf_now_office_to_pdf_conversion_pipeline',
    seo: {
      title: 'PowerPoint to PDF — Convert PPTX to PDF',
      description:
        'Convert PowerPoint presentations (PPT, PPTX, ODP) to PDF. Slides keep their fonts, images and layout — ideal for sharing handouts and board packs.',
      h1: 'Convert PowerPoint to PDF',
      intro:
        'Share presentations as PDFs that look the same on every device, even without PowerPoint installed. Each slide becomes one crisp PDF page.',
    },
    howTo: ['Upload a PPT, PPTX or ODP file.', 'Wait for the conversion.', 'Download the PDF.'],
    benefits: [
      {
        icon: 'slideshow',
        title: 'One slide per page',
        body: 'Each slide is converted to a page with vector text, so it stays sharp when zoomed or printed.',
      },
      benefitCloud,
    ],
    faqs: [faqFree('PowerPoint to PDF'), faqCloudPrivacy],
    related: ['pdf-to-powerpoint', 'word-to-pdf', 'merge-pdf', 'compress-pdf'],
  },
  {
    slug: 'html-to-pdf',
    name: 'HTML to PDF',
    icon: 'public',
    category: 'convert',
    feature: 'convert.to-pdf',
    processing: 'cloud',
    backend: 'conversion',
    status: 'needs-backend',
    workspace: 'cloud-convert',
    summary: 'Convert an uploaded HTML file into a PDF.',
    cta: 'Convert Page',
    accept: '.html,.htm,text/html',
    seo: {
      title: 'HTML to PDF — Convert an HTML File',
      description:
        'Upload an HTML file and convert it to PDF through the configured conversion service. Page size and margins use the provider defaults.',
      h1: 'Convert HTML to PDF',
      intro:
        'Convert a saved HTML file into a PDF for sharing or offline reading. Upload the file to the configured conversion service; URL capture and custom page settings are not available yet.',
    },
    howTo: [
      'Upload an HTML file.',
      'Select Convert & Download to use the provider defaults.',
      'Review the downloaded PDF.',
    ],
    benefits: [
      {
        icon: 'link',
        title: 'PDF from saved HTML',
        body: 'Convert a local HTML file without installing a desktop converter. External images, fonts and styles depend on what the conversion service can access.',
      },
      benefitCloud,
    ],
    faqs: [faqFree('HTML to PDF'), faqCloudPrivacy],
    related: ['word-to-pdf', 'pdf-to-text', 'compress-pdf', 'merge-pdf'],
  },
  {
    slug: 'pdf-to-text',
    name: 'PDF to Text',
    icon: 'markdown',
    category: 'convert',
    feature: 'convert.image',
    processing: 'local',
    status: 'live',
    workspace: 'pdf-to-text',
    summary: 'Extract the text from a PDF as plain text or Markdown.',
    cta: 'Extract Text',
    accept: ACCEPT_PDF,
    seo: {
      title: 'PDF to Text — Extract Text from PDF Online',
      description:
        'Extract all text from a PDF as plain text or Markdown, page by page. Copy it or download a .txt/.md file. Runs locally in your browser for privacy.',
      h1: 'Extract Text from PDF',
      intro:
        'Pull the text out of a PDF to reuse it in notes, emails, code or AI tools. Choose plain text or Markdown, keep page breaks if you need them, and copy or download the result.',
    },
    howTo: [
      'Open the PDF.',
      'Choose plain text or Markdown and whether to include page separators.',
      'Copy the extracted text or download it as a file.',
    ],
    benefits: [
      benefitLocal,
      {
        icon: 'content_copy',
        title: 'Copy-ready output',
        body: 'Text is joined into readable lines and paragraphs instead of the broken fragments you get from copy-and-paste.',
      },
      benefitNoAccount,
    ],
    faqs: [
      faqFree('PDF to Text'),
      faqLocalPrivacy,
      {
        q: 'Why is no text found in my PDF?',
        a: 'The PDF is probably a scan, which contains images rather than text. Use OCR PDF to recognise the text first.',
      },
    ],
    related: ['ocr-pdf', 'pdf-to-word', 'summarize-pdf', 'ask-pdf'],
  },
  {
    slug: 'extract-pdf-images',
    name: 'Extract Images from PDF',
    icon: 'image_search',
    category: 'convert',
    feature: 'convert.image',
    processing: 'local',
    status: 'live',
    workspace: 'extract-images',
    summary: 'Save the pictures stored inside a PDF as JPG or PNG files.',
    cta: 'Extract Images',
    accept: ACCEPT_PDF,
    seo: {
      title: 'Extract Images from PDF — JPG and PNG',
      description:
        'Extract the pictures stored in a PDF in your browser. JPEGs are saved exactly as embedded, other images as PNG with transparency. Download singly or as a ZIP.',
      h1: 'Extract Images from a PDF',
      intro:
        'Get the photos, logos and scans out of a PDF at their original size. Every picture is listed once with a preview, its size and the pages it appears on; pick the ones you want and download them individually or as a ZIP.',
    },
    howTo: [
      'Open the PDF and choose which pages to read.',
      'Select “Extract images” and look through the previews. Hide tiny icons with the size filter.',
      'Tick the pictures you want and download them one by one or as a ZIP file.',
    ],
    benefits: [
      benefitLocal,
      {
        icon: 'high_quality',
        title: 'JPEGs are not re-encoded',
        body: 'A JPEG picture is saved byte for byte as it is stored in the PDF, so there is no second round of compression. Other pictures are written losslessly as PNG, with their transparency.',
      },
      benefitNoAccount,
    ],
    faqs: [
      faqFree('Extract Images from PDF'),
      faqLocalPrivacy,
      {
        q: 'Which pictures can be extracted?',
        a: 'The images stored in the file: photos, logos, scans and masked pictures, including those drawn inside page templates. Vector graphics, charts drawn as lines and text are not pictures and are not listed; pictures embedded directly in a page’s content stream (inline images) are not extracted.',
      },
      {
        q: 'Why is a picture a PNG and not a JPG?',
        a: 'Only pictures that the PDF stores as ordinary RGB or grey JPEG data can be copied unchanged. CMYK, indexed-colour, black-and-white, JPEG 2000 and masked or transparent pictures are decoded first and saved as PNG. CMYK colours are converted to RGB, so they can differ slightly from the printed colours.',
      },
      {
        q: 'Why does a scanned PDF give one big picture per page?',
        a: 'A scan stores each page as a single picture of the whole page. Extracting it returns that page image; use OCR PDF if you want the text.',
      },
      {
        q: 'Are there limits?',
        a: 'Pictures that have to be decoded are skipped above 80 megapixels, and decoding stops once the output reaches about 600 MB so the browser does not run out of memory — extract the remaining pages with a custom page range. JPEGs that are copied unchanged have no size limit. Password-protected PDFs must be unlocked first.',
      },
    ],
    related: ['pdf-to-jpg', 'pdf-to-png', 'image-to-pdf', 'compress-pdf'],
  },
  {
    slug: 'pdf-to-csv',
    name: 'PDF to CSV',
    icon: 'csv',
    category: 'convert',
    feature: 'convert.office-local',
    processing: 'local',
    status: 'live',
    workspace: 'pdf-to-csv',
    summary: 'Turn tables, statements and receipts in a PDF into CSV files.',
    cta: 'Convert to CSV',
    accept: ACCEPT_PDF,
    seo: {
      title: 'PDF to CSV — Extract Tables and Receipts',
      description:
        'Convert tables, bank statements and receipts in a PDF to CSV in your browser. One file per table or page, comma or semicolon, Excel-ready. Nothing is uploaded.',
      h1: 'Convert PDF Tables to CSV',
      intro:
        'Pull tables, statements and receipts out of a PDF as CSV for Excel, Google Sheets or an accounting tool. Tables are detected from how the text lines up, shown in a preview, and exported one file per table or per page.',
    },
    howTo: [
      'Open the PDF. The tables on every page are detected on your device.',
      'Check the preview, choose one CSV per table or per page, and set the delimiter and number format.',
      'Download the selected tables as a single CSV or as a ZIP.',
    ],
    benefits: [
      benefitLocal,
      {
        icon: 'grid_on',
        title: 'Excel-ready files',
        body: 'Fields are quoted correctly, UTF-8 comes with an optional byte order mark so accents survive in Excel, and you can choose comma or semicolon delimiters and a decimal point or comma.',
      },
      benefitNoAccount,
    ],
    faqs: [
      faqFree('PDF to CSV'),
      faqLocalPrivacy,
      {
        q: 'How are tables found?',
        a: 'Columns are detected from how the text lines up on the page, using the same method as PDF to Excel. Lines with two or more aligned columns form a table; a large vertical gap starts a new one. Borders, colours and merged cells are not used, so check the preview.',
      },
      {
        q: 'Does it work with scanned receipts and photos?',
        a: 'Not directly: a scan contains an image, not text. Run OCR PDF first to add a text layer, then open the result here.',
      },
      {
        q: 'What happens to numbers?',
        a: 'By default numbers such as 1,250.00, (84.20) or $1,200 are written as plain numbers (1250, -84.2, 1200) so a spreadsheet can add them up; turn this off to keep the text as printed. Cells that begin with = + - or @ and are not numbers get a leading apostrophe so a spreadsheet does not run them as formulas.',
      },
    ],
    related: ['pdf-to-excel', 'ocr-pdf', 'pdf-to-text', 'excel-to-pdf'],
  },
  {
    slug: 'read-pdf-aloud',
    name: 'Read PDF Aloud',
    icon: 'record_voice_over',
    category: 'convert',
    feature: 'convert.image',
    processing: 'local',
    status: 'live',
    workspace: 'read-aloud',
    summary: 'Listen to a PDF read aloud, sentence by sentence, with your browser’s voices.',
    cta: 'Read Aloud',
    accept: ACCEPT_PDF,
    seo: {
      title: 'Read PDF Aloud — Text to Speech for PDFs',
      description:
        'Listen to a PDF with your browser’s built-in voices. Pick a language and voice, set the speed, skip by sentence or page and follow the highlight. No upload.',
      h1: 'Read a PDF Aloud',
      intro:
        'Have a document read to you while you do something else. The text is taken from the PDF in reading order and spoken one sentence at a time with the voices on your device; the sentence being read is highlighted, and you can pause, skip, change the speed and jump to any page.',
    },
    howTo: [
      'Open the PDF. Its text is extracted on your device.',
      'Choose a language, a voice and a speed.',
      'Press Play. Use the skip buttons or select a sentence to jump around; the current sentence is highlighted.',
    ],
    benefits: [
      benefitLocal,
      {
        icon: 'record_voice_over',
        title: 'Your own voices',
        body: 'Speech comes from the voices installed in your browser or operating system, in every language they offer, with adjustable speed. PDF NOVA has no speech service.',
      },
      benefitNoAccount,
    ],
    faqs: [
      faqFree('Read PDF Aloud'),
      faqLocalPrivacy,
      {
        q: 'Is anything sent to a speech service?',
        a: 'PDF NOVA never uploads the document. Voices that run on your device read it locally. Some browsers also offer online voices (marked “online” in the list), which send each sentence to the browser’s speech provider; choose a voice without that mark to keep everything on the device.',
      },
      {
        q: 'Why is there no voice to choose?',
        a: 'Your browser or system has no text-to-speech voices installed. Add a voice in your system’s speech settings, or try another current browser, then reload the page.',
      },
      {
        q: 'Why does it say there is no text?',
        a: 'The PDF is probably a scan, which holds pictures of pages instead of text. Run OCR PDF first to recognise the text, then open the result here.',
      },
      {
        q: 'Where does it resume after a pause?',
        a: 'At the start of the sentence that was being read, because not every browser can pause in the middle of a sentence.',
      },
    ],
    related: ['pdf-to-text', 'ocr-pdf', 'translate-pdf', 'summarize-pdf'],
  },
  {
    slug: 'pdf-to-pdfa',
    name: 'PDF to PDF/A',
    icon: 'inventory_2',
    category: 'convert',
    feature: 'convert.pdfa',
    processing: 'cloud',
    backend: 'conversion',
    status: 'needs-backend',
    workspace: 'cloud-convert',
    summary: 'Convert PDFs to PDF/A for long-term archiving.',
    cta: 'Convert to PDF/A',
    accept: ACCEPT_PDF,
    seo: {
      title: 'PDF to PDF/A Converter — Archival PDFs',
      description:
        'Convert a PDF to PDF/A-2b through the configured Gotenberg service. Verify the result against your archive or filing requirements before submitting it.',
      h1: 'Convert PDF to PDF/A',
      intro:
        'Create a PDF that targets the PDF/A-2b archival format using Gotenberg. This tool uses a fixed conformance level; check the output against the requirements of the archive or service receiving it.',
    },
    howTo: [
      'Upload your PDF.',
      'Select Convert & Download to target PDF/A-2b.',
      'Validate the downloaded PDF against your archival requirements.',
    ],
    benefits: [
      {
        icon: 'verified',
        title: 'PDF/A-2b target',
        body: 'The conversion service is configured for PDF/A-2b. PDF NOVA does not independently certify the output against the standard.',
      },
      benefitCloud,
    ],
    faqs: [
      faqCloudPrivacy,
      {
        q: 'Can I choose another PDF/A level?',
        a: 'This tool currently targets PDF/A-2b only. Check the receiving archive or service for its required level; PDF/A-1b and PDF/A-3b are not selectable here.',
      },
    ],
    related: ['compress-pdf', 'protect-pdf', 'word-to-pdf', 'repair-pdf'],
  },
  {
    slug: 'ocr-pdf',
    name: 'OCR PDF',
    icon: 'find_in_page',
    category: 'convert',
    feature: 'ocr.local',
    processing: 'local',
    status: 'live',
    workspace: 'ocr',
    summary: 'Recognise text in scanned PDFs and images — English, French, Arabic, Spanish, German, Italian.',
    cta: 'Recognise Text',
    accept: `${ACCEPT_PDF},${ACCEPT_OCR_IMAGES}`,
    multiple: true,
    stitchScreen: 'pdf_now_ocr_text_extraction_studio',
    featured: 9,
    seo: {
      title: 'OCR PDF — Recognise Text in Scans & Images',
      description:
        'Free OCR in your browser: recognise text in scans and photos in English, French, Arabic, Spanish, German and Italian. Get a searchable PDF or text — no upload.',
      h1: 'OCR PDF — Recognise Text in Scans',
      intro:
        'Scanned documents are just pictures of text. OCR (optical character recognition) reads the words and adds an invisible text layer, so you can search, select and copy text — or export it as plain text. Recognition runs on your device.',
    },
    howTo: [
      'Open a scanned PDF, or photos/scans of pages (JPG, PNG, WebP).',
      'Choose the document language(s) — up to three.',
      'Run OCR, check the confidence per page, then download the searchable PDF or the text.',
    ],
    benefits: [
      {
        icon: 'search',
        title: 'Searchable PDFs',
        body: 'Each page keeps its original look; an invisible text layer is added on top, so the PDF becomes searchable and copyable.',
      },
      {
        icon: 'translate',
        title: 'Six languages',
        body: 'English, French, Arabic, Spanish, German and Italian, including accents and right-to-left Arabic.',
      },
      benefitLocal,
    ],
    faqs: [
      faqLocalPrivacy,
      {
        q: 'How accurate is OCR?',
        a: 'Clean, upright scans at 300 DPI usually recognise very accurately. Low-resolution photos, handwriting, skewed or sideways pages and decorative fonts reduce accuracy — words with low confidence are highlighted so you can check them.',
      },
      {
        q: 'Why is the first run slower?',
        a: 'The recognition engine and the language model (1–3 MB per language) are downloaded once, then cached by your browser.',
      },
    ],
    related: ['searchable-pdf', 'pdf-to-text', 'pdf-to-word', 'summarize-pdf'],
  },
  {
    slug: 'searchable-pdf',
    name: 'Make PDF Searchable',
    icon: 'manage_search',
    category: 'convert',
    feature: 'ocr.local',
    processing: 'local',
    status: 'live',
    workspace: 'ocr',
    summary: 'Add a hidden text layer to scanned PDFs so you can search, select and copy text.',
    cta: 'Make Searchable',
    accept: `${ACCEPT_PDF},${ACCEPT_OCR_IMAGES}`,
    multiple: true,
    stitchScreen: 'pdf_now_ocr_text_extraction_studio',
    seo: {
      title: 'Make PDF Searchable — Add a Text Layer to Scans',
      description:
        'Turn scanned PDFs into searchable PDFs. OCR adds an invisible text layer so you can find words, select and copy text. Free, private, runs in your browser.',
      h1: 'Make a Scanned PDF Searchable',
      intro:
        'Ctrl+F finds nothing in a scanned PDF because the pages are images. This tool recognises the text and adds it as an invisible layer exactly over the words, so search, selection and copy work while the pages look unchanged.',
    },
    howTo: [
      'Open the scanned PDF.',
      'Pick the document language(s) and keep “Skip pages with text” to leave digital pages untouched.',
      'Run OCR and download the searchable PDF.',
    ],
    benefits: [
      {
        icon: 'find_in_page',
        title: 'Looks exactly the same',
        body: 'The original page content is kept; only an invisible text layer is added.',
      },
      {
        icon: 'bolt',
        title: 'Skips digital pages',
        body: 'Pages that already contain real text are detected and left as they are.',
      },
      benefitLocal,
    ],
    faqs: [
      faqLocalPrivacy,
      {
        q: 'Will the file get much bigger?',
        a: 'Only slightly: the text layer is a few kilobytes per page. The page images are not re-encoded.',
      },
    ],
    related: ['ocr-pdf', 'pdf-to-text', 'compress-pdf', 'summarize-pdf'],
  },
  {
    slug: 'scan-to-pdf',
    name: 'Scan to PDF',
    icon: 'document_scanner',
    category: 'convert',
    feature: 'convert.image',
    processing: 'local',
    status: 'live',
    workspace: 'scan',
    summary: 'Turn photos of documents into straight, clean, scanner-quality PDFs.',
    cta: 'Scan Document',
    accept: ACCEPT_SCAN_PHOTOS,
    multiple: true,
    stitchScreen: 'pdf_now_high_speed_scanner_capture_review_studio',
    featured: 2,
    seo: {
      title: 'Scan to PDF Online — Turn Photos into Scanned PDFs',
      description:
        'Free online document scanner. Upload a photo or use your camera: the page is found, straightened, cleaned of shadows and saved as a PDF. Nothing is uploaded.',
      h1: 'Scan Photos to PDF — Online Document Scanner',
      intro:
        'Upload a photo of a document or take one with your camera. PDF NOVA finds the page, even on a dark desk or patterned cloth, removes the desk around it, corrects the perspective, evens out shadows and yellow light, and saves a clean PDF — in your browser, without installing an app.',
    },
    howTo: [
      'Upload one or more photos of your pages, or take them with your camera.',
      'Check the automatic crop — drag a corner if needed, especially when the tool asks you to — read any note about the photo, and pick a filter.',
      'Download one PDF with all pages, searchable if you turn on text recognition.',
    ],
    benefits: [
      benefitLocal,
      {
        icon: 'crop',
        title: 'Finds and flattens the page',
        body: 'The four corners are detected, the background is cropped away and the perspective is corrected, so a page photographed at an angle comes out rectangular.',
      },
      {
        icon: 'auto_fix_high',
        title: 'Clean, readable scans',
        body: 'Shadows, uneven light and yellow tint are evened out. Filters for colour, grayscale, black and white and receipts keep signatures and stamps.',
      },
      {
        icon: 'fact_check',
        title: 'Tells you when a photo falls short',
        body: 'If a reflection, a black shadow or blur has made part of the page unreadable in the photo, the scanner says so instead of inventing the text, and asks you to check the corners when it is not sure of the page outline.',
      },
      benefitNoAccount,
    ],
    faqs: [
      faqLocalPrivacy,
      {
        q: 'Do I need a scanner or an app?',
        a: 'No. A phone, tablet or laptop with a browser is enough: upload a photo or use the camera. Nothing is installed.',
      },
      {
        q: 'How is this different from Image to PDF?',
        a: 'Image to PDF places pictures on pages as they are. Scan to PDF processes a photo of a document: it finds the page, crops away the surroundings, corrects the perspective and cleans the paper, so the result looks scanned.',
      },
      {
        q: 'What if the page is not detected correctly?',
        a: 'When the edges are hard to see — white paper on a white table, or a page partly outside the photo — the tool asks you to check the corners. Drag them into place with the magnifier; you can always go back to the automatic result.',
      },
      {
        q: 'Can it remove every shadow?',
        a: 'Soft and deep shadows, uneven lighting and colour casts are evened out. A reflection that burnt out part of the page, a black shadow or an out-of-focus photo can lose text in the photo itself: the scanner tells you instead of inventing it, so retake the photo in even light.',
      },
      {
        q: 'Does it work on a dark desk, patterned cloth or a folded sheet?',
        a: 'Yes. The page is found on dark desks and on patterned cloth, and a folded sheet works. A curled page is flattened with straight edges.',
      },
      {
        q: 'What if my photo has glare?',
        a: 'If a reflection burnt out part of the page, the scanner tells you that the photo itself has lost that text, instead of inventing it. Retake the photo from a slightly different angle or in even light.',
      },
      {
        q: 'Why did my cream paper turn white?',
        a: 'In Auto, cream or tinted paper turns white. Choose Enhanced colour to keep the paper colour.',
      },
      {
        q: 'Can I make the PDF searchable?',
        a: 'Yes. Turn on Searchable PDF and choose the language. Text recognition runs on your device and adds an invisible text layer in English, French, Spanish, German, Italian or Arabic. Recognition is not perfect, especially for handwriting.',
      },
      {
        q: 'Which photos work best?',
        a: 'The whole page in the frame, on a surface darker than the paper, in even light, with the camera roughly above the page. JPG, PNG and WebP are accepted; HEIC opens in browsers that can decode it, such as Safari.',
      },
    ],
    related: ['image-to-pdf', 'ocr-pdf', 'compress-pdf', 'merge-pdf'],
  },
];
