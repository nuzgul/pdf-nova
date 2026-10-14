import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

const pricing: DeepPartial<Messages['pricing']> = {
  meta: {
    title: 'Tarifs — Outils PDF gratuits et PDF NOVA Pro',
    description:
      'Utilisez des outils PDF gratuits, l’OCR et PDF en Word sans compte. Découvrez en aperçu les fonctionnalités et les tarifs prévus de PDF NOVA Pro. Les abonnements payants ne sont pas encore ouverts.',
  },
  hero: {
    badge: 'Outils essentiels gratuits • Aperçu de Pro',
    heading: 'Abonnements et formules',
    intro:
      'Utilisez gratuitement les outils du navigateur, dont l’OCR et PDF en Word. Pro et Entreprise sont des offres prévues ; les abonnements, le traitement par lots et le stockage dans le cloud ne sont pas encore disponibles.',
  },
  price: {
    perSeatMonth: '/ utilisateur / mois',
    perMonth: '/ mois',
    freeForever: 'Gratuit à vie — aucune carte bancaire requise',
    perSeatBilled: 'Facturé annuellement (minimum {seats} utilisateurs)',
    billedAnnually: 'Facturé annuellement : {price} par an',
  },
  plans: {
    free: {
      name: 'Gratuit à vie',
      eyebrow: 'Offre communautaire',
      tagline: 'Les outils essentiels pour lire vos documents au quotidien et les retoucher rapidement.',
      highlights: [
        'Fusionnez, divisez, organisez, pivotez, recadrez et compressez vos PDF',
        'Les outils essentiels s’exécutent dans votre navigateur : vos fichiers restent sur votre appareil',
        'PDF en JPG/PNG, images en PDF, PDF en texte et PDF en Word',
        'OCR et PDF recherchables dans votre navigateur',
        'Numéros de page, filigranes et nettoyage des métadonnées',
        'Aucun compte requis',
      ],
      badge: 'Sans inscription',
      cta: 'Utiliser les outils gratuits',
    },
    pro: {
      name: 'PDF NOVA Pro',
      eyebrow: 'Particuliers et Pro',
      tagline: 'Offre payante prévue pour l’IA, le traitement par lots et le stockage dans le cloud.',
      highlights: [
        'Tout ce qui est inclus dans Gratuit',
        'Le chat IA, les résumés et les guides d’étude nécessitent un prestataire et un accès ; la traduction est prévue',
        'Conversions dans le cloud jusqu’à 2 Go prévues (limite d’envoi actuelle du serveur : 100 Mo)',
        'Traitement par lots prévu (jusqu’à 100 fichiers par lot)',
        'Stockage cloud de 50 Go avec historique de 90 jours prévu',
      ],
      badge: 'Prévue',
      recommended: 'RECOMMANDÉE AUX EXPERTS',
      upgrade: 'Passer à {name}',
      soon: 'Pro arrive bientôt',
      paymentsOff:
        'Les paiements ne sont pas encore activés : les outils gratuits fonctionnent dès maintenant.',
    },
    enterprise: {
      name: 'Entreprise',
      eyebrow: 'Équipes et juridique',
      tagline: 'Offre équipes prévue ; l’administration et le SSO ne sont pas encore disponibles.',
      highlights: [
        'Tout ce qui est inclus dans Pro',
        'Administration centralisée des équipes prévue',
        'Intégration SSO / SAML prévue',
        'Journal d’audit prévu',
        'Assistance prioritaire prévue',
      ],
      badge: 'Équipes',
      contactSales: 'Contacter l’équipe commerciale',
      soon: 'Offre Entreprise bientôt disponible',
    },
    plus: '{item}, et en plus :',
    badges: { free: 'GRATUIT', pro: 'PRO', enterprise: 'ENTREPRISE' },
  },
  highlights: [
    { title: 'Instantané', body: 'Les outils essentiels s’exécutent dans votre navigateur' },
    { title: 'Aucun envoi', body: 'Les outils locaux n’envoient jamais vos fichiers' },
    { title: 'IA avec citations', body: 'Nécessite un prestataire configuré et un accès' },
    { title: 'Stockage cloud', body: 'Prévu pour Pro ; pas encore disponible' },
  ],
  matrix: {
    eyebrow: 'Comparer les offres',
    heading: 'Comparatif des fonctionnalités',
    intro: 'Ce que comprend chaque offre, en termes simples.',
    columns: { feature: 'Fonctionnalité', free: 'Gratuit', pro: 'Pro', enterprise: 'Entreprise' },
    included: 'Inclus',
    notIncluded: 'Non inclus',
    cells: {
      unlimited: 'Illimité',
      notAvailable: 'Non disponible',
      inBrowser: 'Dans votre navigateur',
      planned: 'Prévu',
      providerAccess: 'Prestataire + accès requis',
      notImplemented: 'Non implémenté',
      mbPerFile: '{size} Mo par fichier',
      gbPerFile: '{size} Go par fichier',
      gb: '{size} Go',
      tb: '{size} To',
      withPlanned: '{value} (prévu)',
      filesPerJobPlanned: '{count} fichiers par lot (prévu)',
      daysPlanned: '{count} jours (prévu)',
    },
    processing: {
      title: 'Traitement',
      inBrowser: 'Outils dans le navigateur (fusion, division, compression…)',
      cloudFile: 'Taille des fichiers dans le cloud (prestataire requis ; limite actuelle : 100 Mo)',
      batch: 'Traitement par lots (pas encore disponible)',
    },
    security: {
      title: 'Sécurité et confidentialité',
      localCore: 'Traitement local pour les outils essentiels',
      password: 'Protection par mot de passe',
      redaction: 'Caviardage définitif',
      sso: 'SSO / SAML',
    },
    ai: {
      title: 'IA et OCR',
      askPdf: 'Interroger un PDF, résumés et guides d’étude',
      translation: 'Traduction',
      askMultiple: 'Interroger plusieurs PDF',
      ocr: 'OCR et PDF recherchables',
      pdfToWord: 'PDF en Word',
    },
    storage: {
      title: 'Stockage et signatures',
      cloudStorage: 'Stockage dans le cloud',
      simpleSignatures: 'Signatures électroniques simples',
      certificateSignatures: 'Signatures numériques par certificat',
      history: 'Historique des versions',
    },
  },
  faqHeading: 'Questions fréquentes',
  faqIntro: 'Offres, confidentialité et fonctionnement des outils.',
  faqs: [
    {
      q: 'Puis-je utiliser PDF NOVA gratuitement ?',
      a: 'Oui. Les outils essentiels comme Fusionner des PDF, Diviser un PDF, Compresser un PDF, Organiser un PDF et PDF en JPG sont gratuits, ne demandent aucun compte et n’ajoutent aucun filigrane.',
    },
    {
      q: 'PDF NOVA stocke-t-il ou examine-t-il mes documents ?',
      a: 'Le traitement local n’envoie pas votre fichier. Les outils cloud envoient des fichiers ou du texte extrait au prestataire configuré pour produire votre résultat. PDF NOVA ne conserve aucun historique de documents ; les prestataires externes appliquent leurs propres conditions de conservation.',
    },
    {
      q: 'Qu’apporte Pro ?',
      a: 'Pro est une offre payante prévue. Les fonctions d’IA et certains outils de conversion reposent sur des intégrations qui nécessitent un prestataire configuré et un accès. La traduction, le traitement par lots, le stockage dans le cloud et l’historique des versions ne sont pas encore disponibles. L’OCR dans le navigateur et PDF en Word sont déjà gratuits.',
    },
    {
      q: 'Puis-je souscrire à Pro dès maintenant ?',
      a: 'Les abonnements payants ne sont pas encore ouverts. Les tarifs et les fonctionnalités payantes présentés ici sont un aperçu. Les conditions d’achat, de résiliation et de remboursement seront communiquées au lancement de la facturation.',
    },
  ],
  cta: {
    heading: 'Vous ne savez pas quelle offre choisir ?',
    body: 'Commencez par les outils gratuits, sans compte. Voyez précisément comment vos fichiers sont traités avant de vous décider.',
    privacy: 'Comment vos fichiers sont traités',
    tools: 'Parcourir les outils gratuits',
  },
  snapshot: {
    heading: 'Des tarifs transparents et honnêtes',
    intro:
      'Les outils PDF du quotidien, l’OCR et PDF en Word sont gratuits. Découvrez en aperçu l’offre Pro prévue ; les abonnements payants, le traitement par lots et le stockage dans le cloud ne sont pas encore ouverts.',
    freePrice: '$0 / mois',
    noAi: 'Résumés et chat IA',
    useFree: 'Utiliser les outils gratuits maintenant',
    plannedOffer: 'Offre Pro prévue',
    perMonth: '/ mois',
    preview: 'Aperçu de {name}',
    readyHeading: 'Prêt à transformer votre façon de travailler avec vos documents ?',
    readyBody:
      'Des outils PDF privés et rapides, directement dans votre navigateur : sans installation et sans inscription.',
    getStarted: 'Commencer avec {name}',
  },
};

export default pricing;
