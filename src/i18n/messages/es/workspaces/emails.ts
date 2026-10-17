import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** es: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/emails.ts). Missing or '' keys fall back to English. */
const emails: DeepPartial<WorkspaceMessages['emails']> = {
  common: {
    // If the button does not work, copy this link into your browser:
    linkFallback: 'Si el botón no funciona, copie este enlace en su navegador:',
    // This e-mail is about your account on the {site} website ({url}), not the {site} mobile app. Questions: {support}
    aboutWebsite:
      'Este correo se refiere a su cuenta en el sitio web de {site} ({url}), no a la aplicación móvil de {site}. Preguntas: {support}',
  },
  account: {
    verify: {
      // Verify your email for {site}
      subject: 'Confirme su correo electrónico para {site}',
      // Verify your email address
      heading: 'Confirme su dirección de correo',
      // Confirm that this address belongs to you to finish setting up your {site} account. The link works for 24 hours.
      body: 'Confirme que esta dirección es suya para terminar de crear su cuenta de {site}. El enlace es válido durante 24 horas.',
      // Verify email
      action: 'Confirmar correo',
      // If you did not create this account, you can ignore this email.
      footer: 'Si no ha creado esta cuenta, puede ignorar este correo.',
    },
    reset: {
      // Reset your {site} password
      subject: 'Restablezca su contraseña de {site}',
      // Reset your password
      heading: 'Restablezca su contraseña',
      // Someone asked to reset the password for this account. The link works for one hour and can be used once.
      body: 'Alguien ha pedido restablecer la contraseña de esta cuenta. El enlace es válido durante una hora y solo puede usarse una vez.',
      // Choose a new password
      action: 'Elegir una contraseña nueva',
      // If you did not ask for this, ignore this email — your password stays the same.
      footer: 'Si no lo ha pedido usted, ignore este correo: su contraseña no cambia.',
    },
    existing: {
      // You already have a {site} account
      subject: 'Ya tiene una cuenta de {site}',
      // You already have an account
      heading: 'Ya tiene una cuenta',
      // Someone tried to create a {site} account with this email address, but one already exists. You can sign in, or reset your password from the sign-in page if you forgot it.
      body: 'Alguien ha intentado crear una cuenta de {site} con esta dirección de correo, pero ya existe una. Puede iniciar sesión, o restablecer su contraseña desde la página de inicio de sesión si la ha olvidado.',
      // Go to sign in
      action: 'Ir a iniciar sesión',
      // If this was not you, you can ignore this email.
      footer: 'Si no ha sido usted, puede ignorar este correo.',
    },
  },
  billing: {
    // Payments are processed by Stripe. Questions about a charge: reply to the support address below.
    footer:
      'Los pagos los procesa Stripe. Si tiene preguntas sobre un cobro, escriba a la dirección de asistencia que aparece abajo.',
    // Open your account
    openAccount: 'Abrir su cuenta',
    started: {
      // {product} is active
      subject: '{product} está activo',
      // Thank you! Your payment was confirmed by Stripe and your account now has the paid features. Your receipt comes from Stripe.
      body: '¡Gracias! Stripe ha confirmado su pago y su cuenta ya tiene las funciones de pago. Stripe le enviará el recibo.',
    },
    lifetime: {
      // PDF NOVA Pro Lifetime is yours
      subject: 'PDF NOVA Pro Lifetime ya es suyo',
      // Thank you! Stripe confirmed your one-time payment of {amount}. Pro features stay on your account with no renewals.
      body: '¡Gracias! Stripe ha confirmado su pago único de {amount}. Las funciones Pro se quedan en su cuenta, sin renovaciones.',
      // View receipt
      receipt: 'Ver recibo',
    },
    canceling: {
      // {product} will not renew
      subject: '{product} no se renovará',
      // Your subscription is cancelled at the end of the current billing period. You keep the paid features until then and will not be charged again. You can resume it from your account before it ends.
      body: 'Su suscripción se cancela al final del periodo de facturación actual. Conserva las funciones de pago hasta entonces y no se le volverá a cobrar. Puede reanudarla desde su cuenta antes de que termine.',
      // Manage billing
      action: 'Gestionar la facturación',
    },
    ended: {
      // {product} has ended
      subject: '{product} ha finalizado',
      // Your subscription has ended and your account is back on the Free plan. Your account and free tools stay available.
      body: 'Su suscripción ha finalizado y su cuenta vuelve al plan gratuito. Su cuenta y las herramientas gratuitas siguen disponibles.',
      // See plans
      action: 'Ver planes',
    },
    failed: {
      // Your PDF NOVA payment did not go through
      subject: 'Su pago de PDF NOVA no se ha completado',
      // Your payment did not go through
      heading: 'Su pago no se ha completado',
      // Stripe could not charge {amount} for {product}. Stripe will retry automatically; please update your payment method to keep your plan.
      body: 'Stripe no ha podido cobrar {amount} por {product}. Stripe volverá a intentarlo automáticamente; actualice su método de pago para conservar su plan.',
      // Update payment method
      action: 'Actualizar método de pago',
    },
    refunded: {
      // Your PDF NOVA refund
      subject: 'Su reembolso de PDF NOVA',
      // Refund issued
      heading: 'Reembolso emitido',
      // A refund of {amount} for {product} was issued through Stripe. It usually reaches your card within 5–10 business days.
      body: 'Se ha emitido un reembolso de {amount} por {product} a través de Stripe. Suele llegar a su tarjeta en un plazo de 5 a 10 días hábiles.',
    },
  },
};

export default emails;
