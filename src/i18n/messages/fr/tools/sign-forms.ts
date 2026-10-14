import type { ToolDictionary } from '@/i18n/tools';

/**
 * fr: tool text for the "sign-forms" category. Translate every '' from ../../en/tools/sign-forms.ts (same keys, same list order).
 * Keys are tool slugs (URLs — never translate them). Lists follow the registry order.
 */
const tools: ToolDictionary['tools'] = {
  'fill-pdf-form': {
    name: 'Remplir un formulaire PDF',
    summary:
      'Complétez des formulaires PDF à remplir : champs de texte, cases à cocher et listes déroulantes.',
    cta: 'Remplir le formulaire',
    seo: {
      title: 'Remplir un formulaire PDF en ligne — Gratuit et privé',
      description:
        'Remplissez un formulaire PDF en ligne : saisissez du texte, cochez des cases, choisissez des options, puis enregistrez ou aplatissez-le. Sans impression.',
      h1: 'Remplir un formulaire PDF en ligne',
      intro:
        'Complétez formulaires de candidature, formulaires fiscaux et contrats sans les imprimer. Les champs interactifs sont détectés automatiquement : saisissez vos réponses et téléchargez le PDF complété.',
    },
    howTo: [
      'Ouvrez un formulaire PDF à remplir.',
      'Renseignez les champs de texte, cases à cocher, boutons radio et listes déroulantes détectés.',
      'Téléchargez le formulaire rempli, éventuellement aplati pour qu’il ne puisse plus être modifié.',
    ],
    benefits: [
      {
        title: 'Vos fichiers restent sur votre appareil',
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        title: 'Aplatissement facultatif',
        body: 'Aplatissez le formulaire pour transformer vos réponses en contenu de page ordinaire que les destinataires ne peuvent pas modifier.',
      },
      {
        title: 'Sans inscription ni filigrane',
        body: 'Ouvrez la page et commencez. Vous obtenez des PDF propres, sans aucune marque ajoutée.',
      },
    ],
    faqs: [
      {
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        q: 'Et si mon PDF n’a pas de champs à remplir ?',
        a: 'Utilisez l’outil Éditeur PDF pour saisir du texte, ajouter des coches et signer n’importe où sur la page.',
      },
      {
        q: 'Quels formulaires sont pris en charge ?',
        a: 'Les formulaires PDF interactifs standard (AcroForm) : champs de texte, cases à cocher, boutons radio, listes déroulantes et listes de choix. Les formulaires dynamiques uniquement XFA nécessitent Adobe Acrobat ou Reader. Les réponses sont écrites avec une police latine : les autres écritures ne sont pas encore prises en charge.',
      },
    ],
  },
  'sign-pdf': {
    name: 'Signer un PDF',
    summary: 'Dessinez, saisissez ou importez votre signature et placez-la sur le PDF.',
    cta: 'Signer le document',
    seo: {
      title: 'Signer un PDF en ligne — Signature gratuite',
      description:
        'Signez un PDF en ligne. Dessinez, saisissez ou importez une signature, placez-la où vous voulez sur la page, ajoutez la date, puis téléchargez le PDF signé.',
      h1: 'Signer un PDF en ligne',
      intro:
        'Signez contrats, formulaires et courriers sans imprimer ni numériser. Créez votre signature en la dessinant, en la saisissant ou en important une image, puis faites-la glisser à sa place sur la page.',
    },
    howTo: [
      'Ouvrez le PDF à signer.',
      'Créez votre signature : dessinez-la, saisissez-la ou importez une image.',
      'Placez-la et redimensionnez-la sur la page, ajoutez une date si nécessaire, puis téléchargez le PDF signé.',
    ],
    benefits: [
      {
        title: 'Vos fichiers restent sur votre appareil',
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
      {
        title: 'Dessiner, saisir ou importer',
        body: 'Utilisez une souris, un pavé tactile, un stylet ou votre doigt, ou saisissez votre nom dans une police manuscrite.',
      },
      {
        title: 'Sans inscription ni filigrane',
        body: 'Ouvrez la page et commencez. Vous obtenez des PDF propres, sans aucune marque ajoutée.',
      },
    ],
    faqs: [
      {
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        q: 'Une signature électronique est-elle juridiquement valable ?',
        a: 'Dans de nombreuses juridictions (notamment au titre de l’ESIGN Act américain et du règlement européen eIDAS), les signatures électroniques simples sont juridiquement valables pour la plupart des accords. Certains documents exigent une signature avancée ou qualifiée : vérifiez les exigences applicables à votre document.',
      },
      {
        q: 'Quelle différence entre une image de signature et une signature numérique ?',
        a: 'Une image de signature affiche votre signature sur la page : c’est ce que cet outil ajoute. Une signature numérique cryptographique prouve en plus que le document n’a pas été modifié depuis la signature ; la signature par certificat n’est pas encore disponible.',
      },
    ],
  },
  'pdf-form-builder': {
    name: 'Créateur de formulaires PDF',
    summary:
      'Ajoutez à n’importe quel PDF des champs de texte, cases à cocher et listes déroulantes à remplir.',
    cta: 'Créer le formulaire',
    seo: {
      title: 'Créer un formulaire PDF à remplir en ligne',
      description:
        'Transformez n’importe quel PDF en formulaire à remplir : champs de texte, cases à cocher, boutons radio, listes déroulantes. Chacun peut ensuite le remplir.',
      h1: 'Créer un formulaire PDF à remplir',
      intro:
        'Convertissez un PDF statique en formulaire interactif. Faites glisser les champs sur la page, nommez-les, définissez les champs obligatoires et les valeurs par défaut, puis téléchargez un AcroForm standard, utilisable dans les lecteurs compatibles AcroForm.',
    },
    howTo: [
      'Ouvrez le PDF à transformer en formulaire.',
      'Faites glisser des champs de texte, cases à cocher, groupes de boutons radio et listes déroulantes sur la page.',
      'Configurez chaque champ et téléchargez le PDF à remplir.',
    ],
    benefits: [
      {
        title: 'AcroForm standard',
        body: 'Les champs sont des champs de formulaire PDF standard, compatibles avec Acrobat, Aperçu, les navigateurs et les applications PDF mobiles.',
      },
      {
        title: 'Vos fichiers restent sur votre appareil',
        body: 'Le traitement se fait dans votre navigateur. Votre document n’est jamais envoyé sur un serveur : il n’y a donc rien à supprimer ensuite.',
      },
    ],
    faqs: [
      {
        q: 'Mes fichiers sont-ils envoyés quelque part ?',
        a: 'Non. Cet outil fonctionne entièrement dans votre navigateur, grâce à JavaScript et aux Web Workers. Le fichier est lu depuis votre appareil, traité en mémoire puis enregistré sur votre appareil.',
      },
      {
        q: 'Les destinataires peuvent-ils remplir le formulaire sans logiciel particulier ?',
        a: 'Oui. N’importe quel lecteur PDF récent, y compris celui intégré aux navigateurs web, peut remplir les formulaires PDF standard.',
      },
    ],
  },
};

export default tools;
