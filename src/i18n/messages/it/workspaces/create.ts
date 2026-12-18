import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** it: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/create.ts). Missing or '' keys fall back to English. */
const create: DeepPartial<WorkspaceMessages['create']> = {
  templates: {
    // Template library
    title: 'Libreria di modelli',
    // Template type
    types: 'Tipo di modello',
    kinds: {
      // Blank
      blank: 'Vuoto',
      // Letter
      letter: 'Lettera',
      // Resume
      resume: 'CV',
      // Report
      report: 'Report',
      // Invoice
      invoice: 'Fattura',
    },
    // Blank page
    blankCard: 'Pagina vuota',
    // One empty page in the size you choose, ready to fill in another tool.
    blankNote: 'Una pagina vuota nel formato scelto, pronta da compilare in un altro strumento.',
    // Pro
    pro: 'Pro',
    // Free
    free: 'Gratis',
    // {count} designs: 5 Free and 7 Pro for each type, each with sample text ready to edit. Everything is created in your browser.
    note: '{count} modelli: 5 gratuiti e 7 Pro per ogni tipo, ciascuno con un testo di esempio pronto da modificare. Tutto viene creato nel tuo browser.',
    names: {
      // Classic Cover Letter
      'letter-classic': 'Lettera di presentazione classica',
      // Business Letter
      'letter-business': 'Lettera commerciale',
      // Minimal Thank-You Note
      'letter-minimal': 'Biglietto di ringraziamento minimal',
      // Complaint Letter
      'letter-complaint': 'Lettera di reclamo',
      // Resignation Letter
      'letter-resignation': 'Lettera di dimissioni',
      // Executive Proposal Letter
      'letter-executive': 'Lettera di proposta executive',
      // Monogram Recommendation
      'letter-recommendation': 'Referenza con monogramma',
      // Sidebar Cover Letter
      'letter-sidebar': 'Lettera di presentazione con colonna',
      // Lease Renewal Notice
      'letter-notice': 'Avviso di rinnovo del contratto d’affitto',
      // Creative Pitch Letter
      'letter-pitch': 'Lettera di proposta creativa',
      // Formal Termination Notice
      'letter-legal': 'Disdetta formale',
      // Elegant Client Thank-You
      'letter-gratitude': 'Ringraziamento elegante al cliente',
      // Classic Finance Resume
      'resume-classic': 'CV classico finanza',
      'resume-ats': 'CV compatibile ATS',
      // Modern Developer Resume
      'resume-modern': 'CV moderno sviluppatore',
      // Graduate Two-Column Resume
      'resume-graduate': 'CV neolaureato a due colonne',
      // Sales Manager Resume
      'resume-sales': 'CV responsabile vendite',
      // Registered Nurse Resume
      'resume-nurse': 'CV infermiera',
      // Executive Sidebar Resume
      'resume-executive': 'CV executive con colonna',
      // Designer Resume with Photo
      'resume-designer': 'CV designer con foto',
      // Tech Lead Resume
      'resume-tech': 'CV tech lead',
      // Elegant Marketing Resume
      'resume-elegant': 'CV marketing elegante',
      // Bold Project Manager Resume
      'resume-bold': 'CV project manager deciso',
      // Teacher Resume
      'resume-teacher': 'CV insegnante',
      // Minimal Architect Resume
      'resume-architect': 'CV architetto minimal',
      // Business Report
      'report-business': 'Report aziendale',
      // Project Status Report
      'report-status': 'Report di avanzamento progetto',
      // Meeting Minutes
      'report-minutes': 'Verbale di riunione',
      // Research Paper
      'report-research': 'Articolo di ricerca',
      // Monthly KPI Report
      'report-kpi': 'Report mensile dei KPI',
      // Annual Report with Cover
      'report-annual': 'Relazione annuale con copertina',
      // Business Proposal
      'report-proposal': 'Proposta commerciale',
      // Quarterly Business Review
      'report-quarterly': 'Revisione trimestrale',
      // White Paper
      'report-whitepaper': 'White paper',
      // Marketing Plan
      'report-marketing': 'Piano di marketing',
      // Case Study
      'report-casestudy': 'Caso di studio',
      // Board Executive Summary
      'report-board': 'Sintesi per il consiglio',
      // Freelance Design Invoice
      'invoice-freelance': 'Fattura design freelance',
      // Hourly Consulting Invoice
      'invoice-consulting': 'Fattura consulenza oraria',
      // Product Sales Invoice
      'invoice-product': 'Fattura vendita prodotti',
      // Home Services Invoice
      'invoice-services': 'Fattura servizi a domicilio',
      // Classic Accounting Invoice
      'invoice-classic': 'Fattura contabile classica',
      // Agency Retainer Invoice
      'invoice-agency': 'Fattura canone d’agenzia',
      // Construction Quote
      'invoice-quote': 'Preventivo edile',
      // Photography Studio Invoice
      'invoice-photo': 'Fattura studio fotografico',
      // IT Services Invoice
      'invoice-it': 'Fattura servizi IT',
      // Legal & Advisory Invoice
      'invoice-legal': 'Fattura legale e consulenza',
      // Wholesale Order Invoice
      'invoice-wholesale': 'Fattura ordine all’ingrosso',
      // Interior Design Invoice
      'invoice-interior': 'Fattura interior design',
    },
  },
  pro: {
    // Pro template: preview it for free; downloading it is part of the {plan} plan.
    note: 'Modello Pro: l’anteprima è gratuita; il download fa parte del piano {plan}.',
    // This template is part of the {plan} plan. You can keep previewing it, or choose a Free template.
    required:
      'Questo modello fa parte del piano {plan}. Puoi continuare a vederne l’anteprima o scegliere un modello gratuito.',
  },
  preview: {
    // Document preview
    title: 'Anteprima del documento',
    // Choose a template, enter your details and preview your PDF.
    empty: 'Scegli un modello, inserisci i tuoi dati e visualizza l’anteprima del PDF.',
    // Previous page
    previous: 'Pagina precedente',
    // Next page
    next: 'Pagina successiva',
    // Page {page} of {count}
    pageOf: 'Pagina {page} di {count}',
    // Created PDF page {page}
    thumbnail: 'Pagina {page} del PDF creato',
    // Settings changed. Update preview to see the new PDF.
    stale: 'Le impostazioni sono cambiate. Aggiorna l’anteprima per vedere il nuovo PDF.',
  },
  settings: {
    // Document settings
    title: 'Impostazioni del documento',
    fields: {
      blank: {
        // Document title
        title: 'Titolo del documento',
        // Subtitle
        subtitle: 'Sottotitolo',
        //
        subtitleHint: '',
      },
      letter: {
        // Your name
        title: 'Il tuo nome',
        // Your contact details
        subtitle: 'I tuoi recapiti',
        // Separate items with |, for example: email | phone | city.
        subtitleHint: 'Separa gli elementi con |, per esempio: e-mail | telefono | città.',
      },
      resume: {
        // Full name
        title: 'Nome e cognome',
        // Headline and contact details
        subtitle: 'Qualifica e recapiti',
        // The first item is your headline. Separate items with |.
        subtitleHint: 'Il primo elemento è la tua qualifica. Separa gli elementi con |.',
      },
      report: {
        // Document title
        title: 'Titolo del documento',
        // Subtitle and details
        subtitle: 'Sottotitolo e dettagli',
        // The first item is the subtitle, then details such as author and date. Separate items with |.
        subtitleHint: 'Il primo elemento è il sottotitolo, poi dettagli come autore e data. Separali con |.',
      },
      invoice: {
        // Business name
        title: 'Nome dell’azienda',
        // Business details
        subtitle: 'Dati dell’azienda',
        // Address, email, phone, tax number… separated by |.
        subtitleHint: 'Indirizzo, e-mail, telefono, partita IVA… separati da |.',
      },
    },
    // Page size
    pageSize: 'Formato pagina',
    // A4
    sizeA4: 'A4',
    // US Letter
    sizeLetter: 'US Letter',
    // Accent color
    accent: 'Colore d’accento',
    // Document content
    content: 'Contenuto del documento',
    // Use sample text
    useSample: 'Usa il testo di esempio',
    syntax: {
      // Formatting help
      title: 'Guida alla formattazione',
      heading: [
        // # Experience
        '# Esperienza',
        // Section heading
        'Titolo di sezione',
      ],
      entry: [
        // ## Job title | 2022 – 2026
        '## Ruolo | 2022 – 2026',
        // Entry with a date on the right
        'Voce con una data a destra',
      ],
      bullet: [
        // - Text
        '- Testo',
        // Bullet point
        'Elenco puntato',
      ],
      numbered: [
        // 1. Text
        '1. Testo',
        // Numbered item
        'Elemento numerato',
      ],
      meter: [
        // - Skill [80%]
        '- Competenza [80%]',
        // Skill meter
        'Barra delle competenze',
      ],
      callout: [
        // > Text
        '> Testo',
        // Highlighted box
        'Riquadro in evidenza',
      ],
      table: [
        // | Item | Price |
        '| Articolo | Prezzo |',
        // Table row (the first row is the header)
        'Riga di tabella (la prima riga è l’intestazione)',
      ],
      stat: [
        // ! 42% | Growth
        '! 42% | Crescita',
        // Key figure
        'Dato chiave',
      ],
      columns: [
        // ---
        '---',
        // Two-column designs: lines above it go to the side column
        'Modelli a due colonne: le righe sopra vanno nella colonna laterale',
      ],
      // Leave an empty line between paragraphs. Long documents continue on new pages.
      paragraphs: 'Lascia una riga vuota tra i paragrafi. I documenti lunghi continuano su nuove pagine.',
    },
    image: {
      // Choose picture
      choose: 'Scegli immagine',
      // Change picture
      change: 'Cambia immagine',
      // Logo
      logo: 'Logo',
      // Photo
      photo: 'Foto',
      // PNG or JPG, up to 5 MB.
      hint: 'PNG o JPG, fino a 5 MB.',
      // Remove picture
      remove: 'Rimuovi l’immagine',
      // Use a PNG or JPG picture of at most 5 MB.
      invalid: 'Usa un’immagine PNG o JPG di massimo 5 MB.',
    },
    // Your letter
    defaultTitle: 'La tua lettera',
    // document
    defaultName: 'documento',
    // Update preview
    update: 'Aggiorna anteprima',
    // Create & Download PDF
    create: 'Crea e scarica PDF',
  },
  invoice: {
    // Invoice number
    number: 'Numero fattura',
    // Currency code
    currency: 'Codice valuta',
    // Issue date
    issueDate: 'Data di emissione',
    // Due date
    dueDate: 'Data di scadenza',
    // Valid until
    validUntil: 'Valido fino al',
    // Tax rate (%)
    taxRate: 'Aliquota IVA (%)',
    // Discount (%)
    discount: 'Sconto (%)',
    // Bill to (client details)
    billTo: 'Intestata a (dati del cliente)',
    // Notes and payment details
    notes: 'Note e dati di pagamento',
    // Item {n}
    item: 'Voce {n}',
    // description {n}
    description: 'descrizione {n}',
    // quantity {n}
    quantity: 'quantità {n}',
    // price {n}
    price: 'prezzo {n}',
    // Remove item {n}
    remove: 'Rimuovi la voce {n}',
    // Add invoice item
    add: 'Aggiungi voce alla fattura',
  },
  pdf: {
    // Invoice
    invoice: 'Fattura',
    // Quote
    quote: 'Preventivo',
    // No.
    number: 'N.',
    // Issue date
    issueDate: 'Data di emissione',
    // Due date
    dueDate: 'Scadenza',
    // Valid until
    validUntil: 'Valido fino al',
    // Bill to
    billTo: 'Intestata a',
    // Description
    description: 'Descrizione',
    // Qty
    quantity: 'Q.tà',
    // Unit price
    unitPrice: 'Prezzo unitario',
    // Amount
    amount: 'Importo',
    // Subtotal
    subtotal: 'Subtotale',
    // Discount ({rate}%)
    discount: 'Sconto ({rate}%)',
    // Tax ({rate}%)
    tax: 'IVA ({rate}%)',
    // Total
    total: 'Totale',
    // Total due
    totalDue: 'Totale da pagare',
    // Notes
    notes: 'Note',
    // Accepted by (name and signature)
    acceptance: 'Accettato da (nome e firma)',
    // Date
    date: 'Data',
    // Page {n} of {count}
    vat: 'IVA',
    shipping: 'Spedizione',
    taxId: 'P. IVA / Cod. fisc.',
    payment: 'Dati di pagamento',
    page: 'Pagina {n} di {count}',
  },
  steps: {
    // Creating your PDF…
    creating: 'Creazione del PDF in corso…',
  },
};

export default create;
