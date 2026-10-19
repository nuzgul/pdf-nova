import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

const home: DeepPartial<Messages['home']> = {
  meta: {
    title: 'PDF NOVA — Outils PDF gratuits : modifier, convertir, fusionner, signer',
    description:
      'Fusionnez, divisez, compressez, convertissez, modifiez et signez vos PDF gratuitement, dans votre navigateur : vos fichiers restent sur votre appareil.',
  },
  hero: {
    eyebrow: 'Espace PDF tout-en-un • Les outils essentiels fonctionnent dans votre navigateur',
    titleLine1: 'Tout ce qu’il faut pour vos PDF.',
    titleLine2: 'Au même endroit.',
    intro:
      'Modifiez, fusionnez, convertissez, signez et organisez vos PDF avec des outils gratuits dans le navigateur, OCR et protection par mot de passe compris. Parcourez l’annuaire complet pour trouver l’outil qu’il vous faut.',
    noUpload: 'Aucun envoi pour les outils locaux',
    noSignUp: 'Sans inscription',
    noWatermarks: 'Sans filigrane',
    previewNote:
      'Aperçu illustratif du studio. Les fonctions d’IA nécessitent un prestataire configuré et ne sont pas disponibles actuellement.',
  },
  marquee: 'Les {count} outils',
  preview: {
    savedLocally: 'ENREGISTRÉ EN LOCAL',
    pageOf: 'Page 1 sur 8',
    export: 'Exporter',
    pages: 'Pages (8)',
    editMode: 'Mode édition',
    textEdit: 'Texte modifié',
    quote: '« Article 4.1 : la clause de limitation de responsabilité s’applique à toutes les parties… »',
    font: 'Police : Inter Bold (incorporée)',
    saved: '✓ Enregistré',
    signedElectronically: 'Signé électroniquement',
    aiCopilot: 'Copilote IA',
    planned: 'PRO',
    summaryTitle: 'Synthèse',
    summaryText:
      'Risque principal : l’article 4.1 plafonne la responsabilité d’indemnisation à 30 jours d’honoraires.',
    jumpTo: 'Aller à la page 1, §4.1',
    language: 'Langue',
    languageValue: 'Anglais',
    translationPlanned: 'La traduction fait partie de Pro.',
    askPlaceholder: 'Posez une question sur ce PDF…',
  },
  brandTagline: 'Moteur documentaire',
  catalog: {
    eyebrow: 'Atelier documentaire // outils PDF',
    title: 'Catalogue d’instruments de précision',
    intro:
      'Des outils ciblés pour le travail documentaire de tous les jours. Choisissez un instrument et lancez-vous.',
    filterLabel: 'Filtrer les outils',
    popular: 'Outils populaires',
    groups: {
      edit: { label: 'Modifier et annoter', title: 'Modification et annotation de documents' },
      convert: { label: 'Convertir', title: 'Conversion, assemblage et extraction de texte' },
      organize: { label: 'Organiser', title: 'Pages et structure du document' },
      security: { label: 'Sécurité', title: 'Sécurité et confidentialité' },
      sign: { label: 'Signature et formulaires', title: 'Signatures et formulaires interactifs' },
      ai: { label: 'Analyse', title: 'Comparaison et analyse de documents' },
    },
    groupHeading: '■ Catégorie {number} : {title}',
    groupMeta: '{count} instruments // série {suite}',
    flagshipEyebrow: 'Instrument phare',
    flagshipTitle: '{tool} et annotation de documents',
    flagshipBody:
      'Ajoutez du texte, des images et des annotations. Reprenez le style du texte détecté grâce à des calques de remplacement visuels.',
    flagshipDetail: 'Manipulation directe des objets',
    inBrowser: 'Dans votre navigateur',
    notAvailable: 'Pas encore disponible',
    openTool: 'Ouvrir l’outil {tool}',
    launchEditor: 'Lancer l’éditeur',
    explore: 'Découvrir',
    allTools: 'Découvrir les {count} outils de l’annuaire',
  },
  security: {
    eyebrow: 'Architecture documentaire // Confidentialité et performances',
    title: 'Une façon plus légère de travailler vos PDF.',
    intro:
      'Commencez dans votre navigateur. Choisissez les outils locaux pour le quotidien, avec des limites claires pour les fonctions qui dépendent d’un serveur.',
    light: {
      eyebrow: 'Connaître le mode de traitement',
      title: 'Choisir le bon outil',
      items: [
        {
          title: 'Conversions dépendant d’un prestataire',
          body: 'Les conversions Office nécessitent un moteur serveur disponible. La disponibilité est indiquée avant de commencer.',
        },
        {
          title: 'L’IA est un service optionnel',
          body: 'Les outils d’IA nécessitent un prestataire configuré. Le traitement des données diffère de celui des outils PDF locaux.',
        },
        {
          title: 'Connaître les limites de la modification',
          body: 'Le remplacement de texte utilise un calque visuel. Le caviardage définitif est un outil distinct qui reconstruit les pages concernées.',
        },
      ],
      link: 'Vérifier la disponibilité des outils',
    },
    dark: {
      eyebrow: 'Espace documentaire dans le navigateur',
      tag: 'Outils essentiels locaux',
      title: 'PDF NOVA dans votre navigateur',
      items: [
        {
          title: 'Aucune installation',
          body: 'Ouvrez un outil et travaillez dans votre navigateur. Les moteurs PDF se chargent quand vous en avez besoin.',
        },
        {
          title: 'Vos fichiers restent sur votre appareil',
          body: 'Les outils locaux traitent les documents dans des workers du navigateur. Les fichiers ne sont pas envoyés pour ces opérations.',
        },
        {
          title: 'Reprenez là où vous en étiez',
          body: 'Le PDF actif vous suit d’un outil compatible à l’autre. La récupération locale restaure le fichier validé après une actualisation.',
        },
      ],
      link: 'Découvrir notre approche de la confidentialité',
    },
  },
  metrics: {
    label: 'Capacités de l’espace de travail',
    localLabel: '01 // Outils locaux',
    localNote: 'Outils disponibles dans le navigateur',
    accessLabel: '02 // Accès',
    accessValue: 'Sans inscription',
    accessNote: 'Commencez avec les outils locaux gratuits',
    documentsLabel: '03 // Documents',
    documentsValue: 'Une session',
    documentsNote: 'Réutilisez votre PDF dans les outils compatibles',
    privacyLabel: '04 // Confidentialité',
    privacyValue: 'Votre appareil',
    privacyNote: 'Traitement local pour les outils essentiels',
  },
  footer: {
    about:
      'Un espace documentaire ciblé. Les outils PDF essentiels fonctionnent en local, et la disponibilité des fonctions qui dépendent d’un prestataire est clairement indiquée.',
    privacyLink: 'Lire notre politique de confidentialité',
    columns: {
      editing: 'Modification et rédaction',
      convert: 'Conversion et organisation',
      sign: 'Signature et protection',
      workspace: 'Espace de travail',
    },
    links: {
      addHeaderFooter: 'En-tête et pied de page',
      formBuilder: 'Créateur de formulaires',
      allTools: 'Tous les outils',
      dashboard: 'Tableau de bord',
      files: 'Fichiers',
      pricing: 'Tarifs',
    },
    rights: '© {year} {brand}. Tous droits réservés.',
    tagline: 'Conçu pour un travail documentaire concentré',
  },
};

export default home;
