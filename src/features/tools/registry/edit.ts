import type { ToolDefinition } from '../types';
import {
  ACCEPT_PDF,
  ACCEPT_PDF_OR_IMAGE,
  benefitLocal,
  benefitNoAccount,
  faqFree,
  faqLocalPrivacy,
} from './shared';

export const editTools: ToolDefinition[] = [
  {
    slug: 'pdf-editor',
    name: 'PDF Editor',
    icon: 'edit_document',
    category: 'edit',
    feature: 'edit.text',
    processing: 'local',
    status: 'live',
    workspace: 'editor',
    summary: 'Full workspace to annotate, add text, images, shapes and signatures.',
    cta: 'Open Editor',
    accept: ACCEPT_PDF_OR_IMAGE,
    stitchScreen: 'pdf_now_desktop_pdf_editor_workspace',
    seo: {
      title: 'Free Online PDF Editor — Edit PDF, Add Text & Sign',
      description:
        'Edit PDF files online for free: change text, move or replace images, clean up scans, add shapes and signatures. Runs in your browser, nothing to install.',
      h1: 'Online PDF Editor',
      intro:
        'Open a PDF in a desktop-class editing workspace. Add text boxes, images, shapes, highlights, comments, links and signatures, move and resize them, and move, replace or delete the pictures already on the page, even on scans. Then download the edited PDF — all on your device.',
    },
    howTo: [
      'Open a PDF in the editor.',
      'Choose a tool from the toolbar — text, highlight, draw, shape, image or signature — and click on the page.',
      'To change a picture already in the PDF, click it with Select & Move, then move, resize, replace or delete it. On a scanned page, the click takes the picture off the page first.',
      'Export the edited PDF when you are done.',
    ],
    benefits: [
      {
        icon: 'dashboard',
        title: 'Everything in one place',
        body: 'Text, images, shapes, highlights, comments, links, whiteout and signatures share one workspace with undo/redo.',
      },
      {
        icon: 'image',
        title: 'Works on scans and pictures',
        body: 'Click a picture already in the PDF to move, resize, replace or delete it. On a scanned page, Whiteout rebuilds the paper from the paper around the area instead of leaving a white box, and ruled lines that cross it are kept.',
      },
      benefitLocal,
      benefitNoAccount,
    ],
    faqs: [
      {
        q: 'Do I need to install software?',
        a: 'No. The editor runs in modern browsers on Windows, macOS, Linux, ChromeOS, iPad and Android tablets.',
      },
      {
        q: 'Can I edit the existing text in a PDF?',
        a: 'Yes. Click text to edit its whole paragraph. Your new text uses the PDF’s own font when it has every character, else a matching or the closest available font (the editor says which). When you save, the original text is removed from the page; where that is not safe (for example text inside a shared page object) it is covered instead and stays in the file underneath, and the editor tells you so.',
      },
      {
        q: 'Can I move or replace an image in a PDF?',
        a: 'Yes. With Select & Move, click one of the page’s own images, then move, resize, replace or delete it. A moved image is saved as the same image, not compressed again. On a scanned page, clicking a photo, logo or stamp takes it off the page so you can do the same.',
      },
      {
        q: 'Can I remove something from a scanned PDF?',
        a: 'Yes. Whiteout clears an area and rebuilds the paper from the paper around it, with no white box, and ruled lines that cross the area are kept. Changes on a scan are drawn over the scan and the original stays in the file underneath, so this is not a redaction: use Redact PDF to remove content for good. Text recognition can misread, so check what you change.',
      },
      {
        q: 'What if the PDF’s font lacks a letter I type?',
        a: 'A close look-alike font is used. In desktop Chrome and Edge you can let the editor use the same font from your computer instead: choose “Use this computer’s fonts” and allow the permission the browser asks for.',
      },
      faqFree('PDF Editor'),
    ],
    related: ['edit-pdf', 'annotate-pdf', 'sign-pdf', 'fill-pdf-form'],
  },
  {
    slug: 'edit-pdf',
    name: 'Edit PDF Text',
    icon: 'text_fields',
    category: 'edit',
    feature: 'edit.text',
    processing: 'local',
    status: 'live',
    workspace: 'editor',
    summary: 'Edit or move existing paragraphs, add new text, fix typos and update details.',
    cta: 'Launch Editor',
    accept: ACCEPT_PDF_OR_IMAGE,
    stitchScreen: 'pdf_now_edit_pdf_typography_studio',
    featured: 1,
    // Public on YouTube from 2026-11-13 18:00 Paris (MARKETING AGENT posts id 30): fill youtubeId and uploadDate then.
    video: {
      youtubeId: 'QGXWOyOu3Nk',
      title: 'How to Edit a PDF Online for Free (Change Text, Highlight, Sign)',
      description:
        'Step-by-step: edit the text of a PDF online for free with PDF NOVA. Change existing text, highlight, add a note, sign and download, right in your browser, with nothing to install.',
      uploadDate: '2026-11-13T00:58:08+00:00',
      duration: 'PT1M41S',
      poster: '/videos/edit-pdf-tutorial.webp',
    },
    seo: {
      title: 'Edit PDF Text Online — Change Words & Fonts',
      description:
        'Fix typos and update dates, names and prices in a PDF, scans included. Edit a whole paragraph, move it, add text, adjust font and colour. Runs in your browser.',
      h1: 'Edit PDF Text',
      intro:
        'Correct a typo, update a price or change a name. Click any text to edit its whole paragraph, or drag it somewhere else — the editor keeps the original size, colour and line breaks and uses the closest available font. Scanned pages work too: the editor reads them on your device.',
    },
    howTo: [
      'Open the PDF you need to change.',
      'With Edit Text selected, click text to edit its paragraph, or drag it to move it; adjust font, size and colour in the Inspector.',
      'On a scan, click a line of text to change it, or click a picture to take it off the page and move, replace or delete it.',
      'Save and download the updated PDF.',
    ],
    benefits: [
      {
        icon: 'text_fields',
        title: 'Edit whole paragraphs',
        body: 'Paragraphs are detected on the page; click one to edit it in place with its size, colour and line breaks, or drag it to move it.',
      },
      {
        icon: 'document_scanner',
        title: 'Works on scanned pages too',
        body: 'On a scan, click a line to change it, click a picture to move or replace it, or use Whiteout to clear an area: the paper is rebuilt from the paper around it, so there is no white box.',
      },
      benefitLocal,
      benefitNoAccount,
    ],
    faqs: [
      {
        q: 'Can every PDF be edited?',
        a: 'Most PDFs, yes. PDFs created from text (for example exported from Word) have paragraphs you can edit or move. On a scanned page, the editor reads the lines on your device (OCR): click a line to change it, and the new words are drawn to look like the scan while the words you leave alone keep their own pixels. The old words stay in the picture underneath, and OCR can misread, so check the line you change. Text converted to shapes (outlines) cannot be edited as text.',
      },
      {
        q: 'Is the old text removed?',
        a: 'Usually yes: when you save, the original text of a paragraph you replaced is removed from the page content, so it can no longer be selected, searched or extracted. Text the editor cannot rewrite safely (inside a shared page object, text that also clips the page, or fonts it cannot read) is covered in the page colour instead and stays in the file underneath — the editor says “Covered, original kept underneath” before you save. Use Redact PDF when content must be removed permanently from images too.',
      },
      {
        q: 'Can I edit text inside a scanned picture on a normal page?',
        a: 'Yes. On a page that has real text and a scanned picture, click the text inside the picture: the editor reads it on your device, and you then edit it like the text of a scan. It can misread, so check the line you change.',
      },
      {
        q: 'Can I move or remove a picture in a scanned PDF?',
        a: 'Yes. Click a photo, logo or stamp on a scanned page and it comes off the page, so you can move it, resize it, replace it with another picture or delete it. In a text-based PDF, click one of the page’s images with Select & Move for the same choices; a moved image is saved as the same image, not compressed again.',
      },
      {
        q: 'Is the original removed when I change a scan?',
        a: 'No. Changes on a scan are drawn over the scan, and the original stays in the file underneath, so this is not a redaction. Use Redact PDF when content must be removed for good.',
      },
    ],
    related: ['pdf-editor', 'ocr-pdf', 'pdf-to-word', 'annotate-pdf'],
  },
  {
    slug: 'annotate-pdf',
    name: 'Annotate PDF',
    icon: 'ink_highlighter',
    category: 'edit',
    feature: 'edit.text',
    processing: 'local',
    status: 'live',
    workspace: 'editor',
    summary: 'Highlight, comment, draw, add shapes, arrows and text on PDF pages.',
    cta: 'Annotate',
    accept: ACCEPT_PDF,
    stitchScreen: 'pdf_now_desktop_pdf_editor_workspace',
    seo: {
      title: 'Annotate PDF — Highlight, Comment & Draw',
      description:
        'Highlight text, add sticky-note comments, draw freehand, and add arrows, shapes and text to PDFs. Comments are standard PDF annotations that open in any reader.',
      h1: 'Annotate PDF Online',
      intro:
        'Review documents the way you would on paper: highlight key passages, leave comments, point things out with arrows and sketch notes in the margin.',
    },
    howTo: [
      'Open the PDF you want to review.',
      'Choose Highlight, Comment, Draw, Arrow or a shape, and mark up the page.',
      'Download the annotated PDF to share it.',
    ],
    benefits: [
      {
        icon: 'chat',
        title: 'Works in every reader',
        body: 'Comments are saved as standard PDF note annotations; highlights, drawings and shapes are drawn onto the page, so they look the same everywhere.',
      },
      benefitLocal,
      benefitNoAccount,
    ],
    faqs: [
      {
        q: 'Can other people see my comments?',
        a: 'Yes. Everything you add is saved in the downloaded PDF, so anyone who opens it sees your highlights, drawings and comments.',
      },
    ],
    related: ['pdf-editor', 'sign-pdf', 'compare-pdf', 'fill-pdf-form'],
  },
  {
    slug: 'fill-pdf-form',
    name: 'Fill PDF Form',
    icon: 'check_box',
    category: 'sign-forms',
    feature: 'forms.fill',
    processing: 'local',
    status: 'live',
    workspace: 'fill-form',
    summary: 'Complete fillable PDF forms: text fields, checkboxes and dropdowns.',
    cta: 'Fill Form',
    accept: ACCEPT_PDF,
    stitchScreen: 'pdf_now_form_builder_interactive_acroforms_studio',
    seo: {
      title: 'Fill PDF Forms Online — Free & Private',
      description:
        'Fill in PDF forms online: type into text fields, tick checkboxes and choose options, then save or flatten the completed form. No printing required.',
      h1: 'Fill PDF Forms Online',
      intro:
        'Complete application forms, tax forms and contracts without printing. Interactive fields are detected automatically; type your answers and download the completed PDF.',
    },
    howTo: [
      'Open a fillable PDF form.',
      'Fill in the detected text fields, checkboxes, radio buttons and dropdowns.',
      'Download the completed form — optionally flattened so it cannot be changed.',
    ],
    benefits: [
      benefitLocal,
      {
        icon: 'layers_clear',
        title: 'Optional flattening',
        body: 'Flatten the form to turn your answers into regular page content that recipients cannot edit.',
      },
      benefitNoAccount,
    ],
    faqs: [
      faqLocalPrivacy,
      {
        q: 'What if my PDF has no fillable fields?',
        a: 'Use Edit PDF to type text, add check marks and sign anywhere on the page.',
      },
      {
        q: 'Which forms are supported?',
        a: 'Standard interactive (AcroForm) PDF forms: text fields, checkboxes, radio buttons, dropdowns and lists. Dynamic XFA-only forms need Adobe Acrobat or Reader. Answers are written with a Latin font, so other scripts are not supported yet.',
      },
    ],
    related: ['sign-pdf', 'edit-pdf', 'protect-pdf', 'merge-pdf'],
  },
  {
    slug: 'add-page-numbers',
    name: 'Add Page Numbers',
    icon: 'format_list_numbered',
    category: 'edit',
    feature: 'stamp.basic',
    processing: 'local',
    status: 'live',
    workspace: 'page-numbers',
    summary: 'Number pages and add headers or footers with custom formats.',
    cta: 'Add Numbers',
    accept: ACCEPT_PDF,
    stitchScreen: 'pdf_now_page_numbers_header_footer_studio',
    seo: {
      title: 'Add Page Numbers to PDF — Headers & Footers',
      description:
        'Insert page numbers into a PDF with your choice of position, format and starting number. Add header or footer text such as a title or date. Free.',
      h1: 'Add Page Numbers to a PDF',
      intro:
        'Number pages for print, legal filings or reports. Choose where numbers appear, the format (1, Page 1, Page 1 of 10) and where numbering starts, and add optional header or footer text.',
    },
    howTo: [
      'Open the PDF you want to number.',
      'Choose the position, format, font size, margin and the page to start from.',
      'Select “Add page numbers” and download the result.',
    ],
    benefits: [
      benefitLocal,
      {
        icon: 'tune',
        title: 'Flexible formats',
        body: 'Use plain numbers, “Page X”, “Page X of Y” or your own pattern, and skip the cover page if you need to.',
      },
      benefitNoAccount,
    ],
    faqs: [
      faqFree('Add Page Numbers'),
      faqLocalPrivacy,
      {
        q: 'Can I start numbering from a page other than 1?',
        a: 'Yes. Choose the first page to number and the number to start counting from — useful when a document has a cover or table of contents.',
      },
    ],
    related: ['add-header-footer', 'watermark-pdf', 'merge-pdf', 'organize-pdf'],
  },
  {
    slug: 'add-header-footer',
    name: 'Add Header & Footer',
    icon: 'view_agenda',
    category: 'edit',
    feature: 'stamp.basic',
    processing: 'local',
    status: 'live',
    workspace: 'page-numbers',
    summary: 'Add headers and footers with text, page numbers, dates or a logo.',
    cta: 'Add Header & Footer',
    accept: ACCEPT_PDF,
    stitchScreen: 'pdf_now_page_numbers_header_footer_studio',
    seo: {
      title: 'Add Header and Footer to PDF — Free & Private',
      description:
        'Add headers and footers to a PDF: text, page numbers, title, date, file name or a logo in six positions. Skip the first page or pick a page range. Free.',
      h1: 'Add a Header and Footer to a PDF',
      intro:
        'Put a title, company name, confidentiality notice, date or logo at the top or bottom of every page. Choose left, centre or right, a different first page, and which pages get it.',
    },
    howTo: [
      'Open the PDF you want to add a header or footer to.',
      'Fill the header and footer zones with text, page numbers, the date or a logo, or start from a preset.',
      'Select “Apply header & footer” and download the result.',
    ],
    benefits: [
      benefitLocal,
      {
        icon: 'tune',
        title: 'Six zones, full control',
        body: 'Left, centre and right in the header and footer, each with its own text, font, size and colour, plus a different first page and page ranges.',
      },
      benefitNoAccount,
    ],
    faqs: [
      faqFree('Add Header & Footer'),
      faqLocalPrivacy,
      {
        q: 'Can I leave the cover page without a header?',
        a: 'Yes. Turn on a different first page and leave its zones empty, or choose a page range so only some pages get the header and footer.',
      },
    ],
    related: ['add-page-numbers', 'watermark-pdf', 'merge-pdf', 'organize-pdf'],
  },
];
