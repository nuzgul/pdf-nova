import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../../en';

// Les espaces insécables (U+00A0) avant ? ! : ; et dans « » sont écrites telles quelles dans les textes.
const workspace: DeepPartial<Messages['client']['workspace']> = {
  skeleton: {
    loading: 'Chargement de l’outil',
  },

  maintenance: {
    title: 'En maintenance — nous revenons bientôt avec des fonctionnalités encore plus cool',
  },

  addFiles: {
    chooseFiles: 'Choisir des fichiers',
    chooseFile: 'Choisir un fichier',
    dropFilesHint: 'ou déposez des fichiers ici — {max} Mo maximum chacun',
    dropFileHint: 'ou déposez un fichier ici — {max} Mo maximum',
    addFromComputer: '+ Ajouter des fichiers depuis l’ordinateur',
    dropDirectlyHint: 'ou déposez des fichiers directement ici',
  },

  processing: {
    onDevice: 'Sur cet appareil',
    onServer: 'Sur notre serveur',
    cancel: 'Annuler',
  },

  error: {
    dismiss: 'Fermer',
    // Get help
    getHelp: 'Obtenir de l’aide',
  },

  result: {
    title: 'Votre fichier est prêt',
    download: 'Télécharger',
    downloadFile: 'Télécharger {name}',
    smaller: '({percent} % plus léger)',
    useFileElsewhere: 'Utiliser ce fichier dans un autre outil',
    useFilesElsewhere: 'Utiliser ces fichiers dans un autre outil',
    checksumLabel: 'Somme de contrôle SHA-256',
    copyChecksum: 'Copier la somme de contrôle complète',
    copied: 'Copié',
    checksumNote: 'Créé sur cet appareil. Vos fichiers n’ont pas été envoyés.',
    startOver: 'Recommencer',
  },

  fileRow: {
    reading: 'Lecture… • {size}',
    encrypted: 'Protégé par mot de passe — déverrouillez-le d’abord',
    invalid: 'PDF illisible',
    pages: { one: '{count} page', other: '{count} pages' },
    reorder: 'Réorganiser {name} (position {position}). Utilisez les flèches pour déplacer.',
    removeLabel: 'Retirer {name}',
    remove: 'Retirer le fichier',
  },

  sourceFile: {
    pages: { one: '{count} page', other: '{count} pages' },
    closeLabel: 'Fermer le document : {name}',
    close: 'Fermer le document',
    encrypted: 'Ce PDF est protégé par mot de passe. Déverrouillez-le d’abord, puis ouvrez-le ici.',
    invalid: 'Ce fichier n’a pas pu être lu comme un PDF. Il est peut-être endommagé.',
  },

  pageGrid: {
    page: 'Page {number}',
    pageShort: 'p. {number}',
    excluded: 'Exclue',
  },

  pageThumbnail: {
    previewUnavailable: 'Aperçu indisponible',
  },

  stampPreview: {
    previewOf: 'Aperçu de la page {number}',
    previousPage: 'Page précédente',
    nextPage: 'Page suivante',
    pageOf: 'Page {page} sur {total}',
  },

  task: {
    preparing: 'Préparation…',
    genericError: 'Une erreur est survenue lors du traitement de votre fichier. Veuillez réessayer.',
  },

  files: {
    onlyPdf: 'Seuls les fichiers PDF peuvent être ajoutés ici.',
    onlyPdfOrImage: 'Seuls les fichiers PDF et les images (JPG, PNG, WebP) peuvent être ajoutés ici.',
    imageUnreadable: 'Cette image est illisible. Essayez un fichier JPG ou PNG.',
    onlyImages: 'Seules les images JPG, PNG, WebP, GIF et BMP peuvent être ajoutées ici.',
    tooLarge: 'Les fichiers de plus de {max} Mo ne peuvent pas être traités dans le navigateur.',
  },
};

export default workspace;
