import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/account-forms.ts). Missing or '' keys fall back to English. */
const accountForms: DeepPartial<WorkspaceMessages['account-forms']> = {
  common: {
    // Email
    email: '',
    // Password
    password: '',
    // Name
    name: '',
    // New password
    newPassword: '',
    // Current password
    currentPassword: '',
    // or
    or: '',
    // Continue as guest
    continueAsGuest: '',
    // Back to sign in
    backToSignIn: '',
    // Cancel
    cancel: '',
    // Sign out
    signOut: '',
    // Signing out…
    signingOut: '',
    // Change password
    changePassword: '',
    // Show password
    showPassword: '',
    // Hide password
    hidePassword: '',
    // Checking…
    checking: '',
    // Opening…
    opening: '',
    // Confirm with your password
    confirmWithPassword: '',
    // Authenticator or backup code
    authenticatorOrBackupCode: '',
  },
  unavailable: {
    // Every free tool works without an account, and your files stay in your browser.
    body: '',
  },
  password: {
    // Enter a password.
    required: '',
    // Use at least {min} characters.
    tooShort: '',
    // Use at most {max} characters.
    tooLong: '',
    // That password is too common. Choose something less guessable.
    common: '',
    // That password is too repetitive. Choose something less guessable.
    repetitive: '',
    // Do not use your name or email address as your password.
    personal: '',
  },
  errors: {
    // Something went wrong. Please try again.
    generic: '',
    // Too many attempts. Please wait a moment and try again.
    rateLimited: '',
    // Accounts are not set up on this site yet.
    notSetUp: '',
    // Incorrect email or password.
    invalidEmailOrPassword: '',
    // That password is not correct.
    wrongPassword: '',
    // Verify your email first. We have sent you a new link.
    emailNotVerified: '',
    // Too many sign-in attempts. Please try again in a few minutes.
    tooManyAttempts: '',
    // An account with this email already exists. Try signing in instead.
    accountExists: '',
    // Enter a valid email address.
    invalidEmail: '',
    // Enter your password to delete your account.
    passwordRequired: '',
    // For your security, sign in again and retry within 10 minutes.
    freshSession: '',
    // This link has expired or was already used. Request a new one.
    linkExpired: '',
    // You cannot remove your only way to sign in. Add another one first.
    lastSignInMethod: '',
    // That account is already connected.
    alreadyConnected: '',
    // This account has no password. Sign in with the provider you used to create it.
    noPassword: '',
    // That code is not correct. Check your authenticator app and try again.
    wrongCode: '',
    // That backup code is not correct, or it was already used.
    wrongBackupCode: '',
    // This step expired. Sign in again with your password.
    stepExpired: '',
    // Too many wrong codes. Sign in again with your password.
    tooManyWrongCodesSignIn: '',
    // Too many wrong codes. Please try again in a few minutes.
    tooManyWrongCodes: '',
    // Two-factor sign-in is not set up yet. Start the set-up again.
    twoFactorNotSetUp: '',
    // Two-factor sign-in is already on.
    twoFactorAlreadyOn: '',
    // Two-factor sign-in is not on.
    twoFactorNotOn: '',
    // This account already has a password. Use “{action}” instead.
    passwordAlreadySet: '',
    // This request did not come from the site. Reload the page and try again.
    wrongOrigin: '',
    sessionLimit: {
      // zero: You already have {count} active sessions.
      zero: '',
      // one: You already have {count} active session.
      one: '',
      // two: You already have {count} active sessions.
      two: '',
      // few: You already have {count} active sessions.
      few: '',
      // many: You already have {count} active sessions.
      many: '',
      // other: You already have {count} active sessions.
      other: '',
    },
  },
  social: {
    // An account with this email already exists. Sign in the way you did before, then connect this provider from your Account page.
    accountNotLinked: '',
    // That provider did not share an email address, so we could not create an account.
    emailNotFound: '',
    // That account uses a different email address than your PDF NOVA account.
    emailMismatch: '',
    // That account is already connected to another PDF NOVA account.
    linkedElsewhere: '',
    // Sign-in was cancelled.
    cancelled: '',
    // Signing in with that provider did not complete. Please try again.
    failed: '',
  },
  signIn: {
    // Could not sign in. Please try again.
    failed: '',
    // Sign in
    submit: '',
    // Signing in…
    pending: '',
    // Forgot your password?
    forgotPassword: '',
  },
  providers: {
    // Sign in with another account
    list: '',
    // Continue with {provider}
    continueWith: '',
    // Sign up with {provider}
    signUpWith: '',
    // Could not start that sign-in. Please try again.
    failed: '',
  },
  signUp: {
    // Could not create the account. Please try again.
    failed: '',
    // At least {min} characters. Avoid common passwords. A short sentence works well.
    passwordHint: '',
    // This site cannot send email yet, so your address will show as not verified.
    noEmail: '',
    // Create account
    submit: '',
    // Creating account…
    pending: '',
    // By creating an account you accept the {terms} and the {privacy}. Creating an account does not upload any documents.
    legal: '',
    // Terms of Use
    terms: '',
    // Privacy Policy
    privacy: '',
    // Check your inbox. If {email} can receive mail, a confirmation link is on its way.
    checkInbox: '',
    // Open the link to finish setting up your account, then sign in. The link works for 24 hours.
    checkInboxNext: '',
    // Thanks. Now sign in with {email} and your password to continue.
    thanks: '',
    // If you already had an account with this address, use the password you set back then.
    thanksNext: '',
    // Go to sign in
    goToSignIn: '',
  },
  reset: {
    // Could not send the email. Please try again later.
    sendFailed: '',
    // If an account exists for that address, we have sent a link to reset the password. It works for one hour.
    sent: '',
    // Sending…
    sendPending: '',
    // Send reset link
    send: '',
    // Could not change the password. Please request a new link.
    changeFailed: '',
    // At least {min} characters. You will be signed out everywhere else.
    passwordHint: '',
    // Saving…
    savePending: '',
  },
  signInChallenge: {
    // Two-step verification
    title: '',
    // Enter one of your backup codes. Each code works once.
    backupIntro: '',
    // Open your authenticator app and enter the 6-digit code for PDF NOVA.
    totpIntro: '',
    // Backup code
    backupLabel: '',
    // Authentication code
    totpLabel: '',
    // Verify and sign in
    submit: '',
    // Use my authenticator app instead
    useApp: '',
    // Use a backup code instead
    useBackup: '',
  },
  twoFactor: {
    // Two-factor sign-in
    title: '',
    // Signing in also asks for a code from your authenticator app.
    onDescription: '',
    // Ask for a code from an authenticator app each time you sign in.
    offDescription: '',
    // On
    on: '',
    // Off
    off: '',
    // Could not start the set-up. Please try again.
    startFailed: '',
    // Could not check that code. Please try again.
    checkFailed: '',
    // Could not make new backup codes.
    backupFailed: '',
    // Two-factor sign-in is off.
    disabled: '',
    // Done. Keep your backup codes safe.
    done: '',
    // Open an authenticator app (Google Authenticator, Microsoft Authenticator, Aegis, 1Password…).
    step1: '',
    // Scan this code, or enter the key by hand.
    step2: '',
    // Type the 6-digit code the app shows.
    step3: '',
    // QR code for your authenticator app
    qrLabel: '',
    // Key for manual entry
    keyLabel: '',
    // Time-based, 6 digits, every 30 seconds.
    keyHint: '',
    // 6-digit code
    codeLabel: '',
    // Turn on
    turnOn: '',
    // Your password
    yourPassword: '',
    // A 6-digit code from your app, or one of your backup codes.
    codeHint: '',
    // Please wait…
    wait: '',
    // Continue
    continue: '',
    // Make new backup codes
    makeBackupCodes: '',
    // Turn off two-factor
    turnOff: '',
    // Turn off…
    turnOffEllipsis: '',
    // Set up two-factor sign-in
    setUp: '',
    // Backup codes are available.
    backupAvailable: '',
    // You have no backup codes left. Make new ones.
    noBackupLeft: '',
    backupLeft: {
      // zero: You have {count} unused backup codes.
      zero: '',
      // one: You have {count} unused backup code.
      one: '',
      // two: You have {count} unused backup codes.
      two: '',
      // few: You have {count} unused backup codes.
      few: '',
      // many: You have {count} unused backup codes.
      many: '',
      // other: You have {count} unused backup codes.
      other: '',
    },
    // Add a password above first. Two-factor sign-in needs one, and it also lets you sign in with your email.
    needPassword: '',
  },
  backupCodes: {
    // Save your backup codes
    title: '',
    // If you lose your phone, each of these codes lets you sign in once. They are shown only now: save them before you continue.
    intro: '',
    // Backup codes
    listLabel: '',
    // Copy codes
    copy: '',
    // Download as a file
    download: '',
    // I have saved my backup codes
    saved: '',
    // Done
    done: '',
    // Copied. Paste them somewhere safe, such as a password manager.
    copied: '',
    // Could not copy automatically. Select the codes and copy them by hand.
    copyFailed: '',
    // Saved as {file}. Keep it somewhere safe and private.
    downloaded: '',
    // PDF NOVA backup codes for {email}
    fileTitle: '',
    // Each code works once. Keep this file somewhere safe and private.
    fileNote: '',
  },
  sessions: {
    // No active sessions.
    empty: '',
    // This device
    thisDevice: '',
    // Last active {when}
    lastActive: '',
    // {browser} on {os}
    deviceOn: '',
    // Unknown device
    unknownDevice: '',
    // Sign out {device}
    signOutDevice: '',
    // Active sessions
    title: '',
    // Browsers and devices that are signed in to your account.
    description: '',
    // Sign out all other devices
    signOutOthers: '',
    // Could not sign out the other devices.
    signOutOthersFailed: '',
    // “Last active” is updated about once a day.
    updateNote: '',
  },
  sessionLimit: {
    title: {
      // zero: You already have {count} active sessions
      zero: '',
      // one: You already have {count} active session
      one: '',
      // two: You already have {count} active sessions
      two: '',
      // few: You already have {count} active sessions
      few: '',
      // many: You already have {count} active sessions
      many: '',
      // other: You already have {count} active sessions
      other: '',
    },
    // You already have the maximum number of active sessions
    titleUnknown: '',
    intro: {
      // zero: Your plan allows {count} devices at once. Sign one out to continue.
      zero: '',
      // one: Your plan allows {count} device at once. Sign one out to continue.
      one: '',
      // two: Your plan allows {count} devices at once. Sign one out to continue.
      two: '',
      // few: Your plan allows {count} devices at once. Sign one out to continue.
      few: '',
      // many: Your plan allows {count} devices at once. Sign one out to continue.
      many: '',
      // other: Your plan allows {count} devices at once. Sign one out to continue.
      other: '',
    },
    // Your plan allows a limited number of devices at once. Sign one out to continue.
    introUnknown: '',
    // Signed out. Now sign in again.
    freed: '',
    // Loading your sessions…
    loading: '',
  },
  profile: {
    // Profile
    title: '',
    // How you appear in PDF NOVA.
    description: '',
    // Could not save your name.
    saveFailed: '',
    // Saved.
    saved: '',
    // Could not send the email.
    resendFailed: '',
    // Verification email sent. Check your inbox.
    resent: '',
    // Verified
    verified: '',
    // Not verified
    notVerified: '',
    // Send the verification email again
    resend: '',
    // Email verification is not available yet because this site cannot send email.
    noMail: '',
    // Save name
    save: '',
    // Saving…
    saving: '',
  },
  methods: {
    // Sign-in methods
    title: '',
    // Ways you can sign in to this account.
    description: '',
    // Email and password
    emailPassword: '',
    // Password
    passwordBadge: '',
    // Could not connect that account.
    connectFailed: '',
    // Could not disconnect that account.
    disconnectFailed: '',
    // This is your only way to sign in
    onlyOne: '',
    // Disconnect {provider}
    disconnectLabel: '',
    // Disconnect
    disconnect: '',
    // Disconnecting…
    disconnecting: '',
    // Connect another account
    connectAnother: '',
    // Only an account with the same verified email address can be connected.
    sameEmail: '',
  },
  security: {
    // Security
    title: '',
    // Password and sign-in protection.
    description: '',
    // Could not change the password.
    changeFailed: '',
    // Password changed.
    changed: '',
    // At least {min} characters. Avoid common passwords.
    passwordHint: '',
    // Sign out my other devices
    signOutOthers: '',
    // Changing…
    changing: '',
  },
  setPassword: {
    // Password added. You can now also sign in with your email.
    added: '',
    // You sign in with {via}, so this account has no password yet. Add one to also sign in with your email address.
    intro: '',
    // a connected account
    viaFallback: '',
    // At least {min} characters. Avoid common passwords. For your security you need to have signed in within the last 10 minutes.
    passwordHint: '',
    // Add password
    submit: '',
    // Adding…
    pending: '',
    // Verify your email address first (see “{resend}” in your profile), then come back to add a password.
    verifyFirst: '',
    // Adding a password needs a verified email address, and this site cannot send the verification email yet.
    noMail: '',
  },
  deleteAccount: {
    // Delete account
    title: '',
    // Permanently removes your account, sign-in methods and sessions. This cannot be undone.
    description: '',
    // Delete my account…
    open: '',
    // Delete this account?
    dialogTitle: '',
    // This permanently deletes the account for {email}. You will be signed out everywhere. Files in your browser are not affected.
    warning: '',
    // You signed in without a password. For your security this only works if you signed in within the last 10 minutes.
    noPassword: '',
    // Two-factor sign-in is on: a 6-digit code from your app, or one of your backup codes.
    codeHint: '',
    // Deleting…
    deleting: '',
    // Delete account
    confirm: '',
  },
};

export default accountForms;
