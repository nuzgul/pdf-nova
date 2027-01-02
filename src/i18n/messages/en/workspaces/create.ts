/**
 * Create PDF workspace (src/features/create). The font picker (Font Library) is the editor's: its strings are in
 * the `editor` namespace (`fonts`). The ready-made sample text of each template is not here (it is loaded on
 * demand): src/features/create/samples/<lang>.ts.
 */
const create = {
  /** Left column: the template gallery. */
  templates: {
    title: 'Template library',
    /** Accessible name of the row of template types. */
    types: 'Template type',
    kinds: {
      blank: 'Blank',
      letter: 'Letter',
      resume: 'Resume',
      report: 'Report',
      invoice: 'Invoice',
    },
    /** The only card of the Blank type. */
    blankCard: 'Blank page',
    blankNote: 'One empty page in the size you choose, ready to fill in another tool.',
    /** Badge on Pro templates (shown in capitals). */
    pro: 'Pro',
    /** Badge on Free templates, read by screen readers only. */
    free: 'Free',
    /** {count} = number of designs in the gallery (48 in Create PDF, 36 in the Resume, Invoice & Report Maker). */
    note: '{count} designs: 5 Free and 7 Pro for each type, each with sample text ready to edit. Everything is created in your browser.',
    /** Template names (design and purpose). */
    names: {
      'letter-classic': 'Classic Cover Letter',
      'letter-business': 'Business Letter',
      'letter-minimal': 'Minimal Thank-You Note',
      'letter-complaint': 'Complaint Letter',
      'letter-resignation': 'Resignation Letter',
      'letter-executive': 'Executive Proposal Letter',
      'letter-recommendation': 'Monogram Recommendation',
      'letter-sidebar': 'Sidebar Cover Letter',
      'letter-notice': 'Lease Renewal Notice',
      'letter-pitch': 'Creative Pitch Letter',
      'letter-legal': 'Formal Termination Notice',
      'letter-gratitude': 'Elegant Client Thank-You',
      'resume-classic': 'Classic Finance Resume',
      'resume-modern': 'Modern Developer Resume',
      'resume-graduate': 'Graduate Two-Column Resume',
      'resume-sales': 'Sales Manager Resume',
      'resume-nurse': 'Registered Nurse Resume',
      'resume-executive': 'Executive Sidebar Resume',
      'resume-designer': 'Designer Resume with Photo',
      'resume-tech': 'Tech Lead Resume',
      'resume-elegant': 'Elegant Marketing Resume',
      'resume-bold': 'Bold Project Manager Resume',
      'resume-teacher': 'Teacher Resume',
      'resume-architect': 'Minimal Architect Resume',
      'resume-ats': 'ATS-Safe Resume',
      'report-business': 'Business Report',
      'report-status': 'Project Status Report',
      'report-minutes': 'Meeting Minutes',
      'report-research': 'Research Paper',
      'report-kpi': 'Monthly KPI Report',
      'report-annual': 'Annual Report with Cover',
      'report-proposal': 'Business Proposal',
      'report-quarterly': 'Quarterly Business Review',
      'report-whitepaper': 'White Paper',
      'report-marketing': 'Marketing Plan',
      'report-casestudy': 'Case Study',
      'report-board': 'Board Executive Summary',
      'invoice-freelance': 'Freelance Design Invoice',
      'invoice-consulting': 'Hourly Consulting Invoice',
      'invoice-product': 'Product Sales Invoice',
      'invoice-services': 'Home Services Invoice',
      'invoice-classic': 'Classic Accounting Invoice',
      'invoice-agency': 'Agency Retainer Invoice',
      'invoice-quote': 'Construction Quote',
      'invoice-photo': 'Photography Studio Invoice',
      'invoice-it': 'IT Services Invoice',
      'invoice-legal': 'Legal & Advisory Invoice',
      'invoice-wholesale': 'Wholesale Order Invoice',
      'invoice-interior': 'Interior Design Invoice',
    },
  },

  /** Shown for a Pro template when the visitor's plan does not include Pro templates. {plan} is the plan name. */
  pro: {
    note: 'Pro template: preview it for free; downloading it is part of the {plan} plan.',
    required:
      'This template is part of the {plan} plan. You can keep previewing it, or choose a Free template.',
  },

  /** Centre column. */
  preview: {
    title: 'Document preview',
    empty: 'Choose a template, enter your details and preview your PDF.',
    previous: 'Previous page',
    next: 'Next page',
    /** {page} is the page shown, {count} the number of pages. */
    pageOf: 'Page {page} of {count}',
    /** Accessible name of the page picture. {page} is a page number. */
    thumbnail: 'Created PDF page {page}',
    stale: 'Settings changed. Update preview to see the new PDF.',
  },

  /** Right column. */
  settings: {
    title: 'Document settings',
    /** Labels of the two first fields, by template type. */
    fields: {
      blank: { title: 'Document title', subtitle: 'Subtitle', subtitleHint: '' },
      letter: {
        title: 'Your name',
        subtitle: 'Your contact details',
        subtitleHint: 'Separate items with |, for example: email | phone | city.',
      },
      resume: {
        title: 'Full name',
        subtitle: 'Headline and contact details',
        subtitleHint: 'The first item is your headline. Separate items with |.',
      },
      report: {
        title: 'Document title',
        subtitle: 'Subtitle and details',
        subtitleHint:
          'The first item is the subtitle, then details such as author and date. Separate items with |.',
      },
      invoice: {
        title: 'Business name',
        subtitle: 'Business details',
        subtitleHint: 'Address, email, phone, tax number… separated by |.',
      },
    },
    pageSize: 'Page size',
    sizeA4: 'A4',
    sizeLetter: 'US Letter',
    accent: 'Accent color',
    /** Label of the text area (letters, resumes, reports). */
    content: 'Document content',
    /** Puts the template's sample text back in the fields. */
    useSample: 'Use sample text',
    /** Formatting help under the text area: [example as typed, what it makes]. Keep the symbols (#, ##, |, -, [ ], >, !, ---) as they are. */
    syntax: {
      title: 'Formatting help',
      heading: ['# Experience', 'Section heading'],
      entry: ['## Job title | 2022 – 2026', 'Entry with a date on the right'],
      bullet: ['- Text', 'Bullet point'],
      numbered: ['1. Text', 'Numbered item'],
      meter: ['- Skill [80%]', 'Skill meter'],
      callout: ['> Text', 'Highlighted box'],
      table: ['| Item | Price |', 'Table row (the first row is the header)'],
      stat: ['! 42% | Growth', 'Key figure'],
      columns: ['---', 'Two-column designs: lines above it go to the side column'],
      paragraphs: 'Leave an empty line between paragraphs. Long documents continue on new pages.',
    },
    /** Picture of logo and photo designs. */
    image: {
      choose: 'Choose picture',
      change: 'Change picture',
      logo: 'Logo',
      photo: 'Photo',
      hint: 'PNG or JPG, up to 5 MB.',
      remove: 'Remove picture',
      invalid: 'Use a PNG or JPG picture of at most 5 MB.',
    },
    /** Title of the first page of a new document. */
    defaultTitle: 'Your letter',
    /** File name of the downloaded PDF (without .pdf). */
    defaultName: 'document',
    update: 'Update preview',
    create: 'Create & Download PDF',
  },

  /** Invoice template. */
  invoice: {
    number: 'Invoice number',
    currency: 'Currency code',
    issueDate: 'Issue date',
    dueDate: 'Due date',
    /** Quote designs: the date the quote expires. */
    validUntil: 'Valid until',
    taxRate: 'Tax rate (%)',
    discount: 'Discount (%)',
    billTo: 'Bill to (client details)',
    notes: 'Notes and payment details',
    /** Legend of an item. {n} is its position, starting at 1. */
    item: 'Item {n}',
    /** Labels of an item's fields. {n} is the item's position. Lower case, as in the fields' accessible names. */
    description: 'description {n}',
    quantity: 'quantity {n}',
    price: 'price {n}',
    remove: 'Remove item {n}',
    add: 'Add invoice item',
  },

  /**
   * Text written into the PDF itself. {rate} is a percentage, {n} a page number and {count} the number of pages.
   * The PDF fonts are Latin only: keep these in a Latin alphabet (Arabic keeps the English text).
   */
  pdf: {
    invoice: 'Invoice',
    quote: 'Quote',
    number: 'No.',
    issueDate: 'Issue date',
    dueDate: 'Due date',
    validUntil: 'Valid until',
    billTo: 'Bill to',
    description: 'Description',
    quantity: 'Qty',
    unitPrice: 'Unit price',
    amount: 'Amount',
    subtotal: 'Subtotal',
    discount: 'Discount ({rate}%)',
    tax: 'Tax ({rate}%)',
    total: 'Total',
    totalDue: 'Total due',
    notes: 'Notes',
    acceptance: 'Accepted by (name and signature)',
    date: 'Date',
    vat: 'VAT',
    shipping: 'Shipping',
    taxId: 'Tax ID',
    payment: 'Payment details',
    page: 'Page {n} of {count}',
  },

  /** Progress. */
  steps: {
    creating: 'Creating your PDF…',
  },
};

export default create;
