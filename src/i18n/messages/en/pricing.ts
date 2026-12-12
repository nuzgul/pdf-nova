/**
 * Pricing page, homepage pricing section and the plan display text. English is the source for every
 * locale. `{name}` placeholders are filled in by the code and must be kept as is. Prices and limits are
 * numbers from the plan config (src/lib/entitlements/plans.ts) and are never part of these strings,
 * except in the plan highlights, which a unit test keeps equal to the English plan config.
 * Only list what works today (owner rule): no "planned" features. The default text is for a site without
 * payments ("not open yet"); the `live` group replaces some of it only when live Stripe billing is configured.
 */
const pricing = {
  meta: {
    /** <title> (the site name is appended). */
    title: 'Pricing — Free PDF Tools & PDF NOVA Pro',
    description:
      'Use free PDF tools, OCR and PDF to Word without an account. Preview PDF NOVA Pro: AI tools with a monthly allowance. Paid subscriptions are not open yet.',
  },
  hero: {
    /** Pill above the heading. */
    badge: 'Free core tools • Pro preview',
    heading: 'Subscription & Plans',
    intro:
      'Use free browser tools, including OCR and PDF to Word. Pro adds AI tools with a monthly allowance; paid subscriptions are not open yet.',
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
        'Edit PDF text and images: 3 downloads a day',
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
      tagline: 'AI tools with a monthly allowance, larger server conversions and no ads.',
      highlights: [
        'Everything in Free',
        'Unlimited Edit PDF downloads (Free: 3 a day)',
        'AI chat, summaries, study guides and PDF translation',
        '2 million AI tokens a month (about 1,500 pages of text)',
        'Office-to-PDF conversions up to 100 MB per file (Free: 50 MB)',
        'No ads',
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
      tagline: 'For heavy AI use; team administration and SSO are not available yet.',
      highlights: ['Everything in Pro', '10 million AI tokens a month (about 7,500 pages of text)'],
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
    { title: 'Cited AI', body: 'Answers point to the page they come from' },
    { title: 'No ads', body: 'Pro and Enterprise accounts see no ads' },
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
    /** Table cell values. `{size}`, `{count}`, `{pages}` are numbers filled in from the plan config. */
    cells: {
      unlimited: 'Unlimited',
      inBrowser: 'In your browser',
      /** {size} = number of MB. */
      mbPerFile: '{size} MB per file',
      /** {count} = millions of AI tokens, {pages} = an approximate number of pages of text. */
      aiTokens: '{count} million tokens (about {pages} pages)',
    },
    processing: {
      title: 'Processing',
      inBrowser: 'In-browser tools (merge, split, compress…)',
      cloudFile: 'Server conversions (Office to PDF, PDF/A)',
    },
    security: {
      title: 'Security & privacy',
      localCore: 'Local processing for core tools',
      password: 'Password protection',
      redaction: 'Permanent redaction',
    },
    ai: {
      title: 'AI & OCR',
      /** AI tokens read and written per calendar month; renews on the 1st. */
      allowance: 'AI allowance per month',
      askPdf: 'Ask PDF, summaries & study guides',
      translation: 'Translation',
      askMultiple: 'Ask across multiple PDFs',
      ocr: 'OCR & searchable PDFs',
      pdfToWord: 'PDF to Word',
    },
    extras: {
      title: 'Signatures & ads',
      simpleSignatures: 'Simple e-signatures',
      noAds: 'No ads',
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
      a: 'Pro adds the AI tools — chat, summaries, study guides and translation — with a monthly AI allowance, larger server conversions and no ads. Browser OCR and PDF to Word are already free.',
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
      'Everyday PDF tools, OCR and PDF to Word are free. Preview the Pro offer: AI tools with a monthly allowance. Paid subscriptions are not open yet.',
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
   * Keep the caveats that stay true: team administration and SSO are not available.
   */
  live: {
    metaDescription:
      'Use free PDF tools, OCR and PDF to Word without an account. Upgrade to PDF NOVA Pro monthly, yearly, with a 7-day pass or one Lifetime payment, paid securely through Stripe.',
    heroBadge: 'Free core tools • Pro available',
    heroIntro:
      'Use free browser tools, including OCR and PDF to Word. Pro adds unlimited Edit PDF downloads and AI tools: monthly, yearly, for 7 days or for life.',
    proTagline:
      'Unlimited Edit PDF downloads, AI tools with a monthly allowance, larger server conversions and no ads.',
    /** Small tag at the top right of the Pro card. */
    proBadge: 'Available',
    enterpriseTagline: 'For heavy AI use; team administration and SSO are not available yet.',
    /** Buy button while the secure Stripe checkout page is being opened. */
    busy: 'Opening secure checkout…',
    /** Shown on the pricing page when the visitor comes back from Stripe without paying. */
    cancelled: 'Checkout cancelled — you were not charged.',
    /** Under the plan cards. */
    paymentNote: 'Secure payment by Stripe. Prices in US dollars; taxes may apply.',
    /** One-time purchase of every Pro feature. The price comes from the billing catalogue. */
    lifetime: {
      name: 'Pro Lifetime',
      body: 'Every Pro feature, forever, for one payment. No renewals. Includes the Pro AI allowance every month.',
      /** After the price, e.g. "$199 once". */
      once: 'once',
      buy: 'Buy Lifetime',
    },
    /** Pro billed once a year. {perMonth} = the price divided by 12, e.g. "$3.25". */
    annual: {
      name: 'Pro yearly',
      body: 'Every Pro feature for a year, billed once a year: about {perMonth} a month. Renews every year until you cancel.',
      per: '/ year',
      buy: 'Choose yearly',
    },
    /** One payment, Pro for 7 days, no renewal. */
    pass: {
      name: '7-day pass',
      body: 'Every Pro feature for 7 days, for one payment. Nothing renews: ideal for one job.',
      once: 'once',
      buy: 'Get the 7-day pass',
    },
    /** Replace the last two FAQ entries above. */
    faqPro: {
      q: 'What does Pro add?',
      a: 'Pro adds unlimited Edit PDF downloads (Free: 3 a day), the AI tools — chat, summaries, study guides and translation — with a monthly AI allowance that renews on the 1st of each month (see the table above), larger server conversions and no ads. Browser OCR and PDF to Word stay free.',
    },
    faqSubscribe: {
      q: 'How do I subscribe or cancel?',
      a: 'Choose Pro (monthly, yearly, a 7-day pass or Lifetime) or Enterprise on this page and pay on a secure Stripe checkout page. Monthly and yearly plans renew until you cancel; you can cancel, change your card and download invoices under Billing on your account page. The 7-day pass and Lifetime are one payment with no renewals.',
    },
    /** Homepage pricing section. */
    snapshotIntro:
      'Everyday PDF tools, OCR and PDF to Word are free. Pro adds unlimited Edit PDF downloads and AI tools: monthly, yearly, for 7 days or for life.',
    /** Corner ribbon of the Pro card (shown in capitals). */
    snapshotRibbon: 'Pro plan',
    /** {name} = the plan name. */
    snapshotCta: 'Get {name}',
  },
};

export default pricing;
