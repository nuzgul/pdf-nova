/**
 * Pricing page, homepage pricing section and the plan display text. English is the source for every
 * locale. `{name}` placeholders are filled in by the code and must be kept as is. Prices and limits are
 * numbers from the plan config (src/lib/entitlements/plans.ts) and are never part of these strings,
 * except in the plan highlights, which a unit test keeps equal to the English plan config.
 * Paid subscriptions are NOT open yet: keep every "planned" / "not available yet" caveat.
 */
const pricing = {
  meta: {
    /** <title> (the site name is appended). */
    title: 'Pricing — Free PDF Tools & PDF NOVA Pro',
    description:
      'Use free PDF tools, OCR and PDF to Word without an account. Preview planned PDF NOVA Pro features and pricing. Paid subscriptions are not open yet.',
  },
  hero: {
    /** Pill above the heading. */
    badge: 'Free core tools • Pro preview',
    heading: 'Subscription & Plans',
    intro:
      'Use free browser tools, including OCR and PDF to Word. Pro and Enterprise are planned offers; subscriptions, batch processing and cloud storage are not available yet.',
  },
  /** Price block under each plan name. `{seats}` and `{price}` (already with the $ sign) are filled in. */
  price: {
    perSeatMonth: '/ seat / mo',
    perMonth: '/ month',
    freeForever: 'Free forever — no card needed',
    perSeatBilled: 'Billed annually (minimum {seats} seats)',
    billedAnnually: 'Billed annually at {price} / year',
  },
  /** Display text of the three plans (the plan config in plans.ts decides what each plan unlocks). */
  plans: {
    free: {
      name: 'Free Forever',
      /** Small uppercase label above the plan name. */
      eyebrow: 'Community Tier',
      tagline: 'Essential document tools for everyday reading and quick light edits.',
      highlights: [
        'Merge, split, organize, rotate, crop and compress PDFs',
        'Core tools run in your browser — files stay on your device',
        'PDF to JPG/PNG, images to PDF, PDF to text and PDF to Word',
        'OCR and searchable PDFs in your browser',
        'Page numbers, watermarks and metadata cleanup',
        'No account required',
      ],
      /** Small tag at the top right of the card. */
      badge: 'No sign-up',
      cta: 'Use free tools',
    },
    pro: {
      name: 'PDF NOVA Pro',
      eyebrow: 'Individual & Pro',
      tagline: 'Planned paid offer for AI, batch processing and cloud storage.',
      highlights: [
        'Everything in Free',
        'AI chat, summaries and study guides require a provider and access; translation is planned',
        '2 GB cloud conversions planned (current server upload cap: 100 MB)',
        'Batch processing planned (up to 100 files per job)',
        '50 GB cloud storage with 90-day history planned',
      ],
      badge: 'Planned',
      /** Ribbon on top of the Pro card (shown in capitals). */
      recommended: 'RECOMMENDED FOR POWER USERS',
      /** Only shown when billing is configured. {name} = the plan name. */
      upgrade: 'Upgrade to {name}',
      /** Disabled button while payments are off. */
      soon: 'Pro is launching soon',
      paymentsOff: "Payments aren't enabled yet — free tools work now.",
    },
    enterprise: {
      name: 'Enterprise',
      eyebrow: 'Teams & Legal',
      tagline: 'Planned team offer; administration and SSO are not available yet.',
      highlights: [
        'Everything in Pro',
        'Centralized team administration planned',
        'SSO / SAML integration planned',
        'Audit logging planned',
        'Priority support planned',
      ],
      badge: 'Teams',
      contactSales: 'Contact sales',
      soon: 'Enterprise coming soon',
    },
    /** First highlight of Pro and Enterprise, bold, followed by the rest. {item} = e.g. "Everything in Free". */
    plus: '{item}, plus:',
    /** Short badges used on the account page. */
    badges: { free: 'FREE', pro: 'PRO', enterprise: 'ENTERPRISE' },
  },
  /** Four small tiles under the plan cards. */
  highlights: [
    { title: 'Instant', body: 'Core tools run in your browser' },
    { title: 'No upload', body: 'Local tools never send files' },
    { title: 'Cited AI', body: 'Requires a configured provider and access' },
    { title: 'Cloud storage', body: 'Planned for Pro; not available yet' },
  ],
  matrix: {
    eyebrow: 'Compare plans',
    heading: 'Feature Comparison',
    intro: 'What each plan includes, in plain terms.',
    /** Table column headings. */
    columns: { feature: 'Feature', free: 'Free', pro: 'Pro', enterprise: 'Enterprise' },
    /** Accessible labels of the check mark and the dash. */
    included: 'Included',
    notIncluded: 'Not included',
    /** Table cell values. `{value}`, `{size}`, `{count}` are numbers/units filled in from the plan config. */
    cells: {
      unlimited: 'Unlimited',
      notAvailable: 'Not available',
      inBrowser: 'In your browser',
      planned: 'Planned',
      providerAccess: 'Provider + access required',
      notImplemented: 'Not implemented',
      /** {size} = number of MB. */
      mbPerFile: '{size} MB per file',
      /** {size} = number of GB. */
      gbPerFile: '{size} GB per file',
      /** {size} = number of GB. */
      gb: '{size} GB',
      /** {size} = number of TB. */
      tb: '{size} TB',
      /** {value} = a size such as "2 GB per file". */
      withPlanned: '{value} planned',
      filesPerJobPlanned: '{count} files per job planned',
      daysPlanned: '{count} days planned',
    },
    processing: {
      title: 'Processing',
      inBrowser: 'In-browser tools (merge, split, compress…)',
      cloudFile: 'Cloud file size (provider required; current cap 100 MB)',
      batch: 'Batch processing (not available yet)',
    },
    security: {
      title: 'Security & privacy',
      localCore: 'Local processing for core tools',
      password: 'Password protection',
      redaction: 'Permanent redaction',
      sso: 'SSO / SAML',
    },
    ai: {
      title: 'AI & OCR',
      askPdf: 'Ask PDF, summaries & study guides',
      translation: 'Translation',
      askMultiple: 'Ask across multiple PDFs',
      ocr: 'OCR & searchable PDFs',
      pdfToWord: 'PDF to Word',
    },
    storage: {
      title: 'Storage & signatures',
      cloudStorage: 'Cloud storage',
      simpleSignatures: 'Simple e-signatures',
      certificateSignatures: 'Certificate-based digital signatures',
      history: 'Version history',
    },
  },
  faqHeading: 'Frequently Asked Questions',
  faqIntro: 'Plans, privacy and how the tools work.',
  /** Also published as FAQPage structured data: keep each answer self-contained and truthful. */
  faqs: [
    {
      q: 'Can I use PDF NOVA without paying?',
      a: 'Yes. Core tools such as Merge, Split, Compress, Organize and PDF to JPG are free, need no account and add no watermark.',
    },
    {
      q: 'Does PDF NOVA store or inspect my documents?',
      a: 'Local processing does not upload your file. Cloud tools send files or extracted text to the configured provider to produce your result. PDF NOVA does not keep a document history; external providers have their own retention terms.',
    },
    {
      q: 'What does Pro add?',
      a: 'Pro is a planned paid offer. AI and some conversion tools have integrations that require a configured provider and access. Translation, batch processing, cloud storage and version history are not available yet. Browser OCR and PDF to Word are already free.',
    },
    {
      q: 'Can I subscribe to Pro now?',
      a: 'Paid subscriptions are not open yet. Prices and paid features shown here are a preview. Purchase, cancellation and refund terms will be provided when billing launches.',
    },
  ],
  cta: {
    heading: 'Not sure which plan you need?',
    body: 'Start with the free tools — no account required. See exactly how your files are handled before you decide.',
    privacy: 'How files are handled',
    tools: 'Browse free tools',
  },
  /** Pricing section of the homepage. */
  snapshot: {
    heading: 'Transparent, honest pricing',
    intro:
      'Everyday PDF tools, OCR and PDF to Word are free. Preview the planned Pro offer; paid subscriptions, batch processing and cloud storage are not open yet.',
    freePrice: '$0 / month',
    /** Struck-out feature in the Free card. */
    noAi: 'AI summaries and chat',
    useFree: 'Use Free Tools Now',
    /** Corner ribbon of the Pro card (shown in capitals). */
    plannedOffer: 'Planned Pro offer',
    /** After the Pro price, e.g. "$9 / month". */
    perMonth: '/ month',
    /** {name} = the plan name. */
    preview: 'Preview {name}',
    readyHeading: 'Ready to transform your document workflow?',
    readyBody: 'Private, fast PDF tools that work right in your browser — no installation and no sign-up.',
    /** {name} = PDF NOVA. */
    getStarted: 'Get Started with {name}',
  },
};

export default pricing;
