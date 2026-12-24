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
      // Open files from your own drives and save results back to them. Files travel directly between this browser and the drive, never through PDF NOVA. A connection lasts until you disconnect or close the tab.
      body: 'Abra archivos de sus propias unidades y guarde en ellas los resultados. Los archivos viajan directamente entre este navegador y la unidad, nunca a través de PDF NOVA. Una conexión dura hasta que la desconecte o cierre la pestaña.',
      // No cloud drive is set up on this site yet.
      notConfigured: 'Todavía no hay ninguna unidad en la nube configurada en este sitio.',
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
      title: 'Facturación y suscripción',
      description: 'Su plan, sus pagos y sus facturas.',
      // Payments are not enabled yet. You are not being charged and no payment details are stored.
      body: 'Los pagos aún no están habilitados. No se le cobra nada y no se almacenan datos de pago.',
      status: 'Estado',
      price: 'Precio',
      perMonth: '{amount} / mes',
      perYear: '{amount} / año',
      renewal: 'Próxima renovación',
      ends: 'Termina el {date}',
      statuses: {
        active: 'Activa',
        trialing: 'Prueba',
        past_due: 'Pago fallido: Stripe lo está reintentando. Actualice su tarjeta.',
        unpaid: 'Impagada: las funciones de pago han terminado',
        canceled: 'Cancelada',
        incomplete: 'Pendiente de pago',
        incomplete_expired: 'Caducada',
        paused: 'En pausa',
      },
      lifetime: 'De por vida: sin renovaciones',
      /** {date} = the day the pass ends. */
      pass: 'Pase Pro de 7 días, hasta el {date}',
      grant: 'Concedido por PDF NOVA',
      none: 'Sin suscripción',
      upgrade: 'Pasar a Pro',
      manage: 'Gestionar la facturación',
      manageHint:
        'Cambie la tarjeta, cancele o reanude la suscripción y descargue facturas en la página segura de Stripe.',
      paymentProblem: {
        pastDue:
          'Su último pago no se ha completado. Stripe volverá a intentar cobrar su tarjeta en los próximos días; actualice su método de pago en Gestionar la facturación para conservar su plan.',
        unpaid:
          'Su suscripción está impagada, por lo que el plan de pago está desactivado. Actualice su método de pago en Gestionar la facturación para reactivarlo.',
      },
      opening: 'Abriendo…',
      history: 'Historial de pagos',
      noPayments: 'Todavía no hay pagos.',
      columns: {
        date: 'Fecha',
        product: 'Producto',
        amount: 'Importe',
        status: 'Estado',
        documents: 'Documentos',
      },
      products: {
        'pro-monthly': 'Pro (mensual)',
        'pro-annual': 'Pro (anual)',
        'pass-7day': 'Pase Pro de 7 días',
        lifetime: 'Pro de por vida',
        'enterprise-monthly': 'Enterprise (mensual)',
      },
      paymentStatuses: {
        paid: 'Pagado',
        refunded: 'Reembolsado',
        partlyRefunded: 'Reembolsado en parte',
        processing: 'En proceso',
        notCompleted: 'No completado',
      },
      receipt: 'Recibo',
      invoice: 'Factura',
      checkout: {
        confirming: 'Confirmando su pago…',
        active: '{name} está activo. ¡Gracias!',
        processing: 'Su pago se está procesando; la activación puede tardar un minuto.',
        notConfirmed:
          'Pago aún no confirmado. Su plan cambiará en cuanto Stripe lo confirme: actualice esta página dentro de unos minutos.',
      },
    },
    signOut: {
      // Sign out
      title: 'Cerrar sesión',
      // Ends the session in this browser only.
      body: 'Finaliza la sesión solo en este navegador.',
    },
    exportData: {
      title: 'Descargar mis datos',
      body: 'Una copia en JSON de lo que guardamos sobre usted: perfil, métodos de acceso, sesiones, facturación, tickets de soporte y uso. Nunca incluye contraseñas ni secretos.',
      button: 'Descargar mis datos',
    },
  },
};

export default account;
