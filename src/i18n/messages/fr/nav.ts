import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

const nav: DeepPartial<Messages['nav']> = {
  items: {
    toolsFeatures: 'Outils et fonctionnalités',
    aiCopilot: 'Copilote IA',
    convert: 'Convertir',
    editPdf: 'Modifier un PDF',
    createPdf: 'Créer un PDF',
    pricing: 'Tarifs',
    homeDashboard: 'Tableau de bord',
    dashboard: 'Tableau de bord',
    pdfStudio: 'Studio PDF',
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
    pdfEditor: 'Éditeur PDF',
    askPdf: 'Interroger un PDF',
    aiSummarizer: 'Résumé par IA',
    pdfToWord: 'PDF en Word',
    protectPdf: 'Protéger un PDF',
    redactPdf: 'Caviarder un PDF',
    privacyFiles: 'Confidentialité et fichiers',
  },
  primary: 'Navigation principale',
  tryBrand: 'Essayer {brand}',
  sections: {
    popularTools: 'Outils populaires',
    account: 'Compte',
    workspace: 'Espace de travail',
    toolsStudio: 'Studio d’outils',
  },
  app: {
    studio: 'STUDIO',
    workspaceNav: 'Navigation de l’espace de travail',
    coreTools: 'Outils essentiels',
    local: 'Local',
    localNote: 'Les outils locaux gardent vos fichiers sur cet appareil',
    searchPlaceholder: 'Rechercher un outil… (⌘K)',
    localStatus: 'Outils locaux • Vos fichiers restent sur cet appareil',
  },
  footer: {
    about:
      'Des outils PDF en ligne pour modifier, convertir, organiser et comprendre vos documents. Les outils essentiels fonctionnent entièrement dans votre navigateur.',
    browserProcessing: 'Traitement dans le navigateur',
    noSignUp: 'Sans inscription',
    rights: '© {year} {brand}. Tous droits réservés.',
    localNote: 'Les outils essentiels fonctionnent localement dans votre navigateur',
    columns: {
      workspace: 'Espace de travail',
      productivity: 'Productivité',
      securityLegal: 'Sécurité et confidentialité',
    },
  },
};

export default nav;
