import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/cloud-shared.ts). Missing or '' keys fall back to English. */
const cloudShared: DeepPartial<WorkspaceMessages['cloud-shared']> = {
  upload: {
    // This tool runs on our server: your file is sent over an encrypted connection, processed, and returned to you. PDF NOVA does not keep it after the request.
    file: 'Cet outil s’exécute sur notre serveur : votre fichier est envoyé via une connexion chiffrée, traité, puis renvoyé. PDF NOVA ne le conserve pas une fois la requête terminée.',
    // This tool runs on our server: your PDF is sent over an encrypted connection, processed, and returned to you. PDF NOVA does not keep it after the request.
    pdf: 'Cet outil s’exécute sur notre serveur : votre PDF est envoyé via une connexion chiffrée, traité, puis renvoyé. PDF NOVA ne le conserve pas une fois la requête terminée.',
    // Privacy details
    privacy: 'Détails sur la confidentialité',
  },
  upgrade: {
    // See plans
    seePlans: 'Voir les offres',
    // Sign in
    signIn: 'Se connecter',
    // This tool is part of the {plan} plan.
    required: 'Cet outil fait partie de l’offre {plan}.',
  },
  allowance: {
    // AI allowance: {percent}% used this month · renews on {date}
    used: 'Allocation d’IA : {percent} % utilisés ce mois-ci · renouvelée le {date}',
    // This month’s AI allowance is used up · renews on {date}
    usedUp: 'L’allocation d’IA de ce mois est épuisée · renouvelée le {date}',
  },
  // {size} • uploaded only when you start
  fileSummary: '{size} • envoyé uniquement au lancement du traitement',
  rejected: {
    // This file type is not supported by this tool.
    type: 'Ce type de fichier n’est pas pris en charge par cet outil.',
    // Files up to {max} MB are supported. Compress or split the file first, then try again.
    size: 'Les fichiers jusqu’à {max} Mo sont pris en charge. Compressez ou divisez d’abord le fichier, puis réessayez.',
  },
  // Checksum computed on this device for the file you received.
  checksumNote: 'Somme de contrôle calculée sur cet appareil pour le fichier que vous avez reçu.',
};

export default cloudShared;
