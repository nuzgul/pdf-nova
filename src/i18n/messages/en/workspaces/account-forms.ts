import type { Plural } from '@/i18n/format';

/**
 * Account forms and sections (src/features/account): sign-in, sign-up, password reset, two-factor sign-in, backup
 * codes, sessions, the account page cards. The text of the pages around them (titles, intros) is in the server
 * namespace `account` (../account.ts) — keep the wording of both consistent ("Sign in", "Create an account",
 * "Two-step verification"…). Account EMAILS stay English. Provider names (Google, Microsoft, Apple, Facebook),
 * "PDF NOVA" and file names stay as they are. Buttons are short; error lines are shown under a form.
 * Server answers that carry a key are translated through the `errors` namespace (api.*).
 */
const accountForms = {
  /** Words that appear in several forms. */
  common: {
    email: 'Email',
    password: 'Password',
    name: 'Name',
    newPassword: 'New password',
    currentPassword: 'Current password',
    /** Rule between the provider buttons and the email form: "──── or ────". */
    or: 'or',
    continueAsGuest: 'Continue as guest',
    backToSignIn: 'Back to sign in',
    cancel: 'Cancel',
    /** Button names. */
    signOut: 'Sign out',
    signingOut: 'Signing out…',
    changePassword: 'Change password',
    /** aria-label of the eye button inside a password field. */
    showPassword: 'Show password',
    hidePassword: 'Hide password',
    checking: 'Checking…',
    opening: 'Opening…',
    /** Label of a password field that confirms an action. */
    confirmWithPassword: 'Confirm with your password',
    authenticatorOrBackupCode: 'Authenticator or backup code',
  },

  /** Shown instead of a form when this site has no accounts (the page title comes from the server namespace). */
  unavailable: {
    body: 'Every free tool works without an account, and your files stay in your browser.',
  },

  /**
   * Password rules, shown under a field when the server refuses a password. {min} and {max} are numbers of
   * characters (10 and 128). The English texts are also what the server sends: keep the meaning exactly.
   */
  password: {
    required: 'Enter a password.',
    tooShort: 'Use at least {min} characters.',
    tooLong: 'Use at most {max} characters.',
    common: 'That password is too common. Choose something less guessable.',
    repetitive: 'That password is too repetitive. Choose something less guessable.',
    personal: 'Do not use your name or email address as your password.',
  },

  /**
   * Messages for refused requests, by what went wrong. Keep them plain: they must not reveal whether an email
   * address has an account.
   */
  errors: {
    generic: 'Something went wrong. Please try again.',
    rateLimited: 'Too many attempts. Please wait a moment and try again.',
    notSetUp: 'Accounts are not set up on this site yet.',
    invalidEmailOrPassword: 'Incorrect email or password.',
    wrongPassword: 'That password is not correct.',
    emailNotVerified: 'Verify your email first. We have sent you a new link.',
    tooManyAttempts: 'Too many sign-in attempts. Please try again in a few minutes.',
    accountExists: 'An account with this email already exists. Try signing in instead.',
    invalidEmail: 'Enter a valid email address.',
    /** Deleting an account asks for the password first. */
    passwordRequired: 'Enter your password to delete your account.',
    /** Some changes need a sign-in from the last 10 minutes. */
    freshSession: 'For your security, sign in again and retry within 10 minutes.',
    linkExpired: 'This link has expired or was already used. Request a new one.',
    lastSignInMethod: 'You cannot remove your only way to sign in. Add another one first.',
    alreadyConnected: 'That account is already connected.',
    noPassword: 'This account has no password. Sign in with the provider you used to create it.',
    wrongCode: 'That code is not correct. Check your authenticator app and try again.',
    wrongBackupCode: 'That backup code is not correct, or it was already used.',
    stepExpired: 'This step expired. Sign in again with your password.',
    tooManyWrongCodesSignIn: 'Too many wrong codes. Sign in again with your password.',
    tooManyWrongCodes: 'Too many wrong codes. Please try again in a few minutes.',
    twoFactorNotSetUp: 'Two-factor sign-in is not set up yet. Start the set-up again.',
    twoFactorAlreadyOn: 'Two-factor sign-in is already on.',
    twoFactorNotOn: 'Two-factor sign-in is not on.',
    /** {action} is the name of the "Change password" button. */
    passwordAlreadySet: 'This account already has a password. Use “{action}” instead.',
    /** Sign-up or email change with an address an admin blocked. */
    emailBlocked:
      'This email address cannot be used on PDF NOVA. Contact support if you think this is a mistake.',
    /** Sign-in to an account an admin suspended. */
    accountSuspended: 'This account is suspended. Contact support.',
    wrongOrigin: 'This request did not come from the site. Reload the page and try again.',
    /** The bot check (Cloudflare Turnstile) is needed, or failed. */
    captchaRequired:
      'Please complete the security check, then try again. If it does not appear, allow content from challenges.cloudflare.com for this site, or email support@pdf-nova.com.',
    captchaFailed: 'The security check failed or expired. Please try it again.',
    /** {count} is the number of active sessions the plan allows. */
    sessionLimit: {
      one: 'You already have {count} active session.',
      other: 'You already have {count} active sessions.',
    } as Plural,
  },

  /** What the sign-in page says after a failed provider sign-in (?error=…). */
  social: {
    accountNotLinked:
      'An account with this email already exists. Sign in the way you did before, then connect this provider from your Account page.',
    emailNotFound: 'That provider did not share an email address, so we could not create an account.',
    emailMismatch: 'That account uses a different email address than your PDF NOVA account.',
    linkedElsewhere: 'That account is already connected to another PDF NOVA account.',
    cancelled: 'Sign-in was cancelled.',
    failed: 'Signing in with that provider did not complete. Please try again.',
  },

  /** Sign-in page. */
  signIn: {
    failed: 'Could not sign in. Please try again.',
    submit: 'Sign in',
    pending: 'Signing in…',
    forgotPassword: 'Forgot your password?',
  },

  /** Provider buttons ("Continue with Google"). {provider} is a company name: keep it as is. */
  providers: {
    list: 'Sign in with another account',
    continueWith: 'Continue with {provider}',
    signUpWith: 'Sign up with {provider}',
    failed: 'Could not start that sign-in. Please try again.',
  },

  /** Sign-up page. */
  signUp: {
    failed: 'Could not create the account. Please try again.',
    /** {min} is a number of characters (10). */
    passwordHint: 'At least {min} characters. Avoid common passwords. A short sentence works well.',
    noEmail: 'This site cannot send email yet, so your address will show as not verified.',
    submit: 'Create account',
    pending: 'Creating account…',
    /** {terms} and {privacy} become links labelled with the next two keys (the names of those pages). */
    legal:
      'By creating an account you accept the {terms} and the {privacy}. Creating an account does not upload any documents.',
    terms: 'Terms of Use',
    privacy: 'Privacy Policy',
    /** After submitting. {email} is the address typed. Mail is configured. */
    checkInbox: 'Check your inbox. If {email} can receive mail, a confirmation link is on its way.',
    checkInboxNext:
      'Open the link to finish setting up your account, then sign in. The link works for 24 hours.',
    /** After submitting. This site cannot send mail. */
    thanks: 'Thanks. Now sign in with {email} and your password to continue.',
    thanksNext: 'If you already had an account with this address, use the password you set back then.',
    goToSignIn: 'Go to sign in',
  },

  /** Forgot-password and reset-password pages. */
  reset: {
    sendFailed: 'Could not send the email. Please try again later.',
    sent: 'If an account exists for that address, we have sent a link to reset the password. It works for one hour.',
    sendPending: 'Sending…',
    send: 'Send reset link',
    changeFailed: 'Could not change the password. Please request a new link.',
    /** {min} is a number of characters (10). */
    passwordHint: 'At least {min} characters. You will be signed out everywhere else.',
    savePending: 'Saving…',
  },

  /** Second step of signing in. */
  signInChallenge: {
    title: 'Two-step verification',
    backupIntro: 'Enter one of your backup codes. Each code works once.',
    totpIntro: 'Open your authenticator app and enter the 6-digit code for PDF NOVA.',
    backupLabel: 'Backup code',
    totpLabel: 'Authentication code',
    submit: 'Verify and sign in',
    useApp: 'Use my authenticator app instead',
    useBackup: 'Use a backup code instead',
  },

  /** Two-factor panel on the account page. */
  twoFactor: {
    title: 'Two-factor sign-in',
    onDescription: 'Signing in also asks for a code from your authenticator app.',
    offDescription: 'Ask for a code from an authenticator app each time you sign in.',
    /** Status chip. */
    on: 'On',
    off: 'Off',
    startFailed: 'Could not start the set-up. Please try again.',
    checkFailed: 'Could not check that code. Please try again.',
    backupFailed: 'Could not make new backup codes.',
    disabled: 'Two-factor sign-in is off.',
    done: 'Done. Keep your backup codes safe.',
    /** Set-up steps (a numbered list). */
    step1: 'Open an authenticator app (Google Authenticator, Microsoft Authenticator, Aegis, 1Password…).',
    step2: 'Scan this code, or enter the key by hand.',
    step3: 'Type the 6-digit code the app shows.',
    /** Accessible name of the QR code image. */
    qrLabel: 'QR code for your authenticator app',
    keyLabel: 'Key for manual entry',
    keyHint: 'Time-based, 6 digits, every 30 seconds.',
    codeLabel: '6-digit code',
    turnOn: 'Turn on',
    yourPassword: 'Your password',
    codeHint: 'A 6-digit code from your app, or one of your backup codes.',
    wait: 'Please wait…',
    continue: 'Continue',
    makeBackupCodes: 'Make new backup codes',
    turnOff: 'Turn off two-factor',
    turnOffEllipsis: 'Turn off…',
    setUp: 'Set up two-factor sign-in',
    backupAvailable: 'Backup codes are available.',
    noBackupLeft: 'You have no backup codes left. Make new ones.',
    backupLeft: {
      one: 'You have {count} unused backup code.',
      other: 'You have {count} unused backup codes.',
    } as Plural,
    needPassword:
      'Add a password above first. Two-factor sign-in needs one, and it also lets you sign in with your email.',
  },

  /** Backup codes, shown once. */
  backupCodes: {
    title: 'Save your backup codes',
    intro:
      'If you lose your phone, each of these codes lets you sign in once. They are shown only now: save them before you continue.',
    /** aria-label of the list of codes. */
    listLabel: 'Backup codes',
    copy: 'Copy codes',
    download: 'Download as a file',
    saved: 'I have saved my backup codes',
    done: 'Done',
    copied: 'Copied. Paste them somewhere safe, such as a password manager.',
    copyFailed: 'Could not copy automatically. Select the codes and copy them by hand.',
    /** {file} is the file name (pdf-nova-backup-codes.txt): keep it. */
    downloaded: 'Saved as {file}. Keep it somewhere safe and private.',
    /** Contents of the downloaded text file. {email} is the account's email address. */
    fileTitle: 'PDF NOVA backup codes for {email}',
    fileNote: 'Each code works once. Keep this file somewhere safe and private.',
  },

  /** Session list (account page and the session-limit panel). */
  sessions: {
    empty: 'No active sessions.',
    thisDevice: 'This device',
    /** {when} is a date and time in the page language. */
    lastActive: 'Last active {when}',
    /** Device names come from the browser's user agent: "Chrome on Windows". {browser} and {os} stay as they are. */
    deviceOn: '{browser} on {os}',
    unknownDevice: 'Unknown device',
    /** aria-label of a sign-out button. {device} is the device name above. */
    signOutDevice: 'Sign out {device}',
    title: 'Active sessions',
    description: 'Browsers and devices that are signed in to your account.',
    signOutOthers: 'Sign out all other devices',
    signOutOthersFailed: 'Could not sign out the other devices.',
    /** The text between quotes is the label shown on each session: keep them consistent. */
    updateNote: '“Last active” is updated about once a day.',
  },

  /** Panel shown on the sign-in page when the plan's session limit stopped a sign-in. */
  sessionLimit: {
    /** {count} is the number of sessions. */
    title: {
      one: 'You already have {count} active session',
      other: 'You already have {count} active sessions',
    } as Plural,
    titleUnknown: 'You already have the maximum number of active sessions',
    /** {count} is the number of devices the plan allows at once. */
    intro: {
      one: 'Your plan allows {count} device at once. Sign one out to continue.',
      other: 'Your plan allows {count} devices at once. Sign one out to continue.',
    } as Plural,
    introUnknown: 'Your plan allows a limited number of devices at once. Sign one out to continue.',
    freed: 'Signed out. Now sign in again.',
    loading: 'Loading your sessions…',
  },

  /** Cards of the account page. */
  profile: {
    title: 'Profile',
    description: 'How you appear in PDF NOVA.',
    saveFailed: 'Could not save your name.',
    saved: 'Saved.',
    resendFailed: 'Could not send the email.',
    resent: 'Verification email sent. Check your inbox.',
    verified: 'Verified',
    notVerified: 'Not verified',
    resend: 'Send the verification email again',
    noMail: 'Email verification is not available yet because this site cannot send email.',
    save: 'Save name',
    saving: 'Saving…',
  },

  methods: {
    title: 'Sign-in methods',
    description: 'Ways you can sign in to this account.',
    /** The email-and-password way of signing in. */
    emailPassword: 'Email and password',
    passwordBadge: 'Password',
    connectFailed: 'Could not connect that account.',
    disconnectFailed: 'Could not disconnect that account.',
    onlyOne: 'This is your only way to sign in',
    /** aria-label. {provider} is a company name. */
    disconnectLabel: 'Disconnect {provider}',
    disconnect: 'Disconnect',
    disconnecting: 'Disconnecting…',
    connectAnother: 'Connect another account',
    sameEmail: 'Only an account with the same verified email address can be connected.',
  },

  security: {
    title: 'Security',
    description: 'Password and sign-in protection.',
    changeFailed: 'Could not change the password.',
    changed: 'Password changed.',
    /** {min} is a number of characters (10). */
    passwordHint: 'At least {min} characters. Avoid common passwords.',
    othersSignedOut: 'Changing the password also signs out your other devices.',
    changing: 'Changing…',
  },

  /** Add a password to an account that signed up with a provider. */
  setPassword: {
    added: 'Password added. You can now also sign in with your email.',
    /** {via} is the provider list ("Google and Microsoft") or the next key. */
    intro:
      'You sign in with {via}, so this account has no password yet. Add one to also sign in with your email address.',
    viaFallback: 'a connected account',
    /** {min} is a number of characters (10). The 10 minutes match the server rule. */
    passwordHint:
      'At least {min} characters. Avoid common passwords. For your security you need to have signed in within the last 10 minutes.',
    submit: 'Add password',
    pending: 'Adding…',
    /** {resend} is the label of the resend button in the profile card. */
    verifyFirst:
      'Verify your email address first (see “{resend}” in your profile), then come back to add a password.',
    noMail:
      'Adding a password needs a verified email address, and this site cannot send the verification email yet.',
  },

  /** Delete-account card and its confirmation dialog. */
  deleteAccount: {
    title: 'Delete account',
    description: 'Permanently removes your account, sign-in methods and sessions. This cannot be undone.',
    open: 'Delete my account…',
    dialogTitle: 'Delete this account?',
    /** {email} is the account's email address, shown in bold. */
    warning:
      'This permanently deletes the account for {email}. You will be signed out everywhere. Files in your browser are not affected.',
    noPassword:
      'You signed in without a password. For your security this only works if you signed in within the last 10 minutes.',
    codeHint: 'Two-factor sign-in is on: a 6-digit code from your app, or one of your backup codes.',
    deleting: 'Deleting…',
    confirm: 'Delete account',
  },
};

export default accountForms;
