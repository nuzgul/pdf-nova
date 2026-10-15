import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/security.ts). Missing or '' keys fall back to English. */
const security: DeepPartial<WorkspaceMessages['security']> = {
  passwords: {
    // Passwords
    title: '',
    // Password to open
    open: '',
    // Confirm password
    confirm: '',
    // The passwords do not match.
    mismatch: '',
    // Permissions password
    owner: '',
    // Permissions password (optional)
    ownerOptional: '',
    // Needed to change or remove the restrictions. Must differ from the open password.
    ownerHint: '',
    // We can’t recover a forgotten password — nothing is stored or sent anywhere.
    noRecovery: '',
    // Show password to open
    showOpen: '',
    // Hide password to open
    hideOpen: '',
    // Show confirm password
    showConfirm: '',
    // Hide confirm password
    hideConfirm: '',
    // Show permissions password
    showOwner: '',
    // Hide permissions password
    hideOwner: '',
    // Show document password
    showDocument: '',
    // Hide document password
    hideDocument: '',
    // Estimated strength
    strengthLabel: '',
    // {label} (~{bits} bits)
    strengthValue: '',
    // Weak
    weak: '',
    // Fair
    fair: '',
    // Strong
    strong: '',
    // Very strong
    veryStrong: '',
    // Password
    unlockTitle: '',
    // Document password
    document: '',
    // This PDF opens freely but restricts some actions: enter its permissions (owner) password.
    ownerOnlyHint: '',
    // The password that opens the PDF, or its permissions (owner) password.
    documentHint: '',
    // Only unlock files you are allowed to. Forgotten passwords can’t be recovered or guessed here.
    unlockNote: '',
  },
  encryption: {
    // Encryption
    title: '',
    // AES-256 (PDF 2.0 standard). Opens in Adobe Acrobat X and later, browsers, and current PDF apps.
    protect: '',
    // Runs on this device with qpdf. The file and password never leave your browser.
    unlock: '',
  },
  file: {
    // Choose a PDF
    choose: '',
    // Preview
    previewTitle: '',
    // This PDF needs a password to open. It will be shown here once unlocked.
    previewNeedsPassword: '',
    // Reading the file…
    reading: '',
    // This PDF isn’t password-protected
    notProtectedTitle: '',
    // There is nothing to unlock.
    notProtectedBody: '',
    // Protect it instead
    protectInstead: '',
    // This PDF could not be read.
    unreadable: '',
  },
  actions: {
    // Encrypt & Download
    encrypt: '',
    // Unlock & Download
    unlock: '',
  },
  steps: {
    // Enter a password to open the PDF.
    needPassword: '',
    // Encrypting with AES-256…
    encrypting: '',
    // Checking the password and removing protection…
    unlocking: '',
    // AES-256 encrypted
    encryptedDetail: '',
    // No password
    unlockedDetail: '',
    // Your PDF is protected
    protectedTitle: '',
    // Your PDF is unlocked
    unlockedTitle: '',
    // Verified: the new file needs the password to open and has the permissions you chose.
    protectedVerified: '',
    // Verified: the new file opens without a password and has no restrictions.
    unlockedVerified: '',
  },
  permissions: {
    // Permissions
    title: '',
    // Printing
    printing: '',
    // Allowed
    allowed: '',
    // Low quality
    lowQuality: '',
    // Blocked
    blocked: '',
    // Allow copying text and images
    allowCopying: '',
    // Allow editing, forms and comments
    allowEditing: '',
    // Restrictions need a permissions password. Most PDF apps honour them, but they are not a substitute for the open password.
    restricted: '',
    // No restrictions: anyone with the open password can print, copy and edit.
    unrestricted: '',
  },
  found: {
    // Protection found
    title: '',
    // Reading the file…
    reading: '',
    // Add a PDF to see how it is protected.
    addFile: '',
    // Password to open
    passwordToOpen: '',
    // Required
    required: '',
    // Not required
    notRequired: '',
    // Encryption
    encryption: '',
    // Hidden until unlocked
    hidden: '',
    // RC4 (weak)
    rc4: '',
    // Restrictions
    restrictions: '',
    // Printing
    printing: '',
    // Copying
    copying: '',
    // Editing
    editing: '',
    // Hidden
    unknown: '',
    // Not encrypted.
    notEncrypted: '',
  },
  failures: {
    // This file could not be read as a PDF. Try Repair PDF first.
    unreadable: '',
    // Enter a password.
    enterPassword: '',
    // To restrict printing, copying or editing, set a permissions password that differs from the open password.
    ownerPasswordNeeded: '',
    // This PDF is already password-protected. Unlock it first, then protect it again.
    alreadyEncrypted: '',
    // This PDF could not be encrypted. Try Repair PDF first.
    encryptFailed: '',
    // The protected file could not be verified, so it was not saved.
    protectedNotVerified: '',
    // This PDF isn’t password-protected, so there is nothing to unlock.
    notEncrypted: '',
    // That password is not correct.
    wrongPassword: '',
    // Enter the permissions (owner) password to remove the restrictions.
    enterOwnerPassword: '',
    // That password opens the PDF, but its author also restricted printing, copying or editing. Enter the permissions (owner) password to remove all protection.
    userPasswordRestricted: '',
    // This PDF opens without a password, but its author restricted printing, copying or editing. Enter the permissions (owner) password to remove the restrictions.
    opensRestricted: '',
    // This PDF could not be decrypted. It may be damaged.
    decryptFailed: '',
    // The unlocked file could not be verified, so it was not saved.
    unlockedNotVerified: '',
    // The encryption engine stopped unexpectedly.
    engineStopped: '',
    // The encryption engine stopped responding. Please try again.
    engineNotResponding: '',
    // The encryption engine could not start. Check your connection and try again.
    engineNotStarted: '',
  },
};

export default security;
