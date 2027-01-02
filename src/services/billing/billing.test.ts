import Stripe from 'stripe';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LOCALES } from '@/i18n/config';
import { resolveAuthSettings } from '@/services/auth/config';
import { openAuthDatabase } from '@/services/auth/database';
import { createMigratedAuth } from '@/services/auth/instance';
import { checkoutConsent, PRODUCTS, priceMatches, productForPrice } from './catalog';
import { expirePasses, PASS_MS, planSources, setGrant } from './entitlements';
import { lastReconcile, reconcileBilling, resyncUser } from './reconcile';
import { billingSummary } from './summary';
import {
  alreadyProcessed,
  claimEvent,
  handleEvent,
  linkCustomer,
  recordEvent,
  syncCheckoutSession,
  usableCustomerForUser,
  type BillingDeps,
  type BillingNotice,
} from './sync';

const PRICES = {
  STRIPE_PRICE_PRO_MONTHLY: 'price_pro',
  STRIPE_PRICE_LIFETIME: 'price_life',
  STRIPE_PRICE_PRO_ANNUAL: 'price_year',
  STRIPE_PRICE_PASS_7DAY: 'price_pass',
  STRIPE_PRICE_ENTERPRISE_MONTHLY: 'price_ent',
};

/** A stand-in for the Stripe API: objects live in maps the test edits, like Stripe's own state. */
function fakeStripe() {
  const state = {
    sessions: new Map<string, Record<string, unknown>>(),
    subscriptions: new Map<string, Record<string, unknown>>(),
    paymentIntents: new Map<string, Record<string, unknown>>(),
    invoices: new Map<string, Record<string, unknown>>(),
    customers: new Map<string, Record<string, unknown>>(),
  };
  const get = (map: Map<string, Record<string, unknown>>) => async (id: string) => {
    const value = map.get(id);
    if (!value) throw new Error(`no such object ${id}`);
    return structuredClone(value);
  };
  // list() results are async-iterated (auto-pagination), like the real SDK.
  const list =
    (map: Map<string, Record<string, unknown>>) =>
    (filter: Record<string, unknown> = {}) =>
      (async function* () {
        for (const value of map.values())
          if (!filter.customer || value.customer === filter.customer) yield structuredClone(value);
      })();
  const stripe = {
    checkout: { sessions: { retrieve: get(state.sessions), list: list(state.sessions) } },
    subscriptions: { retrieve: get(state.subscriptions), list: list(state.subscriptions) },
    paymentIntents: { retrieve: get(state.paymentIntents) },
    invoices: { retrieve: get(state.invoices) },
    customers: {
      // Like the real API: a missing (or other-mode) customer is a resource_missing error.
      retrieve: async (id: string) => {
        const value = state.customers.get(id);
        if (!value) throw Object.assign(new Error(`No such customer: '${id}'`), { code: 'resource_missing' });
        return structuredClone(value);
      },
    },
  } as unknown as Stripe;
  return { stripe, state };
}

const sub = (id: string, status: string, price = 'price_pro', extra: Record<string, unknown> = {}) => ({
  id,
  object: 'subscription',
  customer: 'cus_1',
  status,
  cancel_at_period_end: false,
  cancel_at: null,
  canceled_at: null,
  created: 1_790_000_000,
  metadata: {},
  items: {
    // Far in the future: a period that has ended no longer grants access (entitlements.ts PERIOD_GRACE_MS).
    data: [{ price: { id: price, unit_amount: 299, currency: 'usd' }, current_period_end: 4_000_000_000 }],
  },
  livemode: false,
  ...extra,
});

const pi = (id: string, status: string, extra: Record<string, unknown> = {}) => ({
  id,
  object: 'payment_intent',
  customer: 'cus_1',
  status,
  amount: 19900,
  amount_received: status === 'succeeded' ? 19900 : 0,
  currency: 'usd',
  created: 1_790_000_100,
  livemode: false,
  metadata: {},
  latest_charge: {
    id: `ch_${id}`,
    amount_refunded: 0,
    receipt_url: 'https://pay.stripe.com/receipts/x',
    balance_transaction: { fee: 600, net: 19300 },
  },
  ...extra,
});

