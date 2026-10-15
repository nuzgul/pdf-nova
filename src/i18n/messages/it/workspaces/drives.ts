import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** it: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/drives.ts). Missing or '' keys fall back to English. */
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
    or: 'Oppure apri da',
    // Open a file from {drive}
    one: 'Apri un file da {drive}',
    // Open files from {drive}
    many: 'Apri file da {drive}',
    // Opening from {drive}…
    busy: 'Apertura da {drive}…',
  },
  save: {
    // Save to
    label: 'Salva su',
    // Save to {drive}
    to: 'Salva su {drive}',
    // Saving to {drive}…
    busy: 'Salvataggio su {drive}…',
    // Saved to {drive} as {name}
    done: 'Salvato su {drive} come {name}',
    // Open in {drive}
    open: 'Apri in {drive}',
  },
  // Cancel
  cancel: 'Annulla',
  account: {
    // Connect
    connect: 'Collega',
    // Disconnect
    disconnect: 'Scollega',
    // Connect {drive}
    connectDrive: 'Collega {drive}',
    // Disconnect {drive}
    disconnectDrive: 'Scollega {drive}',
    // Connected in this tab
    connected: 'Collegato in questa scheda',
    // Not connected
    notConnected: 'Non collegato',
    // Connecting…
    busy: 'Collegamento…',
    // Personal, work or school accounts, including SharePoint libraries.
    microsoftNote: 'Account personali, di lavoro o della scuola, comprese le raccolte SharePoint.',
  },
  picker: {
    // OneDrive file picker
    dialog: 'Selezione file di OneDrive',
    // Close
    close: 'Chiudi',
  },
  errors: {
    // Your browser blocked the {drive} window. Allow pop-ups for this site, then try again.
    popupBlocked:
      'Il browser ha bloccato la finestra di {drive}. Consenti i pop-up per questo sito, poi riprova.',
    // {drive} did not give access. Try again and allow access to continue.
    denied: '{drive} non ha concesso l’accesso. Riprova e consenti l’accesso per continuare.',
    // Signing in to {drive} did not finish or has expired. Try again.
    auth: 'L’accesso a {drive} non è stato completato o è scaduto. Riprova.',
    // {name} is larger than {max} MB, the limit for this tool.
    tooLarge: '{name} supera {max} MB, il limite di questo strumento.',
    // Your {drive} storage is full.
    quota: 'Lo spazio di {drive} è pieno.',
    // Could not reach {drive}. Check your connection and try again.
    network: 'Impossibile raggiungere {drive}. Controlla la connessione e riprova.',
    // {drive} reported an error. Try again.
    failed: '{drive} ha segnalato un errore. Riprova.',
  },
};

export default drives;
