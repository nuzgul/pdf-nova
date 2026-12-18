import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** es: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/account-forms.ts). Missing or '' keys fall back to English. */
const accountForms: DeepPartial<WorkspaceMessages['account-forms']> = {
  common: {
    // Email
    email: 'Correo electrónico',
    // Password
    password: 'Contraseña',
    // Name
    name: 'Nombre',
    // New password
    newPassword: 'Contraseña nueva',
    // Current password
    currentPassword: 'Contraseña actual',
    // or
    or: 'o',
    // Continue as guest
    continueAsGuest: 'Continuar como invitado',
    // Back to sign in
    backToSignIn: 'Volver a iniciar sesión',
    // Cancel
    cancel: 'Cancelar',
    // Sign out
    signOut: 'Cerrar sesión',
    // Signing out…
    signingOut: 'Cerrando sesión…',
    // Change password
    changePassword: 'Cambiar contraseña',
    // Show password
    showPassword: 'Mostrar la contraseña',
    // Hide password
    hidePassword: 'Ocultar la contraseña',
    // Checking…
    checking: 'Comprobando…',
    // Opening…
    opening: 'Abriendo…',
    // Confirm with your password
    confirmWithPassword: 'Confirme con su contraseña',
    // Authenticator or backup code
    authenticatorOrBackupCode: 'Aplicación de autenticación o código de respaldo',
  },
  unavailable: {
    // Every free tool works without an account, and your files stay in your browser.
    body: 'Todas las herramientas gratuitas funcionan sin cuenta, y sus archivos permanecen en su navegador.',
  },
  password: {
    // Enter a password.
    required: 'Introduzca una contraseña.',
    // Use at least {min} characters.
    tooShort: 'Use al menos {min} caracteres.',
    // Use at most {max} characters.
    tooLong: 'Use como máximo {max} caracteres.',
    // That password is too common. Choose something less guessable.
    common: 'Esa contraseña es demasiado común. Elija otra más difícil de adivinar.',
    // That password is too repetitive. Choose something less guessable.
    repetitive: 'Esa contraseña es demasiado repetitiva. Elija otra más difícil de adivinar.',
    // Do not use your name or email address as your password.
    personal: 'No use su nombre ni su dirección de correo electrónico como contraseña.',
  },
  errors: {
    // Something went wrong. Please try again.
    generic: 'Algo ha salido mal. Inténtelo de nuevo.',
    // Too many attempts. Please wait a moment and try again.
    rateLimited: 'Demasiados intentos. Espere un momento e inténtelo de nuevo.',
    // Accounts are not set up on this site yet.
    notSetUp: 'Las cuentas aún no están configuradas en este sitio.',
    // Incorrect email or password.
    invalidEmailOrPassword: 'Correo electrónico o contraseña incorrectos.',
    // That password is not correct.
    wrongPassword: 'Esa contraseña no es correcta.',
    // Verify your email first. We have sent you a new link.
    emailNotVerified: 'Verifique primero su correo electrónico. Le hemos enviado un enlace nuevo.',
    // Too many sign-in attempts. Please try again in a few minutes.
    tooManyAttempts: 'Demasiados intentos de inicio de sesión. Inténtelo de nuevo dentro de unos minutos.',
    // An account with this email already exists. Try signing in instead.
    accountExists: 'Ya existe una cuenta con este correo electrónico. Pruebe a iniciar sesión.',
    // Enter a valid email address.
    invalidEmail: 'Introduzca una dirección de correo electrónico válida.',
    // Enter your password to delete your account.
    passwordRequired: 'Introduzca su contraseña para eliminar su cuenta.',
    // For your security, sign in again and retry within 10 minutes.
    freshSession: 'Por su seguridad, inicie sesión de nuevo y vuelva a intentarlo en un plazo de 10 minutos.',
    // This link has expired or was already used. Request a new one.
    linkExpired: 'Este enlace ha caducado o ya se ha utilizado. Solicite uno nuevo.',
    // You cannot remove your only way to sign in. Add another one first.
    lastSignInMethod: 'No puede quitar su única forma de iniciar sesión. Añada otra antes.',
    // That account is already connected.
    alreadyConnected: 'Esa cuenta ya está conectada.',
    // This account has no password. Sign in with the provider you used to create it.
    noPassword: 'Esta cuenta no tiene contraseña. Inicie sesión con el proveedor que usó para crearla.',
    // That code is not correct. Check your authenticator app and try again.
    wrongCode: 'Ese código no es correcto. Revise su aplicación de autenticación e inténtelo de nuevo.',
    // That backup code is not correct, or it was already used.
    wrongBackupCode: 'Ese código de respaldo no es correcto o ya se ha utilizado.',
    // This step expired. Sign in again with your password.
    stepExpired: 'Este paso ha caducado. Inicie sesión de nuevo con su contraseña.',
    // Too many wrong codes. Sign in again with your password.
    tooManyWrongCodesSignIn: 'Demasiados códigos incorrectos. Inicie sesión de nuevo con su contraseña.',
    // Too many wrong codes. Please try again in a few minutes.
    tooManyWrongCodes: 'Demasiados códigos incorrectos. Inténtelo de nuevo dentro de unos minutos.',
    // Two-factor sign-in is not set up yet. Start the set-up again.
    twoFactorNotSetUp:
      'El inicio de sesión de dos factores aún no está configurado. Empiece de nuevo la configuración.',
    // Two-factor sign-in is already on.
    twoFactorAlreadyOn: 'El inicio de sesión de dos factores ya está activado.',
    // Two-factor sign-in is not on.
    twoFactorNotOn: 'El inicio de sesión de dos factores no está activado.',
    // This account already has a password. Use “{action}” instead.
    passwordAlreadySet: 'Esta cuenta ya tiene una contraseña. Use «{action}» en su lugar.',
    // This email address cannot be used on PDF NOVA. Contact support if you think this is a mistake.
    emailBlocked:
      'Esta dirección de correo electrónico no se puede usar en PDF NOVA. Contacte con el soporte si cree que se trata de un error.',
    // This account is suspended. Contact support.
    accountSuspended: 'Esta cuenta está suspendida. Contacte con el soporte.',
    // This request did not come from the site. Reload the page and try again.
    wrongOrigin: 'Esta solicitud no procede del sitio. Recargue la página e inténtelo de nuevo.',
    // Please complete the security check, then try again. If it does not appear, allow content from challenges.cloudflare.com for this site, or email support@pdf-nova.com.
    captchaRequired:
      'Complete la verificación de seguridad y vuelva a intentarlo. Si no aparece, permita challenges.cloudflare.com en este sitio o escriba a support@pdf-nova.com.',
    // The security check failed or expired. Please try it again.
    captchaFailed: 'La verificación de seguridad falló o caducó. Vuelva a intentarlo.',
    sessionLimit: {
      // one: You already have {count} active session.
      one: 'Ya tiene {count} sesión activa.',
      // other: You already have {count} active sessions.
      other: 'Ya tiene {count} sesiones activas.',
    },
  },
  social: {
    // An account with this email already exists. Sign in the way you did before, then connect this provider from your Account page.
    accountNotLinked:
      'Ya existe una cuenta con este correo electrónico. Inicie sesión de la forma en que lo hizo antes y conecte este proveedor desde su página Cuenta.',
    // That provider did not share an email address, so we could not create an account.
    emailNotFound:
      'Ese proveedor no compartió una dirección de correo electrónico, así que no hemos podido crear una cuenta.',
    // That account uses a different email address than your PDF NOVA account.
    emailMismatch:
      'Esa cuenta usa una dirección de correo electrónico distinta de la de su cuenta de PDF NOVA.',
    // That account is already connected to another PDF NOVA account.
    linkedElsewhere: 'Esa cuenta ya está conectada a otra cuenta de PDF NOVA.',
    // Sign-in was cancelled.
    cancelled: 'Se ha cancelado el inicio de sesión.',
    // Signing in with that provider did not complete. Please try again.
    failed: 'El inicio de sesión con ese proveedor no se ha completado. Inténtelo de nuevo.',
  },
  signIn: {
    // Could not sign in. Please try again.
    failed: 'No se ha podido iniciar sesión. Inténtelo de nuevo.',
    // Sign in
    submit: 'Iniciar sesión',
    // Signing in…
    pending: 'Iniciando sesión…',
    // Forgot your password?
    forgotPassword: '¿Ha olvidado su contraseña?',
  },
  providers: {
    // Sign in with another account
    list: 'Iniciar sesión con otra cuenta',
    // Continue with {provider}
    continueWith: 'Continuar con {provider}',
    // Sign up with {provider}
    signUpWith: 'Registrarse con {provider}',
    // Could not start that sign-in. Please try again.
    failed: 'No se ha podido iniciar la sesión con ese proveedor. Inténtelo de nuevo.',
  },
  signUp: {
    // Could not create the account. Please try again.
    failed: 'No se ha podido crear la cuenta. Inténtelo de nuevo.',
    // At least {min} characters. Avoid common passwords. A short sentence works well.
    passwordHint: 'Al menos {min} caracteres. Evite las contraseñas comunes. Una frase corta funciona bien.',
    // This site cannot send email yet, so your address will show as not verified.
    noEmail: 'Este sitio aún no puede enviar correos, por lo que su dirección figurará como no verificada.',
    // Create account
    submit: 'Crear cuenta',
    // Creating account…
    pending: 'Creando la cuenta…',
    // By creating an account you accept the {terms} and the {privacy}. Creating an account does not upload any documents.
    legal:
      'Al crear una cuenta, acepta las {terms} y la {privacy}. Crear una cuenta no sube ningún documento.',
    // Terms of Use
    terms: 'Condiciones de uso',
    // Privacy Policy
    privacy: 'Política de privacidad',
    // Check your inbox. If {email} can receive mail, a confirmation link is on its way.
    checkInbox:
      'Revise su bandeja de entrada. Si {email} puede recibir correo, un enlace de confirmación está en camino.',
    // Open the link to finish setting up your account, then sign in. The link works for 24 hours.
    checkInboxNext:
      'Abra el enlace para terminar de configurar su cuenta y luego inicie sesión. El enlace es válido durante 24 horas.',
    // Thanks. Now sign in with {email} and your password to continue.
    thanks: 'Gracias. Ahora inicie sesión con {email} y su contraseña para continuar.',
    // If you already had an account with this address, use the password you set back then.
    thanksNext: 'Si ya tenía una cuenta con esta dirección, use la contraseña que estableció entonces.',
    // Go to sign in
    goToSignIn: 'Ir a iniciar sesión',
  },
  reset: {
    // Could not send the email. Please try again later.
    sendFailed: 'No se ha podido enviar el correo. Inténtelo de nuevo más tarde.',
    // If an account exists for that address, we have sent a link to reset the password. It works for one hour.
    sent: 'Si existe una cuenta con esa dirección, le hemos enviado un enlace para restablecer la contraseña. Es válido durante una hora.',
    // Sending…
    sendPending: 'Enviando…',
    // Send reset link
    send: 'Enviar el enlace de restablecimiento',
    // Could not change the password. Please request a new link.
    changeFailed: 'No se ha podido cambiar la contraseña. Solicite un enlace nuevo.',
    // At least {min} characters. You will be signed out everywhere else.
    passwordHint: 'Al menos {min} caracteres. Se cerrará su sesión en todos los demás dispositivos.',
    // Saving…
    savePending: 'Guardando…',
  },
  signInChallenge: {
    // Two-step verification
    title: 'Verificación en dos pasos',
    // Enter one of your backup codes. Each code works once.
    backupIntro: 'Introduzca uno de sus códigos de respaldo. Cada código sirve una sola vez.',
    // Open your authenticator app and enter the 6-digit code for PDF NOVA.
    totpIntro: 'Abra su aplicación de autenticación e introduzca el código de 6 dígitos de PDF NOVA.',
    // Backup code
    backupLabel: 'Código de respaldo',
    // Authentication code
    totpLabel: 'Código de autenticación',
    // Verify and sign in
    submit: 'Verificar e iniciar sesión',
    // Use my authenticator app instead
    useApp: 'Usar mi aplicación de autenticación',
    // Use a backup code instead
    useBackup: 'Usar un código de respaldo',
  },
  twoFactor: {
    // Two-factor sign-in
    title: 'Inicio de sesión de dos factores',
    // Signing in also asks for a code from your authenticator app.
    onDescription: 'Al iniciar sesión, también se le pedirá un código de su aplicación de autenticación.',
    // Ask for a code from an authenticator app each time you sign in.
    offDescription: 'Pida un código de una aplicación de autenticación cada vez que inicie sesión.',
    // On
    on: 'Activado',
    // Off
    off: 'Desactivado',
    // Could not start the set-up. Please try again.
    startFailed: 'No se ha podido iniciar la configuración. Inténtelo de nuevo.',
    // Could not check that code. Please try again.
    checkFailed: 'No se ha podido comprobar ese código. Inténtelo de nuevo.',
    // Could not make new backup codes.
    backupFailed: 'No se han podido generar códigos de respaldo nuevos.',
    // Two-factor sign-in is off.
    disabled: 'El inicio de sesión de dos factores está desactivado.',
    // Done. Keep your backup codes safe.
    done: 'Listo. Guarde sus códigos de respaldo en un lugar seguro.',
    // Open an authenticator app (Google Authenticator, Microsoft Authenticator, Aegis, 1Password…).
    step1:
      'Abra una aplicación de autenticación (Google Authenticator, Microsoft Authenticator, Aegis, 1Password…).',
    // Scan this code, or enter the key by hand.
    step2: 'Escanee este código o introduzca la clave manualmente.',
    // Type the 6-digit code the app shows.
    step3: 'Escriba el código de 6 dígitos que muestra la aplicación.',
    // QR code for your authenticator app
    qrLabel: 'Código QR para su aplicación de autenticación',
    // Key for manual entry
    keyLabel: 'Clave para introducción manual',
    // Time-based, 6 digits, every 30 seconds.
    keyHint: 'Basada en el tiempo, 6 dígitos, cada 30 segundos.',
    // 6-digit code
    codeLabel: 'Código de 6 dígitos',
    // Turn on
    turnOn: 'Activar',
    // Your password
    yourPassword: 'Su contraseña',
    // A 6-digit code from your app, or one of your backup codes.
    codeHint: 'Un código de 6 dígitos de su aplicación o uno de sus códigos de respaldo.',
    // Please wait…
    wait: 'Espere…',
    // Continue
    continue: 'Continuar',
    // Make new backup codes
    makeBackupCodes: 'Generar códigos de respaldo nuevos',
    // Turn off two-factor
    turnOff: 'Desactivar el inicio de sesión de dos factores',
    // Turn off…
    turnOffEllipsis: 'Desactivar…',
    // Set up two-factor sign-in
    setUp: 'Configurar el inicio de sesión de dos factores',
    // Backup codes are available.
    backupAvailable: 'Hay códigos de respaldo disponibles.',
    // You have no backup codes left. Make new ones.
    noBackupLeft: 'No le quedan códigos de respaldo. Genere otros nuevos.',
    backupLeft: {
      // one: You have {count} unused backup code.
      one: 'Tiene {count} código de respaldo sin usar.',
      // other: You have {count} unused backup codes.
      other: 'Tiene {count} códigos de respaldo sin usar.',
    },
    // Add a password above first. Two-factor sign-in needs one, and it also lets you sign in with your email.
    needPassword:
      'Añada primero una contraseña arriba. El inicio de sesión de dos factores la necesita, y además le permite iniciar sesión con su correo electrónico.',
  },
  backupCodes: {
    // Save your backup codes
    title: 'Guarde sus códigos de respaldo',
    // If you lose your phone, each of these codes lets you sign in once. They are shown only now: save them before you continue.
    intro:
      'Si pierde el teléfono, cada uno de estos códigos le permite iniciar sesión una vez. Solo se muestran ahora: guárdelos antes de continuar.',
    // Backup codes
    listLabel: 'Códigos de respaldo',
    // Copy codes
    copy: 'Copiar los códigos',
    // Download as a file
    download: 'Descargar como archivo',
    // I have saved my backup codes
    saved: 'He guardado mis códigos de respaldo',
    // Done
    done: 'Listo',
    // Copied. Paste them somewhere safe, such as a password manager.
    copied: 'Copiados. Péguelos en un lugar seguro, como un gestor de contraseñas.',
    // Could not copy automatically. Select the codes and copy them by hand.
    copyFailed: 'No se han podido copiar automáticamente. Seleccione los códigos y cópielos a mano.',
    // Saved as {file}. Keep it somewhere safe and private.
    downloaded: 'Guardado como {file}. Consérvelo en un lugar seguro y privado.',
    // PDF NOVA backup codes for {email}
    fileTitle: 'Códigos de respaldo de PDF NOVA para {email}',
    // Each code works once. Keep this file somewhere safe and private.
    fileNote: 'Cada código sirve una sola vez. Conserve este archivo en un lugar seguro y privado.',
  },
  sessions: {
    // No active sessions.
    empty: 'No hay sesiones activas.',
    // This device
    thisDevice: 'Este dispositivo',
    // Last active {when}
    lastActive: 'Última actividad: {when}',
    // {browser} on {os}
    deviceOn: '{browser} en {os}',
    // Unknown device
    unknownDevice: 'Dispositivo desconocido',
    // Sign out {device}
    signOutDevice: 'Cerrar la sesión de {device}',
    // Active sessions
    title: 'Sesiones activas',
    // Browsers and devices that are signed in to your account.
    description: 'Navegadores y dispositivos que tienen la sesión iniciada en su cuenta.',
    // Sign out all other devices
    signOutOthers: 'Cerrar la sesión en todos los demás dispositivos',
    // Could not sign out the other devices.
    signOutOthersFailed: 'No se ha podido cerrar la sesión en los demás dispositivos.',
    // “Last active” is updated about once a day.
    updateNote: '«Última actividad» se actualiza aproximadamente una vez al día.',
  },
  sessionLimit: {
    title: {
      // one: You already have {count} active session
      one: 'Ya tiene {count} sesión activa',
      // other: You already have {count} active sessions
      other: 'Ya tiene {count} sesiones activas',
    },
    // You already have the maximum number of active sessions
    titleUnknown: 'Ya tiene el número máximo de sesiones activas',
    intro: {
      // one: Your plan allows {count} device at once. Sign one out to continue.
      one: 'Su plan permite {count} dispositivo a la vez. Cierre la sesión de uno para continuar.',
      // other: Your plan allows {count} devices at once. Sign one out to continue.
      other: 'Su plan permite {count} dispositivos a la vez. Cierre la sesión de uno para continuar.',
    },
    // Your plan allows a limited number of devices at once. Sign one out to continue.
    introUnknown:
      'Su plan permite un número limitado de dispositivos a la vez. Cierre la sesión de uno para continuar.',
    // Signed out. Now sign in again.
    freed: 'Sesión cerrada. Ahora inicie sesión de nuevo.',
    // Loading your sessions…
    loading: 'Cargando sus sesiones…',
  },
  profile: {
    // Profile
    title: 'Perfil',
    // How you appear in PDF NOVA.
    description: 'Cómo aparece usted en PDF NOVA.',
    // Could not save your name.
    saveFailed: 'No se ha podido guardar su nombre.',
    // Saved.
    saved: 'Guardado.',
    // Could not send the email.
    resendFailed: 'No se ha podido enviar el correo.',
    // Verification email sent. Check your inbox.
    resent: 'Correo de verificación enviado. Revise su bandeja de entrada.',
    // Verified
    verified: 'Verificado',
    // Not verified
    notVerified: 'Sin verificar',
    // Send the verification email again
    resend: 'Volver a enviar el correo de verificación',
    // Email verification is not available yet because this site cannot send email.
    noMail:
      'La verificación del correo electrónico aún no está disponible porque este sitio no puede enviar correos.',
    // Save name
    save: 'Guardar el nombre',
    // Saving…
    saving: 'Guardando…',
  },
  methods: {
    // Sign-in methods
    title: 'Métodos de inicio de sesión',
    // Ways you can sign in to this account.
    description: 'Formas en que puede iniciar sesión en esta cuenta.',
    // Email and password
    emailPassword: 'Correo electrónico y contraseña',
    // Password
    passwordBadge: 'Contraseña',
    // Could not connect that account.
    connectFailed: 'No se ha podido conectar esa cuenta.',
    // Could not disconnect that account.
    disconnectFailed: 'No se ha podido desconectar esa cuenta.',
    // This is your only way to sign in
    onlyOne: 'Es su única forma de iniciar sesión',
    // Disconnect {provider}
    disconnectLabel: 'Desconectar {provider}',
    // Disconnect
    disconnect: 'Desconectar',
    // Disconnecting…
    disconnecting: 'Desconectando…',
    // Connect another account
    connectAnother: 'Conectar otra cuenta',
    // Only an account with the same verified email address can be connected.
    sameEmail: 'Solo se puede conectar una cuenta con la misma dirección de correo electrónico verificada.',
  },
  security: {
    // Security
    title: 'Seguridad',
    // Password and sign-in protection.
    description: 'Protección de la contraseña y del inicio de sesión.',
    // Could not change the password.
    changeFailed: 'No se ha podido cambiar la contraseña.',
    // Password changed.
    changed: 'Contraseña cambiada.',
    // At least {min} characters. Avoid common passwords.
    passwordHint: 'Al menos {min} caracteres. Evite las contraseñas comunes.',
    // Changing the password also signs out your other devices.
    othersSignedOut: 'Al cambiar la contraseña también se cierra la sesión en sus otros dispositivos.',
    // Changing…
    changing: 'Cambiando…',
  },
  setPassword: {
    // Password added. You can now also sign in with your email.
    added: 'Contraseña añadida. Ahora también puede iniciar sesión con su correo electrónico.',
    // You sign in with {via}, so this account has no password yet. Add one to also sign in with your email address.
    intro:
      'Inicia sesión con {via}, por lo que esta cuenta aún no tiene contraseña. Añada una para poder iniciar sesión también con su dirección de correo electrónico.',
    // a connected account
    viaFallback: 'una cuenta conectada',
    // At least {min} characters. Avoid common passwords. For your security you need to have signed in within the last 10 minutes.
    passwordHint:
      'Al menos {min} caracteres. Evite las contraseñas comunes. Por su seguridad, debe haber iniciado sesión en los últimos 10 minutos.',
    // Add password
    submit: 'Añadir contraseña',
    // Adding…
    pending: 'Añadiendo…',
    // Verify your email address first (see “{resend}” in your profile), then come back to add a password.
    verifyFirst:
      'Verifique primero su dirección de correo electrónico (consulte «{resend}» en su perfil) y vuelva después para añadir una contraseña.',
    // Adding a password needs a verified email address, and this site cannot send the verification email yet.
    noMail:
      'Añadir una contraseña requiere una dirección de correo electrónico verificada, y este sitio aún no puede enviar el correo de verificación.',
  },
  deleteAccount: {
    // Delete account
    title: 'Eliminar cuenta',
    // Permanently removes your account, sign-in methods and sessions. This cannot be undone.
    description:
      'Elimina de forma permanente su cuenta, sus métodos de inicio de sesión y sus sesiones. Esta acción no se puede deshacer.',
    // Delete my account…
    open: 'Eliminar mi cuenta…',
    // Delete this account?
    dialogTitle: '¿Eliminar esta cuenta?',
    // This permanently deletes the account for {email}. You will be signed out everywhere. Files in your browser are not affected.
    warning:
      'Esto elimina de forma permanente la cuenta de {email}. Se cerrará su sesión en todos los dispositivos. Los archivos de su navegador no se ven afectados.',
    // You signed in without a password. For your security this only works if you signed in within the last 10 minutes.
    noPassword:
      'Inició sesión sin contraseña. Por su seguridad, esto solo funciona si inició sesión en los últimos 10 minutos.',
    // Two-factor sign-in is on: a 6-digit code from your app, or one of your backup codes.
    codeHint:
      'El inicio de sesión de dos factores está activado: introduzca un código de 6 dígitos de su aplicación o uno de sus códigos de respaldo.',
    // Deleting…
    deleting: 'Eliminando…',
    // Delete account
    confirm: 'Eliminar cuenta',
  },
};

export default accountForms;
