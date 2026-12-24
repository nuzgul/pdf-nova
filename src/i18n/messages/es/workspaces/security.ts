import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** es: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/security.ts). Missing or '' keys fall back to English. */
const security: DeepPartial<WorkspaceMessages['security']> = {
  passwords: {
    // Passwords
    title: 'Contraseñas',
    // Password to open
    open: 'Contraseña para abrir',
    // Confirm password
    confirm: 'Confirmar contraseña',
    // The passwords do not match.
    mismatch: 'Las contraseñas no coinciden.',
    // Permissions password
    owner: 'Contraseña de permisos',
    // Permissions password (optional)
    ownerOptional: 'Contraseña de permisos (opcional)',
    // Needed to change or remove the restrictions. Must differ from the open password.
    ownerHint:
      'Necesaria para cambiar o quitar las restricciones. Debe ser distinta de la contraseña para abrir.',
    // We can’t recover a forgotten password — nothing is stored or sent anywhere.
    noRecovery:
      'No podemos recuperar una contraseña olvidada: no se almacena ni se envía nada a ningún sitio.',
    // Show password to open
    showOpen: 'Mostrar la contraseña para abrir',
    // Hide password to open
    hideOpen: 'Ocultar la contraseña para abrir',
    // Show confirm password
    showConfirm: 'Mostrar la confirmación de contraseña',
    // Hide confirm password
    hideConfirm: 'Ocultar la confirmación de contraseña',
    // Show permissions password
    showOwner: 'Mostrar la contraseña de permisos',
    // Hide permissions password
    hideOwner: 'Ocultar la contraseña de permisos',
    // Show document password
    showDocument: 'Mostrar la contraseña del documento',
    // Hide document password
    hideDocument: 'Ocultar la contraseña del documento',
    // Estimated strength
    strengthLabel: 'Seguridad estimada',
    // {label} (~{bits} bits)
    strengthValue: '{label} (~{bits} bits)',
    // Weak
    weak: 'Débil',
    // Fair
    fair: 'Aceptable',
    // Strong
    strong: 'Fuerte',
    // Very strong
    veryStrong: 'Muy fuerte',
    // Password
    unlockTitle: 'Contraseña',
    // Document password
    document: 'Contraseña del documento',
    // This PDF opens freely but restricts some actions: enter its permissions (owner) password.
    ownerOnlyHint:
      'Este PDF se abre libremente pero restringe algunas acciones: introduzca su contraseña de permisos (de propietario).',
    // The password that opens the PDF, or its permissions (owner) password.
    documentHint: 'La contraseña que abre el PDF o su contraseña de permisos (de propietario).',
    // Only unlock files you are allowed to. Forgotten passwords can’t be recovered or guessed here.
    unlockNote:
      'Desbloquee solo los archivos que tenga permiso para desbloquear. Aquí no se pueden recuperar ni adivinar las contraseñas olvidadas.',
  },
  encryption: {
    // Encryption
    title: 'Cifrado',
    // AES-256 (PDF 2.0 standard). Opens in Adobe Acrobat X and later, browsers, and current PDF apps.
    protect:
      'AES-256 (estándar PDF 2.0). Se abre en Adobe Acrobat X y posteriores, en los navegadores y en las aplicaciones de PDF actuales.',
    // Runs on this device with qpdf. The file and password never leave your browser.
    unlock:
      'Se ejecuta en este dispositivo con qpdf. El archivo y la contraseña nunca salen de su navegador.',
  },
  file: {
    // Choose a PDF
    choose: 'Elegir un PDF',
    // Preview
    previewTitle: 'Vista previa',
    // This PDF needs a password to open. It will be shown here once unlocked.
    previewNeedsPassword:
      'Este PDF necesita una contraseña para abrirse. Se mostrará aquí una vez desbloqueado.',
    // Reading the file…
    reading: 'Leyendo el archivo…',
    // This PDF isn’t password-protected
    notProtectedTitle: 'Este PDF no está protegido con contraseña',
    // There is nothing to unlock.
    notProtectedBody: 'No hay nada que desbloquear.',
    // Protect it instead
    protectInstead: 'Protegerlo en su lugar',
    // This PDF could not be read.
    unreadable: 'No se ha podido leer este PDF.',
  },
  office: {
    // Choose a PDF, Word or Excel file
    choose: 'Elija un archivo PDF, Word o Excel',
    // AES-256, the encryption Microsoft Office uses. Opens with the password in Word, Excel and PowerPoint 2010 and later, and in LibreOffice.
    encryption:
      'AES-256, el cifrado que usa Microsoft Office. Se abre con la contraseña en Word, Excel y PowerPoint 2010 y posteriores, y en LibreOffice.',
    // Word, Excel and PowerPoint files are encrypted on this device. They have no preview here.
    noPreview:
      'Los archivos de Word, Excel y PowerPoint se cifran en este dispositivo. Aquí no tienen vista previa.',
    // Printing and copying permissions exist for PDFs only. This file gets a password that is needed to open it.
    permissionsNote:
      'Los permisos de impresión y copia solo existen para los PDF. Este archivo recibe una contraseña necesaria para abrirlo.',
    // Your file is protected
    protectedTitle: 'Su archivo está protegido',
    // Word, Excel, PowerPoint and LibreOffice now ask for the password to open this file.
    protectedNote: 'Word, Excel, PowerPoint y LibreOffice ahora piden la contraseña para abrir este archivo.',
    // This file could not be read as a Word, Excel or PowerPoint document.
    unreadable: 'Este archivo no se pudo leer como documento de Word, Excel o PowerPoint.',
    // This file is already password-protected or uses an old format (.doc, .xls, .ppt). Save it as .docx, .xlsx or .pptx first.
    legacy:
      'Este archivo ya está protegido con contraseña o usa un formato antiguo (.doc, .xls, .ppt). Guárdelo primero como .docx, .xlsx o .pptx.',
    // Office passwords can have at most 255 characters.
    passwordTooLong: 'Las contraseñas de Office pueden tener como máximo 255 caracteres.',
  },
  actions: {
    // Encrypt & Download
    encrypt: 'Cifrar y descargar',
    // Unlock & Download
    unlock: 'Desbloquear y descargar',
  },
  steps: {
    // Enter a password to open the PDF.
    needPassword: 'Introduzca una contraseña para abrir el PDF.',
    // Encrypting with AES-256…
    encrypting: 'Cifrando con AES-256…',
    // Checking the password and removing protection…
    unlocking: 'Comprobando la contraseña y quitando la protección…',
    // AES-256 encrypted
    encryptedDetail: 'Cifrado con AES-256',
    // No password
    unlockedDetail: 'Sin contraseña',
    // Your PDF is protected
    protectedTitle: 'Su PDF está protegido',
    // Your PDF is unlocked
    unlockedTitle: 'Su PDF está desbloqueado',
    // Verified: the new file needs the password to open and has the permissions you chose.
    protectedVerified:
      'Verificado: el archivo nuevo necesita la contraseña para abrirse y tiene los permisos que ha elegido.',
    // Verified: the new file opens without a password and has no restrictions.
    unlockedVerified: 'Verificado: el archivo nuevo se abre sin contraseña y no tiene restricciones.',
  },
  permissions: {
    // Permissions
    title: 'Permisos',
    // Printing
    printing: 'Impresión',
    // Allowed
    allowed: 'Permitida',
    // Low quality
    lowQuality: 'Baja calidad',
    // Blocked
    blocked: 'Bloqueada',
    // Allow copying text and images
    allowCopying: 'Permitir copiar texto e imágenes',
    // Allow editing, forms and comments
    allowEditing: 'Permitir la edición, los formularios y los comentarios',
    // Restrictions need a permissions password. Most PDF apps honour them, but they are not a substitute for the open password.
    restricted:
      'Las restricciones necesitan una contraseña de permisos. La mayoría de las aplicaciones de PDF las respetan, pero no sustituyen a la contraseña para abrir.',
    // No restrictions: anyone with the open password can print, copy and edit.
    unrestricted:
      'Sin restricciones: cualquiera que tenga la contraseña para abrir puede imprimir, copiar y editar.',
  },
  found: {
    // Protection found
    title: 'Protección encontrada',
    // Reading the file…
    reading: 'Leyendo el archivo…',
    // Add a PDF to see how it is protected.
    addFile: 'Añada un PDF para ver cómo está protegido.',
    // Password to open
    passwordToOpen: 'Contraseña para abrir',
    // Required
    required: 'Obligatoria',
    // Not required
    notRequired: 'No obligatoria',
    // Encryption
    encryption: 'Cifrado',
    // Hidden until unlocked
    hidden: 'Oculto hasta que se desbloquee',
    // RC4 (weak)
    rc4: 'RC4 (débil)',
    // Restrictions
    restrictions: 'Restricciones',
    // Printing
    printing: 'Impresión',
    // Copying
    copying: 'Copia',
    // Editing
    editing: 'Edición',
    // Hidden
    unknown: 'Oculto',
    // Not encrypted.
    notEncrypted: 'Sin cifrar.',
  },
  failures: {
    // This file could not be read as a PDF. Try Repair PDF first.
    unreadable: 'No se ha podido leer este archivo como PDF. Pruebe antes con Reparar PDF.',
    // Enter a password.
    enterPassword: 'Introduzca una contraseña.',
    // To restrict printing, copying or editing, set a permissions password that differs from the open password.
    ownerPasswordNeeded:
      'Para restringir la impresión, la copia o la edición, establezca una contraseña de permisos distinta de la contraseña para abrir.',
    // This PDF is already password-protected. Unlock it first, then protect it again.
    alreadyEncrypted:
      'Este PDF ya está protegido con contraseña. Desbloquéelo primero y luego vuelva a protegerlo.',
    // This PDF could not be encrypted. Try Repair PDF first.
    encryptFailed: 'No se ha podido cifrar este PDF. Pruebe antes con Reparar PDF.',
    // The protected file could not be verified, so it was not saved.
    protectedNotVerified: 'No se ha podido verificar el archivo protegido, así que no se ha guardado.',
    // This PDF isn’t password-protected, so there is nothing to unlock.
    notEncrypted: 'Este PDF no está protegido con contraseña, así que no hay nada que desbloquear.',
    // That password is not correct.
    wrongPassword: 'Esa contraseña no es correcta.',
    // Enter the permissions (owner) password to remove the restrictions.
    enterOwnerPassword:
      'Introduzca la contraseña de permisos (de propietario) para quitar las restricciones.',
    // That password opens the PDF, but its author also restricted printing, copying or editing. Enter the permissions (owner) password to remove all protection.
    userPasswordRestricted:
      'Esa contraseña abre el PDF, pero su autor también ha restringido la impresión, la copia o la edición. Introduzca la contraseña de permisos (de propietario) para quitar toda la protección.',
    // This PDF opens without a password, but its author restricted printing, copying or editing. Enter the permissions (owner) password to remove the restrictions.
    opensRestricted:
      'Este PDF se abre sin contraseña, pero su autor ha restringido la impresión, la copia o la edición. Introduzca la contraseña de permisos (de propietario) para quitar las restricciones.',
    // This PDF could not be decrypted. It may be damaged.
    decryptFailed: 'No se ha podido descifrar este PDF. Puede que esté dañado.',
    // The unlocked file could not be verified, so it was not saved.
    unlockedNotVerified: 'No se ha podido verificar el archivo desbloqueado, así que no se ha guardado.',
    // The encryption engine stopped unexpectedly.
    engineStopped: 'El motor de cifrado se ha detenido inesperadamente.',
    // The encryption engine stopped responding. Please try again.
    engineNotResponding: 'El motor de cifrado ha dejado de responder. Inténtelo de nuevo.',
    // The encryption engine could not start. Check your connection and try again.
    engineNotStarted:
      'No se ha podido iniciar el motor de cifrado. Compruebe su conexión e inténtelo de nuevo.',
  },
};

export default security;
