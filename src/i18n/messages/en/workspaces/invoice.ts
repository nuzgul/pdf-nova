/**
 * Invoice Generator workspace (src/features/invoice). The invoice designs, their names, the preview strings and
 * the words printed in the PDF come from the `create` namespace; the signature dialog from `editor.signature`.
 */
const invoice = {
  title: 'Invoice Generator',

  designs: {
    title: 'Invoice designs',
    /** {count} = number of designs. */
    note: '{count} designs: 5 Free and 7 Pro. Your invoice is created in your browser.',
  },

  /** The country chip: currency, tax name and rates are preset from the visitor's country. */
  country: {
    setFor: 'Set for {country}',
    change: 'change',
    label: 'Country',
    /** Shown while the country is unknown. */
    unknown: 'Choose your country to preset currency and tax.',
  },

  seller: {
    title: 'Your business',
    name: 'Business name',
    address: 'Address',
    email: 'Email',
    phone: 'Phone',
    taxId: 'Tax ID (VAT number, SIRET…)',
    remembered: 'Your business details are remembered in this browser only.',
  },
  client: {
    title: 'Bill to',
    name: 'Client name',
    address: 'Client address',
    taxId: 'Client tax ID',
  },
  details: {
    title: 'Invoice details',
    number: 'Invoice number',
    issueDate: 'Issue date',
    dueDate: 'Due date',
    currency: 'Currency',
  },
  items: {
    title: 'Items',
    /** {n} = item number. */
    item: 'Item {n}',
    description: 'Description',
    quantity: 'Quantity',
    price: 'Unit price',
    /** {tax} = the tax name of the country (VAT, TVA, GST…). */
    rate: '{tax} rate',
    custom: 'Custom…',
    customRate: 'Custom rate (%)',
    add: 'Add item',
    remove: 'Remove item {n}',
  },
  extras: {
    title: 'Discount, shipping and notes',
    discount: 'Discount (%)',
    shipping: 'Shipping',
    notes: 'Notes',
    payment: 'Payment details (bank, terms)',
    /** Switch: no tax is charged and the sentence below is printed. */
    exempt: 'VAT exempt / reverse charge',
    exemptText: 'VAT not applicable: tax exempt or reverse charge. The customer accounts for the tax.',
  },

  totals: {
    title: 'Totals',
    subtotal: 'Subtotal',
    /** {rate} = percent. */
    discount: 'Discount ({rate}%)',
    shipping: 'Shipping',
    /** {tax} = tax name, {rate} = percent. */
    taxRow: '{tax} {rate}%',
    total: 'Total',
  },

  signature: {
    title: 'Signature',
    add: 'Draw or add a signature',
    change: 'Change signature',
    remove: 'Remove signature',
    dialogTitle: 'Sign your invoice',
    alt: 'Your signature',
    fromAccount: 'Loaded from your account.',
    saveToAccount: 'Save to my account',
    saving: 'Saving…',
    saved: 'Saved to your account. It loads on any device you sign in on.',
    deleteSaved: 'Delete saved signature',
    deleted: 'Saved signature deleted.',
    notSaved: 'Not saved to your account. Your signature stays on this invoice.',
    tooLarge: 'This signature is too large to save (200 KB at most).',
    proNote:
      'Saving your signature to your account is part of the {plan} plan. You can still sign this invoice.',
    proRequired: 'Saving a signature to your account is part of the {plan} plan.',
  },
  stamp: {
    title: 'Stamp or seal',
    choose: 'Add a stamp',
    change: 'Change stamp',
    remove: 'Remove stamp',
    alt: 'Your stamp',
    size: 'Stamp size',
    hint: 'PNG or JPG, 2 MB at most. A PNG keeps its transparent background.',
    invalid: 'Choose a PNG or JPG picture of 2 MB or less.',
    proNote: 'The stamp is part of the {plan} plan: preview it for free, download it with {plan}.',
    proRequired: 'A stamp on the invoice is part of the {plan} plan. Remove it or upgrade to download.',
  },

  appearance: {
    title: 'Page and style',
    pageSize: 'Page size',
    sizeA4: 'A4',
    sizeLetter: 'US Letter',
    accent: 'Accent colour',
    logo: 'Logo',
    logoChoose: 'Add a logo',
    logoChange: 'Change logo',
    logoRemove: 'Remove logo',
    logoHint: 'PNG or JPG, 5 MB at most.',
    logoInvalid: 'Choose a PNG or JPG picture of 5 MB or less.',
  },

  pro: {
    designNote: 'Pro design: preview it for free; downloading it is part of the {plan} plan.',
    designRequired:
      'This design is part of the {plan} plan. You can keep previewing it, or choose a Free design.',
  },

  actions: {
    preview: 'Update preview',
    download: 'Download invoice',
    /** Clears the client, items and notes; keeps your business details and the number. */
    newInvoice: 'New invoice',
    /** {number} = the next invoice number. */
    nextNumber: 'The invoice number moves to {number} after you download.',
    fileName: 'invoice',
  },
};

export default invoice;
