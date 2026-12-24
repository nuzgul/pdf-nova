import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/security.ts). Missing or '' keys fall back to English. */
const security: DeepPartial<WorkspaceMessages['security']> = {
  passwords: {
    // Passwords
    title: 'Passwörter',
    // Password to open
    open: 'Passwort zum Öffnen',
    // Confirm password
    confirm: 'Passwort bestätigen',
    // The passwords do not match.
    mismatch: 'Die Passwörter stimmen nicht überein.',
    // Permissions password
    owner: 'Berechtigungspasswort',
    // Permissions password (optional)
    ownerOptional: 'Berechtigungspasswort (optional)',
    // Needed to change or remove the restrictions. Must differ from the open password.
    ownerHint:
      'Erforderlich, um die Einschränkungen zu ändern oder aufzuheben. Muss sich vom Passwort zum Öffnen unterscheiden.',
    // We can’t recover a forgotten password — nothing is stored or sent anywhere.
    noRecovery:
      'Ein vergessenes Passwort können wir nicht wiederherstellen – es wird nichts gespeichert oder irgendwohin gesendet.',
    // Show password to open
    showOpen: 'Passwort zum Öffnen anzeigen',
    // Hide password to open
    hideOpen: 'Passwort zum Öffnen verbergen',
    // Show confirm password
    showConfirm: 'Passwortbestätigung anzeigen',
    // Hide confirm password
    hideConfirm: 'Passwortbestätigung verbergen',
    // Show permissions password
    showOwner: 'Berechtigungspasswort anzeigen',
    // Hide permissions password
    hideOwner: 'Berechtigungspasswort verbergen',
    // Show document password
    showDocument: 'Dokumentpasswort anzeigen',
    // Hide document password
    hideDocument: 'Dokumentpasswort verbergen',
    // Estimated strength
    strengthLabel: 'Geschätzte Stärke',
    // {label} (~{bits} bits)
    strengthValue: '{label} (~{bits} Bit)',
    // Weak
    weak: 'Schwach',
    // Fair
    fair: 'Mittel',
    // Strong
    strong: 'Stark',
    // Very strong
    veryStrong: 'Sehr stark',
    // Password
    unlockTitle: 'Passwort',
    // Document password
    document: 'Dokumentpasswort',
    // This PDF opens freely but restricts some actions: enter its permissions (owner) password.
    ownerOnlyHint:
      'Dieses PDF lässt sich ohne Passwort öffnen, schränkt aber einige Aktionen ein: Geben Sie sein Berechtigungspasswort (Besitzerpasswort) ein.',
    // The password that opens the PDF, or its permissions (owner) password.
    documentHint: 'Das Passwort, das das PDF öffnet, oder sein Berechtigungspasswort (Besitzerpasswort).',
    // Only unlock files you are allowed to. Forgotten passwords can’t be recovered or guessed here.
    unlockNote:
      'Entsperren Sie nur Dateien, zu deren Entsperrung Sie berechtigt sind. Vergessene Passwörter lassen sich hier weder wiederherstellen noch erraten.',
  },
  encryption: {
    // Encryption
    title: 'Verschlüsselung',
    // AES-256 (PDF 2.0 standard). Opens in Adobe Acrobat X and later, browsers, and current PDF apps.
    protect:
      'AES-256 (PDF-2.0-Standard). Lässt sich in Adobe Acrobat X und neuer, in Browsern und in aktuellen PDF-Apps öffnen.',
    // Runs on this device with qpdf. The file and password never leave your browser.
    unlock: 'Läuft auf diesem Gerät mit qpdf. Datei und Passwort verlassen Ihren Browser nie.',
  },
  file: {
    // Choose a PDF
    choose: 'PDF auswählen',
    // Preview
    previewTitle: 'Vorschau',
    // This PDF needs a password to open. It will be shown here once unlocked.
    previewNeedsPassword:
      'Zum Öffnen dieses PDFs ist ein Passwort nötig. Nach dem Entsperren wird es hier angezeigt.',
    // Reading the file…
    reading: 'Datei wird gelesen …',
    // This PDF isn’t password-protected
    notProtectedTitle: 'Dieses PDF ist nicht passwortgeschützt',
    // There is nothing to unlock.
    notProtectedBody: 'Es gibt nichts zu entsperren.',
    // Protect it instead
    protectInstead: 'Stattdessen schützen',
    // This PDF could not be read.
    unreadable: 'Dieses PDF konnte nicht gelesen werden.',
  },
  office: {
    // Choose a PDF, Word or Excel file
    choose: 'PDF-, Word- oder Excel-Datei auswählen',
    // AES-256, the encryption Microsoft Office uses. Opens with the password in Word, Excel and PowerPoint 2010 and later, and in LibreOffice.
    encryption:
      'AES-256, die Verschlüsselung von Microsoft Office. Lässt sich mit dem Passwort in Word, Excel und PowerPoint ab 2010 sowie in LibreOffice öffnen.',
    // Word, Excel and PowerPoint files are encrypted on this device. They have no preview here.
    noPreview:
      'Word-, Excel- und PowerPoint-Dateien werden auf diesem Gerät verschlüsselt. Für sie gibt es hier keine Vorschau.',
    // Printing and copying permissions exist for PDFs only. This file gets a password that is needed to open it.
    permissionsNote:
      'Druck- und Kopierberechtigungen gibt es nur für PDFs. Diese Datei erhält ein Passwort, das zum Öffnen nötig ist.',
    // Your file is protected
    protectedTitle: 'Ihre Datei ist geschützt',
    // Word, Excel, PowerPoint and LibreOffice now ask for the password to open this file.
    protectedNote:
      'Word, Excel, PowerPoint und LibreOffice fragen jetzt nach dem Passwort, um diese Datei zu öffnen.',
    // This file could not be read as a Word, Excel or PowerPoint document.
    unreadable: 'Diese Datei konnte nicht als Word-, Excel- oder PowerPoint-Dokument gelesen werden.',
    // This file is already password-protected or uses an old format (.doc, .xls, .ppt). Save it as .docx, .xlsx or .pptx first.
    legacy:
      'Diese Datei ist bereits passwortgeschützt oder hat ein altes Format (.doc, .xls, .ppt). Speichern Sie sie zuerst als .docx, .xlsx oder .pptx.',
    // Office passwords can have at most 255 characters.
    passwordTooLong: 'Office-Passwörter dürfen höchstens 255 Zeichen lang sein.',
  },
  actions: {
    // Encrypt & Download
    encrypt: 'Verschlüsseln & herunterladen',
    // Unlock & Download
    unlock: 'Entsperren & herunterladen',
  },
  steps: {
    // Enter a password to open the PDF.
    needPassword: 'Geben Sie ein Passwort zum Öffnen des PDFs ein.',
    // Encrypting with AES-256…
    encrypting: 'Verschlüsselung mit AES-256 …',
    // Checking the password and removing protection…
    unlocking: 'Passwort wird geprüft und Schutz wird entfernt …',
    // AES-256 encrypted
    encryptedDetail: 'AES-256-verschlüsselt',
    // No password
    unlockedDetail: 'Kein Passwort',
    // Your PDF is protected
    protectedTitle: 'Ihr PDF ist geschützt',
    // Your PDF is unlocked
    unlockedTitle: 'Ihr PDF ist entsperrt',
    // Verified: the new file needs the password to open and has the permissions you chose.
    protectedVerified:
      'Überprüft: Die neue Datei erfordert zum Öffnen das Passwort und hat die von Ihnen gewählten Berechtigungen.',
    // Verified: the new file opens without a password and has no restrictions.
    unlockedVerified:
      'Überprüft: Die neue Datei lässt sich ohne Passwort öffnen und hat keine Einschränkungen.',
  },
  permissions: {
    // Permissions
    title: 'Berechtigungen',
    // Printing
    printing: 'Drucken',
    // Allowed
    allowed: 'Erlaubt',
    // Low quality
    lowQuality: 'Niedrige Qualität',
    // Blocked
    blocked: 'Gesperrt',
    // Allow copying text and images
    allowCopying: 'Kopieren von Text und Bildern erlauben',
    // Allow editing, forms and comments
    allowEditing: 'Bearbeiten, Formulare und Kommentare erlauben',
    // Restrictions need a permissions password. Most PDF apps honour them, but they are not a substitute for the open password.
    restricted:
      'Einschränkungen erfordern ein Berechtigungspasswort. Die meisten PDF-Apps beachten sie, sie ersetzen aber nicht das Passwort zum Öffnen.',
    // No restrictions: anyone with the open password can print, copy and edit.
    unrestricted:
      'Keine Einschränkungen: Jeder mit dem Passwort zum Öffnen kann drucken, kopieren und bearbeiten.',
  },
  found: {
    // Protection found
    title: 'Gefundener Schutz',
    // Reading the file…
    reading: 'Datei wird gelesen …',
    // Add a PDF to see how it is protected.
    addFile: 'Fügen Sie ein PDF hinzu, um zu sehen, wie es geschützt ist.',
    // Password to open
    passwordToOpen: 'Passwort zum Öffnen',
    // Required
    required: 'Erforderlich',
    // Not required
    notRequired: 'Nicht erforderlich',
    // Encryption
    encryption: 'Verschlüsselung',
    // Hidden until unlocked
    hidden: 'Bis zum Entsperren verborgen',
    // RC4 (weak)
    rc4: 'RC4 (schwach)',
    // Restrictions
    restrictions: 'Einschränkungen',
    // Printing
    printing: 'Drucken',
    // Copying
    copying: 'Kopieren',
    // Editing
    editing: 'Bearbeiten',
    // Hidden
    unknown: 'Verborgen',
    // Not encrypted.
    notEncrypted: 'Nicht verschlüsselt.',
  },
  failures: {
    // This file could not be read as a PDF. Try Repair PDF first.
    unreadable: 'Diese Datei konnte nicht als PDF gelesen werden. Versuchen Sie zuerst PDF reparieren.',
    // Enter a password.
    enterPassword: 'Geben Sie ein Passwort ein.',
    // To restrict printing, copying or editing, set a permissions password that differs from the open password.
    ownerPasswordNeeded:
      'Um Drucken, Kopieren oder Bearbeiten einzuschränken, legen Sie ein Berechtigungspasswort fest, das sich vom Passwort zum Öffnen unterscheidet.',
    // This PDF is already password-protected. Unlock it first, then protect it again.
    alreadyEncrypted:
      'Dieses PDF ist bereits passwortgeschützt. Entsperren Sie es zuerst und schützen Sie es dann erneut.',
    // This PDF could not be encrypted. Try Repair PDF first.
    encryptFailed: 'Dieses PDF konnte nicht verschlüsselt werden. Versuchen Sie zuerst PDF reparieren.',
    // The protected file could not be verified, so it was not saved.
    protectedNotVerified:
      'Die geschützte Datei konnte nicht überprüft werden und wurde daher nicht gespeichert.',
    // This PDF isn’t password-protected, so there is nothing to unlock.
    notEncrypted: 'Dieses PDF ist nicht passwortgeschützt, daher gibt es nichts zu entsperren.',
    // That password is not correct.
    wrongPassword: 'Dieses Passwort ist nicht korrekt.',
    // Enter the permissions (owner) password to remove the restrictions.
    enterOwnerPassword:
      'Geben Sie das Berechtigungspasswort (Besitzerpasswort) ein, um die Einschränkungen aufzuheben.',
    // That password opens the PDF, but its author also restricted printing, copying or editing. Enter the permissions (owner) password to remove all protection.
    userPasswordRestricted:
      'Dieses Passwort öffnet das PDF, aber sein Autor hat zusätzlich Drucken, Kopieren oder Bearbeiten eingeschränkt. Geben Sie das Berechtigungspasswort (Besitzerpasswort) ein, um den gesamten Schutz zu entfernen.',
    // This PDF opens without a password, but its author restricted printing, copying or editing. Enter the permissions (owner) password to remove the restrictions.
    opensRestricted:
      'Dieses PDF lässt sich ohne Passwort öffnen, aber sein Autor hat Drucken, Kopieren oder Bearbeiten eingeschränkt. Geben Sie das Berechtigungspasswort (Besitzerpasswort) ein, um die Einschränkungen aufzuheben.',
    // This PDF could not be decrypted. It may be damaged.
    decryptFailed: 'Dieses PDF konnte nicht entschlüsselt werden. Es ist möglicherweise beschädigt.',
    // The unlocked file could not be verified, so it was not saved.
    unlockedNotVerified:
      'Die entsperrte Datei konnte nicht überprüft werden und wurde daher nicht gespeichert.',
    // The encryption engine stopped unexpectedly.
    engineStopped: 'Die Verschlüsselungs-Engine wurde unerwartet beendet.',
    // The encryption engine stopped responding. Please try again.
    engineNotResponding: 'Die Verschlüsselungs-Engine reagiert nicht mehr. Bitte versuchen Sie es erneut.',
    // The encryption engine could not start. Check your connection and try again.
    engineNotStarted:
      'Die Verschlüsselungs-Engine konnte nicht gestartet werden. Prüfen Sie Ihre Verbindung und versuchen Sie es erneut.',
  },
};

export default security;
