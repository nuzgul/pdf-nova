import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/create.ts). Missing or '' keys fall back to English. */
const create: DeepPartial<WorkspaceMessages['create']> = {
  templates: {
    // Template library
    title: 'Bibliothèque de modèles',
    // Template type
    types: 'Type de modèle',
    kinds: {
      // Blank
      blank: 'Vierge',
      // Letter
      letter: 'Lettre',
      // Resume
      resume: 'CV',
      // Report
      report: 'Rapport',
      // Invoice
      invoice: 'Facture',
    },
    // Blank page
    blankCard: 'Page vierge',
    // One empty page in the size you choose, ready to fill in another tool.
    blankNote: 'Une page vide au format choisi, prête à être complétée dans un autre outil.',
    // Pro
    pro: 'Pro',
    // Free
    free: 'Gratuit',
    // {count} designs: 5 Free and 7 Pro for each type, each with sample text ready to edit. Everything is created in your browser.
    note: '{count} modèles : 5 gratuits et 7 Pro pour chaque type, chacun avec un exemple de texte prêt à modifier. Tout est créé dans votre navigateur.',
    names: {
      // Classic Cover Letter
      'letter-classic': 'Lettre de motivation classique',
      // Business Letter
      'letter-business': 'Lettre commerciale',
      // Minimal Thank-You Note
      'letter-minimal': 'Mot de remerciement minimaliste',
      // Complaint Letter
      'letter-complaint': 'Lettre de réclamation',
      // Resignation Letter
      'letter-resignation': 'Lettre de démission',
      // Executive Proposal Letter
      'letter-executive': 'Lettre de proposition Prestige',
      // Monogram Recommendation
      'letter-recommendation': 'Recommandation à monogramme',
      // Sidebar Cover Letter
      'letter-sidebar': 'Lettre de motivation à colonne',
      // Lease Renewal Notice
      'letter-notice': 'Avis de renouvellement de bail',
      // Creative Pitch Letter
      'letter-pitch': 'Lettre de présentation créative',
      // Formal Termination Notice
      'letter-legal': 'Avis formel de résiliation',
      // Elegant Client Thank-You
      'letter-gratitude': 'Remerciement client élégant',
      // Classic Finance Resume
      'resume-classic': 'CV finance classique',
      'resume-ats': 'CV compatible ATS',
      // Modern Developer Resume
      'resume-modern': 'CV développeur moderne',
      // Graduate Two-Column Resume
      'resume-graduate': 'CV jeune diplômé à deux colonnes',
      // Sales Manager Resume
      'resume-sales': 'CV responsable commercial',
      // Registered Nurse Resume
      'resume-nurse': 'CV infirmière diplômée',
      // Executive Sidebar Resume
      'resume-executive': 'CV cadre dirigeant à colonne',
      // Designer Resume with Photo
      'resume-designer': 'CV designer avec photo',
      // Tech Lead Resume
      'resume-tech': 'CV lead technique',
      // Elegant Marketing Resume
      'resume-elegant': 'CV marketing élégant',
      // Bold Project Manager Resume
      'resume-bold': 'CV chef de projet affirmé',
      // Teacher Resume
      'resume-teacher': 'CV enseignant',
      // Minimal Architect Resume
      'resume-architect': 'CV architecte minimaliste',
      // Business Report
      'report-business': 'Rapport d’entreprise',
      // Project Status Report
      'report-status': 'Rapport d’avancement de projet',
      // Meeting Minutes
      'report-minutes': 'Compte rendu de réunion',
      // Research Paper
      'report-research': 'Article de recherche',
      // Monthly KPI Report
      'report-kpi': 'Rapport mensuel des KPI',
      // Annual Report with Cover
      'report-annual': 'Rapport annuel avec couverture',
      // Business Proposal
      'report-proposal': 'Proposition commerciale',
      // Quarterly Business Review
      'report-quarterly': 'Revue trimestrielle d’activité',
      // White Paper
      'report-whitepaper': 'Livre blanc',
      // Marketing Plan
      'report-marketing': 'Plan marketing',
      // Case Study
      'report-casestudy': 'Étude de cas',
      // Board Executive Summary
      'report-board': 'Synthèse pour le conseil',
      // Freelance Design Invoice
      'invoice-freelance': 'Facture de designer freelance',
      // Hourly Consulting Invoice
      'invoice-consulting': 'Facture de conseil à l’heure',
      // Product Sales Invoice
      'invoice-product': 'Facture de vente de produits',
      // Home Services Invoice
      'invoice-services': 'Facture de services à domicile',
      // Classic Accounting Invoice
      'invoice-classic': 'Facture comptable classique',
      // Agency Retainer Invoice
      'invoice-agency': 'Facture de forfait d’agence',
      // Construction Quote
      'invoice-quote': 'Devis de construction',
      // Photography Studio Invoice
      'invoice-photo': 'Facture de studio photo',
      // IT Services Invoice
      'invoice-it': 'Facture de services informatiques',
      // Legal & Advisory Invoice
      'invoice-legal': 'Facture juridique et conseil',
      // Wholesale Order Invoice
      'invoice-wholesale': 'Facture de commande en gros',
      // Interior Design Invoice
      'invoice-interior': 'Facture de décoration intérieure',
    },
  },
  pro: {
    // Pro template: preview it for free; downloading it is part of the {plan} plan.
    note: 'Modèle Pro : aperçu gratuit ; le téléchargement fait partie de l’offre {plan}.',
    // This template is part of the {plan} plan. You can keep previewing it, or choose a Free template.
    required:
      'Ce modèle fait partie de l’offre {plan}. Vous pouvez continuer à le prévisualiser ou choisir un modèle gratuit.',
  },
  preview: {
    // Document preview
    title: 'Aperçu du document',
    // Choose a template, enter your details and preview your PDF.
    empty: 'Choisissez un modèle, saisissez vos informations et prévisualisez votre PDF.',
    // Previous page
    previous: 'Page précédente',
    // Next page
    next: 'Page suivante',
    // Page {page} of {count}
    pageOf: 'Page {page} sur {count}',
    // Created PDF page {page}
    thumbnail: 'Page {page} du PDF créé',
    // Settings changed. Update preview to see the new PDF.
    stale: 'Les paramètres ont changé. Actualisez l’aperçu pour voir le nouveau PDF.',
  },
  settings: {
    // Document settings
    title: 'Paramètres du document',
    fields: {
      blank: {
        // Document title
        title: 'Titre du document',
        // Subtitle
        subtitle: 'Sous-titre',
        //
        subtitleHint: '',
      },
      letter: {
        // Your name
        title: 'Votre nom',
        // Your contact details
        subtitle: 'Vos coordonnées',
        // Separate items with |, for example: email | phone | city.
        subtitleHint: 'Séparez les éléments par |, par exemple : e-mail | téléphone | ville.',
      },
      resume: {
        // Full name
        title: 'Nom complet',
        // Headline and contact details
        subtitle: 'Titre du profil et coordonnées',
        // The first item is your headline. Separate items with |.
        subtitleHint: 'Le premier élément est le titre de votre profil. Séparez les éléments par |.',
      },
      report: {
        // Document title
        title: 'Titre du document',
        // Subtitle and details
        subtitle: 'Sous-titre et informations',
        // The first item is the subtitle, then details such as author and date. Separate items with |.
        subtitleHint:
          'Le premier élément est le sous-titre, puis des informations comme l’auteur et la date. Séparez-les par |.',
      },
      invoice: {
        // Business name
        title: 'Nom de l’entreprise',
        // Business details
        subtitle: 'Coordonnées de l’entreprise',
        // Address, email, phone, tax number… separated by |.
        subtitleHint: 'Adresse, e-mail, téléphone, numéro de TVA… séparés par |.',
      },
    },
    // Page size
    pageSize: 'Format de page',
    // A4
    sizeA4: 'A4',
    // US Letter
    sizeLetter: 'Lettre US',
    // Accent color
    accent: 'Couleur d’accentuation',
    // Document content
    content: 'Contenu du document',
    // Use sample text
    useSample: 'Reprendre le texte d’exemple',
    syntax: {
      // Formatting help
      title: 'Aide à la mise en forme',
      heading: [
        // # Experience
        '# Expérience',
        // Section heading
        'Titre de section',
      ],
      entry: [
        // ## Job title | 2022 – 2026
        '## Poste | 2022 – 2026',
        // Entry with a date on the right
        'Entrée avec une date à droite',
      ],
      bullet: [
        // - Text
        '- Texte',
        // Bullet point
        'Puce',
      ],
      numbered: [
        // 1. Text
        '1. Texte',
        // Numbered item
        'Élément numéroté',
      ],
      meter: [
        // - Skill [80%]
        '- Compétence [80%]',
        // Skill meter
        'Jauge de compétence',
      ],
      callout: [
        // > Text
        '> Texte',
        // Highlighted box
        'Encadré mis en avant',
      ],
      table: [
        // | Item | Price |
        '| Article | Prix |',
        // Table row (the first row is the header)
        'Ligne de tableau (la première ligne est l’en-tête)',
      ],
      stat: [
        // ! 42% | Growth
        '! 42% | Croissance',
        // Key figure
        'Chiffre clé',
      ],
      columns: [
        // ---
        '---',
        // Two-column designs: lines above it go to the side column
        'Modèles à deux colonnes : les lignes au-dessus vont dans la colonne latérale',
      ],
      // Leave an empty line between paragraphs. Long documents continue on new pages.
      paragraphs:
        'Laissez une ligne vide entre les paragraphes. Les longs documents continuent sur de nouvelles pages.',
    },
    image: {
      // Choose picture
      choose: 'Choisir une image',
      // Change picture
      change: 'Changer d’image',
      // Logo
      logo: 'Logo',
      // Photo
      photo: 'Photo',
      // PNG or JPG, up to 5 MB.
      hint: 'PNG ou JPG, 5 Mo maximum.',
      // Remove picture
      remove: 'Retirer l’image',
      // Use a PNG or JPG picture of at most 5 MB.
      invalid: 'Utilisez une image PNG ou JPG de 5 Mo au maximum.',
    },
    // Your letter
    defaultTitle: 'Votre lettre',
    // document
    defaultName: 'document',
    // Update preview
    update: 'Actualiser l’aperçu',
    // Create & Download PDF
    create: 'Créer et télécharger le PDF',
  },
  invoice: {
    // Invoice number
    number: 'Numéro de facture',
    // Currency code
    currency: 'Code de la devise',
    // Issue date
    issueDate: 'Date d’émission',
    // Due date
    dueDate: 'Date d’échéance',
    // Valid until
    validUntil: 'Valable jusqu’au',
    // Tax rate (%)
    taxRate: 'Taux de TVA (%)',
    // Discount (%)
    discount: 'Remise (%)',
    // Bill to (client details)
    billTo: 'Facturer à (coordonnées du client)',
    // Notes and payment details
    notes: 'Notes et informations de paiement',
    // Item {n}
    item: 'Article {n}',
    // description {n}
    description: 'description {n}',
    // quantity {n}
    quantity: 'quantité {n}',
    // price {n}
    price: 'prix {n}',
    // Remove item {n}
    remove: 'Retirer l’article {n}',
    // Add invoice item
    add: 'Ajouter un article à la facture',
  },
  pdf: {
    // Invoice
    invoice: 'Facture',
    // Quote
    quote: 'Devis',
    // No.
    number: 'N°',
    // Issue date
    issueDate: 'Date d’émission',
    // Due date
    dueDate: 'Échéance',
    // Valid until
    validUntil: 'Valable jusqu’au',
    // Bill to
    billTo: 'Facturer à',
    // Description
    description: 'Description',
    // Qty
    quantity: 'Qté',
    // Unit price
    unitPrice: 'Prix unitaire',
    // Amount
    amount: 'Montant',
    // Subtotal
    subtotal: 'Sous-total',
    // Discount ({rate}%)
    discount: 'Remise ({rate} %)',
    // Tax ({rate}%)
    tax: 'TVA ({rate} %)',
    // Total
    total: 'Total',
    // Total due
    totalDue: 'Total à payer',
    // Notes
    notes: 'Notes',
    // Accepted by (name and signature)
    acceptance: 'Bon pour accord (nom et signature)',
    // Date
    date: 'Date',
    // Page {n} of {count}
    vat: 'TVA',
    shipping: 'Livraison',
    taxId: 'N° TVA / SIRET',
    payment: 'Coordonnées de paiement',
    page: 'Page {n} sur {count}',
  },
  steps: {
    // Creating your PDF…
    creating: 'Création de votre PDF…',
  },
};

export default create;
