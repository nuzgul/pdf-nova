import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/account-forms.ts). Missing or '' keys fall back to English. */
const accountForms: DeepPartial<WorkspaceMessages['account-forms']> = {
  common: {
    // Email
    email: 'E-Mail',
    // Password
    password: 'Passwort',
    // Name
    name: 'Name',
    // New password
    newPassword: 'Neues Passwort',
    // Current password
    currentPassword: 'Aktuelles Passwort',
    // or
    or: 'oder',
    // Continue as guest
    continueAsGuest: 'Als Gast fortfahren',
    // Back to sign in
    backToSignIn: 'Zurück zur Anmeldung',
    // Cancel
    cancel: 'Abbrechen',
    // Sign out
    signOut: 'Abmelden',
    // Signing out…
    signingOut: 'Wird abgemeldet …',
    // Change password
    changePassword: 'Passwort ändern',
    // Show password
    showPassword: 'Passwort anzeigen',
    // Hide password
    hidePassword: 'Passwort verbergen',
    // Checking…
    checking: 'Wird geprüft …',
    // Opening…
    opening: 'Wird geöffnet …',
    // Confirm with your password
    confirmWithPassword: 'Mit Ihrem Passwort bestätigen',
    // Authenticator or backup code
    authenticatorOrBackupCode: 'Authenticator- oder Backup-Code',
  },
  unavailable: {
    // Every free tool works without an account, and your files stay in your browser.
    body: 'Jedes kostenlose Werkzeug funktioniert ohne Konto, und Ihre Dateien bleiben in Ihrem Browser.',
  },
  password: {
    // Enter a password.
    required: 'Geben Sie ein Passwort ein.',
    // Use at least {min} characters.
    tooShort: 'Verwenden Sie mindestens {min} Zeichen.',
    // Use at most {max} characters.
    tooLong: 'Verwenden Sie höchstens {max} Zeichen.',
    // That password is too common. Choose something less guessable.
    common: 'Dieses Passwort ist zu gebräuchlich. Wählen Sie ein schwerer zu erratendes.',
    // That password is too repetitive. Choose something less guessable.
    repetitive: 'Dieses Passwort ist zu repetitiv. Wählen Sie ein schwerer zu erratendes.',
    // Do not use your name or email address as your password.
    personal: 'Verwenden Sie weder Ihren Namen noch Ihre E-Mail-Adresse als Passwort.',
  },
  errors: {
    // Something went wrong. Please try again.
    generic: 'Etwas ist schiefgelaufen. Bitte versuchen Sie es erneut.',
    // Too many attempts. Please wait a moment and try again.
    rateLimited: 'Zu viele Versuche. Bitte warten Sie einen Moment und versuchen Sie es erneut.',
    // Accounts are not set up on this site yet.
    notSetUp: 'Konten sind auf dieser Website noch nicht eingerichtet.',
    // Incorrect email or password.
    invalidEmailOrPassword: 'Falsche E-Mail-Adresse oder falsches Passwort.',
    // That password is not correct.
    wrongPassword: 'Dieses Passwort ist nicht korrekt.',
    // Verify your email first. We have sent you a new link.
    emailNotVerified: 'Bestätigen Sie zuerst Ihre E-Mail-Adresse. Wir haben Ihnen einen neuen Link gesendet.',
    // Too many sign-in attempts. Please try again in a few minutes.
    tooManyAttempts: 'Zu viele Anmeldeversuche. Bitte versuchen Sie es in einigen Minuten erneut.',
    // An account with this email already exists. Try signing in instead.
    accountExists:
      'Ein Konto mit dieser E-Mail-Adresse existiert bereits. Versuchen Sie stattdessen, sich anzumelden.',
    // Enter a valid email address.
    invalidEmail: 'Geben Sie eine gültige E-Mail-Adresse ein.',
    // Enter your password to delete your account.
    passwordRequired: 'Geben Sie Ihr Passwort ein, um Ihr Konto zu löschen.',
    // For your security, sign in again and retry within 10 minutes.
    freshSession:
      'Melden Sie sich aus Sicherheitsgründen erneut an und versuchen Sie es innerhalb von 10 Minuten noch einmal.',
    // This link has expired or was already used. Request a new one.
    linkExpired: 'Dieser Link ist abgelaufen oder wurde bereits verwendet. Fordern Sie einen neuen an.',
    // You cannot remove your only way to sign in. Add another one first.
    lastSignInMethod:
      'Sie können Ihre einzige Anmeldemethode nicht entfernen. Fügen Sie zuerst eine weitere hinzu.',
    // That account is already connected.
    alreadyConnected: 'Dieses Konto ist bereits verbunden.',
    // This account has no password. Sign in with the provider you used to create it.
    noPassword:
      'Dieses Konto hat kein Passwort. Melden Sie sich mit dem Anbieter an, mit dem Sie es erstellt haben.',
    // That code is not correct. Check your authenticator app and try again.
    wrongCode:
      'Dieser Code ist nicht korrekt. Prüfen Sie Ihre Authenticator-App und versuchen Sie es erneut.',
    // That backup code is not correct, or it was already used.
    wrongBackupCode: 'Dieser Backup-Code ist nicht korrekt oder wurde bereits verwendet.',
    // This step expired. Sign in again with your password.
    stepExpired: 'Dieser Schritt ist abgelaufen. Melden Sie sich erneut mit Ihrem Passwort an.',
    // Too many wrong codes. Sign in again with your password.
    tooManyWrongCodesSignIn: 'Zu viele falsche Codes. Melden Sie sich erneut mit Ihrem Passwort an.',
    // Too many wrong codes. Please try again in a few minutes.
    tooManyWrongCodes: 'Zu viele falsche Codes. Bitte versuchen Sie es in einigen Minuten erneut.',
    // Two-factor sign-in is not set up yet. Start the set-up again.
    twoFactorNotSetUp:
      'Die Zwei-Faktor-Anmeldung ist noch nicht eingerichtet. Starten Sie die Einrichtung erneut.',
    // Two-factor sign-in is already on.
    twoFactorAlreadyOn: 'Die Zwei-Faktor-Anmeldung ist bereits aktiviert.',
    // Two-factor sign-in is not on.
    twoFactorNotOn: 'Die Zwei-Faktor-Anmeldung ist nicht aktiviert.',
    // This account already has a password. Use “{action}” instead.
    passwordAlreadySet: 'Dieses Konto hat bereits ein Passwort. Verwenden Sie stattdessen „{action}“.',
    // This email address cannot be used on PDF NOVA. Contact support if you think this is a mistake.
    emailBlocked:
      'Diese E-Mail-Adresse kann bei PDF NOVA nicht verwendet werden. Wenden Sie sich an den Support, wenn Sie das für einen Fehler halten.',
    // This account is suspended. Contact support.
    accountSuspended: 'Dieses Konto ist gesperrt. Wenden Sie sich an den Support.',
    // This request did not come from the site. Reload the page and try again.
    wrongOrigin:
      'Diese Anfrage stammt nicht von der Website. Laden Sie die Seite neu und versuchen Sie es erneut.',
    // Please complete the security check, then try again. If it does not appear, allow content from challenges.cloudflare.com for this site, or email support@pdf-nova.com.
    captchaRequired:
      'Bitte schließen Sie die Sicherheitsprüfung ab und versuchen Sie es erneut. Wenn sie nicht erscheint, erlauben Sie challenges.cloudflare.com für diese Website oder schreiben Sie an support@pdf-nova.com.',
    // The security check failed or expired. Please try it again.
    captchaFailed:
      'Die Sicherheitsprüfung ist fehlgeschlagen oder abgelaufen. Bitte versuchen Sie es erneut.',
    sessionLimit: {
      // one: You already have {count} active session.
      one: 'Sie haben bereits {count} aktive Sitzung.',
      // other: You already have {count} active sessions.
      other: 'Sie haben bereits {count} aktive Sitzungen.',
    },
  },
  social: {
    // An account with this email already exists. Sign in the way you did before, then connect this provider from your Account page.
    accountNotLinked:
      'Ein Konto mit dieser E-Mail-Adresse existiert bereits. Melden Sie sich wie zuvor an und verbinden Sie diesen Anbieter dann auf Ihrer Kontoseite.',
    // That provider did not share an email address, so we could not create an account.
    emailNotFound:
      'Dieser Anbieter hat keine E-Mail-Adresse weitergegeben, daher konnten wir kein Konto erstellen.',
    // That account uses a different email address than your PDF NOVA account.
    emailMismatch: 'Dieses Konto verwendet eine andere E-Mail-Adresse als Ihr PDF-NOVA-Konto.',
    // That account is already connected to another PDF NOVA account.
    linkedElsewhere: 'Dieses Konto ist bereits mit einem anderen PDF-NOVA-Konto verbunden.',
    // Sign-in was cancelled.
    cancelled: 'Die Anmeldung wurde abgebrochen.',
    // Signing in with that provider did not complete. Please try again.
    failed: 'Die Anmeldung mit diesem Anbieter wurde nicht abgeschlossen. Bitte versuchen Sie es erneut.',
  },
  signIn: {
    // Could not sign in. Please try again.
    failed: 'Anmeldung nicht möglich. Bitte versuchen Sie es erneut.',
    // Sign in
    submit: 'Anmelden',
    // Signing in…
    pending: 'Wird angemeldet …',
    // Forgot your password?
    forgotPassword: 'Passwort vergessen?',
  },
  providers: {
    // Sign in with another account
    list: 'Mit einem anderen Konto anmelden',
    // Continue with {provider}
    continueWith: 'Weiter mit {provider}',
    // Sign up with {provider}
    signUpWith: 'Mit {provider} registrieren',
    // Could not start that sign-in. Please try again.
    failed: 'Diese Anmeldung konnte nicht gestartet werden. Bitte versuchen Sie es erneut.',
  },
  signUp: {
    // Could not create the account. Please try again.
    failed: 'Das Konto konnte nicht erstellt werden. Bitte versuchen Sie es erneut.',
    // At least {min} characters. Avoid common passwords. A short sentence works well.
    passwordHint:
      'Mindestens {min} Zeichen. Vermeiden Sie gängige Passwörter. Ein kurzer Satz funktioniert gut.',
    // This site cannot send email yet, so your address will show as not verified.
    noEmail:
      'Diese Website kann noch keine E-Mails senden, daher wird Ihre Adresse als nicht bestätigt angezeigt.',
    // Create account
    submit: 'Konto erstellen',
    // Creating account…
    pending: 'Konto wird erstellt …',
    // By creating an account you accept the {terms} and the {privacy}. Creating an account does not upload any documents.
    legal:
      'Mit dem Erstellen eines Kontos akzeptieren Sie die {terms} und die {privacy}. Beim Erstellen eines Kontos werden keine Dokumente hochgeladen.',
    // Terms of Use
    terms: 'Nutzungsbedingungen',
    // Privacy Policy
    privacy: 'Datenschutzerklärung',
    // Check your inbox. If {email} can receive mail, a confirmation link is on its way.
    checkInbox:
      'Prüfen Sie Ihren Posteingang. Wenn {email} E-Mails empfangen kann, ist ein Bestätigungslink unterwegs.',
    // Open the link to finish setting up your account, then sign in. The link works for 24 hours.
    checkInboxNext:
      'Öffnen Sie den Link, um die Einrichtung Ihres Kontos abzuschließen, und melden Sie sich dann an. Der Link ist 24 Stunden lang gültig.',
    // Thanks. Now sign in with {email} and your password to continue.
    thanks: 'Danke. Melden Sie sich nun mit {email} und Ihrem Passwort an, um fortzufahren.',
    // If you already had an account with this address, use the password you set back then.
    thanksNext:
      'Falls Sie bereits ein Konto mit dieser Adresse hatten, verwenden Sie das Passwort, das Sie damals festgelegt haben.',
    // Go to sign in
    goToSignIn: 'Zur Anmeldung',
  },
  reset: {
    // Could not send the email. Please try again later.
    sendFailed: 'Die E-Mail konnte nicht gesendet werden. Bitte versuchen Sie es später erneut.',
    // If an account exists for that address, we have sent a link to reset the password. It works for one hour.
    sent: 'Falls für diese Adresse ein Konto existiert, haben wir einen Link zum Zurücksetzen des Passworts gesendet. Er ist eine Stunde lang gültig.',
    // Sending…
    sendPending: 'Wird gesendet …',
    // Send reset link
    send: 'Link zum Zurücksetzen senden',
    // Could not change the password. Please request a new link.
    changeFailed: 'Das Passwort konnte nicht geändert werden. Bitte fordern Sie einen neuen Link an.',
    // At least {min} characters. You will be signed out everywhere else.
    passwordHint: 'Mindestens {min} Zeichen. Sie werden überall sonst abgemeldet.',
    // Saving…
    savePending: 'Wird gespeichert …',
  },
  signInChallenge: {
    // Two-step verification
    title: 'Bestätigung in zwei Schritten',
    // Enter one of your backup codes. Each code works once.
    backupIntro: 'Geben Sie einen Ihrer Backup-Codes ein. Jeder Code funktioniert nur einmal.',
    // Open your authenticator app and enter the 6-digit code for PDF NOVA.
    totpIntro: 'Öffnen Sie Ihre Authenticator-App und geben Sie den 6-stelligen Code für PDF NOVA ein.',
    // Backup code
    backupLabel: 'Backup-Code',
    // Authentication code
    totpLabel: 'Authentifizierungscode',
    // Verify and sign in
    submit: 'Bestätigen und anmelden',
    // Use my authenticator app instead
    useApp: 'Stattdessen meine Authenticator-App verwenden',
    // Use a backup code instead
    useBackup: 'Stattdessen einen Backup-Code verwenden',
  },
  twoFactor: {
    // Two-factor sign-in
    title: 'Zwei-Faktor-Anmeldung',
    // Signing in also asks for a code from your authenticator app.
    onDescription: 'Beim Anmelden wird zusätzlich ein Code aus Ihrer Authenticator-App abgefragt.',
    // Ask for a code from an authenticator app each time you sign in.
    offDescription: 'Bei jeder Anmeldung einen Code aus einer Authenticator-App abfragen.',
    // On
    on: 'Ein',
    // Off
    off: 'Aus',
    // Could not start the set-up. Please try again.
    startFailed: 'Die Einrichtung konnte nicht gestartet werden. Bitte versuchen Sie es erneut.',
    // Could not check that code. Please try again.
    checkFailed: 'Der Code konnte nicht überprüft werden. Bitte versuchen Sie es erneut.',
    // Could not make new backup codes.
    backupFailed: 'Es konnten keine neuen Backup-Codes erstellt werden.',
    // Two-factor sign-in is off.
    disabled: 'Die Zwei-Faktor-Anmeldung ist ausgeschaltet.',
    // Done. Keep your backup codes safe.
    done: 'Fertig. Bewahren Sie Ihre Backup-Codes sicher auf.',
    // Open an authenticator app (Google Authenticator, Microsoft Authenticator, Aegis, 1Password…).
    step1:
      'Öffnen Sie eine Authenticator-App (Google Authenticator, Microsoft Authenticator, Aegis, 1Password …).',
    // Scan this code, or enter the key by hand.
    step2: 'Scannen Sie diesen Code oder geben Sie den Schlüssel manuell ein.',
    // Type the 6-digit code the app shows.
    step3: 'Geben Sie den 6-stelligen Code ein, den die App anzeigt.',
    // QR code for your authenticator app
    qrLabel: 'QR-Code für Ihre Authenticator-App',
    // Key for manual entry
    keyLabel: 'Schlüssel zur manuellen Eingabe',
    // Time-based, 6 digits, every 30 seconds.
    keyHint: 'Zeitbasiert, 6 Stellen, alle 30 Sekunden.',
    // 6-digit code
    codeLabel: '6-stelliger Code',
    // Turn on
    turnOn: 'Aktivieren',
    // Your password
    yourPassword: 'Ihr Passwort',
    // A 6-digit code from your app, or one of your backup codes.
    codeHint: 'Ein 6-stelliger Code aus Ihrer App oder einer Ihrer Backup-Codes.',
    // Please wait…
    wait: 'Bitte warten …',
    // Continue
    continue: 'Weiter',
    // Make new backup codes
    makeBackupCodes: 'Neue Backup-Codes erstellen',
    // Turn off two-factor
    turnOff: 'Zwei-Faktor-Anmeldung ausschalten',
    // Turn off…
    turnOffEllipsis: 'Ausschalten …',
    // Set up two-factor sign-in
    setUp: 'Zwei-Faktor-Anmeldung einrichten',
    // Backup codes are available.
    backupAvailable: 'Backup-Codes sind verfügbar.',
    // You have no backup codes left. Make new ones.
    noBackupLeft: 'Sie haben keine Backup-Codes mehr. Erstellen Sie neue.',
    backupLeft: {
      // one: You have {count} unused backup code.
      one: 'Sie haben {count} unbenutzten Backup-Code.',
      // other: You have {count} unused backup codes.
      other: 'Sie haben {count} unbenutzte Backup-Codes.',
    },
    // Add a password above first. Two-factor sign-in needs one, and it also lets you sign in with your email.
    needPassword:
      'Fügen Sie zuerst oben ein Passwort hinzu. Die Zwei-Faktor-Anmeldung benötigt eines, und damit können Sie sich auch mit Ihrer E-Mail-Adresse anmelden.',
  },
  backupCodes: {
    // Save your backup codes
    title: 'Backup-Codes speichern',
    // If you lose your phone, each of these codes lets you sign in once. They are shown only now: save them before you continue.
    intro:
      'Wenn Sie Ihr Handy verlieren, können Sie sich mit jedem dieser Codes einmal anmelden. Sie werden nur jetzt angezeigt: Speichern Sie sie, bevor Sie fortfahren.',
    // Backup codes
    listLabel: 'Backup-Codes',
    // Copy codes
    copy: 'Codes kopieren',
    // Download as a file
    download: 'Als Datei herunterladen',
    // I have saved my backup codes
    saved: 'Ich habe meine Backup-Codes gespeichert',
    // Done
    done: 'Fertig',
    // Copied. Paste them somewhere safe, such as a password manager.
    copied: 'Kopiert. Fügen Sie sie an einem sicheren Ort ein, z. B. in einem Passwortmanager.',
    // Could not copy automatically. Select the codes and copy them by hand.
    copyFailed: 'Automatisches Kopieren nicht möglich. Markieren Sie die Codes und kopieren Sie sie manuell.',
    // Saved as {file}. Keep it somewhere safe and private.
    downloaded: 'Gespeichert als {file}. Bewahren Sie die Datei sicher und privat auf.',
    // PDF NOVA backup codes for {email}
    fileTitle: 'PDF-NOVA-Backup-Codes für {email}',
    // Each code works once. Keep this file somewhere safe and private.
    fileNote: 'Jeder Code funktioniert nur einmal. Bewahren Sie diese Datei sicher und privat auf.',
  },
  sessions: {
    // No active sessions.
    empty: 'Keine aktiven Sitzungen.',
    // This device
    thisDevice: 'Dieses Gerät',
    // Last active {when}
    lastActive: 'Zuletzt aktiv {when}',
    // {browser} on {os}
    deviceOn: '{browser} unter {os}',
    // Unknown device
    unknownDevice: 'Unbekanntes Gerät',
    // Sign out {device}
    signOutDevice: '{device} abmelden',
    // Active sessions
    title: 'Aktive Sitzungen',
    // Browsers and devices that are signed in to your account.
    description: 'Browser und Geräte, die bei Ihrem Konto angemeldet sind.',
    // Sign out all other devices
    signOutOthers: 'Alle anderen Geräte abmelden',
    // Could not sign out the other devices.
    signOutOthersFailed: 'Die anderen Geräte konnten nicht abgemeldet werden.',
    // “Last active” is updated about once a day.
    updateNote: '„Zuletzt aktiv“ wird etwa einmal am Tag aktualisiert.',
  },
  sessionLimit: {
    title: {
      // one: You already have {count} active session
      one: 'Sie haben bereits {count} aktive Sitzung',
      // other: You already have {count} active sessions
      other: 'Sie haben bereits {count} aktive Sitzungen',
    },
    // You already have the maximum number of active sessions
    titleUnknown: 'Sie haben bereits die maximale Anzahl aktiver Sitzungen',
    intro: {
      // one: Your plan allows {count} device at once. Sign one out to continue.
      one: 'Ihr Tarif erlaubt {count} Gerät gleichzeitig. Melden Sie eines ab, um fortzufahren.',
      // other: Your plan allows {count} devices at once. Sign one out to continue.
      other: 'Ihr Tarif erlaubt {count} Geräte gleichzeitig. Melden Sie eines ab, um fortzufahren.',
    },
    // Your plan allows a limited number of devices at once. Sign one out to continue.
    introUnknown:
      'Ihr Tarif erlaubt eine begrenzte Anzahl von Geräten gleichzeitig. Melden Sie eines ab, um fortzufahren.',
    // Signed out. Now sign in again.
    freed: 'Abgemeldet. Melden Sie sich jetzt erneut an.',
    // Loading your sessions…
    loading: 'Ihre Sitzungen werden geladen …',
  },
  profile: {
    // Profile
    title: 'Profil',
    // How you appear in PDF NOVA.
    description: 'So erscheinen Sie in PDF NOVA.',
    // Could not save your name.
    saveFailed: 'Ihr Name konnte nicht gespeichert werden.',
    // Saved.
    saved: 'Gespeichert.',
    // Could not send the email.
    resendFailed: 'Die E-Mail konnte nicht gesendet werden.',
    // Verification email sent. Check your inbox.
    resent: 'Bestätigungs-E-Mail gesendet. Prüfen Sie Ihren Posteingang.',
    // Verified
    verified: 'Bestätigt',
    // Not verified
    notVerified: 'Nicht bestätigt',
    // Send the verification email again
    resend: 'Bestätigungs-E-Mail erneut senden',
    // Email verification is not available yet because this site cannot send email.
    noMail: 'Die E-Mail-Bestätigung ist noch nicht verfügbar, weil diese Website keine E-Mails senden kann.',
    // Save name
    save: 'Namen speichern',
    // Saving…
    saving: 'Wird gespeichert …',
  },
  methods: {
    // Sign-in methods
    title: 'Anmeldemethoden',
    // Ways you can sign in to this account.
    description: 'Möglichkeiten, sich bei diesem Konto anzumelden.',
    // Email and password
    emailPassword: 'E-Mail und Passwort',
    // Password
    passwordBadge: 'Passwort',
    // Could not connect that account.
    connectFailed: 'Dieses Konto konnte nicht verbunden werden.',
    // Could not disconnect that account.
    disconnectFailed: 'Die Verbindung zu diesem Konto konnte nicht getrennt werden.',
    // This is your only way to sign in
    onlyOne: 'Dies ist Ihre einzige Anmeldemethode',
    // Disconnect {provider}
    disconnectLabel: '{provider} trennen',
    // Disconnect
    disconnect: 'Trennen',
    // Disconnecting…
    disconnecting: 'Wird getrennt …',
    // Connect another account
    connectAnother: 'Weiteres Konto verbinden',
    // Only an account with the same verified email address can be connected.
    sameEmail: 'Es kann nur ein Konto mit derselben bestätigten E-Mail-Adresse verbunden werden.',
  },
  security: {
    // Security
    title: 'Sicherheit',
    // Password and sign-in protection.
    description: 'Passwort und Anmeldeschutz.',
    // Could not change the password.
    changeFailed: 'Das Passwort konnte nicht geändert werden.',
    // Password changed.
    changed: 'Passwort geändert.',
    // At least {min} characters. Avoid common passwords.
    passwordHint: 'Mindestens {min} Zeichen. Vermeiden Sie gängige Passwörter.',
    // Changing the password also signs out your other devices.
    othersSignedOut: 'Wenn Sie das Passwort ändern, werden auch Ihre anderen Geräte abgemeldet.',
    // Changing…
    changing: 'Wird geändert …',
  },
  setPassword: {
    // Password added. You can now also sign in with your email.
    added: 'Passwort hinzugefügt. Sie können sich jetzt auch mit Ihrer E-Mail-Adresse anmelden.',
    // You sign in with {via}, so this account has no password yet. Add one to also sign in with your email address.
    intro:
      'Sie melden sich mit {via} an, daher hat dieses Konto noch kein Passwort. Fügen Sie eines hinzu, um sich auch mit Ihrer E-Mail-Adresse anzumelden.',
    // a connected account
    viaFallback: 'einem verbundenen Konto',
    // At least {min} characters. Avoid common passwords. For your security you need to have signed in within the last 10 minutes.
    passwordHint:
      'Mindestens {min} Zeichen. Vermeiden Sie gängige Passwörter. Aus Sicherheitsgründen müssen Sie sich innerhalb der letzten 10 Minuten angemeldet haben.',
    // Add password
    submit: 'Passwort hinzufügen',
    // Adding…
    pending: 'Wird hinzugefügt …',
    // Verify your email address first (see “{resend}” in your profile), then come back to add a password.
    verifyFirst:
      'Bestätigen Sie zuerst Ihre E-Mail-Adresse (siehe „{resend}“ in Ihrem Profil) und kommen Sie dann zurück, um ein Passwort hinzuzufügen.',
    // Adding a password needs a verified email address, and this site cannot send the verification email yet.
    noMail:
      'Zum Hinzufügen eines Passworts ist eine bestätigte E-Mail-Adresse nötig, und diese Website kann die Bestätigungs-E-Mail noch nicht senden.',
  },
  deleteAccount: {
    // Delete account
    title: 'Konto löschen',
    // Permanently removes your account, sign-in methods and sessions. This cannot be undone.
    description:
      'Entfernt Ihr Konto, Ihre Anmeldemethoden und Sitzungen dauerhaft. Dies kann nicht rückgängig gemacht werden.',
    // Delete my account…
    open: 'Mein Konto löschen …',
    // Delete this account?
    dialogTitle: 'Dieses Konto löschen?',
    // This permanently deletes the account for {email}. You will be signed out everywhere. Files in your browser are not affected.
    warning:
      'Dadurch wird das Konto für {email} dauerhaft gelöscht. Sie werden überall abgemeldet. Dateien in Ihrem Browser sind nicht betroffen.',
    // You signed in without a password. For your security this only works if you signed in within the last 10 minutes.
    noPassword:
      'Sie haben sich ohne Passwort angemeldet. Aus Sicherheitsgründen funktioniert dies nur, wenn Sie sich innerhalb der letzten 10 Minuten angemeldet haben.',
    // Two-factor sign-in is on: a 6-digit code from your app, or one of your backup codes.
    codeHint:
      'Die Zwei-Faktor-Anmeldung ist aktiviert: ein 6-stelliger Code aus Ihrer App oder einer Ihrer Backup-Codes.',
    // Deleting…
    deleting: 'Wird gelöscht …',
    // Delete account
    confirm: 'Konto löschen',
  },
};

export default accountForms;
