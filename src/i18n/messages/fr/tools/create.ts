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
  'resume-invoice-report-maker': {
    // Resume, Invoice & Report Maker
    name: 'Créateur de CV, factures et rapports',
    // Make a resume, an invoice or a report from ready designs with sample text, then download a PDF.
    summary:
      'Créez un CV, une facture ou un rapport à partir de modèles prêts avec un texte d’exemple, puis téléchargez un PDF.',
    // Start a Document
    cta: 'Commencer un document',
    seo: {
      // Resume, Invoice & Report Maker — PDF Templates
      title: 'Créateur de CV, factures et rapports — modèles PDF',
      // Make a resume, an invoice or a business report in minutes: pick one of 36 designs, replace the sample text and download a clean PDF. Free designs need no sign-up.
      description:
        'Créez un CV, une facture ou un rapport professionnel en quelques minutes : choisissez parmi 36 modèles, remplacez le texte d’exemple et téléchargez un PDF propre. Les modèles gratuits ne demandent aucune inscription.',
      // Make a Resume, Invoice or Report
      h1: 'Créer un CV, une facture ou un rapport',
      // Pick a design, replace the sample text with your own and download a print-ready PDF. 15 designs are free; 21 Pro designs add cover pages, photos, sidebars and premium fonts.
      intro:
        'Choisissez un modèle, remplacez le texte d’exemple par le vôtre et téléchargez un PDF prêt à imprimer. 15 modèles sont gratuits ; les 21 modèles Pro ajoutent pages de couverture, photos, colonnes latérales et polices premium.',
    },
    howTo: [
      // Choose Resume, Invoice or Report and pick a design.
      'Choisissez CV, Facture ou Rapport, puis un modèle.',
      // Replace the sample text with your own details.
      'Remplacez le texte d’exemple par vos informations.',
      // Preview it and download your PDF.
      'Prévisualisez et téléchargez votre PDF.',
    ],
    benefits: [
      {
        // 36 ready designs
        title: '36 modèles prêts',
        // Resumes, invoices and reports with sample text written for real jobs and businesses, ready to edit.
        body: 'Des CV, factures et rapports avec un texte d’exemple écrit pour de vrais métiers et entreprises, prêts à modifier.',
      },
      {
        // Files stay on your device
        title: 'Vos fichiers restent sur votre appareil',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        // Free and Pro designs
        title: 'Modèles gratuits et Pro',
        // 15 designs are free with no sign-up. Pro designs add cover pages, photos, two-column layouts and premium fonts.
        body: '15 modèles sont gratuits, sans inscription. Les modèles Pro ajoutent pages de couverture, photos, mises en page à deux colonnes et polices premium.',
      },
    ],
    faqs: [
      {
        // Are the templates free?
        q: 'Les modèles sont-ils gratuits ?',
        // Five designs of each type are free and need no account. The other seven of each type are part of the Pro plan; you can preview them for free.
        a: 'Cinq modèles de chaque type sont gratuits et ne demandent aucun compte. Les sept autres de chaque type font partie de l’offre Pro ; vous pouvez les prévisualiser gratuitement.',
      },
      {
        // Can I add my photo or logo?
        q: 'Puis-je ajouter ma photo ou mon logo ?',
        // Yes. Designs with a photo or logo area take a PNG or JPG of up to 5 MB. The picture stays on your device.
        a: 'Oui. Les modèles avec une zone photo ou logo acceptent un PNG ou un JPG de 5 Mo maximum. L’image reste sur votre appareil.',
      },
    ],
  },
};

export default tools;
