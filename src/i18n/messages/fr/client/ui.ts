import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../../en';

// Les espaces insécables (U+00A0) avant ? ! : ; et dans « » sont écrites telles quelles dans les textes.
const ui: DeepPartial<Messages['client']['ui']> = {
  account: {
    menuLabel: 'Menu du compte',
    menuLabelFor: 'Menu du compte de {name}',
    menu: 'Compte',
    dashboard: 'Tableau de bord',
    account: 'Compte',
    // Billing & subscription
    billing: 'Facturation et abonnement',
    signOut: 'Se déconnecter',
    notConfigured:
      'Les comptes ne sont pas encore disponibles sur ce site. Tous les outils gratuits fonctionnent sans compte.',
    unavailable: 'Les comptes sont indisponibles pour le moment. Les outils gratuits restent utilisables.',
    continueAsGuest: 'Continuer sans compte',
    signIn: 'Se connecter',
    createAccount: 'Créer un compte',
    freeWithoutAccount: 'Les outils gratuits fonctionnent sans compte.',
  },

  finder: {
    dialogLabel: 'Trouver un outil',
    searchLabel: 'Rechercher un outil',
    searchPlaceholder: 'Rechercher un outil, p. ex. fusionner, compresser, OCR',
    resultsLabel: 'Outils',
    loadFailed: 'Impossible de charger les outils. Veuillez réessayer.',
    loading: 'Chargement…',
    noMatch: 'Aucun outil ne correspond à « {query} ».',
    fieldPlaceholder: 'Rechercher un outil PDF…',
    clear: 'Effacer la recherche',
    suggested: 'Outils populaires',
    browseAll: 'Parcourir les {count} outils',
    hintNavigate: 'naviguer',
    hintOpen: 'ouvrir',
    hintClose: 'fermer',
    hintEscape: 'échap',
    notAvailable: 'Pas encore disponible',
  },

  quickOpen: {
    newUpload: 'Nouveau / Importer',
    dialogLabel: 'Ouvrir un fichier',
    close: 'Fermer',
  },

  sidebar: {
    show: 'Développer la barre latérale',
    hide: 'Réduire la barre latérale',
  },

  theme: {
    toggle: 'Basculer entre le thème clair et le thème sombre',
  },

  documentGuard: {
    title: 'Modifications non enregistrées',
    closeAndRemove:
      'Fermer ce document et supprimer ses données de récupération locales ? Vous avez des modifications pas encore téléchargées.',
    saveBeforeLeaving: 'Enregistrer vos modifications avant de quitter cet outil ?',
    saveFailed:
      'Le document n’a pas pu être enregistré. Restez ici pour résoudre l’erreur, ou abandonnez vos modifications.',
    cancel: 'Annuler',
    discard: 'Abandonner les modifications',
    saving: 'Enregistrement…',
    storageFull:
      'Le stockage du navigateur est indisponible ou plein. Ce document n’est disponible que dans cet onglet ; gardez-en une copie téléchargée avant de fermer.',
    recoveryUnavailable:
      'La récupération de documents n’est pas disponible dans ce navigateur. Gardez une copie téléchargée avant de fermer.',
    saveAndContinue: 'Enregistrer et continuer',
  },

  quickStart: {
    unsupported: 'Veuillez choisir un PDF ou une image (JPG, PNG, WebP).',
    tooLarge: 'Les fichiers de plus de {max} Mo ne sont pas pris en charge dans le navigateur.',
    chooseLocalFile: 'Choisir un fichier local',
    choosePdf: 'Choisir un PDF',
    choosePdfOrImage: 'Choisir un PDF ou une image',
    exploreAll: 'Explorer les {count} outils',
    dropHint: 'ou déposez des fichiers ici ({max} Mo max.)',
    filesSelected: '{count} fichiers sélectionnés',
    clearSelection: 'Effacer la sélection',
    whatToDo: 'Que souhaitez-vous faire ?',
    pickFromDirectory: 'Choisissez un outil dans le {directory} pour continuer.',
    toolsDirectory: 'répertoire des outils',
    instantInBrowser: 'Traitement instantané dans le navigateur',
    staysOnDevice: 'Vos fichiers restent sur votre appareil',
    multiFile: 'Plusieurs fichiers à la fois',
  },

  directory: {
    searchLabel: 'Rechercher un outil',
    searchPlaceholder: 'Rechercher parmi {count} outils, p. ex. OCR, fusionner, masquer',
    filterLabel: 'Filtrer par formule',
    filterAll: 'Tous',
    filterFree: 'Gratuits',
    filterPro: 'Fonctions Pro',
    layoutLabel: 'Affichage',
    gridView: 'Vue en grille',
    listView: 'Vue en liste',
  },

  toolList: {
    loadFailed: 'Impossible de charger la vue en liste.',
    noMatch: 'Aucun outil ne correspond à votre recherche.',
    columnTool: 'Outil et fonction',
    columnCategory: 'Catégorie',
    columnProcessing: 'Traitement',
    columnTier: 'Formule',
    columnAction: 'Action',
    processingLocal: 'S’exécute dans votre navigateur',
    processingHybrid: 'Navigateur + cloud sécurisé',
    processingCloud: 'Traitement dans le cloud sécurisé',
    available: 'Disponible',
    comingSoon: 'Bientôt disponible',
    free: 'Gratuit',
    pro: 'Pro',
    run: 'Lancer',
    launch: 'Ouvrir',
  },
};

export default ui;
