import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

const nav: DeepPartial<Messages['nav']> = {
  items: {
    toolsFeatures: 'Outils',
    aiCopilot: 'Copilote IA',
    convert: 'Convertir',
    editPdf: 'Modifier un PDF',
    createPdf: 'Créer un PDF',
    pricing: 'Tarifs',
    home: 'Accueil',
    pdfTools: 'Outils PDF',
    aiWorkspace: 'Espace IA',
    dashboard: 'Tableau de bord',
    allTools: 'Tous les outils',
    filesCloud: 'Fichiers et cloud',
    mergePdf: 'Fusionner des PDF',
    splitPdf: 'Diviser un PDF',
    compressPdf: 'Compresser un PDF',
    pdfToJpg: 'PDF en JPG',
    imageToPdf: 'Image en PDF',
    organizePages: 'Organiser les pages',
    unlockPdf: 'Déverrouiller un PDF',
    cropPdf: 'Rogner un PDF',
    account: 'Compte',
    signInOrAccount: 'Connexion ou compte',
    subscription: 'Abonnement',
    settings: 'Paramètres',
    // Help & Support
    helpSupport: 'Aide et assistance',
    blog: 'Blog',
    pdfEditor: 'Éditeur PDF',
    askPdf: 'Interroger un PDF',
    aiSummarizer: 'Résumé par IA',
    pdfToWord: 'PDF en Word',
    protectPdf: 'Protéger un PDF',
    redactPdf: 'Caviarder un PDF',
    privacyFiles: 'Confidentialité et fichiers',
    privacyPolicy: 'Politique de confidentialité',
    termsOfUse: "Conditions d'utilisation",
    deleteAccount: 'Supprimer le compte',
    about: 'À propos',
    contact: 'Contact',
  },
  primary: 'Navigation principale',
  tryPremium: 'Essayer Premium',
  sections: {
    popularTools: 'Outils populaires',
    account: 'Compte',
    workspace: 'Espace de travail',
  },
  app: {
    workspaceNav: 'Navigation de l’espace de travail',
    coreTools: 'Outils essentiels',
    searchPlaceholder: 'Rechercher un outil…',
    localStatus: 'Outils locaux • Vos fichiers restent sur cet appareil',
  },
  footer: {
    about:
      'Des outils PDF en ligne pour modifier, convertir, organiser et comprendre vos documents. Les outils essentiels fonctionnent entièrement dans votre navigateur.',
    browserProcessing: 'Traitement dans le navigateur',
    noSignUp: 'Sans inscription',
    rights: '© {year} {brand}. Tous droits réservés.',

    legalNav: 'Mentions légales',
    localNote: 'Les outils essentiels fonctionnent localement dans votre navigateur',
    // Created by {brand}
    credit: 'Créé par {brand}',
    contact: 'Contact',
    support: 'Assistance',
    columns: {
      editing: 'Modification et rédaction',
      convert: 'Conversion et organisation',
      sign: 'Signature et protection',
      workspace: 'Espace de travail',
    },
  },
};

export default nav;
