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
    perMonth: '/ mois',
    freeForever: 'Gratuit à vie — aucune carte bancaire requise',
    billedMonthly: 'Facturé mensuellement, résiliable à tout moment',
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
        'Chat IA, résumés, guides d’étude et traduction de PDF',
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
  live: {
    metaDescription:
      'Utilisez des outils PDF gratuits, l’OCR et PDF en Word sans compte. Passez à PDF NOVA Pro au mois ou avec un achat unique à vie, payé en toute sécurité via Stripe.',
    heroBadge: 'Outils essentiels gratuits • Pro disponible',
    heroIntro:
      'Utilisez gratuitement les outils du navigateur, dont l’OCR et PDF en Word. Pro et Entreprise sont disponibles dès maintenant ; le traitement par lots, le stockage dans le cloud et l’administration d’équipe sont encore prévus.',
    proTagline:
      'Formule payante pour les outils d’IA ; le traitement par lots et le stockage dans le cloud sont prévus.',
    proBadge: 'Disponible',
    enterpriseTagline:
      'Formule professionnelle ; l’administration d’équipe, le SSO et le journal d’audit ne sont pas encore disponibles.',
    busy: 'Ouverture du paiement sécurisé…',
    cancelled: 'Paiement annulé — vous n’avez pas été débité.',
    paymentNote: 'Paiement sécurisé par Stripe. Prix en dollars américains ; des taxes peuvent s’appliquer.',
    lifetime: {
      name: 'Pro à vie',
      body: 'Toutes les fonctionnalités Pro, pour toujours, en un seul paiement. Aucun renouvellement.',
      once: 'une fois',
      buy: 'Acheter l’accès à vie',
    },
    faqPro: {
      q: 'Qu’apporte Pro ?',
      a: 'Pro débloque les outils payants, comme le chat IA, les résumés et certains outils de conversion ; ils nécessitent un fournisseur configuré. La traduction, le traitement par lots, le stockage dans le cloud et l’historique des versions ne sont pas encore disponibles. L’OCR dans le navigateur et PDF en Word restent gratuits.',
    },
    faqSubscribe: {
      q: 'Comment m’abonner ou résilier ?',
      a: 'Choisissez Pro (mensuel ou à vie) ou Entreprise sur cette page et payez sur une page de paiement Stripe sécurisée. Les formules mensuelles se renouvellent chaque mois jusqu’à leur résiliation ; vous pouvez résilier, changer de carte et télécharger vos factures dans la rubrique Facturation de votre compte. L’accès à vie est un paiement unique, sans renouvellement.',
    },
    snapshotIntro:
      'Les outils PDF du quotidien, l’OCR et PDF en Word sont gratuits. Pro ajoute les outils d’IA pour un petit prix mensuel ou un paiement unique à vie ; le traitement par lots et le stockage dans le cloud sont encore prévus.',
    snapshotRibbon: 'Formule Pro',
    snapshotCta: 'Obtenir {name}',
  },
};

export default pricing;