const event = (type: string, object: Record<string, unknown>, id = `evt_${Math.random()}`) =>
  ({ id, type, created: 1_790_000_200, data: { object } }) as unknown as Stripe.Event;

async function setup() {
  const status = resolveAuthSettings(
    { NODE_ENV: 'production', AUTH_SECRET: 'billing-test-secret-'.padEnd(48, 'x') },
    { url: 'http://localhost:3000', basePath: '' },
  );
  if (!status.configured) throw new Error('not configured');
  const db = openAuthDatabase(':memory:');
  const auth = await createMigratedAuth(status.settings, db);
  const add = async (email: string) => {
    await auth.api.signUpEmail({ body: { name: 'Buyer', email, password: 'a long enough passphrase' } });
    return (db.prepare('SELECT id FROM user WHERE email = ?').get(email) as { id: string }).id;
  };
  const { stripe, state } = fakeStripe();
  const notices: BillingNotice[] = [];
  const deps: BillingDeps = { db, stripe, prices: PRICES, notify: (n) => notices.push(n) };
  const plan = (userId: string) =>
    (db.prepare('SELECT plan FROM user WHERE id = ?').get(userId) as { plan: string }).plan;
  return { db, deps, state, notices, add, plan };
}

describe('catalogue', () => {
  it('maps prices and checks the Stripe Price against the catalogue', () => {
    expect(productForPrice('price_life', PRICES)?.key).toBe('lifetime');
    expect(productForPrice('price_other', PRICES)).toBeNull();
    expect(productForPrice('price_pass', PRICES)?.key).toBe('pass-7day');
    expect(productForPrice('price_year', PRICES)?.key).toBe('pro-annual');
    const monthly = { unit_amount: 599, currency: 'usd', recurring: { interval: 'month' }, active: true };
    expect(
      priceMatches(PRODUCTS['pro-annual'], {
        ...monthly,
        unit_amount: 3900,
        recurring: { interval: 'year' },
      }),
    ).toBe(true);
    expect(priceMatches(PRODUCTS['pro-annual'], { ...monthly, unit_amount: 3900 })).toBe(false);
    expect(priceMatches(PRODUCTS['pass-7day'], { ...monthly, unit_amount: 399, recurring: null })).toBe(true);
    expect(priceMatches(PRODUCTS['pro-monthly'], monthly)).toBe(true);
    expect(priceMatches(PRODUCTS['pro-monthly'], { ...monthly, unit_amount: 1 })).toBe(false);
    expect(priceMatches(PRODUCTS['pro-monthly'], { ...monthly, recurring: null })).toBe(false);
    expect(priceMatches(PRODUCTS.lifetime, { ...monthly, unit_amount: 5900, recurring: null })).toBe(true);
    expect(
      priceMatches(PRODUCTS.lifetime, { ...monthly, unit_amount: 5900, recurring: null, active: false }),
    ).toBe(false);
  });

  it('has the checkout consent text in every language, linked to the Terms and within Stripe’s limit', () => {
    for (const locale of LOCALES)
      for (const product of Object.values(PRODUCTS)) {
        const text = checkoutConsent(product, locale, 'https://pdf-nova.com/terms#web-purchases');
        expect(text).toMatch(/\]\(https:\/\/pdf-nova\.com\/terms#web-purchases\)/);
        expect(text).toContain('14');
        expect(text.length).toBeLessThanOrEqual(1200);
      }
  });
});

describe('subscriptions', () => {
  it('activates Pro only from Stripe state, survives duplicates and out-of-order events, ends on cancel', async () => {
    const { db, deps, state, notices, add, plan } = await setup();
    const user = await add('buyer@x.test');
    state.subscriptions.set('sub_1', sub('sub_1', 'incomplete'));
    state.sessions.set('cs_1', {
      id: 'cs_1',
      mode: 'subscription',
      client_reference_id: user,
      customer: 'cus_1',
      subscription: 'sub_1',
      invoice: null,
      payment_status: 'unpaid',
      status: 'complete',
      metadata: { product: 'pro-monthly', userId: user },
    });
    // Checkout completed but the first payment is not confirmed yet: no access.
    await handleEvent(deps, event('checkout.session.completed', { id: 'cs_1' }));
    expect(plan(user)).toBe('free');

    state.subscriptions.set('sub_1', sub('sub_1', 'active'));
    const paid = event('customer.subscription.updated', { id: 'sub_1', status: 'active' }, 'evt_paid');
    recordEvent(db, paid, await handleEvent(deps, paid));
    expect(plan(user)).toBe('pro');
    expect(notices.map((n) => n.type)).toEqual(['subscription-started']);
    expect(alreadyProcessed(db, 'evt_paid')).toBe(true);
    // A redelivery of a done event is not claimed again; two simultaneous new deliveries: only one wins.
    expect(claimEvent(db, paid)).toBe(false);
    const fresh = event('customer.subscription.updated', { id: 'sub_1', status: 'active' }, 'evt_twice');
    expect([claimEvent(db, fresh), claimEvent(db, fresh)]).toEqual([true, false]);
    recordEvent(db, fresh, 'error: TypeError');
    expect(claimEvent(db, fresh)).toBe(true);

    // A stale event (payload says incomplete) arriving late changes nothing: Stripe's current state is re-read.
    await handleEvent(deps, event('customer.subscription.updated', { id: 'sub_1', status: 'incomplete' }));
    expect(plan(user)).toBe('pro');

    // Card fails at renewal: Stripe retries (past_due keeps access), then gives up.
    state.subscriptions.set('sub_1', sub('sub_1', 'past_due'));
    await handleEvent(deps, event('customer.subscription.updated', { id: 'sub_1' }));
    expect(plan(user)).toBe('pro');
    state.subscriptions.set('sub_1', sub('sub_1', 'canceled', 'price_pro', { canceled_at: 1_793_000_000 }));
    await handleEvent(deps, event('customer.subscription.deleted', { id: 'sub_1' }));
    expect(plan(user)).toBe('free');
    expect(notices.at(-1)?.type).toBe('subscription-ended');
    expect(planSources(db, user)).toMatchObject({ subscription: null, lifetime: false, grant: null });
  });

  it('never moves a checkout session or a customer to another account', async () => {
    const { deps, state, add, plan } = await setup();
    const owner = await add('owner@x.test');
    const intruder = await add('intruder@x.test');
    state.sessions.set('cs_2', {
      id: 'cs_2',
      mode: 'subscription',
      client_reference_id: owner,
      customer: 'cus_1',
      subscription: 'sub_2',
      invoice: null,
      payment_status: 'paid',
      status: 'complete',
      metadata: { product: 'pro-monthly' },
    });
    state.subscriptions.set('sub_2', sub('sub_2', 'active', 'price_pro', { metadata: { userId: intruder } }));
    await expect(syncCheckoutSession(deps, 'cs_2', intruder)).rejects.toThrow(/another account/);
    await syncCheckoutSession(deps, 'cs_2', owner);
    expect(plan(owner)).toBe('pro');
    expect(plan(intruder)).toBe('free');
  });

  it('ignores prices that are not PDF NOVA products', async () => {
    const { deps, state, add, plan } = await setup();
    const user = await add('other@x.test');
    state.subscriptions.set('sub_3', sub('sub_3', 'active', 'price_unknown', { metadata: { userId: user } }));
    expect(await handleEvent(deps, event('customer.subscription.created', { id: 'sub_3' }))).toMatch(
      /ignored/,
    );
    expect(plan(user)).toBe('free');
  });

  it('records renewal payments with Stripe fees and reports failed renewals', async () => {
    const { db, deps, state, notices, add } = await setup();
    const user = await add('renew@x.test');
    state.subscriptions.set('sub_4', sub('sub_4', 'active', 'price_pro', { metadata: { userId: user } }));
    state.paymentIntents.set('pi_ok', pi('pi_ok', 'succeeded', { amount: 299, amount_received: 299 }));
    state.paymentIntents.set('pi_bad', pi('pi_bad', 'requires_payment_method', { amount: 299 }));
    const invoice = (id: string, payment: string) => ({
      id,
      amount_due: 299,
      currency: 'usd',
      hosted_invoice_url: `https://invoice.stripe.com/${id}`,
      parent: { subscription_details: { subscription: 'sub_4' } },
      payments: { data: [{ payment: { type: 'payment_intent', payment_intent: payment } }] },
    });
    state.invoices.set('in_1', invoice('in_1', 'pi_ok'));
    state.invoices.set('in_2', invoice('in_2', 'pi_bad'));
    await handleEvent(deps, event('invoice.paid', { id: 'in_1' }));
    await handleEvent(deps, event('invoice.payment_failed', { id: 'in_2' }));
    const rows = db
      .prepare('SELECT id, status, fee, net, invoice_url, kind FROM billing_payment ORDER BY id')
      .all();
    expect(rows).toEqual([
      {
        id: 'pi_bad',
        status: 'requires_payment_method',
        fee: 600,
        net: 19300,
        invoice_url: 'https://invoice.stripe.com/in_2',
        kind: 'subscription',
      },
      {
        id: 'pi_ok',
        status: 'succeeded',
        fee: 600,
        net: 19300,
        invoice_url: 'https://invoice.stripe.com/in_1',
        kind: 'subscription',
      },
    ]);
    expect(notices.map((n) => n.type)).toContain('payment-failed');
  });
});

describe('lifetime', () => {
  it('grants Pro for a paid one-time purchase, removes it on full refund or open dispute, keeps admin grants', async () => {
    const { db, deps, state, notices, add, plan } = await setup();
    const user = await add('life@x.test');
    state.sessions.set('cs_l', {
      id: 'cs_l',
      mode: 'payment',
      client_reference_id: user,
      customer: 'cus_1',
      payment_intent: 'pi_l',
      payment_status: 'unpaid',
      status: 'complete',
      metadata: { product: 'lifetime' },
    });
    // Delayed payment method (e.g. bank debit): processing → no access yet.
    state.paymentIntents.set('pi_l', pi('pi_l', 'processing'));
    await handleEvent(deps, event('checkout.session.completed', { id: 'cs_l' }));
    expect(plan(user)).toBe('free');
    state.paymentIntents.set('pi_l', pi('pi_l', 'succeeded'));
    await handleEvent(deps, event('checkout.session.async_payment_succeeded', { id: 'cs_l' }));
    expect(plan(user)).toBe('pro');
    expect(notices.map((n) => n.type)).toEqual(['lifetime-paid']);

    // Dispute opened → access paused; won → back.
    await handleEvent(
      deps,
      event('charge.dispute.created', { id: 'dp_1', charge: 'ch_pi_l', status: 'needs_response' }),
    );
    expect(plan(user)).toBe('free');
    await handleEvent(deps, event('charge.dispute.closed', { id: 'dp_1', charge: 'ch_pi_l', status: 'won' }));
    expect(plan(user)).toBe('pro');

    // Partial refund keeps Lifetime; a full refund ends it.
    const partial = pi('pi_l', 'succeeded');
    (partial.latest_charge as { amount_refunded: number }).amount_refunded = 5000;
    state.paymentIntents.set('pi_l', partial);
    await handleEvent(deps, event('charge.refunded', { id: 'ch_pi_l', payment_intent: 'pi_l' }));
    expect(plan(user)).toBe('pro');
    const full = pi('pi_l', 'succeeded');
    (full.latest_charge as { amount_refunded: number }).amount_refunded = 19900;
    state.paymentIntents.set('pi_l', full);
    await handleEvent(deps, event('charge.refunded', { id: 'ch_pi_l', payment_intent: 'pi_l' }));
    expect(plan(user)).toBe('free');
    expect(notices.filter((n) => n.type === 'refunded')).toHaveLength(2);

    // A complimentary grant is independent of billing.
    setGrant(db, user, 'pro', 'admin', 'goodwill');
    expect(plan(user)).toBe('pro');
    expect(planSources(db, user)).toMatchObject({ lifetime: false, grant: 'pro' });
  });
});

describe('7-day pass', () => {
  it('grants Pro for 7 days from the payment, stacks a second pass, ends on time or on full refund', async () => {
    const { db, deps, state, add, plan } = await setup();
    const user = await add('pass@x.test');
    const now = Date.now();
    const paid = (id: string, at: number) => {
      const p = pi(id, 'succeeded', { amount: 399, amount_received: 399, created: Math.floor(at / 1000) });
      state.paymentIntents.set(id, p);
      state.sessions.set(`cs_${id}`, {
        id: `cs_${id}`,
        mode: 'payment',
        client_reference_id: user,
        customer: 'cus_1',
        payment_intent: id,
        payment_status: 'paid',
        status: 'complete',
        metadata: { product: 'pass-7day' },
      });
      return handleEvent(deps, event('checkout.session.completed', { id: `cs_${id}` }));
    };
    await paid('pi_p1', now);
    expect(plan(user)).toBe('pro');
    expect(billingSummary(db, user).source).toBe('pass');
    const until = planSources(db, user).passUntil!;
    expect(Math.abs(until - (Math.floor(now / 1000) * 1000 + PASS_MS))).toBeLessThan(1000);

    // A second pass bought on day 2 starts when the first ends: 14 days in all.
    await paid('pi_p2', now + 86_400_000);
    expect(planSources(db, user).passUntil! - until).toBe(PASS_MS);
    expect(planSources(db, user, now + PASS_MS + 86_400_000).plan).toBe('pro');
    expect(planSources(db, user, now + 2 * PASS_MS + 1000).plan).toBe('free');

    // The hourly expiry recomputes the stored plan once the passes run out.
    expect(expirePasses(db, now + PASS_MS)).toBe(0);
    expect(expirePasses(db, now + 2 * PASS_MS + 1000)).toBe(1);
    expect(plan(user)).toBe('free');
  });

  it('a fully refunded pass ends at once', async () => {
    const { deps, state, add, plan } = await setup();
    const user = await add('refund@x.test');
    const p = pi('pi_r', 'succeeded', {
      amount: 399,
      amount_received: 399,
      created: Math.floor(Date.now() / 1000),
    });
    state.paymentIntents.set('pi_r', p);
    state.sessions.set('cs_r', {
      id: 'cs_r',
      mode: 'payment',
      client_reference_id: user,
      customer: 'cus_1',
      payment_intent: 'pi_r',
      payment_status: 'paid',
      status: 'complete',
      metadata: { product: 'pass-7day' },
    });
    await handleEvent(deps, event('checkout.session.completed', { id: 'cs_r' }));
    expect(plan(user)).toBe('pro');
    (p.latest_charge as { amount_refunded: number }).amount_refunded = 399;
    await handleEvent(deps, event('charge.refunded', { id: 'ch_pi_r', payment_intent: 'pi_r' }));
    expect(plan(user)).toBe('free');
  });
});

describe('daily reconcile and Stripe mode', () => {
  afterEach(() => vi.unstubAllEnvs());

  const session = (id: string, user: string, subscription: string) => ({
    id,
    mode: 'subscription',
    client_reference_id: user,
    customer: 'cus_1',
    subscription,
    invoice: null,
    payment_status: 'paid',
    status: 'complete',
    metadata: { product: 'pro-monthly', userId: user },
  });

  it('drops a customer link that does not exist for the current key (test → live) or was deleted', async () => {
    const { db, deps, state, add } = await setup();
    const user = await add('switch@x.test');
    const linked = () => db.prepare('SELECT COUNT(*) AS n FROM billing_customer WHERE user_id = ?').get(user);
    linkCustomer(db, user, 'cus_live');
    state.customers.set('cus_live', { id: 'cus_live' });
    expect(await usableCustomerForUser(db, deps.stripe, user)).toBe('cus_live');
    state.customers.set('cus_live', { id: 'cus_live', deleted: true });
    expect(await usableCustomerForUser(db, deps.stripe, user)).toBeNull();
    expect(linked()).toEqual({ n: 0 });
    linkCustomer(db, user, 'cus_test');
    expect(await usableCustomerForUser(db, deps.stripe, user)).toBeNull();
    expect(linked()).toEqual({ n: 0 });
    linkCustomer(db, user, 'cus_new');
    state.customers.set('cus_new', { id: 'cus_new' });
    expect(await usableCustomerForUser(db, deps.stripe, user)).toBe('cus_new');
  });

  it('adds a checkout whose webhook was lost, re-reads subscriptions and records the run', async () => {
    vi.stubEnv('STRIPE_SECRET_KEY', 'sk_test_x');
    const { db, deps, state, add, plan } = await setup();
    const user = await add('lost@x.test');
    state.subscriptions.set('sub_r', sub('sub_r', 'active'));
    state.sessions.set('cs_r', session('cs_r', user, 'sub_r'));
    // No webhook ever arrived: the account is still Free until the daily check.
    expect(plan(user)).toBe('free');
    const first = await reconcileBilling(deps);
    expect(plan(user)).toBe('pro');
    expect(first).toMatchObject({ mode: 'test', errors: 0 });
    expect(first.changed).toBeGreaterThan(0);

    // Canceled in Stripe, cancellation webhook lost too: the next check ends access.
    state.subscriptions.set('sub_r', sub('sub_r', 'canceled', 'price_pro', { canceled_at: 1_793_000_000 }));
    await reconcileBilling(deps);
    expect(plan(user)).toBe('free');
    expect(lastReconcile(db)).toMatchObject({ mode: 'test', errors: 0 });

    // A subscription Stripe cannot find is reported as an error, not silently dropped.
    db.prepare("UPDATE billing_subscription SET id = 'sub_gone' WHERE id = 'sub_r'").run();
    expect((await reconcileBilling(deps)).errors).toBe(1);
  });

  it('counts only rows of the configured mode, and not a subscription whose period ended long ago', async () => {
    vi.stubEnv('STRIPE_SECRET_KEY', 'sk_test_x');
    const { db, deps, state, add } = await setup();
    const user = await add('mode@x.test');
    state.subscriptions.set('sub_m', sub('sub_m', 'active'));
    await handleEvent(deps, event('customer.subscription.created', { id: 'sub_m' }));
    // No account link from a checkout here, so link it like checkout would.
    db.prepare("UPDATE billing_subscription SET user_id = ? WHERE id = 'sub_m'").run(user);
    expect(planSources(db, user).subscription).toBe('pro');

    // Live keys set: the test-mode subscription no longer grants anything.
    vi.stubEnv('STRIPE_SECRET_KEY', 'sk_live_x');
    expect(planSources(db, user).subscription).toBeNull();
    expect(billingSummary(db, user).subscription).toBeNull();

    // Back in test mode, but the stored period ended 4 days ago (missed renewal events): not counted.
    vi.stubEnv('STRIPE_SECRET_KEY', 'sk_test_x');
    const now = Date.now();
    db.prepare("UPDATE billing_subscription SET current_period_end = ? WHERE id = 'sub_m'").run(
      now - 4 * 86_400_000,
    );
    expect(planSources(db, user, now).subscription).toBeNull();
    db.prepare("UPDATE billing_subscription SET current_period_end = ? WHERE id = 'sub_m'").run(
      now - 2 * 86_400_000,
    );
    expect(planSources(db, user, now).subscription).toBe('pro');
  });

  it('resyncs one account from Stripe, including a subscription we never stored', async () => {
    vi.stubEnv('STRIPE_SECRET_KEY', 'sk_test_x');
    const { db, deps, state, add, plan } = await setup();
    const user = await add('resync@x.test');
    db.prepare(
      "INSERT INTO billing_customer (user_id, stripe_customer_id, created_at) VALUES (?, 'cus_1', 0)",
    ).run(user);
    state.subscriptions.set('sub_new', sub('sub_new', 'active', 'price_ent'));
    const result = await resyncUser(deps, user);
    expect(plan(user)).toBe('enterprise');
    expect(result[0]).toContain('plan free → enterprise');
  });
});

describe('webhook signatures', () => {
  it('accepts only events signed with the endpoint secret, over the exact body', () => {
    const stripe = new Stripe('sk_test_dummy');
    const secret = 'whsec_test_secret';
    const payload = JSON.stringify({
      id: 'evt_1',
      object: 'event',
      type: 'invoice.paid',
      data: { object: { id: 'in_1' } },
    });
    const header = stripe.webhooks.generateTestHeaderString({ payload, secret });
    expect(stripe.webhooks.constructEvent(payload, header, secret).id).toBe('evt_1');
    expect(() => stripe.webhooks.constructEvent(payload.replace('in_1', 'in_2'), header, secret)).toThrow();
    expect(() => stripe.webhooks.constructEvent(payload, header, 'whsec_other')).toThrow();
    const forged = stripe.webhooks.generateTestHeaderString({ payload, secret: 'whsec_attacker' });
    expect(() => stripe.webhooks.constructEvent(payload, forged, secret)).toThrow();
  });
});
