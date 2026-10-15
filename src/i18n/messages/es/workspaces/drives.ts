import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** es: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/drives.ts). Missing or '' keys fall back to English. */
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
    or: 'O abrir desde',
    // Open a file from {drive}
    one: 'Abrir un archivo desde {drive}',
    // Open files from {drive}
    many: 'Abrir archivos desde {drive}',
    // Opening from {drive}…
    busy: 'Abriendo desde {drive}…',
  },
  save: {
    // Save to
    label: 'Guardar en',
    // Save to {drive}
    to: 'Guardar en {drive}',
    // Saving to {drive}…
    busy: 'Guardando en {drive}…',
    // Saved to {drive} as {name}
    done: 'Guardado en {drive} como {name}',
    // Open in {drive}
    open: 'Abrir en {drive}',
  },
  // Cancel
  cancel: 'Cancelar',
  account: {
    // Connect
    connect: 'Conectar',
    // Disconnect
    disconnect: 'Desconectar',
    // Connect {drive}
    connectDrive: 'Conectar {drive}',
    // Disconnect {drive}
    disconnectDrive: 'Desconectar {drive}',
    // Connected in this tab
    connected: 'Conectado en esta pestaña',
    // Not connected
    notConnected: 'No conectado',
    // Connecting…
    busy: 'Conectando…',
    // Personal, work or school accounts, including SharePoint libraries.
    microsoftNote: 'Cuentas personales, profesionales o educativas, incluidas las bibliotecas de SharePoint.',
  },
  picker: {
    // OneDrive file picker
    dialog: 'Selector de archivos de OneDrive',
    // Close
    close: 'Cerrar',
  },
  errors: {
    // Your browser blocked the {drive} window. Allow pop-ups for this site, then try again.
    popupBlocked:
      'Su navegador bloqueó la ventana de {drive}. Permita las ventanas emergentes para este sitio y vuelva a intentarlo.',
    // {drive} did not give access. Try again and allow access to continue.
    denied: '{drive} no concedió el acceso. Vuelva a intentarlo y permita el acceso para continuar.',
    // Signing in to {drive} did not finish or has expired. Try again.
    auth: 'El inicio de sesión en {drive} no se completó o ha caducado. Vuelva a intentarlo.',
    // {name} is larger than {max} MB, the limit for this tool.
    tooLarge: '{name} supera los {max} MB, el límite de esta herramienta.',
    // Your {drive} storage is full.
    quota: 'Su almacenamiento de {drive} está lleno.',
    // Could not reach {drive}. Check your connection and try again.
    network: 'No se pudo conectar con {drive}. Compruebe su conexión y vuelva a intentarlo.',
    // {drive} reported an error. Try again.
    failed: '{drive} informó de un error. Vuelva a intentarlo.',
  },
};

export default drives;
