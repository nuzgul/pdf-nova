import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

const pricing: DeepPartial<Messages['pricing']> = {
  meta: {
    title: 'Tarifs — Outils PDF gratuits et PDF NOVA Pro',
    description:
      'Utilisez des outils PDF gratuits, l’OCR et PDF en Word sans compte. Découvrez PDF NOVA Pro : des outils d’IA avec une allocation mensuelle. Les abonnements payants ne sont pas encore ouverts.',
  },
  hero: {
    badge: 'Outils essentiels gratuits • Aperçu de Pro',
    heading: 'Abonnements et formules',
    intro:
      'Utilisez gratuitement les outils du navigateur, dont l’OCR et PDF en Word. Pro ajoute des outils d’IA avec une allocation mensuelle ; les abonnements payants ne sont pas encore ouverts.',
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
        'Modifier le texte et les images d’un PDF : 3 téléchargements par jour',
        'Fusionnez, divisez, organisez, pivotez, recadrez et compressez vos PDF',
        'Les outils essentiels s’exécutent dans votre navigateur : vos fichiers restent sur votre appareil',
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
      tagline:
        'Outils d’IA avec une allocation mensuelle, conversions serveur plus grandes et aucune publicité.',
      highlights: [
        'Tout ce qui est inclus dans Gratuit',
        'Téléchargements Modifier un PDF illimités (Gratuit : 3 par jour)',
        'Chat IA, résumés, guides d’étude et traduction de PDF',
        '2 millions de jetons d’IA par mois (environ 1 500 pages de texte)',
        'Conversions Office en PDF jusqu’à 100 Mo par fichier (Gratuit : 50 Mo)',
        'Aucune publicité',
      ],
      badge: 'Prévue',
      recommended: 'RECOMMANDÉE AUX EXPERTS',
      upgrade: 'Passer à {name}',
      soon: 'Pro arrive bientôt',
      paymentsOff:
        'Les paiements ne sont pas encore activés : les outils gratuits fonctionnent dès maintenant.',
    },
    enterprise: {
      name: 'Entreprise',
      eyebrow: 'Équipes et juridique',
      tagline:
        'Pour un usage intensif de l’IA ; l’administration d’équipe et le SSO ne sont pas encore disponibles.',
      highlights: [
        'Tout ce qui est inclus dans Pro',
        '10 millions de jetons d’IA par mois (environ 7 500 pages de texte)',
      ],
      badge: 'Équipes',
      contactSales: 'Contacter l’équipe commerciale',
      soon: 'Offre Entreprise bientôt disponible',
    },
    plus: '{item}, et en plus :',
    badges: { free: 'GRATUIT', pro: 'PRO', enterprise: 'ENTREPRISE' },
  },
  highlights: [
    { title: 'Instantané', body: 'Les outils essentiels s’exécutent dans votre navigateur' },
    { title: 'Aucun envoi', body: 'Les outils locaux n’envoient jamais vos fichiers' },
    { title: 'IA avec citations', body: 'Les réponses renvoient à la page d’où elles viennent' },
    { title: 'Sans publicité', body: 'Les comptes Pro et Entreprise ne voient aucune publicité' },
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
      inBrowser: 'Dans votre navigateur',
      mbPerFile: '{size} Mo par fichier',
      aiTokens: '{count} millions de jetons (environ {pages} pages)',
    },
    processing: {
      title: 'Traitement',
      inBrowser: 'Outils dans le navigateur (fusion, division, compression…)',
      cloudFile: 'Conversions sur le serveur (Office en PDF, PDF/A)',
    },
    security: {
      title: 'Sécurité et confidentialité',
      localCore: 'Traitement local pour les outils essentiels',
      password: 'Protection par mot de passe',
      redaction: 'Caviardage définitif',
    },
    ai: {
      title: 'IA et OCR',
      allowance: 'Allocation d’IA par mois',
      askPdf: 'Interroger un PDF, résumés et guides d’étude',
      translation: 'Traduction',
      askMultiple: 'Interroger plusieurs PDF',
      ocr: 'OCR et PDF recherchables',
      pdfToWord: 'PDF en Word',
    },
    extras: {
      title: 'Signatures et publicité',
      simpleSignatures: 'Signatures électroniques simples',
      noAds: 'Aucune publicité',
    },
  },
  faqHeading: 'Questions fréquentes',
  faqIntro: 'Offres, confidentialité et fonctionnement des outils.',
  faqs: [
    {
      q: 'Puis-je utiliser PDF NOVA gratuitement ?',
      a: 'Oui. Les outils essentiels comme Fusionner des PDF, Diviser un PDF, Compresser un PDF, Organiser un PDF et PDF en JPG sont gratuits, ne demandent aucun compte et n’ajoutent aucun filigrane.',
    },
    {
      q: 'PDF NOVA stocke-t-il ou examine-t-il mes documents ?',
      a: 'Le traitement local n’envoie pas votre fichier. Les outils cloud envoient des fichiers ou du texte extrait au prestataire configuré pour produire votre résultat. PDF NOVA ne conserve aucun historique de documents ; les prestataires externes appliquent leurs propres conditions de conservation.',
    },
    {
      q: 'Qu’apporte Pro ?',
      a: 'Pro ajoute les outils d’IA — chat, résumés, guides d’étude et traduction — avec une allocation d’IA mensuelle, des conversions serveur plus grandes et aucune publicité. L’OCR dans le navigateur et PDF en Word sont déjà gratuits.',
    },
    {
      q: 'Puis-je souscrire à Pro dès maintenant ?',
      a: 'Les abonnements payants ne sont pas encore ouverts. Les tarifs et les fonctionnalités payantes présentés ici sont un aperçu. Les conditions d’achat, de résiliation et de remboursement seront communiquées au lancement de la facturation.',
    },
  ],
  cta: {
    heading: 'Vous ne savez pas quelle offre choisir ?',
    body: 'Commencez par les outils gratuits, sans compte. Voyez précisément comment vos fichiers sont traités avant de vous décider.',
    privacy: 'Comment vos fichiers sont traités',
    tools: 'Parcourir les outils gratuits',
  },
  snapshot: {
    heading: 'Des tarifs transparents et honnêtes',
    intro:
      'Les outils PDF du quotidien, l’OCR et PDF en Word sont gratuits. Découvrez l’offre Pro : des outils d’IA avec une allocation mensuelle. Les abonnements payants ne sont pas encore ouverts.',
    freePrice: '$0 / mois',
    noAi: 'Résumés et chat IA',
    useFree: 'Utiliser les outils gratuits maintenant',
    plannedOffer: 'Offre Pro prévue',
    perMonth: '/ mois',
    preview: 'Aperçu de {name}',
    readyHeading: 'Prêt à transformer votre façon de travailler avec vos documents ?',
    readyBody:
      'Des outils PDF privés et rapides, directement dans votre navigateur : sans installation et sans inscription.',
    getStarted: 'Commencer avec {name}',
  },
  live: {
    metaDescription:
      'Utilisez des outils PDF gratuits, l’OCR et PDF en Word sans compte. Passez à PDF NOVA Pro au mois, à l’année, avec un pass 7 jours ou en un seul paiement à vie, payé en toute sécurité avec Stripe.',
    heroBadge: 'Outils essentiels gratuits • Pro disponible',
    heroIntro:
      'Utilisez des outils gratuits dans le navigateur, dont l’OCR et PDF en Word. Pro ajoute les téléchargements Modifier un PDF illimités et les outils d’IA : au mois, à l’année, pour 7 jours ou à vie.',
    proTagline:
      'Téléchargements Modifier un PDF illimités, outils d’IA avec une allocation mensuelle, conversions serveur plus grandes et aucune publicité.',
    proBadge: 'Disponible',
    enterpriseTagline:
      'Pour un usage intensif de l’IA ; l’administration d’équipe et le SSO ne sont pas encore disponibles.',
    busy: 'Ouverture du paiement sécurisé…',
    cancelled: 'Paiement annulé — vous n’avez pas été débité.',
    paymentNote: 'Paiement sécurisé par Stripe. Prix en dollars américains ; des taxes peuvent s’appliquer.',
    lifetime: {
      name: 'Pro à vie',
      body: 'Toutes les fonctionnalités Pro, pour toujours, en un seul paiement. Aucun renouvellement. L’allocation d’IA de Pro est incluse chaque mois.',
      once: 'une fois',
      buy: 'Acheter l’accès à vie',
    },
    annual: {
      name: 'Pro annuel',
      body: 'Toutes les fonctionnalités Pro pendant un an, facturées une fois par an : environ {perMonth} par mois. Se renouvelle chaque année jusqu’à la résiliation.',
      per: '/ an',
      buy: 'Choisir l’annuel',
    },
    pass: {
      name: 'Pass 7 jours',
      body: 'Toutes les fonctionnalités Pro pendant 7 jours, en un seul paiement. Rien ne se renouvelle : idéal pour un travail ponctuel.',
      once: 'une fois',
      buy: 'Prendre le pass 7 jours',
    },
    faqPro: {
      q: 'Qu’apporte Pro ?',
      a: 'Pro ajoute les téléchargements Modifier un PDF illimités (Gratuit : 3 par jour), les outils d’IA — discussion, résumés, fiches de révision et traduction — avec une allocation d’IA mensuelle renouvelée le 1er de chaque mois (voir le tableau ci-dessus), des conversions serveur plus grandes et aucune publicité. L’OCR dans le navigateur et PDF en Word restent gratuits.',
    },
    faqSubscribe: {
      q: 'Comment m’abonner ou résilier ?',
      a: 'Choisissez Pro (au mois, à l’année, pass 7 jours ou à vie) ou Enterprise sur cette page et payez sur une page de paiement Stripe sécurisée. Les offres mensuelles et annuelles se renouvellent jusqu’à leur résiliation ; vous pouvez résilier, changer de carte et télécharger vos factures dans Facturation sur la page de votre compte. Le pass 7 jours et l’accès à vie sont un seul paiement, sans renouvellement.',
    },
    snapshotIntro:
      'Les outils PDF du quotidien, l’OCR et PDF en Word sont gratuits. Pro ajoute les téléchargements Modifier un PDF illimités et les outils d’IA : au mois, à l’année, pour 7 jours ou à vie.',
    snapshotRibbon: 'Formule Pro',
    snapshotCta: 'Obtenir {name}',
  },
};

export default pricing;
