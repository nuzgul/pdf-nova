import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/drives.ts). Missing or '' keys fall back to English. */
const drives: DeepPartial<WorkspaceMessages['drives']> = {
  names: {
    // Google Drive
    google: 'Google Drive',
    // Dropbox
    dropbox: 'Dropbox',
    // OneDrive
    microsoft: 'OneDrive',
  },
  import: {
    // Or open from
    or: 'Ou ouvrir depuis',
    // Open a file from {drive}
    one: 'Ouvrir un fichier depuis {drive}',
    // Open files from {drive}
    many: 'Ouvrir des fichiers depuis {drive}',
    // Opening from {drive}…
    busy: 'Ouverture depuis {drive}…',
  },
  save: {
    // Save to
    label: 'Enregistrer dans',
    // Save to {drive}
    to: 'Enregistrer dans {drive}',
    // Saving to {drive}…
    busy: 'Enregistrement dans {drive}…',
    // Saved to {drive} as {name}
    done: 'Enregistré dans {drive} sous le nom {name}',
    // Open in {drive}
    open: 'Ouvrir dans {drive}',
  },
  // Cancel
  cancel: 'Annuler',
  account: {
    // Connect
    connect: 'Connecter',
    // Disconnect
    disconnect: 'Déconnecter',
    // Connect {drive}
    connectDrive: 'Connecter {drive}',
    // Disconnect {drive}
    disconnectDrive: 'Déconnecter {drive}',
    // Connected in this tab
    connected: 'Connecté dans cet onglet',
    // Not connected
    notConnected: 'Non connecté',
    // Connecting…
    busy: 'Connexion…',
    // Personal, work or school accounts, including SharePoint libraries.
    microsoftNote: 'Comptes personnels, professionnels ou scolaires, bibliothèques SharePoint comprises.',
  },
  picker: {
    // OneDrive file picker
    dialog: 'Sélecteur de fichiers OneDrive',
    // Close
    close: 'Fermer',
  },
  errors: {
    // Your browser blocked the {drive} window. Allow pop-ups for this site, then try again.
    popupBlocked:
      'Votre navigateur a bloqué la fenêtre {drive}. Autorisez les fenêtres pop-up pour ce site, puis réessayez.',
    // {drive} did not give access. Try again and allow access to continue.
    denied: '{drive} n’a pas donné l’accès. Réessayez et autorisez l’accès pour continuer.',
    // Signing in to {drive} did not finish or has expired. Try again.
    auth: 'La connexion à {drive} n’a pas abouti ou a expiré. Réessayez.',
    // {name} is larger than {max} MB, the limit for this tool.
    tooLarge: '{name} dépasse {max} Mo, la limite de cet outil.',
    // Your {drive} storage is full.
    quota: 'Votre espace {drive} est plein.',
    // Could not reach {drive}. Check your connection and try again.
    network: 'Impossible de joindre {drive}. Vérifiez votre connexion et réessayez.',
    // {drive} reported an error. Try again.
    failed: '{drive} a signalé une erreur. Réessayez.',
  },
};

export default drives;
