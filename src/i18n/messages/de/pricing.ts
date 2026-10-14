import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

/** de: translate every '' — the English is in the comment above it (translator notes in ../en/pricing.ts). Missing or '' keys fall back to English. */
const pricing: DeepPartial<Messages['pricing']> = {
  meta: {
    // Pricing — Free PDF Tools & PDF NOVA Pro
    title: '',
    // Use free PDF tools, OCR and PDF to Word without an account. Preview planned PDF NOVA Pro features and pricing. Paid subscriptions are not open yet.
    description: '',
  },
  hero: {
    // Free core tools • Pro preview
    badge: '',
    // Subscription & Plans
    heading: '',
    // Use free browser tools, including OCR and PDF to Word. Pro and Enterprise are planned offers; subscriptions, batch processing and cloud storage are not available yet.
    intro: '',
  },
  price: {
    // / seat / mo
    perSeatMonth: '',
    // / month
    perMonth: '',
    // Free forever — no card needed
    freeForever: '',
    // Billed annually (minimum {seats} seats)
    perSeatBilled: '',
    // Billed annually at {price} / year
    billedAnnually: '',
  },
  plans: {
    free: {
      // Free Forever
      name: '',
      // Community Tier
      eyebrow: '',
      // Essential document tools for everyday reading and quick light edits.
      tagline: '',
      highlights: [
        // Merge, split, organize, rotate, crop and compress PDFs
        '',
        // Core tools run in your browser — files stay on your device
        '',
        // PDF to JPG/PNG, images to PDF, PDF to text and PDF to Word
        '',
        // OCR and searchable PDFs in your browser
        '',
        // Page numbers, watermarks and metadata cleanup
        '',
        // No account required
        '',
      ],
      // No sign-up
      badge: '',
      // Use free tools
      cta: '',
    },
    pro: {
      // PDF NOVA Pro
      name: '',
      // Individual & Pro
      eyebrow: '',
      // Planned paid offer for AI, batch processing and cloud storage.
      tagline: '',
      highlights: [
        // Everything in Free
        '',
        // AI chat, summaries and study guides require a provider and access; translation is planned
        '',
        // 2 GB cloud conversions planned (current server upload cap: 100 MB)
        '',
        // Batch processing planned (up to 100 files per job)
        '',
        // 50 GB cloud storage with 90-day history planned
        '',
      ],
      // Planned
      badge: '',
      // RECOMMENDED FOR POWER USERS
      recommended: '',
      // Upgrade to {name}
      upgrade: '',
      // Pro is launching soon
      soon: '',
      // Payments aren't enabled yet — free tools work now.
      paymentsOff: '',
    },
    enterprise: {
      // Enterprise
      name: '',
      // Teams & Legal
      eyebrow: '',
      // Planned team offer; administration and SSO are not available yet.
      tagline: '',
      highlights: [
        // Everything in Pro
        '',
        // Centralized team administration planned
        '',
        // SSO / SAML integration planned
        '',
        // Audit logging planned
        '',
        // Priority support planned
        '',
      ],
      // Teams
      badge: '',
      // Contact sales
      contactSales: '',
      // Enterprise coming soon
      soon: '',
    },
    // {item}, plus:
    plus: '',
    badges: {
      // FREE
      free: '',
      // PRO
      pro: '',
      // ENTERPRISE
      enterprise: '',
    },
  },
  highlights: [
    {
      // Instant
      title: '',
      // Core tools run in your browser
      body: '',
    },
    {
      // No upload
      title: '',
      // Local tools never send files
      body: '',
    },
    {
      // Cited AI
      title: '',
      // Requires a configured provider and access
      body: '',
    },
    {
      // Cloud storage
      title: '',
      // Planned for Pro; not available yet
      body: '',
    },
  ],
  matrix: {
    // Compare plans
    eyebrow: '',
    // Feature Comparison
    heading: '',
    // What each plan includes, in plain terms.
    intro: '',
    columns: {
      // Feature
      feature: '',
      // Free
      free: '',
      // Pro
      pro: '',
      // Enterprise
      enterprise: '',
    },
    // Included
    included: '',
    // Not included
    notIncluded: '',
    cells: {
      // Unlimited
      unlimited: '',
      // Not available
      notAvailable: '',
      // In your browser
      inBrowser: '',
      // Planned
      planned: '',
      // Provider + access required
      providerAccess: '',
      // Not implemented
      notImplemented: '',
      // {size} MB per file
      mbPerFile: '',
      // {size} GB per file
      gbPerFile: '',
      // {size} GB
      gb: '',
      // {size} TB
      tb: '',
      // {value} planned
      withPlanned: '',
      // {count} files per job planned
      filesPerJobPlanned: '',
      // {count} days planned
      daysPlanned: '',
    },
    processing: {
      // Processing
      title: '',
      // In-browser tools (merge, split, compress…)
      inBrowser: '',
      // Cloud file size (provider required; current cap 100 MB)
      cloudFile: '',
      // Batch processing (not available yet)
      batch: '',
    },
    security: {
      // Security & privacy
      title: '',
      // Local processing for core tools
      localCore: '',
      // Password protection
      password: '',
      // Permanent redaction
      redaction: '',
      // SSO / SAML
      sso: '',
    },
    ai: {
      // AI & OCR
      title: '',
      // Ask PDF, summaries & study guides
      askPdf: '',
      // Translation
      translation: '',
      // Ask across multiple PDFs
      askMultiple: '',
      // OCR & searchable PDFs
      ocr: '',
      // PDF to Word
      pdfToWord: '',
    },
    storage: {
      // Storage & signatures
      title: '',
      // Cloud storage
      cloudStorage: '',
      // Simple e-signatures
      simpleSignatures: '',
      // Certificate-based digital signatures
      certificateSignatures: '',
      // Version history
      history: '',
    },
  },
  // Frequently Asked Questions
  faqHeading: '',
  // Plans, privacy and how the tools work.
  faqIntro: '',
  faqs: [
    {
      // Can I use PDF NOVA without paying?
      q: '',
      // Yes. Core tools such as Merge, Split, Compress, Organize and PDF to JPG are free, need no account and add no watermark.
      a: '',
    },
    {
      // Does PDF NOVA store or inspect my documents?
      q: '',
      // Local processing does not upload your file. Cloud tools send files or extracted text to the configured provider to produce your result. PDF NOVA does not keep a document history; external providers have their own retention terms.
      a: '',
    },
    {
      // What does Pro add?
      q: '',
      // Pro is a planned paid offer. AI and some conversion tools have integrations that require a configured provider and access. Translation, batch processing, cloud storage and version history are not available yet. Browser OCR and PDF to Word are already free.
      a: '',
    },
    {
      // Can I subscribe to Pro now?
      q: '',
      // Paid subscriptions are not open yet. Prices and paid features shown here are a preview. Purchase, cancellation and refund terms will be provided when billing launches.
      a: '',
    },
  ],
  cta: {
    // Not sure which plan you need?
    heading: '',
    // Start with the free tools — no account required. See exactly how your files are handled before you decide.
    body: '',
    // How files are handled
    privacy: '',
    // Browse free tools
    tools: '',
  },
  snapshot: {
    // Transparent, honest pricing
    heading: '',
    // Everyday PDF tools, OCR and PDF to Word are free. Preview the planned Pro offer; paid subscriptions, batch processing and cloud storage are not open yet.
    intro: '',
    // $0 / month
    freePrice: '',
    // AI summaries and chat
    noAi: '',
    // Use Free Tools Now
    useFree: '',
    // Planned Pro offer
    plannedOffer: '',
    // / month
    perMonth: '',
    // Preview {name}
    preview: '',
    // Ready to transform your document workflow?
    readyHeading: '',
    // Private, fast PDF tools that work right in your browser — no installation and no sign-up.
    readyBody: '',
    // Get Started with {name}
    getStarted: '',
  },
};

export default pricing;
