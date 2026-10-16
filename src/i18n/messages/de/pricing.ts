import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

/** de: translate every '' — the English is in the comment above it (translator notes in ../en/pricing.ts). Missing or '' keys fall back to English. */
const pricing: DeepPartial<Messages['pricing']> = {
  meta: {
    // Pricing — Free PDF Tools & PDF NOVA Pro
    title: 'Preise – Kostenlose PDF-Tools & PDF NOVA Pro',
    // Use free PDF tools, OCR and PDF to Word without an account. Preview planned PDF NOVA Pro features and pricing. Paid subscriptions are not open yet.
    description:
      'Kostenlose PDF-Tools, OCR und PDF in Word ohne Konto. Vorschau auf geplante Funktionen und Preise von PDF NOVA Pro. Bezahlte Abos sind noch nicht verfügbar.',
  },
  hero: {
    // Free core tools • Pro preview
    badge: 'Kostenlose Kernwerkzeuge • Pro-Vorschau',
    // Subscription & Plans
    heading: 'Abonnement & Tarife',
    // Use free browser tools, including OCR and PDF to Word. Pro and Enterprise are planned offers; subscriptions, batch processing and cloud storage are not available yet.
    intro:
      'Nutzen Sie kostenlose Browser-Werkzeuge, darunter OCR und PDF in Word. Pro und Enterprise sind geplante Angebote; Abonnements, Stapelverarbeitung und Cloud-Speicher sind noch nicht verfügbar.',
  },
  price: {
    // / month
    perMonth: '/ Monat',
    // Free forever — no card needed
    freeForever: 'Dauerhaft kostenlos – keine Karte nötig',
    billedMonthly: 'Monatliche Abrechnung, jederzeit kündbar',
  },
  plans: {
    free: {
      // Free Forever
      name: 'Dauerhaft kostenlos',
      // Community Tier
      eyebrow: 'Community-Stufe',
      // Essential document tools for everyday reading and quick light edits.
      tagline: 'Grundlegende Dokumentwerkzeuge für das tägliche Lesen und schnelle, leichte Änderungen.',
      highlights: [
        // Merge, split, organize, rotate, crop and compress PDFs
        'PDFs zusammenfügen, teilen, organisieren, drehen, zuschneiden und komprimieren',
        // Core tools run in your browser — files stay on your device
        'Kernwerkzeuge laufen in Ihrem Browser – Dateien bleiben auf Ihrem Gerät',
        // PDF to JPG/PNG, images to PDF, PDF to text and PDF to Word
        'PDF in JPG/PNG, Bilder in PDF, PDF in Text und PDF in Word',
        // OCR and searchable PDFs in your browser
        'OCR und durchsuchbare PDFs in Ihrem Browser',
        // Page numbers, watermarks and metadata cleanup
        'Seitenzahlen, Wasserzeichen und Bereinigung von Metadaten',
        // No account required
        'Kein Konto erforderlich',
      ],
      // No sign-up
      badge: 'Ohne Anmeldung',
      // Use free tools
      cta: 'Kostenlose Werkzeuge nutzen',
    },
    pro: {
      // PDF NOVA Pro
      name: 'PDF NOVA Pro',
      // Individual & Pro
      eyebrow: 'Privat & Pro',
      // Planned paid offer for AI, batch processing and cloud storage.
      tagline: 'Geplantes kostenpflichtiges Angebot für KI, Stapelverarbeitung und Cloud-Speicher.',
      highlights: [
        // Everything in Free
        'Alles aus Kostenlos',
        // AI chat, summaries, study guides and PDF translation
        'KI-Chat, Zusammenfassungen, Lernhilfen und PDF-Übersetzung',
        // 2 GB cloud conversions planned (current server upload cap: 100 MB)
        '2 GB Cloud-Konvertierungen geplant (aktuelles Server-Upload-Limit: 100 MB)',
        // Batch processing planned (up to 100 files per job)
        'Stapelverarbeitung geplant (bis zu 100 Dateien pro Auftrag)',
        // 50 GB cloud storage with 90-day history planned
        '50 GB Cloud-Speicher mit 90 Tagen Verlauf geplant',
      ],
      // Planned
      badge: 'Geplant',
      // RECOMMENDED FOR POWER USERS
      recommended: 'EMPFOHLEN FÜR POWER-NUTZER',
      // Upgrade to {name}
      upgrade: 'Auf {name} upgraden',
      // Pro is launching soon
      soon: 'Pro startet bald',
      // Payments aren't enabled yet — free tools work now.
      paymentsOff:
        'Zahlungen sind noch nicht aktiviert – die kostenlosen Werkzeuge funktionieren schon jetzt.',
    },
    enterprise: {
      // Enterprise
      name: 'Enterprise',
      // Teams & Legal
      eyebrow: 'Teams & Recht',
      // Planned team offer; administration and SSO are not available yet.
      tagline: 'Geplantes Team-Angebot; Administration und SSO sind noch nicht verfügbar.',
      highlights: [
        // Everything in Pro
        'Alles aus Pro',
        // Centralized team administration planned
        'Zentrale Teamverwaltung geplant',
        // SSO / SAML integration planned
        'SSO-/SAML-Integration geplant',
        // Audit logging planned
        'Audit-Protokollierung geplant',
        // Priority support planned
        'Vorrangiger Support geplant',
      ],
      // Teams
      badge: 'Teams',
      // Contact sales
      contactSales: 'Vertrieb kontaktieren',
      // Enterprise coming soon
      soon: 'Enterprise kommt bald',
    },
    // {item}, plus:
    plus: '{item}, plus:',
    badges: {
      // FREE
      free: 'KOSTENLOS',
      // PRO
      pro: 'PRO',
      // ENTERPRISE
      enterprise: 'ENTERPRISE',
    },
  },
  highlights: [
    {
      // Instant
      title: 'Sofort',
      // Core tools run in your browser
      body: 'Kernwerkzeuge laufen in Ihrem Browser',
    },
    {
      // No upload
      title: 'Kein Upload',
      // Local tools never send files
      body: 'Lokale Werkzeuge senden nie Dateien',
    },
    {
      // Cited AI
      title: 'KI mit Quellenangaben',
      // Requires a configured provider and access
      body: 'Erfordert einen konfigurierten Anbieter und Zugang',
    },
    {
      // Cloud storage
      title: 'Cloud-Speicher',
      // Planned for Pro; not available yet
      body: 'Für Pro geplant; noch nicht verfügbar',
    },
  ],
  matrix: {
    // Compare plans
    eyebrow: 'Tarife vergleichen',
    // Feature Comparison
    heading: 'Funktionsvergleich',
    // What each plan includes, in plain terms.
    intro: 'Was jeder Tarif enthält – einfach erklärt.',
    columns: {
      // Feature
      feature: 'Funktion',
      // Free
      free: 'Kostenlos',
      // Pro
      pro: 'Pro',
      // Enterprise
      enterprise: 'Enterprise',
    },
    // Included
    included: 'Enthalten',
    // Not included
    notIncluded: 'Nicht enthalten',
    cells: {
      // Unlimited
      unlimited: 'Unbegrenzt',
      // Not available
      notAvailable: 'Nicht verfügbar',
      // In your browser
      inBrowser: 'In Ihrem Browser',
      // Planned
      planned: 'Geplant',
      // Provider + access required
      providerAccess: 'Anbieter + Zugang erforderlich',
      // Not implemented
      notImplemented: 'Nicht umgesetzt',
      // {size} MB per file
      mbPerFile: '{size} MB pro Datei',
      // {size} GB per file
      gbPerFile: '{size} GB pro Datei',
      // {size} GB
      gb: '{size} GB',
      // {size} TB
      tb: '{size} TB',
      // {value} planned
      withPlanned: '{value} geplant',
      // {count} files per job planned
      filesPerJobPlanned: '{count} Dateien pro Auftrag geplant',
      // {count} days planned
      daysPlanned: '{count} Tage geplant',
    },
    processing: {
      // Processing
      title: 'Verarbeitung',
      // In-browser tools (merge, split, compress…)
      inBrowser: 'Werkzeuge im Browser (Zusammenfügen, Teilen, Komprimieren…)',
      // Cloud file size (provider required; current cap 100 MB)
      cloudFile: 'Größe von Cloud-Dateien (Anbieter erforderlich; aktuelles Limit 100 MB)',
      // Batch processing (not available yet)
      batch: 'Stapelverarbeitung (noch nicht verfügbar)',
    },
    security: {
      // Security & privacy
      title: 'Sicherheit & Datenschutz',
      // Local processing for core tools
      localCore: 'Lokale Verarbeitung für Kernwerkzeuge',
      // Password protection
      password: 'Passwortschutz',
      // Permanent redaction
      redaction: 'Dauerhaftes Schwärzen',
      // SSO / SAML
      sso: 'SSO / SAML',
    },
    ai: {
      // AI & OCR
      title: 'KI & OCR',
      // Ask PDF, summaries & study guides
      askPdf: 'PDF befragen, Zusammenfassungen & Lernhilfen',
      // Translation
      translation: 'Übersetzung',
      // Ask across multiple PDFs
      askMultiple: 'Mehrere PDFs gemeinsam befragen',
      // OCR & searchable PDFs
      ocr: 'OCR & durchsuchbare PDFs',
      // PDF to Word
      pdfToWord: 'PDF in Word',
    },
    storage: {
      // Storage & signatures
      title: 'Speicher & Signaturen',
      // Cloud storage
      cloudStorage: 'Cloud-Speicher',
      // Simple e-signatures
      simpleSignatures: 'Einfache E-Signaturen',
      // Certificate-based digital signatures
      certificateSignatures: 'Zertifikatsbasierte digitale Signaturen',
      // Version history
      history: 'Versionsverlauf',
    },
  },
  // Frequently Asked Questions
  faqHeading: 'Häufig gestellte Fragen',
  // Plans, privacy and how the tools work.
  faqIntro: 'Tarife, Datenschutz und wie die Werkzeuge funktionieren.',
  faqs: [
    {
      // Can I use PDF NOVA without paying?
      q: 'Kann ich PDF NOVA nutzen, ohne zu bezahlen?',
      // Yes. Core tools such as Merge, Split, Compress, Organize and PDF to JPG are free, need no account and add no watermark.
      a: 'Ja. Kernwerkzeuge wie Zusammenfügen, Teilen, Komprimieren, Organisieren und PDF in JPG sind kostenlos, erfordern kein Konto und fügen kein Wasserzeichen hinzu.',
    },
    {
      // Does PDF NOVA store or inspect my documents?
      q: 'Speichert oder prüft PDF NOVA meine Dokumente?',
      // Local processing does not upload your file. Cloud tools send files or extracted text to the configured provider to produce your result. PDF NOVA does not keep a document history; external providers have their own retention terms.
      a: 'Bei lokaler Verarbeitung wird Ihre Datei nicht hochgeladen. Cloud-Werkzeuge senden Dateien oder extrahierten Text an den konfigurierten Anbieter, um Ihr Ergebnis zu erzeugen. PDF NOVA führt keinen Dokumentverlauf; externe Anbieter haben eigene Aufbewahrungsbedingungen.',
    },
    {
      // What does Pro add?
      q: 'Was bietet Pro zusätzlich?',
      // Pro is a planned paid offer. AI and some conversion tools have integrations that require a configured provider and access. Translation, batch processing, cloud storage and version history are not available yet. Browser OCR and PDF to Word are already free.
      a: 'Pro ist ein geplantes kostenpflichtiges Angebot. KI und einige Konvertierungswerkzeuge haben Integrationen, die einen konfigurierten Anbieter und Zugang erfordern. Übersetzung, Stapelverarbeitung, Cloud-Speicher und Versionsverlauf sind noch nicht verfügbar. OCR im Browser und PDF in Word sind bereits kostenlos.',
    },
    {
      // Can I subscribe to Pro now?
      q: 'Kann ich Pro jetzt abonnieren?',
      // Paid subscriptions are not open yet. Prices and paid features shown here are a preview. Purchase, cancellation and refund terms will be provided when billing launches.
      a: 'Bezahlte Abonnements sind noch nicht geöffnet. Die hier gezeigten Preise und kostenpflichtigen Funktionen sind eine Vorschau. Bedingungen für Kauf, Kündigung und Erstattung werden bereitgestellt, sobald die Abrechnung startet.',
    },
  ],
  cta: {
    // Not sure which plan you need?
    heading: 'Unsicher, welchen Tarif Sie brauchen?',
    // Start with the free tools — no account required. See exactly how your files are handled before you decide.
    body: 'Beginnen Sie mit den kostenlosen Werkzeugen – ohne Konto. Sehen Sie genau, wie Ihre Dateien verarbeitet werden, bevor Sie sich entscheiden.',
    // How files are handled
    privacy: 'So werden Dateien verarbeitet',
    // Browse free tools
    tools: 'Kostenlose Werkzeuge ansehen',
  },
  snapshot: {
    // Transparent, honest pricing
    heading: 'Transparente, ehrliche Preise',
    // Everyday PDF tools, OCR and PDF to Word are free. Preview the planned Pro offer; paid subscriptions, batch processing and cloud storage are not open yet.
    intro:
      'Alltägliche PDF-Werkzeuge, OCR und PDF in Word sind kostenlos. Sehen Sie sich das geplante Pro-Angebot in der Vorschau an; bezahlte Abonnements, Stapelverarbeitung und Cloud-Speicher sind noch nicht geöffnet.',
    // $0 / month
    freePrice: '$0 / Monat',
    // AI summaries and chat
    noAi: 'KI-Zusammenfassungen und Chat',
    // Use Free Tools Now
    useFree: 'Kostenlose Werkzeuge jetzt nutzen',
    // Planned Pro offer
    plannedOffer: 'Geplantes Pro-Angebot',
    // / month
    perMonth: '/ Monat',
    // Preview {name}
    preview: '{name} in der Vorschau',
    // Ready to transform your document workflow?
    readyHeading: 'Bereit, Ihren Dokumenten-Workflow zu verändern?',
    // Private, fast PDF tools that work right in your browser — no installation and no sign-up.
    readyBody:
      'Private, schnelle PDF-Tools, die direkt in Ihrem Browser funktionieren – ohne Installation und ohne Anmeldung.',
    // Get Started with {name}
    getStarted: 'Mit {name} loslegen',
  },
  live: {
    metaDescription:
      'Nutzen Sie kostenlose PDF-Werkzeuge, OCR und PDF in Word ohne Konto. Wechseln Sie zu PDF NOVA Pro – monatlich oder mit einem einmaligen Lifetime-Kauf, sicher bezahlt über Stripe.',
    heroBadge: 'Kostenlose Kernwerkzeuge • Pro verfügbar',
    heroIntro:
      'Nutzen Sie kostenlose Browser-Werkzeuge, darunter OCR und PDF in Word. Pro und Enterprise sind jetzt verfügbar; Stapelverarbeitung, Cloud-Speicher und Teamverwaltung sind noch geplant.',
    proTagline: 'Bezahltarif für KI-Werkzeuge; Stapelverarbeitung und Cloud-Speicher sind geplant.',
    proBadge: 'Verfügbar',
    enterpriseTagline: 'Business-Tarif; Teamverwaltung, SSO und Audit-Protokolle sind noch nicht verfügbar.',
    busy: 'Sicherer Bezahlvorgang wird geöffnet …',
    cancelled: 'Bezahlvorgang abgebrochen – Ihnen wurde nichts berechnet.',
    paymentNote: 'Sichere Zahlung über Stripe. Preise in US-Dollar; ggf. zuzüglich Steuern.',
    lifetime: {
      name: 'Pro Lifetime',
      body: 'Alle Pro-Funktionen für immer mit einer einzigen Zahlung. Keine Verlängerungen.',
      once: 'einmalig',
      buy: 'Lifetime kaufen',
    },
    faqPro: {
      q: 'Was bietet Pro zusätzlich?',
      a: 'Pro schaltet die kostenpflichtigen Werkzeuge frei, etwa KI-Chat, Zusammenfassungen und einige Konvertierungen; sie benötigen einen konfigurierten Anbieter. Übersetzung, Stapelverarbeitung, Cloud-Speicher und Versionsverlauf sind noch nicht verfügbar. OCR im Browser und PDF in Word bleiben kostenlos.',
    },
    faqSubscribe: {
      q: 'Wie schließe ich ein Abonnement ab oder kündige es?',
      a: 'Wählen Sie auf dieser Seite Pro (monatlich oder Lifetime) oder Enterprise und bezahlen Sie auf einer sicheren Stripe-Bezahlseite. Monatstarife verlängern sich jeden Monat, bis Sie kündigen; kündigen, die Karte ändern und Rechnungen herunterladen können Sie unter „Abrechnung“ auf Ihrer Kontoseite. Lifetime ist eine einmalige Zahlung ohne Verlängerung.',
    },
    snapshotIntro:
      'Alltägliche PDF-Werkzeuge, OCR und PDF in Word sind kostenlos. Pro ergänzt KI-Werkzeuge für einen kleinen Monatspreis oder eine einmalige Lifetime-Zahlung; Stapelverarbeitung und Cloud-Speicher sind noch geplant.',
    snapshotRibbon: 'Pro-Tarif',
    snapshotCta: '{name} holen',
  },
};

export default pricing;
