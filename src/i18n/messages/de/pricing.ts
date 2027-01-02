import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

/** de: the English source and translator notes are in ../en/pricing.ts. Missing or '' keys fall back to English. */
const pricing: DeepPartial<Messages['pricing']> = {
  meta: {
    title: 'Preise – Kostenlose PDF-Tools & PDF NOVA Pro',
    description:
      'Kostenlose PDF-Tools, OCR und PDF in Word ohne Konto. Vorschau auf PDF NOVA Pro: KI-Werkzeuge mit einem monatlichen Kontingent. Bezahlte Abos sind noch nicht verfügbar.',
  },
  hero: {
    badge: 'Kostenlose Kernwerkzeuge • Pro-Vorschau',
    heading: 'Abonnement & Tarife',
    intro:
      'Nutzen Sie kostenlose Browser-Werkzeuge, darunter OCR und PDF in Word. Pro ergänzt KI-Werkzeuge mit einem monatlichen Kontingent; bezahlte Abonnements sind noch nicht geöffnet.',
  },
  price: {
    perMonth: '/ Monat',
    freeForever: 'Dauerhaft kostenlos – keine Karte nötig',
    billedMonthly: 'Monatliche Abrechnung, jederzeit kündbar',
  },
  plans: {
    free: {
      name: 'Dauerhaft kostenlos',
      eyebrow: 'Community-Stufe',
      tagline: 'Grundlegende Dokumentwerkzeuge für das tägliche Lesen und schnelle, leichte Änderungen.',
      highlights: [
        'PDF-Text und Bilder bearbeiten: 3 Downloads pro Tag',
        'PDFs zusammenfügen, teilen, organisieren, drehen, zuschneiden und komprimieren',
        'Kernwerkzeuge laufen in Ihrem Browser – Dateien bleiben auf Ihrem Gerät',
        'PDF in JPG/PNG, Bilder in PDF, PDF in Text und PDF in Word',
        'OCR und durchsuchbare PDFs in Ihrem Browser',
        'Seitenzahlen, Wasserzeichen und Bereinigung von Metadaten',
        'Kein Konto erforderlich',
      ],
      badge: 'Ohne Anmeldung',
      cta: 'Kostenlose Werkzeuge nutzen',
    },
    pro: {
      name: 'PDF NOVA Pro',
      eyebrow: 'Privat & Pro',
      tagline: 'KI-Werkzeuge mit monatlichem Kontingent, größere Server-Konvertierungen und keine Werbung.',
      highlights: [
        'Alles aus Kostenlos',
        'Unbegrenzte Downloads beim PDF-Bearbeiten (Kostenlos: 3 pro Tag)',
        'KI-Chat, Zusammenfassungen, Lernhilfen und PDF-Übersetzung',
        '2 Millionen KI-Tokens pro Monat (etwa 1.500 Seiten Text)',
        'Office-in-PDF-Konvertierungen bis 100 MB pro Datei (Kostenlos: 50 MB)',
        'Keine Werbung',
      ],
      badge: 'Geplant',
      recommended: 'EMPFOHLEN FÜR POWER-NUTZER',
      upgrade: 'Auf {name} upgraden',
      soon: 'Pro startet bald',
      paymentsOff:
        'Zahlungen sind noch nicht aktiviert – die kostenlosen Werkzeuge funktionieren schon jetzt.',
    },
    enterprise: {
      name: 'Enterprise',
      eyebrow: 'Teams & Recht',
      tagline: 'Für intensive KI-Nutzung; Teamverwaltung und SSO sind noch nicht verfügbar.',
      highlights: ['Alles aus Pro', '10 Millionen KI-Tokens pro Monat (etwa 7.500 Seiten Text)'],
      badge: 'Teams',
      contactSales: 'Vertrieb kontaktieren',
      soon: 'Enterprise kommt bald',
    },
    plus: '{item}, plus:',
    badges: { free: 'KOSTENLOS', pro: 'PRO', enterprise: 'ENTERPRISE' },
  },
  highlights: [
    { title: 'Sofort', body: 'Kernwerkzeuge laufen in Ihrem Browser' },
    { title: 'Kein Upload', body: 'Lokale Werkzeuge senden nie Dateien' },
    { title: 'KI mit Quellenangaben', body: 'Antworten verweisen auf die Seite, aus der sie stammen' },
    { title: 'Keine Werbung', body: 'Pro- und Enterprise-Konten sehen keine Werbung' },
  ],
  matrix: {
    eyebrow: 'Tarife vergleichen',
    heading: 'Funktionsvergleich',
    intro: 'Was jeder Tarif enthält – einfach erklärt.',
    columns: { feature: 'Funktion', free: 'Kostenlos', pro: 'Pro', enterprise: 'Enterprise' },
    included: 'Enthalten',
    notIncluded: 'Nicht enthalten',
    cells: {
      unlimited: 'Unbegrenzt',
      inBrowser: 'In Ihrem Browser',
      mbPerFile: '{size} MB pro Datei',
      aiTokens: '{count} Millionen Tokens (etwa {pages} Seiten)',
    },
    processing: {
      title: 'Verarbeitung',
      inBrowser: 'Werkzeuge im Browser (Zusammenfügen, Teilen, Komprimieren…)',
      cloudFile: 'Konvertierungen auf dem Server (Office in PDF, PDF/A)',
    },
    security: {
      title: 'Sicherheit & Datenschutz',
      localCore: 'Lokale Verarbeitung für Kernwerkzeuge',
      password: 'Passwortschutz',
      redaction: 'Dauerhaftes Schwärzen',
    },
    ai: {
      title: 'KI & OCR',
      allowance: 'KI-Kontingent pro Monat',
      askPdf: 'PDF befragen, Zusammenfassungen & Lernhilfen',
      translation: 'Übersetzung',
      askMultiple: 'Mehrere PDFs gemeinsam befragen',
      ocr: 'OCR & durchsuchbare PDFs',
      pdfToWord: 'PDF in Word',
    },
    extras: {
      title: 'Signaturen & Werbung',
      simpleSignatures: 'Einfache E-Signaturen',
      noAds: 'Keine Werbung',
    },
  },
  faqHeading: 'Häufig gestellte Fragen',
  faqIntro: 'Tarife, Datenschutz und wie die Werkzeuge funktionieren.',
  faqs: [
    {
      q: 'Kann ich PDF NOVA nutzen, ohne zu bezahlen?',
      a: 'Ja. Kernwerkzeuge wie Zusammenfügen, Teilen, Komprimieren, Organisieren und PDF in JPG sind kostenlos, erfordern kein Konto und fügen kein Wasserzeichen hinzu.',
    },
    {
      q: 'Speichert oder prüft PDF NOVA meine Dokumente?',
      a: 'Bei lokaler Verarbeitung wird Ihre Datei nicht hochgeladen. Cloud-Werkzeuge senden Dateien oder extrahierten Text an den konfigurierten Anbieter, um Ihr Ergebnis zu erzeugen. PDF NOVA führt keinen Dokumentverlauf; externe Anbieter haben eigene Aufbewahrungsbedingungen.',
    },
    {
      q: 'Was bietet Pro zusätzlich?',
      a: 'Pro ergänzt die KI-Werkzeuge – Chat, Zusammenfassungen, Lernhilfen und Übersetzung – mit einem monatlichen KI-Kontingent, größere Server-Konvertierungen und keine Werbung. OCR im Browser und PDF in Word sind bereits kostenlos.',
    },
    {
      q: 'Kann ich Pro jetzt abonnieren?',
      a: 'Bezahlte Abonnements sind noch nicht geöffnet. Die hier gezeigten Preise und kostenpflichtigen Funktionen sind eine Vorschau. Bedingungen für Kauf, Kündigung und Erstattung werden bereitgestellt, sobald die Abrechnung startet.',
    },
  ],
  cta: {
    heading: 'Unsicher, welchen Tarif Sie brauchen?',
    body: 'Beginnen Sie mit den kostenlosen Werkzeugen – ohne Konto. Sehen Sie genau, wie Ihre Dateien verarbeitet werden, bevor Sie sich entscheiden.',
    privacy: 'So werden Dateien verarbeitet',
    tools: 'Kostenlose Werkzeuge ansehen',
  },
  snapshot: {
    heading: 'Transparente, ehrliche Preise',
    intro:
      'Alltägliche PDF-Werkzeuge, OCR und PDF in Word sind kostenlos. Vorschau auf das Pro-Angebot: KI-Werkzeuge mit einem monatlichen Kontingent. Bezahlte Abonnements sind noch nicht geöffnet.',
    freePrice: '$0 / Monat',
    noAi: 'KI-Zusammenfassungen und Chat',
    useFree: 'Kostenlose Werkzeuge jetzt nutzen',
    plannedOffer: 'Geplantes Pro-Angebot',
    perMonth: '/ Monat',
    preview: '{name} in der Vorschau',
    readyHeading: 'Bereit, Ihren Dokumenten-Workflow zu verändern?',
    readyBody:
      'Private, schnelle PDF-Tools, die direkt in Ihrem Browser funktionieren – ohne Installation und ohne Anmeldung.',
    getStarted: 'Mit {name} loslegen',
  },
  live: {
    metaDescription:
      'Nutzen Sie kostenlose PDF-Werkzeuge, OCR und PDF in Word ohne Konto. Wechseln Sie zu PDF NOVA Pro – monatlich, jährlich, mit einem 7-Tage-Pass oder einer einmaligen Lifetime-Zahlung, sicher bezahlt über Stripe.',
    heroBadge: 'Kostenlose Kernwerkzeuge • Pro verfügbar',
    heroIntro:
      'Nutzen Sie kostenlose Browser-Werkzeuge, darunter OCR und PDF in Word. Pro bietet unbegrenzte Downloads beim PDF-Bearbeiten und KI-Werkzeuge: monatlich, jährlich, für 7 Tage oder für immer.',
    proTagline:
      'Unbegrenzte Downloads beim PDF-Bearbeiten, KI-Werkzeuge mit monatlichem Kontingent, größere Server-Konvertierungen und keine Werbung.',
    proBadge: 'Verfügbar',
    enterpriseTagline: 'Für intensive KI-Nutzung; Teamverwaltung und SSO sind noch nicht verfügbar.',
    busy: 'Sicherer Bezahlvorgang wird geöffnet …',
    cancelled: 'Bezahlvorgang abgebrochen – Ihnen wurde nichts berechnet.',
    paymentNote: 'Sichere Zahlung über Stripe. Preise in US-Dollar; ggf. zuzüglich Steuern.',
    lifetime: {
      name: 'Pro Lifetime',
      body: 'Alle Pro-Funktionen für immer mit einer einzigen Zahlung. Keine Verlängerungen. Das Pro-KI-Kontingent ist jeden Monat enthalten.',
      once: 'einmalig',
      buy: 'Lifetime kaufen',
    },
    annual: {
      name: 'Pro jährlich',
      body: 'Alle Pro-Funktionen für ein Jahr, einmal jährlich abgerechnet: etwa {perMonth} pro Monat. Verlängert sich jedes Jahr, bis Sie kündigen.',
      per: '/ Jahr',
      buy: 'Jährlich wählen',
    },
    pass: {
      name: '7-Tage-Pass',
      body: 'Alle Pro-Funktionen für 7 Tage, mit einer Zahlung. Nichts verlängert sich: ideal für einen einzelnen Auftrag.',
      once: 'einmalig',
      buy: '7-Tage-Pass kaufen',
    },
    faqPro: {
      q: 'Was bietet Pro zusätzlich?',
      a: 'Pro bietet unbegrenzte Downloads beim PDF-Bearbeiten (Kostenlos: 3 pro Tag), die KI-Werkzeuge – Chat, Zusammenfassungen, Lernhilfen und Übersetzung – mit einem monatlichen KI-Kontingent, das sich am 1. jedes Monats erneuert (siehe Tabelle oben), größere Server-Konvertierungen und keine Werbung. OCR im Browser und PDF in Word bleiben kostenlos.',
    },
    faqSubscribe: {
      q: 'Wie schließe ich ein Abonnement ab oder kündige es?',
      a: 'Wählen Sie auf dieser Seite Pro (monatlich, jährlich, 7-Tage-Pass oder Lifetime) oder Enterprise und bezahlen Sie auf einer sicheren Stripe-Bezahlseite. Monats- und Jahrestarife verlängern sich, bis Sie kündigen; kündigen, die Karte ändern und Rechnungen herunterladen können Sie unter „Abrechnung“ auf Ihrer Kontoseite. Der 7-Tage-Pass und Lifetime sind eine einmalige Zahlung ohne Verlängerung.',
    },
    snapshotIntro:
      'Alltägliche PDF-Werkzeuge, OCR und PDF in Word sind kostenlos. Pro bietet unbegrenzte Downloads beim PDF-Bearbeiten und KI-Werkzeuge: monatlich, jährlich, für 7 Tage oder für immer.',
    snapshotRibbon: 'Pro-Tarif',
    snapshotCta: '{name} holen',
  },
};

export default pricing;
