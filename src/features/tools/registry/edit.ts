import type { ToolDefinition } from '../types';
import { ACCEPT_PDF, benefitLocal, benefitNoAccount, faqFree, faqLocalPrivacy } from './shared';

export const editTools: ToolDefinition[] = [
  {
    slug: 'pdf-editor',
    name: 'PDF Editor',
    icon: 'edit_document',
    category: 'edit',
    feature: 'edit.text',
    processing: 'local',
    status: 'planned',
    workspace: 'unavailable',
    summary: 'Full workspace to annotate, add text, images, shapes and signatures.',
    cta: 'Open Editor',
    accept: ACCEPT_PDF,
    stitchScreen: 'pdf_now_desktop_pdf_editor_workspace',
    seo: {
      title: 'Online PDF Editor — Annotate, Add Text & Sign',
      description:
        'A full PDF editor in your browser: add text, images, shapes and highlights, fill forms and sign. Page thumbnails, zoom and undo — no installation.',
      h1: 'Online PDF Editor',
      intro:
        'Open any PDF in a desktop-class editing workspace. Add text boxes, images, shapes and highlights, navigate with page thumbnails and export a flattened or editable PDF.',
    },
    howTo: [
      'Open a PDF in the editor.',
      'Choose a tool from the toolbar — text, highlight, draw, shape, image or signature — and click on the page.',
      'Export the edited PDF when you are done.',
    ],
    benefits: [
      {
        icon: 'dashboard',
        title: 'Everything in one place',
        body: 'Annotation, text, images, forms and signatures share one workspace, so you do not bounce between separate tools.',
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
        a: 'Use Edit PDF Text for changing existing paragraphs. The PDF Editor focuses on adding content on top of pages: text, highlights, shapes, images and signatures.',
      },
    ],
    related: ['edit-pdf', 'annotate-pdf', 'sign-pdf', 'fill-pdf-form'],
  },
  {
    slug: 'edit-pdf',
    name: 'Edit PDF Text',
    icon: 'text_fields',
    category: 'edit',
    feature: 'edit.text',
    processing: 'hybrid',
    backend: 'conversion',
    status: 'planned',
    workspace: 'unavailable',
    summary: 'Change existing text with matching fonts, size and position.',
    cta: 'Launch Editor',
    accept: ACCEPT_PDF,
    stitchScreen: 'pdf_now_edit_pdf_typography_studio',
    featured: 1,
    seo: {
      title: 'Edit PDF Text Online — Change Words & Fonts',
      description:
        'Edit the existing text in a PDF: fix typos, update dates and names, and adjust font size and position while matching the original typography.',
      h1: 'Edit PDF Text',
      intro:
        'Correct a typo, update a price or change a name directly in the PDF. The editor matches the original font where possible so your changes blend in with the rest of the page.',
    },
    howTo: [
      'Open the PDF you need to change.',
      'Click a line or paragraph of text to edit it; adjust font, size and colour from the typography panel.',
      'Save and download the updated PDF.',
    ],
    benefits: [
      {
        icon: 'font_download',
        title: 'Font matching',
        body: 'Edits reuse the embedded font when it contains the needed characters, and fall back to the closest available match.',
      },
      {
        icon: 'format_align_left',
        title: 'Paragraph-aware',
        body: 'Text is edited as lines and paragraphs rather than scattered characters, keeping spacing consistent.',
      },
      benefitNoAccount,
    ],
    faqs: [
      {
        q: 'Can every PDF be edited?',
        a: 'PDFs created from text (for example exported from Word) can be edited. Scanned PDFs contain images of text — run OCR first to make the text editable.',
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
    status: 'planned',
    workspace: 'unavailable',
    summary: 'Highlight, underline, comment and draw on PDF pages.',
    cta: 'Annotate',
    accept: ACCEPT_PDF,
    stitchScreen: 'pdf_now_desktop_pdf_editor_workspace',
    seo: {
      title: 'Annotate PDF — Highlight, Comment & Draw',
      description:
        'Highlight text, add comments and sticky notes, underline, strike through and draw freehand on PDFs. Annotations are standard and work in any PDF reader.',
      h1: 'Annotate PDF Online',
      intro:
        'Review documents the way you would on paper: highlight key passages, leave comments, strike through changes and sketch notes in the margin.',
    },
    howTo: [
      'Open the PDF you want to review.',
      'Choose highlight, comment, underline, strike-through or pen, and mark up the page.',
      'Download the annotated PDF to share it.',
    ],
    benefits: [
      {
        icon: 'chat',
        title: 'Standard annotations',
        body: 'Comments and highlights are saved as regular PDF annotations, so they appear in Acrobat, Preview and other readers.',
      },
      benefitLocal,
      benefitNoAccount,
    ],
    faqs: [
      {
        q: 'Can other people see my comments?',
        a: 'Yes. Annotations are stored in the PDF, so anyone who opens the downloaded file sees them in their PDF reader.',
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
    status: 'planned',
    workspace: 'unavailable',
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
        a: 'Use the Form Builder to add fields, or the PDF Editor to type text anywhere on the page.',
      },
    ],
    related: ['pdf-form-builder', 'sign-pdf', 'pdf-editor', 'protect-pdf'],
  },
  {
    slug: 'add-page-numbers',
    name: 'Add Page Numbers',
    icon: 'format_list_numbered',
    category: 'edit',
    feature: 'stamp.basic',
    processing: 'local',
    status: 'planned',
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
    related: ['watermark-pdf', 'merge-pdf', 'organize-pdf', 'resize-pdf'],
  },
];
