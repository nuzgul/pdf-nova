/**
 * Protect PDF and Unlock PDF workspace (src/features/security): one workspace for both tools. Keep the security
 * wording exact: "AES-256", "open password" (needed to open the file) and "permissions (owner) password"
 * (needed to change or remove restrictions) are different passwords. Tool names ("Repair PDF") should match the
 * tool names of the language (src/i18n/messages/<locale>/tools).
 */
const security = {
  /** Panel with the password fields. The title differs per tool. */
  passwords: {
    /** Protect PDF. */
    title: 'Passwords',
    /** Label of the field for the password that opens the file. */
    open: 'Password to open',
    confirm: 'Confirm password',
    /** Unmatched passwords: shown under the field and as an error. */
    mismatch: 'The passwords do not match.',
    /** Optional second password; "(optional)" is shown while no restriction is chosen. */
    owner: 'Permissions password',
    ownerOptional: 'Permissions password (optional)',
    ownerHint: 'Needed to change or remove the restrictions. Must differ from the open password.',
    noRecovery: 'We can’t recover a forgotten password — nothing is stored or sent anywhere.',
    /** aria-labels of the eye button on each password field. */
    showOpen: 'Show password to open',
    hideOpen: 'Hide password to open',
    showConfirm: 'Show confirm password',
    hideConfirm: 'Hide confirm password',
    showOwner: 'Show permissions password',
    hideOwner: 'Hide permissions password',
    showDocument: 'Show document password',
    hideDocument: 'Hide document password',
    /** Strength meter. */
    strengthLabel: 'Estimated strength',
    /** {label} is one of the four strengths below, {bits} an estimated number of bits of entropy. */
    strengthValue: '{label} (~{bits} bits)',
    weak: 'Weak',
    fair: 'Fair',
    strong: 'Strong',
    veryStrong: 'Very strong',
    /** Unlock PDF. */
    unlockTitle: 'Password',
    document: 'Document password',
    /** The PDF opens without a password but the author restricted printing, copying or editing. */
    ownerOnlyHint:
      'This PDF opens freely but restricts some actions: enter its permissions (owner) password.',
    documentHint: 'The password that opens the PDF, or its permissions (owner) password.',
    unlockNote:
      'Only unlock files you are allowed to. Forgotten passwords can’t be recovered or guessed here.',
  },

  /** Panel under the passwords. */
  encryption: {
    title: 'Encryption',
    protect:
      'AES-256 (PDF 2.0 standard). Opens in Adobe Acrobat X and later, browsers, and current PDF apps.',
    unlock: 'Runs on this device with qpdf. The file and password never leave your browser.',
  },

  /** Centre column. */
  file: {
    choose: 'Choose a PDF',
    previewTitle: 'Preview',
    previewNeedsPassword: 'This PDF needs a password to open. It will be shown here once unlocked.',
    reading: 'Reading the file…',
    /** Unlock PDF, shown when the file has no password. */
    notProtectedTitle: 'This PDF isn’t password-protected',
    notProtectedBody: 'There is nothing to unlock.',
    /** Link to the Protect PDF tool. */
    protectInstead: 'Protect it instead',
    unreadable: 'This PDF could not be read.',
  },

  /**
   * Protect PDF also locks Word, Excel and PowerPoint files (.docx, .xlsx, .pptx): a password to open, no
   * printing or copying permissions. Shown instead of the PDF texts while such a file is open.
   */
  office: {
    /** Label of the empty drop zone of Protect PDF. */
    choose: 'Choose a PDF, Word or Excel file',
    encryption:
      'AES-256, the encryption Microsoft Office uses. Opens with the password in Word, Excel and PowerPoint 2010 and later, and in LibreOffice.',
    noPreview: 'Word, Excel and PowerPoint files are encrypted on this device. They have no preview here.',
    permissionsNote:
      'Printing and copying permissions exist for PDFs only. This file gets a password that is needed to open it.',
    protectedTitle: 'Your file is protected',
    protectedNote: 'Word, Excel, PowerPoint and LibreOffice now ask for the password to open this file.',
    unreadable: 'This file could not be read as a Word, Excel or PowerPoint document.',
    /** Old binary formats and files that already have a password look the same from outside. */
    legacy:
      'This file is already password-protected or uses an old format (.doc, .xls, .ppt). Save it as .docx, .xlsx or .pptx first.',
    passwordTooLong: 'Office passwords can have at most 255 characters.',
  },

  /** Top button. */
  actions: {
    encrypt: 'Encrypt & Download',
    unlock: 'Unlock & Download',
  },

  /** Steps shown while working and the result. */
  steps: {
    needPassword: 'Enter a password to open the PDF.',
    encrypting: 'Encrypting with AES-256…',
    unlocking: 'Checking the password and removing protection…',
    /** Detail line of the result file. */
    encryptedDetail: 'AES-256 encrypted',
    unlockedDetail: 'No password',
    protectedTitle: 'Your PDF is protected',
    unlockedTitle: 'Your PDF is unlocked',
    protectedVerified: 'Verified: the new file needs the password to open and has the permissions you chose.',
    unlockedVerified: 'Verified: the new file opens without a password and has no restrictions.',
  },

  /** Protect PDF: right column. */
  permissions: {
    title: 'Permissions',
    printing: 'Printing',
    allowed: 'Allowed',
    lowQuality: 'Low quality',
    blocked: 'Blocked',
    allowCopying: 'Allow copying text and images',
    allowEditing: 'Allow editing, forms and comments',
    restricted:
      'Restrictions need a permissions password. Most PDF apps honour them, but they are not a substitute for the open password.',
    unrestricted: 'No restrictions: anyone with the open password can print, copy and edit.',
  },

  /** Unlock PDF: right column, what the file currently has. */
  found: {
    title: 'Protection found',
    reading: 'Reading the file…',
    addFile: 'Add a PDF to see how it is protected.',
    passwordToOpen: 'Password to open',
    required: 'Required',
    notRequired: 'Not required',
    encryption: 'Encryption',
    /** Shown while the cipher cannot be read without the password. */
    hidden: 'Hidden until unlocked',
    /** Name of an old, weak cipher (RC4). */
    rc4: 'RC4 (weak)',
    restrictions: 'Restrictions',
    printing: 'Printing',
    copying: 'Copying',
    editing: 'Editing',
    /** State of a restriction that cannot be read until the file is unlocked. */
    unknown: 'Hidden',
    notEncrypted: 'Not encrypted.',
  },

  /**
   * Messages of the encryption engine (src/lib/qpdf). The engine reports them in English; the page shows the
   * translation when its text matches one of these exactly, so keep each English text identical to the engine's.
   */
  failures: {
    unreadable: 'This file could not be read as a PDF. Try Repair PDF first.',
    enterPassword: 'Enter a password.',
    ownerPasswordNeeded:
      'To restrict printing, copying or editing, set a permissions password that differs from the open password.',
    alreadyEncrypted: 'This PDF is already password-protected. Unlock it first, then protect it again.',
    encryptFailed: 'This PDF could not be encrypted. Try Repair PDF first.',
    protectedNotVerified: 'The protected file could not be verified, so it was not saved.',
    notEncrypted: 'This PDF isn’t password-protected, so there is nothing to unlock.',
    wrongPassword: 'That password is not correct.',
    enterOwnerPassword: 'Enter the permissions (owner) password to remove the restrictions.',
    userPasswordRestricted:
      'That password opens the PDF, but its author also restricted printing, copying or editing. Enter the permissions (owner) password to remove all protection.',
    opensRestricted:
      'This PDF opens without a password, but its author restricted printing, copying or editing. Enter the permissions (owner) password to remove the restrictions.',
    decryptFailed: 'This PDF could not be decrypted. It may be damaged.',
    unlockedNotVerified: 'The unlocked file could not be verified, so it was not saved.',
    engineStopped: 'The encryption engine stopped unexpectedly.',
    engineNotResponding: 'The encryption engine stopped responding. Please try again.',
    engineNotStarted: 'The encryption engine could not start. Check your connection and try again.',
  },
};

export default security;
