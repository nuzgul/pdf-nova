/**
 * Pricing page, homepage pricing section and the plan display text. English is the source for every
 * locale. `{name}` placeholders are filled in by the code and must be kept as is. Prices and limits are
 * numbers from the plan config (src/lib/entitlements/plans.ts) and are never part of these strings,
 * except in the plan highlights, which a unit test keeps equal to the English plan config.
 * The default text is for a site without payments: keep every "planned" / "not available yet" caveat. The `live`
 * group replaces some of it only when Stripe billing is configured on the server.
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
  /** Price block under each plan name (the price itself comes from the plan config). */
  price: {
    perMonth: '/ month',
    freeForever: 'Free forever — no card needed',
    billedMonthly: 'Billed monthly, cancel anytime',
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
        'AI chat, summaries, study guides and PDF translation',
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
  /**
   * Used instead of the matching text above ONLY when Stripe billing is configured on the server (buying works).
   * Keep the caveats that stay true: batch processing, cloud storage, team administration and SSO are planned.
   */
  live: {
    metaDescription:
      'Use free PDF tools, OCR and PDF to Word without an account. Upgrade to PDF NOVA Pro monthly or with a one-time Lifetime purchase, paid securely through Stripe.',
    heroBadge: 'Free core tools • Pro available',
    heroIntro:
      'Use free browser tools, including OCR and PDF to Word. Pro and Enterprise are available now; batch processing, cloud storage and team administration are still planned.',
    proTagline: 'Paid plan for AI tools; batch processing and cloud storage are planned.',
    /** Small tag at the top right of the Pro card. */
    proBadge: 'Available',
    enterpriseTagline: 'Business plan; team administration, SSO and audit logging are not available yet.',
    /** Buy button while the secure Stripe checkout page is being opened. */
    busy: 'Opening secure checkout…',
    /** Shown on the pricing page when the visitor comes back from Stripe without paying. */
    cancelled: 'Checkout cancelled — you were not charged.',
    /** Under the plan cards. */
    paymentNote: 'Secure payment by Stripe. Prices in US dollars; taxes may apply.',
    /** One-time purchase of every Pro feature. The price comes from the billing catalogue. */
    lifetime: {
      name: 'Pro Lifetime',
      body: 'Every Pro feature, forever, for one payment. No renewals.',
      /** After the price, e.g. "$199 once". */
      once: 'once',
      buy: 'Buy Lifetime',
    },
    /** Replace the last two FAQ entries above. */
    faqPro: {
      q: 'What does Pro add?',
      a: 'Pro unlocks the paid tools, such as AI chat, summaries and some conversion tools; they need a configured provider. Translation, batch processing, cloud storage and version history are not available yet. Browser OCR and PDF to Word stay free.',
    },
    faqSubscribe: {
      q: 'How do I subscribe or cancel?',
      a: 'Choose Pro (monthly or Lifetime) or Enterprise on this page and pay on a secure Stripe checkout page. Monthly plans renew every month until you cancel; you can cancel, change your card and download invoices under Billing on your account page. Lifetime is one payment with no renewals.',
    },
    /** Homepage pricing section. */
    snapshotIntro:
      'Everyday PDF tools, OCR and PDF to Word are free. Pro adds AI tools for a small monthly price or one Lifetime payment; batch processing and cloud storage are still planned.',
    /** Corner ribbon of the Pro card (shown in capitals). */
    snapshotRibbon: 'Pro plan',
    /** {name} = the plan name. */
    snapshotCta: 'Get {name}',
  },
};

export default pricing;
