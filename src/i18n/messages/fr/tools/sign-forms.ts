import type { ToolDictionary } from '@/i18n/tools';

/**
 * fr: tool text for the "sign-forms" category. Translate every '' (the English is in the comment above it, and in ../../en/tools/sign-forms.ts).
 * Keys are tool slugs (URLs — never translate them). Lists follow the registry order.
 */
const tools: ToolDictionary['tools'] = {
  'fill-pdf-form': {
    // Fill PDF Form
    name: 'Remplir un formulaire PDF',
    // Complete fillable PDF forms: text fields, checkboxes and dropdowns.
    summary:
      'Complétez des formulaires PDF à remplir : champs de texte, cases à cocher et listes déroulantes.',
    // Fill Form
    cta: 'Remplir le formulaire',
    seo: {
      // Fill PDF Forms Online — Free & Private
      title: 'Remplir un formulaire PDF en ligne — Gratuit et privé',
      // Fill in PDF forms online: type into text fields, tick checkboxes and choose options, then save or flatten the completed form. No printing required.
      description:
        'Remplissez un formulaire PDF en ligne : saisissez du texte, cochez des cases, choisissez des options, puis enregistrez ou aplatissez-le. Sans impression.',
      // Fill PDF Forms Online
      h1: 'Remplir un formulaire PDF en ligne',
      // Complete application forms, tax forms and contracts without printing. Interactive fields are detected automatically; type your answers and download the completed PDF.
      intro:
        'Complétez formulaires de candidature, formulaires fiscaux et contrats sans les imprimer. Les champs interactifs sont détectés automatiquement : saisissez vos réponses et téléchargez le PDF complété.',
    },
    howTo: [
      // Open a fillable PDF form.
      'Ouvrez un formulaire PDF à remplir.',
      // Fill in the detected text fields, checkboxes, radio buttons and dropdowns.
      'Renseignez les champs de texte, cases à cocher, boutons radio et listes déroulantes détectés.',
      // Download the completed form — optionally flattened so it cannot be changed.
      'Téléchargez le formulaire rempli, éventuellement aplati pour qu’il ne puisse plus être modifié.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Vos fichiers restent sur votre appareil',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        // Optional flattening
        title: 'Aplatissement facultatif',
        // Flatten the form to turn your answers into regular page content that recipients cannot edit.
        body: 'Aplatissez le formulaire pour transformer vos réponses en contenu de page ordinaire que les destinataires ne peuvent pas modifier.',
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
        // Are my files uploaded anywhere?
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        // What if my PDF has no fillable fields?
        q: 'Et si mon PDF n’a pas de champs à remplir ?',
        // Use Edit PDF to type text, add check marks and sign anywhere on the page.
        a: 'Utilisez l’outil Éditeur PDF pour saisir du texte, ajouter des coches et signer n’importe où sur la page.',
      },
      {
        // Which forms are supported?
        q: 'Quels formulaires sont pris en charge ?',
        // Standard interactive (AcroForm) PDF forms: text fields, checkboxes, radio buttons, dropdowns and lists. Dynamic XFA-only forms need Adobe Acrobat or Reader. Answers are written with a Latin font, so other scripts are not supported yet.
        a: 'Les formulaires PDF interactifs standard (AcroForm) : champs de texte, cases à cocher, boutons radio, listes déroulantes et listes de choix. Les formulaires dynamiques uniquement XFA nécessitent Adobe Acrobat ou Reader. Les réponses sont écrites avec une police latine : les autres écritures ne sont pas encore prises en charge.',
      },
    ],
  },
  'sign-pdf': {
    // Sign PDF
    name: 'Signer un PDF',
    // Draw, type or upload your signature and place it on the PDF.
    summary: 'Dessinez, saisissez ou importez votre signature et placez-la sur le PDF.',
    // Sign Document
    cta: 'Signer le document',
    seo: {
      // Sign PDF Online — Add Your Signature Free
      title: 'Signer un PDF en ligne — Signature gratuite',
      // Sign PDF documents online. Draw, type or upload a signature, place it anywhere on the page, add the date, and download the signed PDF.
      description:
        'Signez un PDF en ligne. Dessinez, saisissez ou importez une signature, placez-la où vous voulez sur la page, ajoutez la date, puis téléchargez le PDF signé.',
      // Sign a PDF Online
      h1: 'Signer un PDF en ligne',
      // Sign contracts, forms and letters without printing and scanning. Create your signature by drawing, typing or uploading an image, then drag it into place on the page.
      intro:
        'Signez contrats, formulaires et courriers sans imprimer ni numériser. Créez votre signature en la dessinant, en la saisissant ou en important une image, puis faites-la glisser à sa place sur la page.',
    },
    howTo: [
      // Open the PDF you need to sign.
      'Ouvrez le PDF à signer.',
      // Create your signature — draw it, type it or upload an image.
      'Créez votre signature : dessinez-la, saisissez-la ou importez une image.',
      // Place and resize it on the page, add a date if needed and download the signed PDF.
      'Placez-la et redimensionnez-la sur la page, ajoutez une date si nécessaire, puis téléchargez le PDF signé.',
    ],
    benefits: [
      {
        // Files stay on your device
        title: 'Vos fichiers restent sur votre appareil',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        // Draw, type or upload
        title: 'Dessiner, saisir ou importer',
        // Use a mouse, trackpad, stylus or finger — or type your name in a handwriting style.
        body: 'Utilisez une souris, un pavé tactile, un stylet ou votre doigt, ou saisissez votre nom dans une police manuscrite.',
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
        // Are my files uploaded anywhere?
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        // Is an electronic signature legally binding?
        q: 'Une signature électronique est-elle juridiquement valable ?',
        // In many jurisdictions (including under the US ESIGN Act and the EU eIDAS regulation) simple electronic signatures are legally valid for most agreements. Some documents require advanced or qualified signatures — check the requirements for your document.
        a: 'Dans de nombreuses juridictions (notamment au titre de l’ESIGN Act américain et du règlement européen eIDAS), les signatures électroniques simples sont juridiquement valables pour la plupart des accords. Certains documents exigent une signature avancée ou qualifiée : vérifiez les exigences applicables à votre document.',
      },
      {
        // What is the difference between a signature image and a digital signature?
        q: 'Quelle différence entre une image de signature et une signature numérique ?',
        // A signature image shows your signature on the page — that is what this tool adds. A cryptographic digital signature additionally proves the document has not changed since signing; certificate-based signing is not available yet.
        a: 'Une image de signature affiche votre signature sur la page : c’est ce que cet outil ajoute. Une signature numérique cryptographique prouve en plus que le document n’a pas été modifié depuis la signature ; la signature par certificat n’est pas encore disponible.',
      },
    ],
  },
  'pdf-form-builder': {
    // PDF Form Builder
    name: 'Créateur de formulaires PDF',
    // Add fillable text fields, checkboxes and dropdowns to any PDF.
    summary:
      'Ajoutez à n’importe quel PDF des champs de texte, cases à cocher et listes déroulantes à remplir.',
    // Build Form
    cta: 'Créer le formulaire',
    seo: {
      // Create Fillable PDF Forms — Form Builder
      title: 'Créer un formulaire PDF à remplir en ligne',
      // Turn any PDF into a fillable form. Add text fields, checkboxes, radio buttons and dropdowns, then share a form anyone can complete.
      description:
        'Transformez n’importe quel PDF en formulaire à remplir : champs de texte, cases à cocher, boutons radio, listes déroulantes. Chacun peut ensuite le remplir.',
      // Create a Fillable PDF Form
      h1: 'Créer un formulaire PDF à remplir',
      // Convert a flat PDF into an interactive form. Drag fields onto the page, name them, set required fields and defaults, and download a standard AcroForm that works in readers that support AcroForms.
      intro:
        'Convertissez un PDF statique en formulaire interactif. Faites glisser les champs sur la page, nommez-les, définissez les champs obligatoires et les valeurs par défaut, puis téléchargez un AcroForm standard, utilisable dans les lecteurs compatibles AcroForm.',
    },
    howTo: [
      // Open the PDF you want to turn into a form.
      'Ouvrez le PDF à transformer en formulaire.',
      // Drag text fields, checkboxes, radio groups and dropdowns onto the page.
      'Faites glisser des champs de texte, cases à cocher, groupes de boutons radio et listes déroulantes sur la page.',
      // Configure each field and download the fillable PDF.
      'Configurez chaque champ et téléchargez le PDF à remplir.',
    ],
    benefits: [
      {
        // Standard AcroForms
        title: 'AcroForm standard',
        // Fields are standard PDF form fields, compatible with Acrobat, Preview, browsers and mobile PDF apps.
        body: 'Les champs sont des champs de formulaire PDF standard, compatibles avec Acrobat, Aperçu, les navigateurs et les applications PDF mobiles.',
      },
      {
        // Files stay on your device
        title: 'Vos fichiers restent sur votre appareil',
        // Processing happens in your browser. Your document is never uploaded to a server, so there is nothing to delete afterwards.
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
    ],
    faqs: [
      {
        // Are my files uploaded anywhere?
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        // No. This tool runs entirely in your web browser using JavaScript and Web Workers. The file is read from your device, processed in memory and saved back to your device.
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        // Can recipients fill the form without special software?
        q: 'Les destinataires peuvent-ils remplir le formulaire sans logiciel particulier ?',
        // Yes. Any modern PDF reader, including the one built into web browsers, can fill standard PDF forms.
        a: 'Oui. N’importe quel lecteur PDF récent, y compris celui intégré aux navigateurs web, peut remplir les formulaires PDF standard.',
      },
    ],
  },
};

export default tools;
