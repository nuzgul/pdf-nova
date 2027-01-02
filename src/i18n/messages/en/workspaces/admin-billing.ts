/**
 * Admin dashboard: Subscriptions & billing page. Plan ids (pro-monthly, lifetime…), "Stripe" and env var names stay
 * as they are.
 */
const adminBilling = {
  title: 'Subscriptions & billing',
  intro:
    'Payments and subscriptions come from verified Stripe events. Merchant status, balance and payouts are read live from Stripe.',
  modeLive: 'Stripe LIVE mode',
  modeTest: 'Stripe TEST mode',
  setup: {
    title: 'Stripe: configuration required',
    intro: 'Add these to the server .env, then rebuild (docs/BILLING.md explains each step):',
    secretKey: 'STRIPE_SECRET_KEY (sk_test_… first, sk_live_… after verification)',
    webhook: 'STRIPE_WEBHOOK_SECRET (endpoint https://pdf-nova.com/api/billing/webhook)',
    prices: 'STRIPE_PRICE_PRO_MONTHLY · STRIPE_PRICE_LIFETIME · STRIPE_PRICE_ENTERPRISE_MONTHLY',
    partial:
      'Stripe key found, but checkout stays off until STRIPE_WEBHOOK_SECRET and at least one Price id are set.',
  },
  sandbox: {
    title: 'Sandbox checkout (test mode — admins only)',
    intro:
      'Buys for your own account with Stripe test cards (4242 4242 4242 4242, any future date, any CVC; 4000 0000 0000 0341 fails). Visitors cannot check out while the keys are test keys.',
    /** Button text: "{product} ({price})" e.g. "pro-monthly ($9.00/mo)". */
    option: '{product} ({price})',
    /** Added after the price of a monthly plan. */
    perMonthShort: '/mo',
    perYearShort: '/yr',
    opening: 'Opening Stripe…',
    failed: 'Checkout failed ({status}).',
    network: 'Network error.',
  },
  stripeError: 'Stripe API error: {message}',
  stripeNoAnswer: 'Stripe did not answer.',
  account: {
    title: 'Merchant account (Stripe)',
    account: 'Account',
    countryCurrency: 'Country / currency',
    detailsSubmitted: 'Details submitted',
    chargesEnabled: 'Can accept payments',
    payoutsEnabled: 'Payouts enabled',
    payoutSchedule: 'Payout schedule',
    yes: 'Yes',
    no: 'No',
    /** {due} = Stripe requirement ids, {reason} = " (reason)" or empty. */
    stillNeeds: 'Stripe still needs: {due}{reason}. Complete them in the Stripe dashboard.',
  },
  balance: {
    title: 'Stripe balance (not yet in your bank)',
    pending: 'Pending',
    available: 'Available',
    flow: 'Payment received → pending → available → payout initiated → paid to your bank.',
  },
  payouts: {
    title: 'Recent payouts',
    head: ['Created', 'Amount', 'Status', 'Arrives'],
    empty: 'No payouts yet.',
  },
  revenue: {
    title: 'Revenue (USD, from verified payments)',
    periods: {
      today: 'Today',
      last7: 'Last 7 days',
      last30: 'Last 30 days',
      month: 'This month',
      custom: 'Custom range',
    },
    /** Placeholders are already formatted amounts/numbers. */
    hint: '{paid} paid · refunds {refunds} · fees {fees} · net {net} · {failed} failed',
  },
  stats: {
    activePro: 'Active Pro subscriptions',
    activeEnterprise: 'Active Enterprise',
    lifetime: 'Lifetime customers',
    cancelingPastDue: 'Cancelling / past due',
    free: 'Free accounts',
  },
  payments: {
    title: 'Payments',
    from: 'From',
    to: 'To',
    product: 'Product',
    status: 'Status',
    all: 'All',
    apply: 'Apply',
    head: ['Date', 'Customer', 'Product', 'Amount', 'Status', 'Fee', 'Subscription', 'Stripe', 'Actions'],
    empty: 'No payments recorded yet.',
    filter: {
      succeeded: 'Paid',
      refunded: 'Refunded',
      failed: 'Failed',
      pending: 'Pending',
      disputed: 'Disputed',
    },
    paid: 'paid',
    disputed: 'disputed',
    refunded: 'refunded',
    partlyRefunded: 'partly refunded {amount}',
    oneTime: 'one-time',
    invoice: 'invoice',
    receipt: 'receipt',
    refund: 'Refund',
    /** {amount} formatted, {customer} = email or "this customer". */
    refundConfirm: 'Refund {amount} to {customer} through Stripe? This cannot be undone.',
    thisCustomer: 'this customer',
    refundReason: 'Reason (kept in the audit log)',
  },
  subscriptions: {
    title: 'Subscriptions',
    head: ['Customer', 'Product', 'Status', 'Renews / ends', 'Amount'],
    empty: 'No subscriptions yet.',
    cancelsAtEnd: 'cancels at period end',
    /** {amount} formatted price of one month. */
    perMonth: '{amount}/mo',
  },
  /** Billing health card (services/admin/billing.ts billingHealth, services/billing/reconcile.ts). */
  health: {
    title: 'Billing health',
    intro:
      'Checked against Stripe every day after 03:00 UTC: missed checkouts are added, every subscription is re-read and every plan recomputed. Only rows of the current mode (test or live) count.',
    webhookErrors: 'Webhook errors (24 h)',
    stuck: 'Deliveries stuck',
    mismatches: 'Plan mismatches',
    pastDue: 'Past due',
    lastRun: 'Last Stripe check',
    never: 'Not run yet',
    /** {date} is a date and time; {checked}, {changed}, {errors} are numbers. */
    lastRunValue: '{date}: {checked} checked, {changed} changed, {errors} errors',
    runNow: 'Run Stripe check now',
    runConfirm: 'Re-read all subscriptions from Stripe and recompute every plan now?',
    /** {email} is an account; {plan} and {expected} are plan ids. */
    mismatch: '{email}: stored {plan}, billing gives {expected}',
    /** {email} is an account, {product} a product id, {date} a date. */
    pastDueRow: '{email}: {product}, since {date}',
    details: 'Changes and errors of the last check',
  },
  events: {
    title: 'Webhook deliveries (latest)',
    head: ['Received', 'Event', 'Result'],
    empty: 'No Stripe events received yet.',
  },
  catalog: {
    title: 'Plan catalogue (code + Stripe Price ids)',
    head: ['Product', 'Grants', 'Price', 'Stripe Price id', 'Check'],
    perMonth: '{amount} / month',
    once: '{amount} once',
    perYear: '{amount} / year',
    notSet: '{env} not set',
    note: 'Prices are versioned in Stripe: to change a price, create a new Price in Stripe, update the Price id in the server .env and the amount in src/services/billing/catalog.ts, then deploy. Existing subscribers keep their price until moved in Stripe. Checkout refuses a Price whose amount does not match the catalogue.',
    check: { ok: 'ok', 'not set': 'not set', mismatch: 'mismatch', 'missing in Stripe': 'missing in Stripe' },
  },
  /** Stripe payment / payout / subscription statuses (unknown ones are shown as they come from Stripe). */
  state: {
    paid: 'paid',
    failed: 'failed',
    canceled: 'canceled',
    pending: 'pending',
    in_transit: 'in transit',
    processing: 'processing',
    requires_payment_method: 'requires payment method',
    requires_action: 'requires action',
    requires_confirmation: 'requires confirmation',
    active: 'active',
    trialing: 'trialing',
    past_due: 'past due',
    unpaid: 'unpaid',
    incomplete: 'incomplete',
    incomplete_expired: 'incomplete expired',
    paused: 'paused',
  } as Record<string, string>,
};

export default adminBilling;
