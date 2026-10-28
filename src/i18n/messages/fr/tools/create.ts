import type { ToolDictionary } from '@/i18n/tools';

/**
 * fr: tool text for the "create" category. Translate every '' (the English is in the comment above it, and in ../../en/tools/create.ts).
 * Keys are tool slugs (URLs — never translate them). Lists follow the registry order.
 */
const tools: ToolDictionary['tools'] = {
  'create-pdf': {
    // Create PDF
    name: 'Créer un PDF',
    // Create blank pages, invoices, resumes, letters and reports from templates.
    summary: 'Créez des pages vierges, factures, CV, lettres et rapports à partir de modèles.',
    // Browse Templates
    cta: 'Parcourir les modèles',
    seo: {
      // Create PDF from Templates — Invoices, Resumes
      title: 'Créer un PDF à partir de modèles — factures, CV',
      // Create professional PDFs from ready-made templates: blank pages, invoices, resumes, letters and reports. Fill in the fields, preview and download instantly.
      description:
        'Créez des PDF professionnels à partir de modèles : pages vierges, factures, CV, lettres et rapports. Remplissez les champs, prévisualisez et téléchargez.',
      // Create a PDF from a Template
      h1: 'Créer un PDF à partir d’un modèle',
      // Start from a professionally designed template, fill in your details and download a polished PDF. No design software or word processor needed.
      intro:
        'Partez d’un modèle conçu par des professionnels, saisissez vos informations et téléchargez un PDF soigné. Aucun logiciel de design ni traitement de texte n’est nécessaire.',
    },
    howTo: [
      // Pick a template from the gallery.
      'Choisissez un modèle dans la galerie.',
      // Fill in the fields and adjust the design.
      'Remplissez les champs et ajustez la mise en page.',
      // Download your PDF.
      'Téléchargez votre PDF.',
    ],
    benefits: [
      {
        // Designed templates
        title: 'Modèles soignés',
        // Invoices, resumes, cover letters, and reports with clean typography and layout.
        body: 'Factures, CV, lettres de motivation et rapports, avec une typographie et une mise en page propres.',
      },
      {
        // Files stay on your device
        title: 'Vos fichiers restent sur votre appareil',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        // No sign-up, no watermark
        title: 'Sans inscription ni filigrane',
        // Open the page and start working. Results are clean PDFs with no branding added.
        body: 'Ouvrez la page et commencez. Vous obtenez des PDF propres, sans aucune marque ajoutée.',
      },
    ],
    faqs: [
      {
        // Can I save my own templates?
        q: 'Puis-je enregistrer mes propres modèles ?',
        // Download the generated PDF to keep it. Saving custom templates or syncing them across devices is not available.
        a: 'Téléchargez le PDF généré pour le conserver. L’enregistrement de modèles personnalisés ou leur synchronisation entre appareils n’est pas disponible.',
      },
    ],
  },
};

export default tools;
