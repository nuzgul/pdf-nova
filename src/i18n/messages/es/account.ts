import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

const account: DeepPartial<Messages['account']> = {
  signIn: {
    meta: {
      // Sign in
      title: 'Iniciar sesión',
      // Sign in to your PDF NOVA account.
      description: 'Inicie sesión en su cuenta de PDF NOVA.',
    },
    // Sign in
    title: 'Iniciar sesión',
    // Welcome back. Your files stay in your browser either way.
    intro: 'Le damos la bienvenida de nuevo. En cualquier caso, sus archivos permanecen en su navegador.',
    // Your email is verified. Sign in to continue.
    verified: 'Su correo electrónico está verificado. Inicie sesión para continuar.',
    // Your password was changed. Sign in with the new one.
    passwordChanged: 'Se ha cambiado su contraseña. Inicie sesión con la nueva.',
    // New to PDF NOVA?
    footer: '¿Primera vez en PDF NOVA?',
    // Create an account
    footerLink: 'Crear una cuenta',
  },
  signUp: {
    meta: {
      // Create account
      title: 'Crear cuenta',
      // Create a free PDF NOVA account.
      description: 'Cree una cuenta gratuita de PDF NOVA.',
    },
    // Create account
    title: 'Crear cuenta',
    // Free, with any email address. Every free tool also works without one.
    intro:
      'Es gratis y sirve cualquier dirección de correo electrónico. Todas las herramientas gratuitas también funcionan sin cuenta.',
    // Already have an account?
    footer: '¿Ya tiene una cuenta?',
    // Sign in
    footerLink: 'Iniciar sesión',
  },
  forgotPassword: {
    meta: {
      // Reset password
      title: 'Restablecer contraseña',
      // Reset the password of your PDF NOVA account.
      description: 'Restablezca la contraseña de su cuenta de PDF NOVA.',
    },
    // Reset password
    title: 'Restablecer contraseña',
    // Enter your email and we will send you a link to choose a new password.
    intro: 'Introduzca su correo electrónico y le enviaremos un enlace para elegir una contraseña nueva.',
    // Password reset by email is not available yet on this site, because it cannot send email.
    unavailableIntro:
      'El restablecimiento de contraseña por correo electrónico aún no está disponible en este sitio, porque no puede enviar correos.',
    // If you cannot sign in, you can create a new account with a different email address. The free tools keep working without an account.
    unavailableBody:
      'Si no puede iniciar sesión, puede crear una cuenta nueva con otra dirección de correo electrónico. Las herramientas gratuitas siguen funcionando sin cuenta.',
    // Back to sign in
    backToSignIn: 'Volver a iniciar sesión',
  },
  resetPassword: {
    meta: {
      // Choose a new password
      title: 'Elegir una contraseña nueva',
      // Choose a new password for your PDF NOVA account.
      description: 'Elija una contraseña nueva para su cuenta de PDF NOVA.',
    },
    // Choose a new password
    title: 'Elegir una contraseña nueva',
    // Pick a password you do not use anywhere else.
    intro: 'Elija una contraseña que no utilice en ningún otro sitio.',
    // This link has expired or was already used.
    linkExpired: 'Este enlace ha caducado o ya se ha utilizado.',
    // Password reset by email is not available yet on this site.
    unavailableIntro:
      'El restablecimiento de contraseña por correo electrónico aún no está disponible en este sitio.',
    // Request a new link
    requestNewLink: 'Solicitar un enlace nuevo',
    // Back to sign in
    backToSignIn: 'Volver a iniciar sesión',
  },
  page: {
    meta: {
      // Account
      title: 'Cuenta',
      // Your PDF NOVA account: profile, plan, sign-in methods, sessions and security.
      description: 'Su cuenta de PDF NOVA: perfil, plan, métodos de inicio de sesión, sesiones y seguridad.',
    },
    notConfigured: {
      // Account
      title: 'Cuenta',
      // Accounts are not set up on this site yet. Every free tool works without one, and your files stay in your browser.
      body: 'Las cuentas aún no están configuradas en este sitio. Todas las herramientas gratuitas funcionan sin una, y sus archivos permanecen en su navegador.',
      // Browse tools
      browseTools: 'Explorar herramientas',
    },
    // Account
    eyebrow: 'Cuenta',
    // Your account
    heading: 'Su cuenta',
    // Manage your profile, sign-in methods and devices. The free tools keep working without signing in.
    intro:
      'Gestione su perfil, sus métodos de inicio de sesión y sus dispositivos. Las herramientas gratuitas siguen funcionando sin iniciar sesión.',
    plan: {
      // Plan
      title: 'Plan',
      // What your account includes.
      description: 'Lo que incluye su cuenta.',
      // Current plan
      current: 'Plan actual',
      // Subscription
      subscription: 'Suscripción',
      // No subscription — payments are not enabled yet.
      noSubscription: 'Sin suscripción: los pagos aún no están habilitados.',
      // Devices
      devices: 'Dispositivos',
      // Up to {count} devices can be signed in at once.
      devicesLimit: 'Pueden tener la sesión iniciada hasta {count} dispositivos a la vez.',
      // Compare plans
      compare: 'Comparar planes',
    },
    // Not available yet
    notAvailable: 'Aún no disponible',
    cloudDrives: {
      // Cloud drives
      title: 'Unidades en la nube',
      // Google Drive, Dropbox, OneDrive and SharePoint.
      description: 'Google Drive, Dropbox, OneDrive y SharePoint.',
      // Connecting a cloud drive to open and save files is not built yet. Nothing is connected to your account.
      body: 'Conectar una unidad en la nube para abrir y guardar archivos aún no está desarrollado. No hay nada conectado a su cuenta.',
    },
    storage: {
      // Storage usage
      title: 'Uso del almacenamiento',
      // Cloud storage for your documents.
      description: 'Almacenamiento en la nube para sus documentos.',
      // PDF NOVA does not store documents for accounts yet, so there is nothing to measure. Your files stay in this browser unless you use a cloud tool, which deletes them shortly after processing.
      body: 'PDF NOVA aún no almacena documentos de las cuentas, así que no hay nada que medir. Sus archivos permanecen en este navegador, salvo que use una herramienta en la nube, que los elimina poco después de procesarlos.',
    },
    billing: {
      // Billing
      title: 'Facturación',
      // Invoices and payment method.
      description: 'Facturas y método de pago.',
      // Payments are not enabled yet. You are not being charged and no payment details are stored.
      body: 'Los pagos aún no están habilitados. No se le cobra nada y no se almacenan datos de pago.',
    },
    signOut: {
      // Sign out
      title: 'Cerrar sesión',
      // Ends the session in this browser only.
      body: 'Finaliza la sesión solo en este navegador.',
    },
  },
};

export default account;
