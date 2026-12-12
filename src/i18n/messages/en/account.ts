/**
 * Accounts: the text rendered directly by the sign-in, sign-up, password-reset and account pages (the forms
 * and account sections are translated separately). English is the source for every locale. `{name}` /
 * `{count}` placeholders are filled in by the code and must be kept as is. Keep the product name
 * "PDF NOVA" untranslated. Accounts and payments are optional: keep every "not available yet" caveat.
 */
const account = {
  signIn: {
    meta: {
      title: 'Sign in',
      description: 'Sign in to your PDF NOVA account.',
    },
    title: 'Sign in',
    intro: 'Welcome back. Your files stay in your browser either way.',
    /** Notice shown after following the email-verification link. */
    verified: 'Your email is verified. Sign in to continue.',
    /** Notice shown after a password reset. */
    passwordChanged: 'Your password was changed. Sign in with the new one.',
    /** Sentence before the sign-up link. */
    footer: 'New to PDF NOVA?',
    footerLink: 'Create an account',
  },
  signUp: {
    meta: {
      title: 'Create account',
      description: 'Create a free PDF NOVA account.',
    },
    title: 'Create account',
    intro: 'Free, with any email address. Every free tool also works without one.',
    /** Sentence before the sign-in link. */
    footer: 'Already have an account?',
    footerLink: 'Sign in',
  },
  forgotPassword: {
    meta: {
      title: 'Reset password',
      description: 'Reset the password of your PDF NOVA account.',
    },
    title: 'Reset password',
    intro: 'Enter your email and we will send you a link to choose a new password.',
    /** Shown when the site cannot send email. */
    unavailableIntro:
      'Password reset by email is not available yet on this site, because it cannot send email.',
    unavailableBody:
      'If you cannot sign in, you can create a new account with a different email address. The free tools keep working without an account.',
    backToSignIn: 'Back to sign in',
  },
  resetPassword: {
    meta: {
      title: 'Choose a new password',
      description: 'Choose a new password for your PDF NOVA account.',
    },
    title: 'Choose a new password',
    intro: 'Pick a password you do not use anywhere else.',
    /** The emailed link was already used or has expired. */
    linkExpired: 'This link has expired or was already used.',
    unavailableIntro: 'Password reset by email is not available yet on this site.',
    requestNewLink: 'Request a new link',
    backToSignIn: 'Back to sign in',
  },
  /** The /account page. */
  page: {
    meta: {
      title: 'Account',
      description: 'Your PDF NOVA account: profile, plan, sign-in methods, sessions and security.',
    },
    /** Shown when accounts are not set up on this deployment. */
    notConfigured: {
      title: 'Account',
      body: 'Accounts are not set up on this site yet. Every free tool works without one, and your files stay in your browser.',
      browseTools: 'Browse tools',
    },
    eyebrow: 'Account',
    heading: 'Your account',
    intro:
      'Manage your profile, sign-in methods and devices. The free tools keep working without signing in.',
    plan: {
      title: 'Plan',
      description: 'What your account includes.',
      current: 'Current plan',
      subscription: 'Subscription',
      noSubscription: 'No subscription — payments are not enabled yet.',
      devices: 'Devices',
      /** {count} = maximum number of devices signed in at once. */
      devicesLimit: 'Up to {count} devices can be signed in at once.',
      compare: 'Compare plans',
    },
    /** Status chip on the cards below. */
    notAvailable: 'Not available yet',
    cloudDrives: {
      title: 'Cloud drives',
      description: 'Google Drive, Dropbox, OneDrive and SharePoint.',
      body: 'Open files from your own drives and save results back to them. Files travel directly between this browser and the drive, never through PDF NOVA. A connection lasts until you disconnect or close the tab.',
      /** Shown instead of the drive list when no drive is configured on this deployment. */
      notConfigured: 'No cloud drive is set up on this site yet.',
    },
    storage: {
      title: 'Storage usage',
      description: 'Cloud storage for your documents.',
      body: 'PDF NOVA does not store documents for accounts yet, so there is nothing to measure. Your files stay in this browser unless you use a cloud tool, which deletes them shortly after processing.',
    },
    /** Billing section. Payments are processed by Stripe; only what Stripe confirmed is shown. */
    billing: {
      title: 'Billing & subscription',
      description: 'Your plan, payments and invoices.',
      /** Shown when payments are not enabled on the site. */
      body: 'Payments are not enabled yet. You are not being charged and no payment details are stored.',
      status: 'Status',
      price: 'Price',
      /** {amount} = a price such as "$2.99". */
      perMonth: '{amount} / month',
      perYear: '{amount} / year',
      renewal: 'Next renewal',
      /** {date} = a date. */
      ends: 'Ends on {date}',
      /** Subscription states reported by Stripe. */
      statuses: {
        active: 'Active',
        trialing: 'Trial',
        past_due: 'Payment failed — Stripe is retrying. Update your card.',
        unpaid: 'Unpaid — the paid features have ended',
        canceled: 'Canceled',
        incomplete: 'Waiting for payment',
        incomplete_expired: 'Expired',
        paused: 'Paused',
      },
      lifetime: 'Lifetime — no renewals',
      /** {date} = the day the pass ends. */
      pass: 'Pro 7-day pass, until {date}',
      grant: 'Granted by PDF NOVA',
      none: 'No subscription',
      upgrade: 'Upgrade to Pro',
      manage: 'Manage billing',
      manageHint: 'Change your card, cancel or resume, and download invoices on Stripe’s secure page.',
      /** Shown above the billing details when a payment failed (past_due) or the subscription is unpaid. */
      paymentProblem: {
        pastDue:
          'Your last payment did not go through. Stripe will try your card again over the next few days; update your payment method with Manage billing to keep your plan.',
        unpaid:
          'Your subscription is unpaid, so the paid plan is switched off. Update your payment method with Manage billing to restart it.',
      },
      /** Button text while the Stripe page is being opened. */
      opening: 'Opening…',
      history: 'Payment history',
      noPayments: 'No payments yet.',
      columns: {
        date: 'Date',
        product: 'Product',
        amount: 'Amount',
        status: 'Status',
        documents: 'Documents',
      },
      products: {
        'pro-monthly': 'Pro (monthly)',
        'pro-annual': 'Pro (yearly)',
        'pass-7day': 'Pro 7-day pass',
        lifetime: 'Pro Lifetime',
        'enterprise-monthly': 'Enterprise (monthly)',
      },
      paymentStatuses: {
        paid: 'Paid',
        refunded: 'Refunded',
        partlyRefunded: 'Partly refunded',
        processing: 'Processing',
        notCompleted: 'Not completed',
      },
      receipt: 'Receipt',
      invoice: 'Invoice',
      /** After coming back from the Stripe checkout page. */
      checkout: {
        confirming: 'Confirming your payment…',
        /** {name} = the plan name. */
        active: '{name} is active. Thank you!',
        processing: 'Your payment is processing; activation can take a minute.',
        notConfirmed:
          'Payment not confirmed yet. Your plan changes as soon as Stripe confirms it — refresh this page in a few minutes.',
      },
    },
    signOut: {
      title: 'Sign out',
      body: 'Ends the session in this browser only.',
    },
    exportData: {
      title: 'Download my data',
      body: 'A copy of what we store about you as a JSON file: profile, sign-in methods, sessions, billing, support tickets and usage. Passwords and secrets are never included.',
      button: 'Download my data',
    },
  },
};

export default account;
