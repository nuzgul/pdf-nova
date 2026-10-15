import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** es: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/create.ts). Missing or '' keys fall back to English. */
const create: DeepPartial<WorkspaceMessages['create']> = {
  templates: {
    // Template library
    title: '',
    // blank
    blank: '',
    // letter
    letter: '',
    // resume
    resume: '',
    // report
    report: '',
    // invoice
    invoice: '',
    // Five local starting layouts. No account or cloud storage required.
    note: '',
  },
  preview: {
    // Document preview
    title: '',
    // Choose a template, enter your details and preview your PDF.
    empty: '',
    // Previous page
    previous: '',
    // Next page
    next: '',
    // Page {page} of {count}
    pageOf: '',
    // Created PDF page {page}
    thumbnail: '',
    // Settings changed. Update preview to see the new PDF.
    stale: '',
  },
  settings: {
    // Document settings
    title: '',
    // Document title
    documentTitle: '',
    // Subtitle / contact details
    subtitle: '',
    // Page size
    pageSize: '',
    // A4
    sizeA4: '',
    // US Letter
    sizeLetter: '',
    // Accent color
    accent: '',
    // Document content
    content: '',
    // Seller, recipient and payment details
    contentInvoice: '',
    // Start a line with # for a section heading. Long documents paginate automatically.
    contentHint: '',
    // Your letter
    defaultTitle: '',
    // document
    defaultName: '',
    // Update preview
    update: '',
    // Create & Download PDF
    create: '',
  },
  invoice: {
    // Invoice number
    number: '',
    // Currency code
    currency: '',
    // Item {n}
    item: '',
    // description {n}
    description: '',
    // quantity {n}
    quantity: '',
    // price {n}
    price: '',
    // Remove item {n}
    remove: '',
    // Add invoice item
    add: '',
  },
  steps: {
    // Creating your PDF…
    creating: '',
  },
};

export default create;
