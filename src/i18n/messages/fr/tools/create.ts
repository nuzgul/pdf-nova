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
  'resume-builder': {
    // Resume Builder
    name: 'Créateur de CV',
    // Build a resume section by section, check its ATS score and fix weak points with AI.
    summary: 'Créez un CV section par section, vérifiez son score ATS et corrigez les points faibles avec l’IA.',
    // Build My Resume
    cta: 'Créer mon CV',
    seo: {
      // Resume Builder with ATS Score & AI Review
      title: 'Créateur de CV avec score ATS et analyse IA',
      // Build a clean resume from a simple form, download a print-ready PDF, rate an existing resume for ATS and let AI point out weak parts with rewrites.
      description: 'Créez un CV soigné à partir d’un simple formulaire, téléchargez un PDF prêt à imprimer, évaluez un CV existant pour les ATS et laissez l’IA repérer les passages faibles avec des reformulations.',
      // Resume Builder with ATS Check
      h1: 'Créateur de CV avec test ATS',
      // Fill in your experience, education and skills, pick a design and download a PDF. Pro adds an ATS-safe design, an ATS score for any resume and an AI review that rewrites the weak parts.
      intro: 'Renseignez votre expérience, votre formation et vos compétences, choisissez un modèle et téléchargez un PDF. Pro ajoute un modèle compatible ATS, un score ATS pour n’importe quel CV et une analyse IA qui réécrit les passages faibles.',
    },
    howTo: [
      // Fill in your details, or upload your current resume to rate it.
      'Renseignez vos informations, ou importez votre CV actuel pour l’évaluer.',
      // Check the ATS score and apply the suggested fixes.
      'Consultez le score ATS et appliquez les corrections suggérées.',
      // Pick a design and download your PDF.
      'Choisissez un modèle et téléchargez votre PDF.',
    ],
    benefits: [
      {
        // ATS score
        title: 'Score ATS',
        // Eight checks that applicant tracking systems care about: readable text, sections, dates, bullets, length and job-ad keywords.
        body: 'Huit contrôles qui comptent pour les logiciels de suivi des candidatures : texte lisible, sections, dates, puces, longueur et mots-clés de l’offre.',
      },
      {
        // AI weak-point review
        title: 'Analyse IA des points faibles',
        // AI finds the weak lines of your resume and writes a stronger version you can apply in one click.
        body: 'L’IA repère les lignes faibles de votre CV et rédige une version plus solide que vous appliquez en un clic.',
      },
      {
        // Files stay on your device
        title: 'Vos fichiers restent sur votre appareil',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
    ],
    faqs: [
      {
        // What is an ATS score?
        q: 'Qu’est-ce qu’un score ATS ?',
        // Many employers read resumes with an applicant tracking system (ATS). The score shows how easily such a system can read your resume and how well it matches a job ad you paste.
        a: 'De nombreux employeurs lisent les CV avec un logiciel de suivi des candidatures (ATS). Le score indique avec quelle facilité un tel logiciel lit votre CV et dans quelle mesure il correspond à l’offre d’emploi que vous collez.',
      },
      {
        // Is my resume sent anywhere?
        q: 'Mon CV est-il envoyé quelque part ?',
        // The form, the designs and the ATS score work on your device. Only the AI review sends the resume text to our AI provider, when you ask for it.
        a: 'Le formulaire, les modèles et le score ATS fonctionnent sur votre appareil. Seule l’analyse IA envoie le texte du CV à notre fournisseur d’IA, et uniquement si vous la demandez.',
      },
      {
        // What is free?
        q: 'Qu’est-ce qui est gratuit ?',
        // The form and the Free designs are free with no sign-up. The ATS-safe design, the ATS score and the AI review are part of the Pro plan.
        a: 'Le formulaire et les modèles gratuits sont accessibles sans inscription. Le modèle compatible ATS, le score ATS et l’analyse IA font partie de l’offre Pro.',
      },
    ],
  },
  'invoice-generator': {
    // Invoice Generator
    name: 'Générateur de factures',
    // Make invoices with VAT per line, totals in your currency, your signature and stamp.
    summary: 'Créez des factures avec TVA par ligne, totaux dans votre devise, votre signature et votre cachet.',
    // Create an Invoice
    cta: 'Créer une facture',
    seo: {
      // Free Invoice Generator with VAT & Signature
      title: 'Générateur de factures gratuit avec TVA et signature',
      // Create a professional PDF invoice: VAT or sales tax per line, automatic totals, currency set for your country, signature drawn on screen and your company stamp.
      description: 'Créez une facture PDF professionnelle : TVA ou taxe de vente par ligne, totaux automatiques, devise adaptée à votre pays, signature tracée à l’écran et cachet de votre entreprise.',
      // Invoice Generator
      h1: 'Générateur de factures',
      // Add your items and the tax, totals and currency are worked out for you. Sign on screen and download a PDF. Pro saves your signature to your account and adds your company stamp.
      intro: 'Ajoutez vos articles : la taxe, les totaux et la devise sont calculés pour vous. Signez à l’écran et téléchargez un PDF. Pro enregistre votre signature dans votre compte et ajoute le cachet de votre entreprise.',
    },
    howTo: [
      // Enter your business, your client and the items.
      'Saisissez votre entreprise, votre client et les articles.',
      // Check the VAT and totals, then sign the invoice.
      'Vérifiez la TVA et les totaux, puis signez la facture.',
      // Download the PDF invoice.
      'Téléchargez la facture au format PDF.',
    ],
    benefits: [
      {
        // Tax worked out for you
        title: 'Taxe calculée pour vous',
        // VAT, TVA, GST or sales tax per line, a breakdown per rate, discount and shipping, rounded correctly.
        body: 'TVA, GST ou taxe de vente par ligne, détail par taux, remise et frais de port, avec des arrondis corrects.',
      },
      {
        // Signature and stamp
        title: 'Signature et cachet',
        // Sign with your mouse or finger. Pro keeps your signature in your account and adds your stamp or seal.
        body: 'Signez avec la souris ou le doigt. Pro conserve votre signature dans votre compte et ajoute votre cachet ou tampon.',
      },
      {
        // Files stay on your device
        title: 'Vos fichiers restent sur votre appareil',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
    ],
    faqs: [
      {
        // How is the currency chosen?
        q: 'Comment la devise est-elle choisie ?',
        // We guess your country from your connection and preset its currency, tax name and standard rate. You can change them at any time and we remember your choice.
        a: 'Nous déduisons votre pays de votre connexion et préremplissons sa devise, le nom de la taxe et le taux standard. Vous pouvez les modifier à tout moment et nous mémorisons votre choix.',
      },
      {
        // Where is my signature stored?
        q: 'Où ma signature est-elle stockée ?',
        // On your device unless you are on Pro and choose to save it to your account, so you can use it on any device. You can delete it at any time.
        a: 'Sur votre appareil, sauf si vous êtes abonné Pro et choisissez de l’enregistrer dans votre compte pour l’utiliser sur n’importe quel appareil. Vous pouvez la supprimer à tout moment.',
      },
    ],
  },
};

export default tools;
