/**
 * Emails sent to account holders (server only, never shipped to the browser): account emails (verify address,
 * reset password, duplicate sign-up) and billing emails. Sent in the account's language (`user.locale`, saved at
 * sign-up from the page / browser language and changed by the language switcher). Support emails are in `support`.
 * Keep "PDF NOVA", "Stripe" and the product names ({product}, e.g. "PDF NOVA Pro") untranslated.
 * {site} is "PDF NOVA", {amount} a formatted price such as "$2.99".
 */
const emails = {
  common: {
    linkFallback: 'If the button does not work, copy this link into your browser:',
    /** Last line of every account email. {url} is the website address, {support} the support email address. */
    aboutWebsite:
      'This e-mail is about your account on the {site} website ({url}), not the {site} mobile app. Questions: {support}',
  },
  account: {
    verify: {
      subject: 'Verify your email for {site}',
      heading: 'Verify your email address',
      body: 'Confirm that this address belongs to you to finish setting up your {site} account. The link works for 24 hours.',
      action: 'Verify email',
      footer: 'If you did not create this account, you can ignore this email.',
    },
    reset: {
      subject: 'Reset your {site} password',
      heading: 'Reset your password',
      body: 'Someone asked to reset the password for this account. The link works for one hour and can be used once.',
      action: 'Choose a new password',
      footer: 'If you did not ask for this, ignore this email — your password stays the same.',
    },
    existing: {
      subject: 'You already have a {site} account',
      heading: 'You already have an account',
      body: 'Someone tried to create a {site} account with this email address, but one already exists. You can sign in, or reset your password from the sign-in page if you forgot it.',
      action: 'Go to sign in',
      footer: 'If this was not you, you can ignore this email.',
    },
  },
  billing: {
    footer: 'Payments are processed by Stripe. Questions about a charge: reply to the support address below.',
    openAccount: 'Open your account',
    started: {
      subject: '{product} is active',
      body: 'Thank you! Your payment was confirmed by Stripe and your account now has the paid features. Your receipt comes from Stripe.',
    },
    lifetime: {
      subject: 'PDF NOVA Pro Lifetime is yours',
      body: 'Thank you! Stripe confirmed your one-time payment of {amount}. Pro features stay on your account with no renewals.',
      receipt: 'View receipt',
    },
    canceling: {
      subject: '{product} will not renew',
      body: 'Your subscription is cancelled at the end of the current billing period. You keep the paid features until then and will not be charged again. You can resume it from your account before it ends.',
      action: 'Manage billing',
    },
    ended: {
      subject: '{product} has ended',
      body: 'Your subscription has ended and your account is back on the Free plan. Your account and free tools stay available.',
      action: 'See plans',
    },
    failed: {
      subject: 'Your PDF NOVA payment did not go through',
      heading: 'Your payment did not go through',
      body: 'Stripe could not charge {amount} for {product}. Stripe will retry automatically; please update your payment method to keep your plan.',
      action: 'Update payment method',
    },
    refunded: {
      subject: 'Your PDF NOVA refund',
      heading: 'Refund issued',
      body: 'A refund of {amount} for {product} was issued through Stripe. It usually reaches your card within 5–10 business days.',
    },
  },
};

export default emails;
