/**
 * Create PDF workspace (src/features/create). The font picker (Font Library) is the editor's: its strings are in
 * the `editor` namespace (`fonts`). Text written into the PDF itself (the invoice headings and "Total") is not
 * in this file yet.
 */
const create = {
  /** Left column. The template names are lower case: the button label is capitalised by the page style. */
  templates: {
    title: 'Template library',
    blank: 'blank',
    letter: 'letter',
    resume: 'resume',
    report: 'report',
    invoice: 'invoice',
    note: 'Five local starting layouts. No account or cloud storage required.',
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
    documentTitle: 'Document title',
    subtitle: 'Subtitle / contact details',
    pageSize: 'Page size',
    sizeA4: 'A4',
    sizeLetter: 'US Letter',
    accent: 'Accent color',
    /** Label of the text area for every template except invoice (also its accessible name for all). */
    content: 'Document content',
    /** Visible label of the text area for the invoice template. */
    contentInvoice: 'Seller, recipient and payment details',
    /** Under the text area. "#" is typed literally. */
    contentHint: 'Start a line with # for a section heading. Long documents paginate automatically.',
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
    /** Legend of an item. {n} is its position, starting at 1. */
    item: 'Item {n}',
    /** Labels of an item's fields. {n} is the item's position. Lower case, as in the fields' accessible names. */
    description: 'description {n}',
    quantity: 'quantity {n}',
    price: 'price {n}',
    remove: 'Remove item {n}',
    add: 'Add invoice item',
  },

  /** Progress. */
  steps: {
    creating: 'Creating your PDF…',
  },
};

export default create;
