import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/create.ts). Missing or '' keys fall back to English. */
const create: DeepPartial<WorkspaceMessages['create']> = {
  templates: {
    // Template library
    title: 'Bibliothèque de modèles',
    // blank
    blank: 'vierge',
    // letter
    letter: 'lettre',
    // resume
    resume: 'CV',
    // report
    report: 'rapport',
    // invoice
    invoice: 'facture',
    // Five local starting layouts. No account or cloud storage required.
    note: 'Cinq mises en page de départ, utilisables en local. Aucun compte ni stockage dans le cloud requis.',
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
    // Document title
    documentTitle: 'Titre du document',
    // Subtitle / contact details
    subtitle: 'Sous-titre / coordonnées',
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
    // Seller, recipient and payment details
    contentInvoice: 'Vendeur, destinataire et informations de paiement',
    // Start a line with # for a section heading. Long documents paginate automatically.
    contentHint:
      'Commencez une ligne par # pour créer un titre de section. Les longs documents sont paginés automatiquement.',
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
  steps: {
    // Creating your PDF…
    creating: 'Création de votre PDF…',
  },
};

export default create;
