import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/security.ts). Missing or '' keys fall back to English. */
const security: DeepPartial<WorkspaceMessages['security']> = {
  passwords: {
    // Passwords
    title: 'Mots de passe',
    // Password to open
    open: 'Mot de passe d’ouverture',
    // Confirm password
    confirm: 'Confirmer le mot de passe',
    // The passwords do not match.
    mismatch: 'Les mots de passe ne correspondent pas.',
    // Permissions password
    owner: 'Mot de passe des autorisations',
    // Permissions password (optional)
    ownerOptional: 'Mot de passe des autorisations (facultatif)',
    // Needed to change or remove the restrictions. Must differ from the open password.
    ownerHint:
      'Nécessaire pour modifier ou supprimer les restrictions. Doit être différent du mot de passe d’ouverture.',
    // We can’t recover a forgotten password — nothing is stored or sent anywhere.
    noRecovery:
      'Nous ne pouvons pas récupérer un mot de passe oublié — rien n’est enregistré ni envoyé nulle part.',
    // Show password to open
    showOpen: 'Afficher le mot de passe d’ouverture',
    // Hide password to open
    hideOpen: 'Masquer le mot de passe d’ouverture',
    // Show confirm password
    showConfirm: 'Afficher la confirmation du mot de passe',
    // Hide confirm password
    hideConfirm: 'Masquer la confirmation du mot de passe',
    // Show permissions password
    showOwner: 'Afficher le mot de passe des autorisations',
    // Hide permissions password
    hideOwner: 'Masquer le mot de passe des autorisations',
    // Show document password
    showDocument: 'Afficher le mot de passe du document',
    // Hide document password
    hideDocument: 'Masquer le mot de passe du document',
    // Estimated strength
    strengthLabel: 'Robustesse estimée',
    // {label} (~{bits} bits)
    strengthValue: '{label} (~{bits} bits)',
    // Weak
    weak: 'Faible',
    // Fair
    fair: 'Moyenne',
    // Strong
    strong: 'Robuste',
    // Very strong
    veryStrong: 'Très robuste',
    // Password
    unlockTitle: 'Mot de passe',
    // Document password
    document: 'Mot de passe du document',
    // This PDF opens freely but restricts some actions: enter its permissions (owner) password.
    ownerOnlyHint:
      'Ce PDF s’ouvre librement mais restreint certaines actions : saisissez son mot de passe des autorisations (propriétaire).',
    // The password that opens the PDF, or its permissions (owner) password.
    documentHint: 'Le mot de passe qui ouvre le PDF, ou son mot de passe des autorisations (propriétaire).',
    // Only unlock files you are allowed to. Forgotten passwords can’t be recovered or guessed here.
    unlockNote:
      'Ne déverrouillez que les fichiers que vous avez le droit de déverrouiller. Un mot de passe oublié ne peut être ni récupéré ni deviné ici.',
  },
  encryption: {
    // Encryption
    title: 'Chiffrement',
    // AES-256 (PDF 2.0 standard). Opens in Adobe Acrobat X and later, browsers, and current PDF apps.
    protect:
      'AES-256 (norme PDF 2.0). S’ouvre dans Adobe Acrobat X et versions ultérieures, dans les navigateurs et dans les applications PDF actuelles.',
    // Runs on this device with qpdf. The file and password never leave your browser.
    unlock:
      'Fonctionne sur cet appareil avec qpdf. Le fichier et le mot de passe ne quittent jamais votre navigateur.',
  },
  file: {
    // Choose a PDF
    choose: 'Choisir un PDF',
    // Preview
    previewTitle: 'Aperçu',
    // This PDF needs a password to open. It will be shown here once unlocked.
    previewNeedsPassword:
      'Ce PDF nécessite un mot de passe pour s’ouvrir. Il s’affichera ici une fois déverrouillé.',
    // Reading the file…
    reading: 'Lecture du fichier…',
    // This PDF isn’t password-protected
    notProtectedTitle: 'Ce PDF n’est pas protégé par mot de passe',
    // There is nothing to unlock.
    notProtectedBody: 'Il n’y a rien à déverrouiller.',
    // Protect it instead
    protectInstead: 'Le protéger à la place',
    // This PDF could not be read.
    unreadable: 'Ce PDF n’a pas pu être lu.',
  },
  office: {
    // Choose a PDF, Word or Excel file
    choose: 'Choisissez un fichier PDF, Word ou Excel',
    // AES-256, the encryption Microsoft Office uses. Opens with the password in Word, Excel and PowerPoint 2010 and later, and in LibreOffice.
    encryption:
      'AES-256, le chiffrement utilisé par Microsoft Office. S’ouvre avec le mot de passe dans Word, Excel et PowerPoint 2010 et versions ultérieures, ainsi que dans LibreOffice.',
    // Word, Excel and PowerPoint files are encrypted on this device. They have no preview here.
    noPreview:
      'Les fichiers Word, Excel et PowerPoint sont chiffrés sur cet appareil. Ils n’ont pas d’aperçu ici.',
    // Printing and copying permissions exist for PDFs only. This file gets a password that is needed to open it.
    permissionsNote:
      'Les autorisations d’impression et de copie n’existent que pour les PDF. Ce fichier reçoit un mot de passe nécessaire pour l’ouvrir.',
    // Your file is protected
    protectedTitle: 'Votre fichier est protégé',
    // Word, Excel, PowerPoint and LibreOffice now ask for the password to open this file.
    protectedNote:
      'Word, Excel, PowerPoint et LibreOffice demandent désormais le mot de passe pour ouvrir ce fichier.',
    // This file could not be read as a Word, Excel or PowerPoint document.
    unreadable: 'Ce fichier n’a pas pu être lu comme un document Word, Excel ou PowerPoint.',
    // This file is already password-protected or uses an old format (.doc, .xls, .ppt). Save it as .docx, .xlsx or .pptx first.
    legacy:
      'Ce fichier est déjà protégé par mot de passe ou utilise un ancien format (.doc, .xls, .ppt). Enregistrez-le d’abord en .docx, .xlsx ou .pptx.',
    // Office passwords can have at most 255 characters.
    passwordTooLong: 'Les mots de passe Office sont limités à 255 caractères.',
  },
  actions: {
    // Encrypt & Download
    encrypt: 'Chiffrer et télécharger',
    // Unlock & Download
    unlock: 'Déverrouiller et télécharger',
  },
  steps: {
    // Enter a password to open the PDF.
    needPassword: 'Saisissez un mot de passe pour ouvrir le PDF.',
    // Encrypting with AES-256…
    encrypting: 'Chiffrement en AES-256…',
    // Checking the password and removing protection…
    unlocking: 'Vérification du mot de passe et suppression de la protection…',
    // AES-256 encrypted
    encryptedDetail: 'Chiffré en AES-256',
    // No password
    unlockedDetail: 'Sans mot de passe',
    // Your PDF is protected
    protectedTitle: 'Votre PDF est protégé',
    // Your PDF is unlocked
    unlockedTitle: 'Votre PDF est déverrouillé',
    // Verified: the new file needs the password to open and has the permissions you chose.
    protectedVerified:
      'Vérifié : le nouveau fichier nécessite le mot de passe pour s’ouvrir et possède les autorisations que vous avez choisies.',
    // Verified: the new file opens without a password and has no restrictions.
    unlockedVerified: 'Vérifié : le nouveau fichier s’ouvre sans mot de passe et n’a aucune restriction.',
  },
  permissions: {
    // Permissions
    title: 'Autorisations',
    // Printing
    printing: 'Impression',
    // Allowed
    allowed: 'Autorisée',
    // Low quality
    lowQuality: 'Basse qualité',
    // Blocked
    blocked: 'Bloquée',
    // Allow copying text and images
    allowCopying: 'Autoriser la copie du texte et des images',
    // Allow editing, forms and comments
    allowEditing: 'Autoriser la modification, les formulaires et les commentaires',
    // Restrictions need a permissions password. Most PDF apps honour them, but they are not a substitute for the open password.
    restricted:
      'Les restrictions nécessitent un mot de passe des autorisations. La plupart des applications PDF les respectent, mais elles ne remplacent pas le mot de passe d’ouverture.',
    // No restrictions: anyone with the open password can print, copy and edit.
    unrestricted:
      'Aucune restriction : toute personne disposant du mot de passe d’ouverture peut imprimer, copier et modifier.',
  },
  found: {
    // Protection found
    title: 'Protection détectée',
    // Reading the file…
    reading: 'Lecture du fichier…',
    // Add a PDF to see how it is protected.
    addFile: 'Ajoutez un PDF pour voir comment il est protégé.',
    // Password to open
    passwordToOpen: 'Mot de passe d’ouverture',
    // Required
    required: 'Requis',
    // Not required
    notRequired: 'Non requis',
    // Encryption
    encryption: 'Chiffrement',
    // Hidden until unlocked
    hidden: 'Masqué jusqu’au déverrouillage',
    // RC4 (weak)
    rc4: 'RC4 (faible)',
    // Restrictions
    restrictions: 'Restrictions',
    // Printing
    printing: 'Impression',
    // Copying
    copying: 'Copie',
    // Editing
    editing: 'Modification',
    // Hidden
    unknown: 'Masquée',
    // Not encrypted.
    notEncrypted: 'Non chiffré.',
  },
  failures: {
    // This file could not be read as a PDF. Try Repair PDF first.
    unreadable: 'Ce fichier n’a pas pu être lu comme un PDF. Essayez d’abord Réparer un PDF.',
    // Enter a password.
    enterPassword: 'Saisissez un mot de passe.',
    // To restrict printing, copying or editing, set a permissions password that differs from the open password.
    ownerPasswordNeeded:
      'Pour restreindre l’impression, la copie ou la modification, définissez un mot de passe des autorisations différent du mot de passe d’ouverture.',
    // This PDF is already password-protected. Unlock it first, then protect it again.
    alreadyEncrypted:
      'Ce PDF est déjà protégé par mot de passe. Déverrouillez-le d’abord, puis protégez-le à nouveau.',
    // This PDF could not be encrypted. Try Repair PDF first.
    encryptFailed: 'Ce PDF n’a pas pu être chiffré. Essayez d’abord Réparer un PDF.',
    // The protected file could not be verified, so it was not saved.
    protectedNotVerified: 'Le fichier protégé n’a pas pu être vérifié ; il n’a donc pas été enregistré.',
    // This PDF isn’t password-protected, so there is nothing to unlock.
    notEncrypted: 'Ce PDF n’est pas protégé par mot de passe : il n’y a rien à déverrouiller.',
    // That password is not correct.
    wrongPassword: 'Ce mot de passe n’est pas correct.',
    // Enter the permissions (owner) password to remove the restrictions.
    enterOwnerPassword:
      'Saisissez le mot de passe des autorisations (propriétaire) pour supprimer les restrictions.',
    // That password opens the PDF, but its author also restricted printing, copying or editing. Enter the permissions (owner) password to remove all protection.
    userPasswordRestricted:
      'Ce mot de passe ouvre le PDF, mais son auteur a aussi restreint l’impression, la copie ou la modification. Saisissez le mot de passe des autorisations (propriétaire) pour supprimer toute protection.',
    // This PDF opens without a password, but its author restricted printing, copying or editing. Enter the permissions (owner) password to remove the restrictions.
    opensRestricted:
      'Ce PDF s’ouvre sans mot de passe, mais son auteur a restreint l’impression, la copie ou la modification. Saisissez le mot de passe des autorisations (propriétaire) pour supprimer les restrictions.',
    // This PDF could not be decrypted. It may be damaged.
    decryptFailed: 'Ce PDF n’a pas pu être déchiffré. Il est peut-être endommagé.',
    // The unlocked file could not be verified, so it was not saved.
    unlockedNotVerified: 'Le fichier déverrouillé n’a pas pu être vérifié ; il n’a donc pas été enregistré.',
    // The encryption engine stopped unexpectedly.
    engineStopped: 'Le moteur de chiffrement s’est arrêté de façon inattendue.',
    // The encryption engine stopped responding. Please try again.
    engineNotResponding: 'Le moteur de chiffrement ne répond plus. Veuillez réessayer.',
    // The encryption engine could not start. Check your connection and try again.
    engineNotStarted: 'Le moteur de chiffrement n’a pas pu démarrer. Vérifiez votre connexion et réessayez.',
  },
};

export default security;
