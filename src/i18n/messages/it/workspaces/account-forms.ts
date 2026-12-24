import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** it: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/account-forms.ts). Missing or '' keys fall back to English. */
const accountForms: DeepPartial<WorkspaceMessages['account-forms']> = {
  common: {
    // Email
    email: 'Email',
    // Password
    password: 'Password',
    // Name
    name: 'Nome',
    // New password
    newPassword: 'Nuova password',
    // Current password
    currentPassword: 'Password attuale',
    // or
    or: 'oppure',
    // Continue as guest
    continueAsGuest: 'Continua come ospite',
    // Back to sign in
    backToSignIn: 'Torna all’accesso',
    // Cancel
    cancel: 'Annulla',
    // Sign out
    signOut: 'Esci',
    // Signing out…
    signingOut: 'Disconnessione in corso…',
    // Change password
    changePassword: 'Cambia password',
    // Show password
    showPassword: 'Mostra la password',
    // Hide password
    hidePassword: 'Nascondi la password',
    // Checking…
    checking: 'Verifica in corso…',
    // Opening…
    opening: 'Apertura in corso…',
    // Confirm with your password
    confirmWithPassword: 'Conferma con la tua password',
    // Authenticator or backup code
    authenticatorOrBackupCode: 'Codice dell’app di autenticazione o di backup',
  },
  unavailable: {
    // Every free tool works without an account, and your files stay in your browser.
    body: 'Ogni strumento gratuito funziona senza account e i tuoi file restano nel tuo browser.',
  },
  password: {
    // Enter a password.
    required: 'Inserisci una password.',
    // Use at least {min} characters.
    tooShort: 'Usa almeno {min} caratteri.',
    // Use at most {max} characters.
    tooLong: 'Usa al massimo {max} caratteri.',
    // That password is too common. Choose something less guessable.
    common: 'Questa password è troppo comune. Scegline una meno prevedibile.',
    // That password is too repetitive. Choose something less guessable.
    repetitive: 'Questa password è troppo ripetitiva. Scegline una meno prevedibile.',
    // Do not use your name or email address as your password.
    personal: 'Non usare il tuo nome o il tuo indirizzo email come password.',
  },
  errors: {
    // Something went wrong. Please try again.
    generic: 'Si è verificato un problema. Riprova.',
    // Too many attempts. Please wait a moment and try again.
    rateLimited: 'Troppi tentativi. Attendi un momento e riprova.',
    // Accounts are not set up on this site yet.
    notSetUp: 'Gli account non sono ancora configurati su questo sito.',
    // Incorrect email or password.
    invalidEmailOrPassword: 'Email o password non corretta.',
    // That password is not correct.
    wrongPassword: 'Questa password non è corretta.',
    // Verify your email first. We have sent you a new link.
    emailNotVerified: 'Verifica prima la tua email. Ti abbiamo inviato un nuovo link.',
    // Too many sign-in attempts. Please try again in a few minutes.
    tooManyAttempts: 'Troppi tentativi di accesso. Riprova tra qualche minuto.',
    // An account with this email already exists. Try signing in instead.
    accountExists: 'Esiste già un account con questa email. Prova invece ad accedere.',
    // Enter a valid email address.
    invalidEmail: 'Inserisci un indirizzo email valido.',
    // Enter your password to delete your account.
    passwordRequired: 'Inserisci la tua password per eliminare il tuo account.',
    // For your security, sign in again and retry within 10 minutes.
    freshSession: 'Per la tua sicurezza, accedi di nuovo e riprova entro 10 minuti.',
    // This link has expired or was already used. Request a new one.
    linkExpired: 'Questo link è scaduto o è già stato utilizzato. Richiedine uno nuovo.',
    // You cannot remove your only way to sign in. Add another one first.
    lastSignInMethod: 'Non puoi rimuovere l’unico modo che hai per accedere. Aggiungine prima un altro.',
    // That account is already connected.
    alreadyConnected: 'Questo account è già collegato.',
    // This account has no password. Sign in with the provider you used to create it.
    noPassword: 'Questo account non ha una password. Accedi con il provider che hai usato per crearlo.',
    // That code is not correct. Check your authenticator app and try again.
    wrongCode: 'Questo codice non è corretto. Controlla la tua app di autenticazione e riprova.',
    // That backup code is not correct, or it was already used.
    wrongBackupCode: 'Questo codice di backup non è corretto oppure è già stato usato.',
    // This step expired. Sign in again with your password.
    stepExpired: 'Questo passaggio è scaduto. Accedi di nuovo con la tua password.',
    // Too many wrong codes. Sign in again with your password.
    tooManyWrongCodesSignIn: 'Troppi codici errati. Accedi di nuovo con la tua password.',
    // Too many wrong codes. Please try again in a few minutes.
    tooManyWrongCodes: 'Troppi codici errati. Riprova tra qualche minuto.',
    // Two-factor sign-in is not set up yet. Start the set-up again.
    twoFactorNotSetUp: 'L’accesso a due fattori non è ancora configurato. Ricomincia la configurazione.',
    // Two-factor sign-in is already on.
    twoFactorAlreadyOn: 'L’accesso a due fattori è già attivo.',
    // Two-factor sign-in is not on.
    twoFactorNotOn: 'L’accesso a due fattori non è attivo.',
    // This account already has a password. Use “{action}” instead.
    passwordAlreadySet: 'Questo account ha già una password. Usa invece “{action}”.',
    // This email address cannot be used on PDF NOVA. Contact support if you think this is a mistake.
    emailBlocked:
      'Questo indirizzo email non può essere usato su PDF NOVA. Contatta l’assistenza se pensi che sia un errore.',
    // This account is suspended. Contact support.
    accountSuspended: 'Questo account è sospeso. Contatta l’assistenza.',
    // This request did not come from the site. Reload the page and try again.
    wrongOrigin: 'Questa richiesta non proviene dal sito. Ricarica la pagina e riprova.',
    // Please complete the security check, then try again. If it does not appear, allow content from challenges.cloudflare.com for this site, or email support@pdf-nova.com.
    captchaRequired:
      'Completa il controllo di sicurezza, poi riprova. Se non compare, consenti challenges.cloudflare.com per questo sito o scrivi a support@pdf-nova.com.',
    // The security check failed or expired. Please try it again.
    captchaFailed: 'Il controllo di sicurezza non è riuscito o è scaduto. Riprova.',
    sessionLimit: {
      // one: You already have {count} active session.
      one: 'Hai già {count} sessione attiva.',
      // other: You already have {count} active sessions.
      other: 'Hai già {count} sessioni attive.',
    },
  },
  social: {
    // An account with this email already exists. Sign in the way you did before, then connect this provider from your Account page.
    accountNotLinked:
      'Esiste già un account con questa email. Accedi come hai fatto prima, poi collega questo provider dalla pagina Account.',
    // That provider did not share an email address, so we could not create an account.
    emailNotFound:
      'Quel provider non ha condiviso un indirizzo email, quindi non abbiamo potuto creare un account.',
    // That account uses a different email address than your PDF NOVA account.
    emailMismatch: 'Quell’account usa un indirizzo email diverso da quello del tuo account PDF NOVA.',
    // That account is already connected to another PDF NOVA account.
    linkedElsewhere: 'Quell’account è già collegato a un altro account PDF NOVA.',
    // Sign-in was cancelled.
    cancelled: 'L’accesso è stato annullato.',
    // Signing in with that provider did not complete. Please try again.
    failed: 'L’accesso con quel provider non è stato completato. Riprova.',
  },
  signIn: {
    // Could not sign in. Please try again.
    failed: 'Impossibile accedere. Riprova.',
    // Sign in
    submit: 'Accedi',
    // Signing in…
    pending: 'Accesso in corso…',
    // Forgot your password?
    forgotPassword: 'Hai dimenticato la password?',
  },
  providers: {
    // Sign in with another account
    list: 'Accedi con un altro account',
    // Continue with {provider}
    continueWith: 'Continua con {provider}',
    // Sign up with {provider}
    signUpWith: 'Registrati con {provider}',
    // Could not start that sign-in. Please try again.
    failed: 'Impossibile avviare quell’accesso. Riprova.',
  },
  signUp: {
    // Could not create the account. Please try again.
    failed: 'Impossibile creare l’account. Riprova.',
    // At least {min} characters. Avoid common passwords. A short sentence works well.
    passwordHint: 'Almeno {min} caratteri. Evita le password comuni. Una breve frase funziona bene.',
    // This site cannot send email yet, so your address will show as not verified.
    noEmail: 'Questo sito non può ancora inviare email, quindi il tuo indirizzo risulterà non verificato.',
    // Create account
    submit: 'Crea account',
    // Creating account…
    pending: 'Creazione dell’account in corso…',
    // By creating an account you accept the {terms} and the {privacy}. Creating an account does not upload any documents.
    legal:
      'Creando un account accetti le {terms} e l’{privacy}. La creazione di un account non carica alcun documento.',
    // Terms of Use
    terms: 'Condizioni d’uso',
    // Privacy Policy
    privacy: 'Informativa sulla privacy',
    // Check your inbox. If {email} can receive mail, a confirmation link is on its way.
    checkInbox:
      'Controlla la tua posta in arrivo. Se {email} può ricevere posta, un link di conferma è in arrivo.',
    // Open the link to finish setting up your account, then sign in. The link works for 24 hours.
    checkInboxNext:
      'Apri il link per completare la configurazione del tuo account, poi accedi. Il link è valido per 24 ore.',
    // Thanks. Now sign in with {email} and your password to continue.
    thanks: 'Grazie. Ora accedi con {email} e la tua password per continuare.',
    // If you already had an account with this address, use the password you set back then.
    thanksNext: 'Se avevi già un account con questo indirizzo, usa la password che avevi impostato allora.',
    // Go to sign in
    goToSignIn: 'Vai all’accesso',
  },
  reset: {
    // Could not send the email. Please try again later.
    sendFailed: 'Impossibile inviare l’email. Riprova più tardi.',
    // If an account exists for that address, we have sent a link to reset the password. It works for one hour.
    sent: 'Se esiste un account per quell’indirizzo, abbiamo inviato un link per reimpostare la password. È valido per un’ora.',
    // Sending…
    sendPending: 'Invio in corso…',
    // Send reset link
    send: 'Invia il link di reimpostazione',
    // Could not change the password. Please request a new link.
    changeFailed: 'Impossibile cambiare la password. Richiedi un nuovo link.',
    // At least {min} characters. You will be signed out everywhere else.
    passwordHint: 'Almeno {min} caratteri. Verrai disconnesso da tutti gli altri dispositivi.',
    // Saving…
    savePending: 'Salvataggio in corso…',
  },
  signInChallenge: {
    // Two-step verification
    title: 'Verifica in due passaggi',
    // Enter one of your backup codes. Each code works once.
    backupIntro: 'Inserisci uno dei tuoi codici di backup. Ogni codice funziona una sola volta.',
    // Open your authenticator app and enter the 6-digit code for PDF NOVA.
    totpIntro: 'Apri la tua app di autenticazione e inserisci il codice a 6 cifre per PDF NOVA.',
    // Backup code
    backupLabel: 'Codice di backup',
    // Authentication code
    totpLabel: 'Codice di autenticazione',
    // Verify and sign in
    submit: 'Verifica e accedi',
    // Use my authenticator app instead
    useApp: 'Usa invece la mia app di autenticazione',
    // Use a backup code instead
    useBackup: 'Usa invece un codice di backup',
  },
  twoFactor: {
    // Two-factor sign-in
    title: 'Accesso a due fattori',
    // Signing in also asks for a code from your authenticator app.
    onDescription: 'All’accesso viene richiesto anche un codice dalla tua app di autenticazione.',
    // Ask for a code from an authenticator app each time you sign in.
    offDescription: 'Richiedi un codice da un’app di autenticazione a ogni accesso.',
    // On
    on: 'Attivo',
    // Off
    off: 'Disattivato',
    // Could not start the set-up. Please try again.
    startFailed: 'Impossibile avviare la configurazione. Riprova.',
    // Could not check that code. Please try again.
    checkFailed: 'Impossibile controllare quel codice. Riprova.',
    // Could not make new backup codes.
    backupFailed: 'Impossibile creare nuovi codici di backup.',
    // Two-factor sign-in is off.
    disabled: 'L’accesso a due fattori è disattivato.',
    // Done. Keep your backup codes safe.
    done: 'Fatto. Conserva i tuoi codici di backup in un luogo sicuro.',
    // Open an authenticator app (Google Authenticator, Microsoft Authenticator, Aegis, 1Password…).
    step1:
      'Apri un’app di autenticazione (Google Authenticator, Microsoft Authenticator, Aegis, 1Password…).',
    // Scan this code, or enter the key by hand.
    step2: 'Scansiona questo codice oppure inserisci la chiave a mano.',
    // Type the 6-digit code the app shows.
    step3: 'Digita il codice a 6 cifre mostrato dall’app.',
    // QR code for your authenticator app
    qrLabel: 'Codice QR per la tua app di autenticazione',
    // Key for manual entry
    keyLabel: 'Chiave per l’inserimento manuale',
    // Time-based, 6 digits, every 30 seconds.
    keyHint: 'Basato sul tempo, 6 cifre, ogni 30 secondi.',
    // 6-digit code
    codeLabel: 'Codice a 6 cifre',
    // Turn on
    turnOn: 'Attiva',
    // Your password
    yourPassword: 'La tua password',
    // A 6-digit code from your app, or one of your backup codes.
    codeHint: 'Un codice a 6 cifre dalla tua app, oppure uno dei tuoi codici di backup.',
    // Please wait…
    wait: 'Attendi…',
    // Continue
    continue: 'Continua',
    // Make new backup codes
    makeBackupCodes: 'Crea nuovi codici di backup',
    // Turn off two-factor
    turnOff: 'Disattiva l’accesso a due fattori',
    // Turn off…
    turnOffEllipsis: 'Disattiva…',
    // Set up two-factor sign-in
    setUp: 'Configura l’accesso a due fattori',
    // Backup codes are available.
    backupAvailable: 'I codici di backup sono disponibili.',
    // You have no backup codes left. Make new ones.
    noBackupLeft: 'Non hai più codici di backup. Creane di nuovi.',
    backupLeft: {
      // one: You have {count} unused backup code.
      one: 'Hai {count} codice di backup non utilizzato.',
      // other: You have {count} unused backup codes.
      other: 'Hai {count} codici di backup non utilizzati.',
    },
    // Add a password above first. Two-factor sign-in needs one, and it also lets you sign in with your email.
    needPassword:
      'Aggiungi prima una password qui sopra. L’accesso a due fattori ne richiede una e ti permette anche di accedere con la tua email.',
  },
  backupCodes: {
    // Save your backup codes
    title: 'Salva i tuoi codici di backup',
    // If you lose your phone, each of these codes lets you sign in once. They are shown only now: save them before you continue.
    intro:
      'Se perdi il telefono, ciascuno di questi codici ti permette di accedere una volta. Vengono mostrati solo adesso: salvali prima di continuare.',
    // Backup codes
    listLabel: 'Codici di backup',
    // Copy codes
    copy: 'Copia i codici',
    // Download as a file
    download: 'Scarica come file',
    // I have saved my backup codes
    saved: 'Ho salvato i miei codici di backup',
    // Done
    done: 'Fatto',
    // Copied. Paste them somewhere safe, such as a password manager.
    copied: 'Copiato. Incollali in un luogo sicuro, come un gestore di password.',
    // Could not copy automatically. Select the codes and copy them by hand.
    copyFailed: 'Impossibile copiare automaticamente. Seleziona i codici e copiali a mano.',
    // Saved as {file}. Keep it somewhere safe and private.
    downloaded: 'Salvato come {file}. Conservalo in un luogo sicuro e privato.',
    // PDF NOVA backup codes for {email}
    fileTitle: 'Codici di backup PDF NOVA per {email}',
    // Each code works once. Keep this file somewhere safe and private.
    fileNote: 'Ogni codice funziona una sola volta. Conserva questo file in un luogo sicuro e privato.',
  },
  sessions: {
    // No active sessions.
    empty: 'Nessuna sessione attiva.',
    // This device
    thisDevice: 'Questo dispositivo',
    // Last active {when}
    lastActive: 'Ultima attività {when}',
    // {browser} on {os}
    deviceOn: '{browser} su {os}',
    // Unknown device
    unknownDevice: 'Dispositivo sconosciuto',
    // Sign out {device}
    signOutDevice: 'Disconnetti {device}',
    // Active sessions
    title: 'Sessioni attive',
    // Browsers and devices that are signed in to your account.
    description: 'Browser e dispositivi connessi al tuo account.',
    // Sign out all other devices
    signOutOthers: 'Disconnetti tutti gli altri dispositivi',
    // Could not sign out the other devices.
    signOutOthersFailed: 'Impossibile disconnettere gli altri dispositivi.',
    // “Last active” is updated about once a day.
    updateNote: '“Ultima attività” viene aggiornata circa una volta al giorno.',
  },
  sessionLimit: {
    title: {
      // one: You already have {count} active session
      one: 'Hai già {count} sessione attiva',
      // other: You already have {count} active sessions
      other: 'Hai già {count} sessioni attive',
    },
    // You already have the maximum number of active sessions
    titleUnknown: 'Hai già raggiunto il numero massimo di sessioni attive',
    intro: {
      // one: Your plan allows {count} device at once. Sign one out to continue.
      one: 'Il tuo piano consente {count} dispositivo alla volta. Disconnettine uno per continuare.',
      // other: Your plan allows {count} devices at once. Sign one out to continue.
      other: 'Il tuo piano consente {count} dispositivi alla volta. Disconnettine uno per continuare.',
    },
    // Your plan allows a limited number of devices at once. Sign one out to continue.
    introUnknown:
      'Il tuo piano consente un numero limitato di dispositivi alla volta. Disconnettine uno per continuare.',
    // Signed out. Now sign in again.
    freed: 'Disconnesso. Ora accedi di nuovo.',
    // Loading your sessions…
    loading: 'Caricamento delle sessioni in corso…',
  },
  profile: {
    // Profile
    title: 'Profilo',
    // How you appear in PDF NOVA.
    description: 'Come appari in PDF NOVA.',
    // Could not save your name.
    saveFailed: 'Impossibile salvare il tuo nome.',
    // Saved.
    saved: 'Salvato.',
    // Could not send the email.
    resendFailed: 'Impossibile inviare l’email.',
    // Verification email sent. Check your inbox.
    resent: 'Email di verifica inviata. Controlla la tua posta in arrivo.',
    // Verified
    verified: 'Verificato',
    // Not verified
    notVerified: 'Non verificato',
    // Send the verification email again
    resend: 'Invia di nuovo l’email di verifica',
    // Email verification is not available yet because this site cannot send email.
    noMail: 'La verifica dell’email non è ancora disponibile perché questo sito non può inviare email.',
    // Save name
    save: 'Salva il nome',
    // Saving…
    saving: 'Salvataggio in corso…',
  },
  methods: {
    // Sign-in methods
    title: 'Metodi di accesso',
    // Ways you can sign in to this account.
    description: 'Modi in cui puoi accedere a questo account.',
    // Email and password
    emailPassword: 'Email e password',
    // Password
    passwordBadge: 'Password',
    // Could not connect that account.
    connectFailed: 'Impossibile collegare quell’account.',
    // Could not disconnect that account.
    disconnectFailed: 'Impossibile scollegare quell’account.',
    // This is your only way to sign in
    onlyOne: 'Questo è l’unico modo che hai per accedere',
    // Disconnect {provider}
    disconnectLabel: 'Scollega {provider}',
    // Disconnect
    disconnect: 'Scollega',
    // Disconnecting…
    disconnecting: 'Scollegamento in corso…',
    // Connect another account
    connectAnother: 'Collega un altro account',
    // Only an account with the same verified email address can be connected.
    sameEmail: 'Può essere collegato solo un account con lo stesso indirizzo email verificato.',
  },
  security: {
    // Security
    title: 'Sicurezza',
    // Password and sign-in protection.
    description: 'Protezione di password e accesso.',
    // Could not change the password.
    changeFailed: 'Impossibile cambiare la password.',
    // Password changed.
    changed: 'Password cambiata.',
    // At least {min} characters. Avoid common passwords.
    passwordHint: 'Almeno {min} caratteri. Evita le password comuni.',
    // Changing the password also signs out your other devices.
    othersSignedOut: 'Cambiando la password vengono disconnessi anche i tuoi altri dispositivi.',
    // Changing…
    changing: 'Modifica in corso…',
  },
  setPassword: {
    // Password added. You can now also sign in with your email.
    added: 'Password aggiunta. Ora puoi accedere anche con la tua email.',
    // You sign in with {via}, so this account has no password yet. Add one to also sign in with your email address.
    intro:
      'L’accesso avviene con {via}, quindi questo account non ha ancora una password. Aggiungine una per poter accedere anche con il tuo indirizzo email.',
    // a connected account
    viaFallback: 'un account collegato',
    // At least {min} characters. Avoid common passwords. For your security you need to have signed in within the last 10 minutes.
    passwordHint:
      'Almeno {min} caratteri. Evita le password comuni. Per la tua sicurezza devi aver effettuato l’accesso negli ultimi 10 minuti.',
    // Add password
    submit: 'Aggiungi password',
    // Adding…
    pending: 'Aggiunta in corso…',
    // Verify your email address first (see “{resend}” in your profile), then come back to add a password.
    verifyFirst:
      'Verifica prima il tuo indirizzo email (vedi “{resend}” nel tuo profilo), poi torna qui per aggiungere una password.',
    // Adding a password needs a verified email address, and this site cannot send the verification email yet.
    noMail:
      'Per aggiungere una password serve un indirizzo email verificato, e questo sito non può ancora inviare l’email di verifica.',
  },
  deleteAccount: {
    // Delete account
    title: 'Elimina account',
    // Permanently removes your account, sign-in methods and sessions. This cannot be undone.
    description:
      'Rimuove in modo permanente il tuo account, i metodi di accesso e le sessioni. Questa azione non può essere annullata.',
    // Delete my account…
    open: 'Elimina il mio account…',
    // Delete this account?
    dialogTitle: 'Eliminare questo account?',
    // This permanently deletes the account for {email}. You will be signed out everywhere. Files in your browser are not affected.
    warning:
      'Questo elimina in modo permanente l’account di {email}. Verrai disconnesso da tutti i dispositivi. I file nel tuo browser non vengono toccati.',
    // You signed in without a password. For your security this only works if you signed in within the last 10 minutes.
    noPassword:
      'Hai effettuato l’accesso senza password. Per la tua sicurezza questo funziona solo se hai effettuato l’accesso negli ultimi 10 minuti.',
    // Two-factor sign-in is on: a 6-digit code from your app, or one of your backup codes.
    codeHint:
      'L’accesso a due fattori è attivo: un codice a 6 cifre dalla tua app, oppure uno dei tuoi codici di backup.',
    // Deleting…
    deleting: 'Eliminazione in corso…',
    // Delete account
    confirm: 'Elimina account',
  },
};

export default accountForms;
