import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/emails.ts). Missing or '' keys fall back to English. */
const emails: DeepPartial<WorkspaceMessages['emails']> = {
  common: {
    // If the button does not work, copy this link into your browser:
    linkFallback: 'Falls die Schaltfläche nicht funktioniert, kopieren Sie diesen Link in Ihren Browser:',
    // This e-mail is about your account on the {site} website ({url}), not the {site} mobile app. Questions: {support}
    aboutWebsite:
      'Diese E-Mail betrifft Ihr Konto auf der {site}-Website ({url}), nicht die {site}-App. Fragen: {support}',
  },
  account: {
    verify: {
      // Verify your email for {site}
      subject: 'Bestätigen Sie Ihre E-Mail-Adresse für {site}',
      // Verify your email address
      heading: 'Bestätigen Sie Ihre E-Mail-Adresse',
      // Confirm that this address belongs to you to finish setting up your {site} account. The link works for 24 hours.
      body: 'Bestätigen Sie, dass diese Adresse Ihnen gehört, um die Einrichtung Ihres {site}-Kontos abzuschließen. Der Link ist 24 Stunden gültig.',
      // Verify email
      action: 'E-Mail bestätigen',
      // If you did not create this account, you can ignore this email.
      footer: 'Wenn Sie dieses Konto nicht erstellt haben, können Sie diese E-Mail ignorieren.',
    },
    reset: {
      // Reset your {site} password
      subject: 'Setzen Sie Ihr {site}-Passwort zurück',
      // Reset your password
      heading: 'Passwort zurücksetzen',
      // Someone asked to reset the password for this account. The link works for one hour and can be used once.
      body: 'Jemand hat das Zurücksetzen des Passworts für dieses Konto angefordert. Der Link ist eine Stunde gültig und kann einmal verwendet werden.',
      // Choose a new password
      action: 'Neues Passwort wählen',
      // If you did not ask for this, ignore this email — your password stays the same.
      footer:
        'Wenn Sie das nicht angefordert haben, ignorieren Sie diese E-Mail – Ihr Passwort bleibt unverändert.',
    },
    existing: {
      // You already have a {site} account
      subject: 'Sie haben bereits ein {site}-Konto',
      // You already have an account
      heading: 'Sie haben bereits ein Konto',
      // Someone tried to create a {site} account with this email address, but one already exists. You can sign in, or reset your password from the sign-in page if you forgot it.
      body: 'Jemand hat versucht, mit dieser E-Mail-Adresse ein {site}-Konto zu erstellen, aber es gibt bereits eines. Sie können sich anmelden oder Ihr Passwort auf der Anmeldeseite zurücksetzen, falls Sie es vergessen haben.',
      // Go to sign in
      action: 'Zur Anmeldung',
      // If this was not you, you can ignore this email.
      footer: 'Wenn Sie das nicht waren, können Sie diese E-Mail ignorieren.',
    },
  },
  billing: {
    // Payments are processed by Stripe. Questions about a charge: reply to the support address below.
    footer:
      'Zahlungen werden von Stripe abgewickelt. Fragen zu einer Abbuchung: Schreiben Sie an die Support-Adresse unten.',
    // Open your account
    openAccount: 'Konto öffnen',
    started: {
      // {product} is active
      subject: '{product} ist aktiv',
      // Thank you! Your payment was confirmed by Stripe and your account now has the paid features. Your receipt comes from Stripe.
      body: 'Vielen Dank! Stripe hat Ihre Zahlung bestätigt, und Ihr Konto hat jetzt die kostenpflichtigen Funktionen. Ihre Quittung erhalten Sie von Stripe.',
    },
    lifetime: {
      // PDF NOVA Pro Lifetime is yours
      subject: 'PDF NOVA Pro Lifetime gehört Ihnen',
      // Thank you! Stripe confirmed your one-time payment of {amount}. Pro features stay on your account with no renewals.
      body: 'Vielen Dank! Stripe hat Ihre einmalige Zahlung von {amount} bestätigt. Die Pro-Funktionen bleiben ohne Verlängerung auf Ihrem Konto.',
      // View receipt
      receipt: 'Quittung ansehen',
    },
    canceling: {
      // {product} will not renew
      subject: '{product} wird nicht verlängert',
      // Your subscription is cancelled at the end of the current billing period. You keep the paid features until then and will not be charged again. You can resume it from your account before it ends.
      body: 'Ihr Abonnement endet mit dem Ende des aktuellen Abrechnungszeitraums. Bis dahin behalten Sie die kostenpflichtigen Funktionen, und es wird nichts mehr abgebucht. Sie können es vorher in Ihrem Konto fortsetzen.',
      // Manage billing
      action: 'Abrechnung verwalten',
    },
    ended: {
      // {product} has ended
      subject: '{product} ist beendet',
      // Your subscription has ended and your account is back on the Free plan. Your account and free tools stay available.
      body: 'Ihr Abonnement ist beendet, und Ihr Konto ist wieder im kostenlosen Tarif. Ihr Konto und die kostenlosen Tools bleiben verfügbar.',
      // See plans
      action: 'Tarife ansehen',
    },
    failed: {
      // Your PDF NOVA payment did not go through
      subject: 'Ihre PDF NOVA-Zahlung ist fehlgeschlagen',
      // Your payment did not go through
      heading: 'Ihre Zahlung ist fehlgeschlagen',
      // Stripe could not charge {amount} for {product}. Stripe will retry automatically; please update your payment method to keep your plan.
      body: 'Stripe konnte {amount} für {product} nicht abbuchen. Stripe versucht es automatisch erneut; bitte aktualisieren Sie Ihre Zahlungsmethode, um Ihren Tarif zu behalten.',
      // Update payment method
      action: 'Zahlungsmethode aktualisieren',
    },
    refunded: {
      // Your PDF NOVA refund
      subject: 'Ihre PDF NOVA-Rückerstattung',
      // Refund issued
      heading: 'Rückerstattung veranlasst',
      // A refund of {amount} for {product} was issued through Stripe. It usually reaches your card within 5–10 business days.
      body: 'Eine Rückerstattung von {amount} für {product} wurde über Stripe veranlasst. Sie ist in der Regel innerhalb von 5–10 Werktagen auf Ihrer Karte.',
    },
  },
};

export default emails;
