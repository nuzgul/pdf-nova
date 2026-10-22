import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/account-forms.ts). Missing or '' keys fall back to English. */
const accountForms: DeepPartial<WorkspaceMessages['account-forms']> = {
  common: {
    // Email
    email: 'E-mail',
    // Password
    password: 'Mot de passe',
    // Name
    name: 'Nom',
    // New password
    newPassword: 'Nouveau mot de passe',
    // Current password
    currentPassword: 'Mot de passe actuel',
    // or
    or: 'ou',
    // Continue as guest
    continueAsGuest: 'Continuer sans compte',
    // Back to sign in
    backToSignIn: 'Retour à la connexion',
    // Cancel
    cancel: 'Annuler',
    // Sign out
    signOut: 'Se déconnecter',
    // Signing out…
    signingOut: 'Déconnexion…',
    // Change password
    changePassword: 'Modifier le mot de passe',
    // Show password
    showPassword: 'Afficher le mot de passe',
    // Hide password
    hidePassword: 'Masquer le mot de passe',
    // Checking…
    checking: 'Vérification…',
    // Opening…
    opening: 'Ouverture…',
    // Confirm with your password
    confirmWithPassword: 'Confirmez avec votre mot de passe',
    // Authenticator or backup code
    authenticatorOrBackupCode: 'Code d’authentification ou code de secours',
  },
  unavailable: {
    // Every free tool works without an account, and your files stay in your browser.
    body: 'Tous les outils gratuits fonctionnent sans compte, et vos fichiers restent dans votre navigateur.',
  },
  password: {
    // Enter a password.
    required: 'Saisissez un mot de passe.',
    // Use at least {min} characters.
    tooShort: 'Utilisez au moins {min} caractères.',
    // Use at most {max} characters.
    tooLong: 'Utilisez {max} caractères au maximum.',
    // That password is too common. Choose something less guessable.
    common: 'Ce mot de passe est trop courant. Choisissez-en un moins facile à deviner.',
    // That password is too repetitive. Choose something less guessable.
    repetitive: 'Ce mot de passe est trop répétitif. Choisissez-en un moins facile à deviner.',
    // Do not use your name or email address as your password.
    personal: 'N’utilisez pas votre nom ou votre adresse e-mail comme mot de passe.',
  },
  errors: {
    // Something went wrong. Please try again.
    generic: 'Une erreur s’est produite. Veuillez réessayer.',
    // Too many attempts. Please wait a moment and try again.
    rateLimited: 'Trop de tentatives. Patientez un instant, puis réessayez.',
    // Accounts are not set up on this site yet.
    notSetUp: 'Les comptes ne sont pas encore configurés sur ce site.',
    // Incorrect email or password.
    invalidEmailOrPassword: 'Adresse e-mail ou mot de passe incorrect.',
    // That password is not correct.
    wrongPassword: 'Ce mot de passe est incorrect.',
    // Verify your email first. We have sent you a new link.
    emailNotVerified: 'Vérifiez d’abord votre adresse e-mail. Nous vous avons envoyé un nouveau lien.',
    // Too many sign-in attempts. Please try again in a few minutes.
    tooManyAttempts: 'Trop de tentatives de connexion. Veuillez réessayer dans quelques minutes.',
    // An account with this email already exists. Try signing in instead.
    accountExists: 'Un compte existe déjà avec cette adresse e-mail. Essayez plutôt de vous connecter.',
    // Enter a valid email address.
    invalidEmail: 'Saisissez une adresse e-mail valide.',
    // Enter your password to delete your account.
    passwordRequired: 'Saisissez votre mot de passe pour supprimer votre compte.',
    // For your security, sign in again and retry within 10 minutes.
    freshSession: 'Par sécurité, reconnectez-vous puis réessayez dans les 10 minutes.',
    // This link has expired or was already used. Request a new one.
    linkExpired: 'Ce lien a expiré ou a déjà été utilisé. Demandez-en un nouveau.',
    // You cannot remove your only way to sign in. Add another one first.
    lastSignInMethod:
      'Vous ne pouvez pas supprimer votre seul mode de connexion. Ajoutez-en d’abord un autre.',
    // That account is already connected.
    alreadyConnected: 'Ce compte est déjà associé.',
    // This account has no password. Sign in with the provider you used to create it.
    noPassword:
      'Ce compte n’a pas de mot de passe. Connectez-vous avec le fournisseur utilisé pour le créer.',
    // That code is not correct. Check your authenticator app and try again.
    wrongCode: 'Ce code est incorrect. Vérifiez votre application d’authentification et réessayez.',
    // That backup code is not correct, or it was already used.
    wrongBackupCode: 'Ce code de secours est incorrect ou a déjà été utilisé.',
    // This step expired. Sign in again with your password.
    stepExpired: 'Cette étape a expiré. Reconnectez-vous avec votre mot de passe.',
    // Too many wrong codes. Sign in again with your password.
    tooManyWrongCodesSignIn: 'Trop de codes incorrects. Reconnectez-vous avec votre mot de passe.',
    // Too many wrong codes. Please try again in a few minutes.
    tooManyWrongCodes: 'Trop de codes incorrects. Veuillez réessayer dans quelques minutes.',
    // Two-factor sign-in is not set up yet. Start the set-up again.
    twoFactorNotSetUp:
      'La validation en deux étapes n’est pas encore configurée. Recommencez la configuration.',
    // Two-factor sign-in is already on.
    twoFactorAlreadyOn: 'La validation en deux étapes est déjà activée.',
    // Two-factor sign-in is not on.
    twoFactorNotOn: 'La validation en deux étapes n’est pas activée.',
    // This account already has a password. Use “{action}” instead.
    passwordAlreadySet: 'Ce compte a déjà un mot de passe. Utilisez plutôt « {action} ».',
    // This email address cannot be used on PDF NOVA. Contact support if you think this is a mistake.
    emailBlocked:
      'Cette adresse e-mail ne peut pas être utilisée sur PDF NOVA. Contactez l’assistance si vous pensez qu’il s’agit d’une erreur.',
    // This account is suspended. Contact support.
    accountSuspended: 'Ce compte est suspendu. Contactez l’assistance.',
    // This request did not come from the site. Reload the page and try again.
    wrongOrigin: 'Cette requête ne provient pas du site. Rechargez la page et réessayez.',
    // Please complete the security check, then try again. If it does not appear, allow content from challenges.cloudflare.com for this site, or email support@pdf-nova.com.
    captchaRequired:
      'Veuillez effectuer la vérification de sécurité, puis réessayez. Si elle ne s’affiche pas, autorisez challenges.cloudflare.com pour ce site ou écrivez à support@pdf-nova.com.',
    // The security check failed or expired. Please try it again.
    captchaFailed: 'La vérification de sécurité a échoué ou a expiré. Veuillez la refaire.',
    sessionLimit: {
      // one: You already have {count} active session.
      one: 'Vous avez déjà {count} session active.',
      // other: You already have {count} active sessions.
      other: 'Vous avez déjà {count} sessions actives.',
    },
  },
  social: {
    // An account with this email already exists. Sign in the way you did before, then connect this provider from your Account page.
    accountNotLinked:
      'Un compte existe déjà avec cette adresse e-mail. Connectez-vous comme auparavant, puis associez ce fournisseur depuis votre page Compte.',
    // That provider did not share an email address, so we could not create an account.
    emailNotFound:
      'Ce fournisseur n’a pas transmis d’adresse e-mail : nous n’avons donc pas pu créer de compte.',
    // That account uses a different email address than your PDF NOVA account.
    emailMismatch: 'Ce compte utilise une autre adresse e-mail que votre compte PDF NOVA.',
    // That account is already connected to another PDF NOVA account.
    linkedElsewhere: 'Ce compte est déjà associé à un autre compte PDF NOVA.',
    // Sign-in was cancelled.
    cancelled: 'La connexion a été annulée.',
    // Signing in with that provider did not complete. Please try again.
    failed: 'La connexion avec ce fournisseur n’a pas abouti. Veuillez réessayer.',
  },
  signIn: {
    // Could not sign in. Please try again.
    failed: 'Connexion impossible. Veuillez réessayer.',
    // Sign in
    submit: 'Se connecter',
    // Signing in…
    pending: 'Connexion…',
    // Forgot your password?
    forgotPassword: 'Mot de passe oublié ?',
  },
  providers: {
    // Sign in with another account
    list: 'Se connecter avec un autre compte',
    // Continue with {provider}
    continueWith: 'Continuer avec {provider}',
    // Sign up with {provider}
    signUpWith: 'S’inscrire avec {provider}',
    // Could not start that sign-in. Please try again.
    failed: 'Impossible de lancer cette connexion. Veuillez réessayer.',
  },
  signUp: {
    // Could not create the account. Please try again.
    failed: 'Impossible de créer le compte. Veuillez réessayer.',
    // At least {min} characters. Avoid common passwords. A short sentence works well.
    passwordHint:
      'Au moins {min} caractères. Évitez les mots de passe courants. Une courte phrase convient bien.',
    // This site cannot send email yet, so your address will show as not verified.
    noEmail:
      'Ce site ne peut pas encore envoyer d’e-mails : votre adresse apparaîtra donc comme non vérifiée.',
    // Create account
    submit: 'Créer un compte',
    // Creating account…
    pending: 'Création du compte…',
    // By creating an account you accept the {terms} and the {privacy}. Creating an account does not upload any documents.
    legal:
      'En créant un compte, vous acceptez les {terms} et la {privacy}. La création d’un compte n’envoie aucun document.',
    // Terms of Use
    terms: 'conditions d’utilisation',
    // Privacy Policy
    privacy: 'politique de confidentialité',
    // Check your inbox. If {email} can receive mail, a confirmation link is on its way.
    checkInbox:
      'Consultez votre boîte de réception. Si {email} peut recevoir des e-mails, un lien de confirmation est en route.',
    // Open the link to finish setting up your account, then sign in. The link works for 24 hours.
    checkInboxNext:
      'Ouvrez le lien pour terminer la création de votre compte, puis connectez-vous. Le lien est valable 24 heures.',
    // Thanks. Now sign in with {email} and your password to continue.
    thanks: 'Merci. Connectez-vous maintenant avec {email} et votre mot de passe pour continuer.',
    // If you already had an account with this address, use the password you set back then.
    thanksNext:
      'Si vous aviez déjà un compte avec cette adresse, utilisez le mot de passe que vous aviez alors défini.',
    // Go to sign in
    goToSignIn: 'Aller à la connexion',
  },
  reset: {
    // Could not send the email. Please try again later.
    sendFailed: 'Impossible d’envoyer l’e-mail. Veuillez réessayer plus tard.',
    // If an account exists for that address, we have sent a link to reset the password. It works for one hour.
    sent: 'Si un compte existe pour cette adresse, nous vous avons envoyé un lien pour réinitialiser le mot de passe. Il est valable une heure.',
    // Sending…
    sendPending: 'Envoi…',
    // Send reset link
    send: 'Envoyer le lien de réinitialisation',
    // Could not change the password. Please request a new link.
    changeFailed: 'Impossible de modifier le mot de passe. Veuillez demander un nouveau lien.',
    // At least {min} characters. You will be signed out everywhere else.
    passwordHint: 'Au moins {min} caractères. Vous serez déconnecté de tous vos autres appareils.',
    // Saving…
    savePending: 'Enregistrement…',
  },
  signInChallenge: {
    // Two-step verification
    title: 'Validation en deux étapes',
    // Enter one of your backup codes. Each code works once.
    backupIntro: 'Saisissez l’un de vos codes de secours. Chaque code ne fonctionne qu’une seule fois.',
    // Open your authenticator app and enter the 6-digit code for PDF NOVA.
    totpIntro: 'Ouvrez votre application d’authentification et saisissez le code à 6 chiffres pour PDF NOVA.',
    // Backup code
    backupLabel: 'Code de secours',
    // Authentication code
    totpLabel: 'Code d’authentification',
    // Verify and sign in
    submit: 'Vérifier et se connecter',
    // Use my authenticator app instead
    useApp: 'Utiliser plutôt mon application d’authentification',
    // Use a backup code instead
    useBackup: 'Utiliser plutôt un code de secours',
  },
  twoFactor: {
    // Two-factor sign-in
    title: 'Validation en deux étapes',
    // Signing in also asks for a code from your authenticator app.
    onDescription: 'La connexion demande aussi un code de votre application d’authentification.',
    // Ask for a code from an authenticator app each time you sign in.
    offDescription: 'Demander un code d’une application d’authentification à chaque connexion.',
    // On
    on: 'Activée',
    // Off
    off: 'Désactivée',
    // Could not start the set-up. Please try again.
    startFailed: 'Impossible de lancer la configuration. Veuillez réessayer.',
    // Could not check that code. Please try again.
    checkFailed: 'Impossible de vérifier ce code. Veuillez réessayer.',
    // Could not make new backup codes.
    backupFailed: 'Impossible de générer de nouveaux codes de secours.',
    // Two-factor sign-in is off.
    disabled: 'La validation en deux étapes est désactivée.',
    // Done. Keep your backup codes safe.
    done: 'Terminé. Conservez vos codes de secours en lieu sûr.',
    // Open an authenticator app (Google Authenticator, Microsoft Authenticator, Aegis, 1Password…).
    step1:
      'Ouvrez une application d’authentification (Google Authenticator, Microsoft Authenticator, Aegis, 1Password…).',
    // Scan this code, or enter the key by hand.
    step2: 'Scannez ce code ou saisissez la clé à la main.',
    // Type the 6-digit code the app shows.
    step3: 'Saisissez le code à 6 chiffres affiché par l’application.',
    // QR code for your authenticator app
    qrLabel: 'QR code pour votre application d’authentification',
    // Key for manual entry
    keyLabel: 'Clé pour la saisie manuelle',
    // Time-based, 6 digits, every 30 seconds.
    keyHint: 'Basée sur l’heure, 6 chiffres, renouvelés toutes les 30 secondes.',
    // 6-digit code
    codeLabel: 'Code à 6 chiffres',
    // Turn on
    turnOn: 'Activer',
    // Your password
    yourPassword: 'Votre mot de passe',
    // A 6-digit code from your app, or one of your backup codes.
    codeHint: 'Un code à 6 chiffres de votre application, ou l’un de vos codes de secours.',
    // Please wait…
    wait: 'Veuillez patienter…',
    // Continue
    continue: 'Continuer',
    // Make new backup codes
    makeBackupCodes: 'Générer de nouveaux codes de secours',
    // Turn off two-factor
    turnOff: 'Désactiver la validation en deux étapes',
    // Turn off…
    turnOffEllipsis: 'Désactiver…',
    // Set up two-factor sign-in
    setUp: 'Configurer la validation en deux étapes',
    // Backup codes are available.
    backupAvailable: 'Des codes de secours sont disponibles.',
    // You have no backup codes left. Make new ones.
    noBackupLeft: 'Il ne vous reste aucun code de secours. Générez-en de nouveaux.',
    backupLeft: {
      // one: You have {count} unused backup code.
      one: 'Il vous reste {count} code de secours inutilisé.',
      // other: You have {count} unused backup codes.
      other: 'Il vous reste {count} codes de secours inutilisés.',
    },
    // Add a password above first. Two-factor sign-in needs one, and it also lets you sign in with your email.
    needPassword:
      'Ajoutez d’abord un mot de passe ci-dessus. La validation en deux étapes en nécessite un, et il vous permet aussi de vous connecter avec votre adresse e-mail.',
  },
  backupCodes: {
    // Save your backup codes
    title: 'Enregistrez vos codes de secours',
    // If you lose your phone, each of these codes lets you sign in once. They are shown only now: save them before you continue.
    intro:
      'Si vous perdez votre téléphone, chacun de ces codes vous permet de vous connecter une fois. Ils ne sont affichés que maintenant : enregistrez-les avant de continuer.',
    // Backup codes
    listLabel: 'Codes de secours',
    // Copy codes
    copy: 'Copier les codes',
    // Download as a file
    download: 'Télécharger sous forme de fichier',
    // I have saved my backup codes
    saved: 'J’ai enregistré mes codes de secours',
    // Done
    done: 'Terminé',
    // Copied. Paste them somewhere safe, such as a password manager.
    copied: 'Codes copiés. Collez-les dans un endroit sûr, par exemple un gestionnaire de mots de passe.',
    // Could not copy automatically. Select the codes and copy them by hand.
    copyFailed: 'Copie automatique impossible. Sélectionnez les codes et copiez-les à la main.',
    // Saved as {file}. Keep it somewhere safe and private.
    downloaded: 'Enregistré sous {file}. Conservez-le dans un endroit sûr et privé.',
    // PDF NOVA backup codes for {email}
    fileTitle: 'Codes de secours PDF NOVA pour {email}',
    // Each code works once. Keep this file somewhere safe and private.
    fileNote:
      'Chaque code ne fonctionne qu’une seule fois. Conservez ce fichier dans un endroit sûr et privé.',
  },
  sessions: {
    // No active sessions.
    empty: 'Aucune session active.',
    // This device
    thisDevice: 'Cet appareil',
    // Last active {when}
    lastActive: 'Dernière activité : {when}',
    // {browser} on {os}
    deviceOn: '{browser} sur {os}',
    // Unknown device
    unknownDevice: 'Appareil inconnu',
    // Sign out {device}
    signOutDevice: 'Déconnecter {device}',
    // Active sessions
    title: 'Sessions actives',
    // Browsers and devices that are signed in to your account.
    description: 'Navigateurs et appareils connectés à votre compte.',
    // Sign out all other devices
    signOutOthers: 'Déconnecter tous les autres appareils',
    // Could not sign out the other devices.
    signOutOthersFailed: 'Impossible de déconnecter les autres appareils.',
    // “Last active” is updated about once a day.
    updateNote: 'La mention « Dernière activité » est mise à jour environ une fois par jour.',
  },
  sessionLimit: {
    title: {
      // one: You already have {count} active session
      one: 'Vous avez déjà {count} session active',
      // other: You already have {count} active sessions
      other: 'Vous avez déjà {count} sessions actives',
    },
    // You already have the maximum number of active sessions
    titleUnknown: 'Vous avez atteint le nombre maximal de sessions actives',
    intro: {
      // one: Your plan allows {count} device at once. Sign one out to continue.
      one: 'Votre offre autorise {count} appareil à la fois. Déconnectez-en un pour continuer.',
      // other: Your plan allows {count} devices at once. Sign one out to continue.
      other: 'Votre offre autorise {count} appareils à la fois. Déconnectez-en un pour continuer.',
    },
    // Your plan allows a limited number of devices at once. Sign one out to continue.
    introUnknown:
      'Votre offre autorise un nombre limité d’appareils à la fois. Déconnectez-en un pour continuer.',
    // Signed out. Now sign in again.
    freed: 'Appareil déconnecté. Connectez-vous maintenant à nouveau.',
    // Loading your sessions…
    loading: 'Chargement de vos sessions…',
  },
  profile: {
    // Profile
    title: 'Profil',
    // How you appear in PDF NOVA.
    description: 'Votre apparence dans PDF NOVA.',
    // Could not save your name.
    saveFailed: 'Impossible d’enregistrer votre nom.',
    // Saved.
    saved: 'Enregistré.',
    // Could not send the email.
    resendFailed: 'Impossible d’envoyer l’e-mail.',
    // Verification email sent. Check your inbox.
    resent: 'E-mail de vérification envoyé. Consultez votre boîte de réception.',
    // Verified
    verified: 'Vérifié',
    // Not verified
    notVerified: 'Non vérifié',
    // Send the verification email again
    resend: 'Renvoyer l’e-mail de vérification',
    // Email verification is not available yet because this site cannot send email.
    noMail:
      'La vérification de l’adresse e-mail n’est pas encore disponible, car ce site ne peut pas envoyer d’e-mails.',
    // Save name
    save: 'Enregistrer le nom',
    // Saving…
    saving: 'Enregistrement…',
  },
  methods: {
    // Sign-in methods
    title: 'Modes de connexion',
    // Ways you can sign in to this account.
    description: 'Les façons de vous connecter à ce compte.',
    // Email and password
    emailPassword: 'E-mail et mot de passe',
    // Password
    passwordBadge: 'Mot de passe',
    // Could not connect that account.
    connectFailed: 'Impossible d’associer ce compte.',
    // Could not disconnect that account.
    disconnectFailed: 'Impossible de dissocier ce compte.',
    // This is your only way to sign in
    onlyOne: 'C’est votre seul mode de connexion',
    // Disconnect {provider}
    disconnectLabel: 'Dissocier {provider}',
    // Disconnect
    disconnect: 'Dissocier',
    // Disconnecting…
    disconnecting: 'Dissociation…',
    // Connect another account
    connectAnother: 'Associer un autre compte',
    // Only an account with the same verified email address can be connected.
    sameEmail: 'Seul un compte ayant la même adresse e-mail vérifiée peut être associé.',
  },
  security: {
    // Security
    title: 'Sécurité',
    // Password and sign-in protection.
    description: 'Mot de passe et protection de la connexion.',
    // Could not change the password.
    changeFailed: 'Impossible de modifier le mot de passe.',
    // Password changed.
    changed: 'Mot de passe modifié.',
    // At least {min} characters. Avoid common passwords.
    passwordHint: 'Au moins {min} caractères. Évitez les mots de passe courants.',
    // Changing the password also signs out your other devices.
    othersSignedOut: 'Changer le mot de passe déconnecte aussi vos autres appareils.',
    // Changing…
    changing: 'Modification…',
  },
  setPassword: {
    // Password added. You can now also sign in with your email.
    added: 'Mot de passe ajouté. Vous pouvez désormais aussi vous connecter avec votre adresse e-mail.',
    // You sign in with {via}, so this account has no password yet. Add one to also sign in with your email address.
    intro:
      'Vous vous connectez avec {via} : ce compte n’a donc pas encore de mot de passe. Ajoutez-en un pour pouvoir aussi vous connecter avec votre adresse e-mail.',
    // a connected account
    viaFallback: 'un compte associé',
    // At least {min} characters. Avoid common passwords. For your security you need to have signed in within the last 10 minutes.
    passwordHint:
      'Au moins {min} caractères. Évitez les mots de passe courants. Par sécurité, vous devez vous être connecté au cours des 10 dernières minutes.',
    // Add password
    submit: 'Ajouter un mot de passe',
    // Adding…
    pending: 'Ajout…',
    // Verify your email address first (see “{resend}” in your profile), then come back to add a password.
    verifyFirst:
      'Vérifiez d’abord votre adresse e-mail (voir « {resend} » dans votre profil), puis revenez ajouter un mot de passe.',
    // Adding a password needs a verified email address, and this site cannot send the verification email yet.
    noMail:
      'Ajouter un mot de passe nécessite une adresse e-mail vérifiée, et ce site ne peut pas encore envoyer l’e-mail de vérification.',
  },
  deleteAccount: {
    // Delete account
    title: 'Supprimer le compte',
    // Permanently removes your account, sign-in methods and sessions. This cannot be undone.
    description:
      'Supprime définitivement votre compte, vos modes de connexion et vos sessions. Cette action est irréversible.',
    // Delete my account…
    open: 'Supprimer mon compte…',
    // Delete this account?
    dialogTitle: 'Supprimer ce compte ?',
    // This permanently deletes the account for {email}. You will be signed out everywhere. Files in your browser are not affected.
    warning:
      'Cela supprime définitivement le compte de {email}. Vous serez déconnecté partout. Les fichiers de votre navigateur ne sont pas concernés.',
    // You signed in without a password. For your security this only works if you signed in within the last 10 minutes.
    noPassword:
      'Vous vous êtes connecté sans mot de passe. Par sécurité, cela ne fonctionne que si vous vous êtes connecté au cours des 10 dernières minutes.',
    // Two-factor sign-in is on: a 6-digit code from your app, or one of your backup codes.
    codeHint:
      'La validation en deux étapes est activée : saisissez un code à 6 chiffres de votre application, ou l’un de vos codes de secours.',
    // Deleting…
    deleting: 'Suppression…',
    // Delete account
    confirm: 'Supprimer le compte',
  },
};

export default accountForms;
