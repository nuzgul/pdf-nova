import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/emails.ts). Missing or '' keys fall back to English. */
const emails: DeepPartial<WorkspaceMessages['emails']> = {
  common: {
    // If the button does not work, copy this link into your browser:
    linkFallback: 'Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur :',
    // This e-mail is about your account on the {site} website ({url}), not the {site} mobile app. Questions: {support}
    aboutWebsite:
      'Cet e-mail concerne votre compte sur le site {site} ({url}), et non l’application mobile {site}. Des questions : {support}',
  },
  account: {
    verify: {
      // Verify your email for {site}
      subject: 'Confirmez votre adresse e-mail pour {site}',
      // Verify your email address
      heading: 'Confirmez votre adresse e-mail',
      // Confirm that this address belongs to you to finish setting up your {site} account. The link works for 24 hours.
      body: 'Confirmez que cette adresse vous appartient pour terminer la création de votre compte {site}. Le lien est valable 24 heures.',
      // Verify email
      action: 'Confirmer l’adresse',
      // If you did not create this account, you can ignore this email.
      footer: 'Si vous n’avez pas créé ce compte, ignorez cet e-mail.',
    },
    reset: {
      // Reset your {site} password
      subject: 'Réinitialisez votre mot de passe {site}',
      // Reset your password
      heading: 'Réinitialisez votre mot de passe',
      // Someone asked to reset the password for this account. The link works for one hour and can be used once.
      body: 'Quelqu’un a demandé à réinitialiser le mot de passe de ce compte. Le lien est valable une heure et ne peut servir qu’une fois.',
      // Choose a new password
      action: 'Choisir un nouveau mot de passe',
      // If you did not ask for this, ignore this email — your password stays the same.
      footer:
        'Si vous n’êtes pas à l’origine de cette demande, ignorez cet e-mail : votre mot de passe reste inchangé.',
    },
    existing: {
      // You already have a {site} account
      subject: 'Vous avez déjà un compte {site}',
      // You already have an account
      heading: 'Vous avez déjà un compte',
      // Someone tried to create a {site} account with this email address, but one already exists. You can sign in, or reset your password from the sign-in page if you forgot it.
      body: 'Quelqu’un a essayé de créer un compte {site} avec cette adresse e-mail, mais un compte existe déjà. Vous pouvez vous connecter, ou réinitialiser votre mot de passe depuis la page de connexion si vous l’avez oublié.',
      // Go to sign in
      action: 'Aller à la connexion',
      // If this was not you, you can ignore this email.
      footer: 'Si ce n’était pas vous, ignorez cet e-mail.',
    },
  },
  billing: {
    // Payments are processed by Stripe. Questions about a charge: reply to the support address below.
    footer:
      'Les paiements sont traités par Stripe. Une question sur un prélèvement : écrivez à l’adresse d’assistance ci-dessous.',
    // Open your account
    openAccount: 'Ouvrir votre compte',
    started: {
      // {product} is active
      subject: '{product} est actif',
      // Thank you! Your payment was confirmed by Stripe and your account now has the paid features. Your receipt comes from Stripe.
      body: 'Merci ! Stripe a confirmé votre paiement et votre compte dispose maintenant des fonctionnalités payantes. Votre reçu vous est envoyé par Stripe.',
    },
    lifetime: {
      // PDF NOVA Pro Lifetime is yours
      subject: 'PDF NOVA Pro Lifetime est à vous',
      // Thank you! Stripe confirmed your one-time payment of {amount}. Pro features stay on your account with no renewals.
      body: 'Merci ! Stripe a confirmé votre paiement unique de {amount}. Les fonctionnalités Pro restent sur votre compte, sans renouvellement.',
      // View receipt
      receipt: 'Voir le reçu',
    },
    canceling: {
      // {product} will not renew
      subject: '{product} ne sera pas renouvelé',
      // Your subscription is cancelled at the end of the current billing period. You keep the paid features until then and will not be charged again. You can resume it from your account before it ends.
      body: 'Votre abonnement prend fin à la fin de la période de facturation en cours. Vous gardez les fonctionnalités payantes jusque-là et ne serez plus prélevé. Vous pouvez le réactiver depuis votre compte avant cette date.',
      // Manage billing
      action: 'Gérer la facturation',
    },
    ended: {
      // {product} has ended
      subject: '{product} est terminé',
      // Your subscription has ended and your account is back on the Free plan. Your account and free tools stay available.
      body: 'Votre abonnement est terminé et votre compte est revenu à la formule gratuite. Votre compte et les outils gratuits restent disponibles.',
      // See plans
      action: 'Voir les formules',
    },
    failed: {
      // Your PDF NOVA payment did not go through
      subject: 'Votre paiement PDF NOVA n’a pas abouti',
      // Your payment did not go through
      heading: 'Votre paiement n’a pas abouti',
      // Stripe could not charge {amount} for {product}. Stripe will retry automatically; please update your payment method to keep your plan.
      body: 'Stripe n’a pas pu prélever {amount} pour {product}. Stripe réessaiera automatiquement ; mettez à jour votre moyen de paiement pour conserver votre formule.',
      // Update payment method
      action: 'Mettre à jour le moyen de paiement',
    },
    refunded: {
      // Your PDF NOVA refund
      subject: 'Votre remboursement PDF NOVA',
      // Refund issued
      heading: 'Remboursement effectué',
      // A refund of {amount} for {product} was issued through Stripe. It usually reaches your card within 5–10 business days.
      body: 'Un remboursement de {amount} pour {product} a été effectué via Stripe. Il arrive généralement sur votre carte sous 5 à 10 jours ouvrés.',
    },
  },
};

export default emails;
