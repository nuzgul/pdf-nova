import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/create.ts). Missing or '' keys fall back to English. */
const create: DeepPartial<WorkspaceMessages['create']> = {
  templates: {
    // Template library
    title: 'Vorlagenbibliothek',
    // Template type
    types: 'Vorlagentyp',
    kinds: {
      // Blank
      blank: 'Leer',
      // Letter
      letter: 'Brief',
      // Resume
      resume: 'Lebenslauf',
      // Report
      report: 'Bericht',
      // Invoice
      invoice: 'Rechnung',
    },
    // Blank page
    blankCard: 'Leere Seite',
    // One empty page in the size you choose, ready to fill in another tool.
    blankNote: 'Eine leere Seite im gewählten Format, bereit zum Ausfüllen in einem anderen Werkzeug.',
    // Pro
    pro: 'Pro',
    // Free
    free: 'Kostenlos',
    // {count} designs: 5 Free and 7 Pro for each type, each with sample text ready to edit. Everything is created in your browser.
    note: '{count} Designs: 5 kostenlose und 7 Pro-Vorlagen pro Typ, jeweils mit bearbeitbarem Beispieltext. Alles wird in Ihrem Browser erstellt.',
    names: {
      // Classic Cover Letter
      'letter-classic': 'Klassisches Anschreiben',
      // Business Letter
      'letter-business': 'Geschäftsbrief',
      // Minimal Thank-You Note
      'letter-minimal': 'Minimalistische Dankesnachricht',
      // Complaint Letter
      'letter-complaint': 'Reklamationsschreiben',
      // Resignation Letter
      'letter-resignation': 'Kündigungsschreiben',
      // Executive Proposal Letter
      'letter-executive': 'Angebotsschreiben Executive',
      // Monogram Recommendation
      'letter-recommendation': 'Empfehlungsschreiben mit Monogramm',
      // Sidebar Cover Letter
      'letter-sidebar': 'Anschreiben mit Seitenleiste',
      // Lease Renewal Notice
      'letter-notice': 'Mitteilung zur Mietverlängerung',
      // Creative Pitch Letter
      'letter-pitch': 'Kreatives Vorstellungsschreiben',
      // Formal Termination Notice
      'letter-legal': 'Förmliche Kündigung',
      // Elegant Client Thank-You
      'letter-gratitude': 'Eleganter Kundendank',
      // Classic Finance Resume
      'resume-classic': 'Klassischer Finanz-Lebenslauf',
      'resume-ats': 'ATS-freundlicher Lebenslauf',
      // Modern Developer Resume
      'resume-modern': 'Moderner Entwickler-Lebenslauf',
      // Graduate Two-Column Resume
      'resume-graduate': 'Zweispaltiger Absolventen-Lebenslauf',
      // Sales Manager Resume
      'resume-sales': 'Lebenslauf Vertriebsleitung',
      // Registered Nurse Resume
      'resume-nurse': 'Lebenslauf Pflegefachkraft',
      // Executive Sidebar Resume
      'resume-executive': 'Executive-Lebenslauf mit Seitenleiste',
      // Designer Resume with Photo
      'resume-designer': 'Designer-Lebenslauf mit Foto',
      // Tech Lead Resume
      'resume-tech': 'Lebenslauf Tech Lead',
      // Elegant Marketing Resume
      'resume-elegant': 'Eleganter Marketing-Lebenslauf',
      // Bold Project Manager Resume
      'resume-bold': 'Markanter Projektleiter-Lebenslauf',
      // Teacher Resume
      'resume-teacher': 'Lebenslauf Lehrkraft',
      // Minimal Architect Resume
      'resume-architect': 'Minimalistischer Architekten-Lebenslauf',
      // Business Report
      'report-business': 'Geschäftsbericht',
      // Project Status Report
      'report-status': 'Projektstatusbericht',
      // Meeting Minutes
      'report-minutes': 'Besprechungsprotokoll',
      // Research Paper
      'report-research': 'Forschungsarbeit',
      // Monthly KPI Report
      'report-kpi': 'Monatlicher KPI-Bericht',
      // Annual Report with Cover
      'report-annual': 'Jahresbericht mit Deckblatt',
      // Business Proposal
      'report-proposal': 'Geschäftsangebot',
      // Quarterly Business Review
      'report-quarterly': 'Quartalsbericht',
      // White Paper
      'report-whitepaper': 'Whitepaper',
      // Marketing Plan
      'report-marketing': 'Marketingplan',
      // Case Study
      'report-casestudy': 'Fallstudie',
      // Board Executive Summary
      'report-board': 'Zusammenfassung für den Vorstand',
      // Freelance Design Invoice
      'invoice-freelance': 'Rechnung freiberufliches Design',
      // Hourly Consulting Invoice
      'invoice-consulting': 'Rechnung Beratung nach Stunden',
      // Product Sales Invoice
      'invoice-product': 'Rechnung Produktverkauf',
      // Home Services Invoice
      'invoice-services': 'Rechnung Handwerksleistungen',
      // Classic Accounting Invoice
      'invoice-classic': 'Klassische Buchhaltungsrechnung',
      // Agency Retainer Invoice
      'invoice-agency': 'Rechnung Agenturpauschale',
      // Construction Quote
      'invoice-quote': 'Bauangebot',
      // Photography Studio Invoice
      'invoice-photo': 'Rechnung Fotostudio',
      // IT Services Invoice
      'invoice-it': 'Rechnung IT-Dienstleistungen',
      // Legal & Advisory Invoice
      'invoice-legal': 'Rechnung Recht und Beratung',
      // Wholesale Order Invoice
      'invoice-wholesale': 'Rechnung Großhandelsbestellung',
      // Interior Design Invoice
      'invoice-interior': 'Rechnung Innenarchitektur',
    },
  },
  pro: {
    // Pro template: preview it for free; downloading it is part of the {plan} plan.
    note: 'Pro-Vorlage: Die Vorschau ist kostenlos, der Download ist Teil des Tarifs {plan}.',
    // This template is part of the {plan} plan. You can keep previewing it, or choose a Free template.
    required:
      'Diese Vorlage ist Teil des Tarifs {plan}. Sie können sie weiter in der Vorschau ansehen oder eine kostenlose Vorlage wählen.',
  },
  preview: {
    // Document preview
    title: 'Dokumentvorschau',
    // Choose a template, enter your details and preview your PDF.
    empty:
      'Wählen Sie eine Vorlage, geben Sie Ihre Angaben ein und sehen Sie sich die Vorschau Ihres PDFs an.',
    // Previous page
    previous: 'Vorherige Seite',
    // Next page
    next: 'Nächste Seite',
    // Page {page} of {count}
    pageOf: 'Seite {page} von {count}',
    // Created PDF page {page}
    thumbnail: 'Erstellte PDF-Seite {page}',
    // Settings changed. Update preview to see the new PDF.
    stale: 'Einstellungen geändert. Aktualisieren Sie die Vorschau, um das neue PDF zu sehen.',
  },
  settings: {
    // Document settings
    title: 'Dokumenteinstellungen',
    fields: {
      blank: {
        // Document title
        title: 'Dokumenttitel',
        // Subtitle
        subtitle: 'Untertitel',
        //
        subtitleHint: '',
      },
      letter: {
        // Your name
        title: 'Ihr Name',
        // Your contact details
        subtitle: 'Ihre Kontaktdaten',
        // Separate items with |, for example: email | phone | city.
        subtitleHint: 'Trennen Sie die Angaben mit |, zum Beispiel: E-Mail | Telefon | Ort.',
      },
      resume: {
        // Full name
        title: 'Vollständiger Name',
        // Headline and contact details
        subtitle: 'Berufsbezeichnung und Kontaktdaten',
        // The first item is your headline. Separate items with |.
        subtitleHint: 'Die erste Angabe ist Ihre Berufsbezeichnung. Trennen Sie die Angaben mit |.',
      },
      report: {
        // Document title
        title: 'Dokumenttitel',
        // Subtitle and details
        subtitle: 'Untertitel und Angaben',
        // The first item is the subtitle, then details such as author and date. Separate items with |.
        subtitleHint:
          'Die erste Angabe ist der Untertitel, danach z. B. Autor und Datum. Trennen Sie sie mit |.',
      },
      invoice: {
        // Business name
        title: 'Firmenname',
        // Business details
        subtitle: 'Firmenangaben',
        // Address, email, phone, tax number… separated by |.
        subtitleHint: 'Adresse, E-Mail, Telefon, Steuernummer … getrennt durch |.',
      },
    },
    // Page size
    pageSize: 'Seitenformat',
    // A4
    sizeA4: 'A4',
    // US Letter
    sizeLetter: 'US Letter',
    // Accent color
    accent: 'Akzentfarbe',
    // Document content
    content: 'Dokumentinhalt',
    // Use sample text
    useSample: 'Beispieltext verwenden',
    syntax: {
      // Formatting help
      title: 'Formatierungshilfe',
      heading: [
        // # Experience
        '# Berufserfahrung',
        // Section heading
        'Abschnittsüberschrift',
      ],
      entry: [
        // ## Job title | 2022 – 2026
        '## Position | 2022 – 2026',
        // Entry with a date on the right
        'Eintrag mit Datum rechts',
      ],
      bullet: [
        // - Text
        '- Text',
        // Bullet point
        'Aufzählungspunkt',
      ],
      numbered: [
        // 1. Text
        '1. Text',
        // Numbered item
        'Nummerierter Punkt',
      ],
      meter: [
        // - Skill [80%]
        '- Fähigkeit [80%]',
        // Skill meter
        'Kompetenzbalken',
      ],
      callout: [
        // > Text
        '> Text',
        // Highlighted box
        'Hervorgehobener Kasten',
      ],
      table: [
        // | Item | Price |
        '| Artikel | Preis |',
        // Table row (the first row is the header)
        'Tabellenzeile (die erste Zeile ist die Kopfzeile)',
      ],
      stat: [
        // ! 42% | Growth
        '! 42% | Wachstum',
        // Key figure
        'Kennzahl',
      ],
      columns: [
        // ---
        '---',
        // Two-column designs: lines above it go to the side column
        'Zweispaltige Designs: Zeilen darüber kommen in die Seitenspalte',
      ],
      // Leave an empty line between paragraphs. Long documents continue on new pages.
      paragraphs:
        'Lassen Sie zwischen Absätzen eine Leerzeile. Lange Dokumente werden auf neuen Seiten fortgesetzt.',
    },
    image: {
      // Choose picture
      choose: 'Bild auswählen',
      // Change picture
      change: 'Bild ändern',
      // Logo
      logo: 'Logo',
      // Photo
      photo: 'Foto',
      // PNG or JPG, up to 5 MB.
      hint: 'PNG oder JPG, bis 5 MB.',
      // Remove picture
      remove: 'Bild entfernen',
      // Use a PNG or JPG picture of at most 5 MB.
      invalid: 'Verwenden Sie ein PNG- oder JPG-Bild mit höchstens 5 MB.',
    },
    // Your letter
    defaultTitle: 'Ihr Brief',
    // document
    defaultName: 'dokument',
    // Update preview
    update: 'Vorschau aktualisieren',
    // Create & Download PDF
    create: 'PDF erstellen & herunterladen',
  },
  invoice: {
    // Invoice number
    number: 'Rechnungsnummer',
    // Currency code
    currency: 'Währungscode',
    // Issue date
    issueDate: 'Rechnungsdatum',
    // Due date
    dueDate: 'Fälligkeitsdatum',
    // Valid until
    validUntil: 'Gültig bis',
    // Tax rate (%)
    taxRate: 'Steuersatz (%)',
    // Discount (%)
    discount: 'Rabatt (%)',
    // Bill to (client details)
    billTo: 'Rechnungsempfänger (Kundendaten)',
    // Notes and payment details
    notes: 'Hinweise und Zahlungsangaben',
    // Item {n}
    item: 'Position {n}',
    // description {n}
    description: 'Beschreibung {n}',
    // quantity {n}
    quantity: 'Menge {n}',
    // price {n}
    price: 'Preis {n}',
    // Remove item {n}
    remove: 'Position {n} entfernen',
    // Add invoice item
    add: 'Rechnungsposition hinzufügen',
  },
  pdf: {
    // Invoice
    invoice: 'Rechnung',
    // Quote
    quote: 'Angebot',
    // No.
    number: 'Nr.',
    // Issue date
    issueDate: 'Rechnungsdatum',
    // Due date
    dueDate: 'Fällig am',
    // Valid until
    validUntil: 'Gültig bis',
    // Bill to
    billTo: 'Rechnung an',
    // Description
    description: 'Beschreibung',
    // Qty
    quantity: 'Menge',
    // Unit price
    unitPrice: 'Einzelpreis',
    // Amount
    amount: 'Betrag',
    // Subtotal
    subtotal: 'Zwischensumme',
    // Discount ({rate}%)
    discount: 'Rabatt ({rate} %)',
    // Tax ({rate}%)
    tax: 'MwSt. ({rate} %)',
    // Total
    total: 'Gesamt',
    // Total due
    totalDue: 'Zu zahlen',
    // Notes
    notes: 'Hinweise',
    // Accepted by (name and signature)
    acceptance: 'Angenommen von (Name und Unterschrift)',
    // Date
    date: 'Datum',
    // Page {n} of {count}
    vat: 'USt.',
    shipping: 'Versand',
    taxId: 'USt-IdNr.',
    payment: 'Zahlungsdaten',
    page: 'Seite {n} von {count}',
  },
  steps: {
    // Creating your PDF…
    creating: 'Ihr PDF wird erstellt …',
  },
};

export default create;
