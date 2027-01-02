import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/drives.ts). Missing or '' keys fall back to English. */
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
    or: 'Oder öffnen aus',
    // Open a file from {drive}
    one: 'Datei aus {drive} öffnen',
    // Open files from {drive}
    many: 'Dateien aus {drive} öffnen',
    // Opening from {drive}…
    busy: 'Wird aus {drive} geöffnet…',
  },
  save: {
    // Save to
    label: 'Speichern in',
    // Save to {drive}
    to: 'In {drive} speichern',
    // Saving to {drive}…
    busy: 'Wird in {drive} gespeichert…',
    // Saved to {drive} as {name}
    done: 'In {drive} als {name} gespeichert',
    // Open in {drive}
    open: 'In {drive} öffnen',
  },
  // Cancel
  cancel: 'Abbrechen',
  account: {
    // Connect
    connect: 'Verbinden',
    // Disconnect
    disconnect: 'Trennen',
    // Connect {drive}
    connectDrive: '{drive} verbinden',
    // Disconnect {drive}
    disconnectDrive: '{drive} trennen',
    // Connected in this tab
    connected: 'In diesem Tab verbunden',
    // Not connected
    notConnected: 'Nicht verbunden',
    // Connecting…
    busy: 'Wird verbunden…',
    // Personal, work or school accounts, including SharePoint libraries.
    microsoftNote: 'Private, Geschäfts- oder Schulkonten, einschließlich SharePoint-Bibliotheken.',
  },
  picker: {
    // OneDrive file picker
    dialog: 'OneDrive-Dateiauswahl',
    // Close
    close: 'Schließen',
  },
  errors: {
    // Your browser blocked the {drive} window. Allow pop-ups for this site, then try again.
    popupBlocked:
      'Ihr Browser hat das {drive}-Fenster blockiert. Erlauben Sie Pop-ups für diese Website und versuchen Sie es erneut.',
    // {drive} did not give access. Try again and allow access to continue.
    denied: '{drive} hat keinen Zugriff gewährt. Versuchen Sie es erneut und erlauben Sie den Zugriff.',
    // Signing in to {drive} did not finish or has expired. Try again.
    auth: 'Die Anmeldung bei {drive} wurde nicht abgeschlossen oder ist abgelaufen. Versuchen Sie es erneut.',
    // {name} is larger than {max} MB, the limit for this tool.
    tooLarge: '{name} ist größer als {max} MB, das Limit dieses Werkzeugs.',
    // Your {drive} storage is full.
    quota: 'Ihr {drive}-Speicher ist voll.',
    // Could not reach {drive}. Check your connection and try again.
    network: '{drive} ist nicht erreichbar. Prüfen Sie Ihre Verbindung und versuchen Sie es erneut.',
    // {drive} reported an error. Try again.
    failed: '{drive} hat einen Fehler gemeldet. Versuchen Sie es erneut.',
  },
};

export default drives;
