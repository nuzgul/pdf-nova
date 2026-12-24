/**
 * Cloud drives (src/features/cloud-drives): "Open from" buttons under every tool's file picker, "Save to" buttons
 * on result cards, and the Connected drives card on /account. Sent with every tool page and the account page when
 * a drive is configured. {drive} is a provider name from `names`.
 */
const drives = {
  /** Brand names: keep them as they are unless the brand itself uses another name in your language. */
  names: {
    google: 'Google Drive',
    dropbox: 'Dropbox',
    /** Microsoft's own short name; the account card explains that SharePoint is included. */
    microsoft: 'OneDrive',
  },
  /** Under "Choose files". */
  import: {
    /** Before the provider buttons (short). */
    or: 'Or open from',
    /** Accessible name of a provider button. */
    one: 'Open a file from {drive}',
    many: 'Open files from {drive}',
    /** While the provider's window is open or the file downloads into this browser. */
    busy: 'Opening from {drive}…',
  },
  /** On the result card. */
  save: {
    /** Before the provider buttons (short). */
    label: 'Save to',
    /** Accessible name of a provider button. */
    to: 'Save to {drive}',
    busy: 'Saving to {drive}…',
    /** {name} = file name as saved (the drive may add a number if the name exists). */
    done: 'Saved to {drive} as {name}',
    /** Link to the saved file. */
    open: 'Open in {drive}',
  },
  cancel: 'Cancel',
  /** Connected drives card on /account. */
  account: {
    connect: 'Connect',
    disconnect: 'Disconnect',
    /** Accessible names of the buttons. */
    connectDrive: 'Connect {drive}',
    disconnectDrive: 'Disconnect {drive}',
    connected: 'Connected in this tab',
    notConnected: 'Not connected',
    busy: 'Connecting…',
    /** Under the OneDrive row. */
    microsoftNote: 'Personal, work or school accounts, including SharePoint libraries.',
  },
  /** Microsoft's file picker opens in a dialog on this page. */
  picker: {
    dialog: 'OneDrive file picker',
    close: 'Close',
  },
  errors: {
    popupBlocked: 'Your browser blocked the {drive} window. Allow pop-ups for this site, then try again.',
    denied: '{drive} did not give access. Try again and allow access to continue.',
    auth: 'Signing in to {drive} did not finish or has expired. Try again.',
    /** {name} = file name, {max} = whole number of megabytes. */
    tooLarge: '{name} is larger than {max} MB, the limit for this tool.',
    quota: 'Your {drive} storage is full.',
    network: 'Could not reach {drive}. Check your connection and try again.',
    failed: '{drive} reported an error. Try again.',
  },
};

export default drives;
