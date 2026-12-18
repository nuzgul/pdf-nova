import 'server-only';
import type { DatabaseSync } from 'node:sqlite';
import type Stripe from 'stripe';
import { PRODUCT_KEYS, PRODUCTS, priceMatches } from '@/services/billing/catalog';
import { billingEnv, currentLivemode } from '@/services/billing';
import { planSources } from '@/services/billing/entitlements';
import { lastReconcile } from '@/services/billing/reconcile';

/**
 * Admin billing numbers. Payments, subscriptions and webhook history come from billing_* rows (written only from
 * verified Stripe state). Merchant status, balance and payouts are read live from Stripe on each page load —
 * a payment received is NOT money in the bank: Stripe balance (pending → available) → payout (in transit → paid).
 */
/**
 * SQL condition keeping only rows of the configured Stripe mode (test payments never mix into live revenue).
 * The value is a constant 0/1, never user input.
 */
const mode = (alias = '') => {
  const live = currentLivemode();
  return live === null ? '' : ` AND ${alias}livemode = ${live}`;
};

export interface RevenueSummary {
  label: string;
  payments: number;
  gross: number;
  refunded: number;
  fees: number;
  net: number;
  failed: number;
}

function revenue(
  db: DatabaseSync,
  label: string,
  from: number,
  to: number,
  currency = 'usd',
): RevenueSummary {
  const r = db
    .prepare(
      `SELECT SUM(status = 'succeeded') AS payments,
        SUM(CASE WHEN status = 'succeeded' THEN amount ELSE 0 END) AS gross,
        SUM(CASE WHEN status = 'succeeded' THEN amount_refunded ELSE 0 END) AS refunded,
        SUM(CASE WHEN status = 'succeeded' THEN COALESCE(fee, 0) ELSE 0 END) AS fees,
        SUM(CASE WHEN status = 'succeeded' THEN COALESCE(net, amount) - amount_refunded ELSE 0 END) AS net,
        SUM(status IN ('requires_payment_method', 'canceled')) AS failed
       FROM billing_payment WHERE created_at >= ? AND created_at < ? AND currency = ?${mode()}`,
    )
    .get(from, to, currency) as Record<string, number | null>;
  return {
    label,
    payments: r.payments ?? 0,
    gross: r.gross ?? 0,
    refunded: r.refunded ?? 0,
    fees: r.fees ?? 0,
    net: r.net ?? 0,
    failed: r.failed ?? 0,
  };
}

export function revenuePeriods(db: DatabaseSync, custom?: { from: number; to: number }): RevenueSummary[] {
  const now = Date.now();
  const today = Date.parse(new Date(now).toISOString().slice(0, 10) + 'T00:00:00Z');
  const month = Date.parse(new Date(now).toISOString().slice(0, 7) + '-01T00:00:00Z');
  const day = 86_400_000;
  return [
    revenue(db, 'today', today, now + 1),
    revenue(db, 'last7', now - 7 * day, now + 1),
    revenue(db, 'last30', now - 30 * day, now + 1),
    revenue(db, 'month', month, now + 1),
    ...(custom ? [revenue(db, 'custom', custom.from, custom.to)] : []),
  ];
}

export interface PaymentRow {
  id: string;
  userId: string | null;
  email: string | null;
  product: string;
  kind: string;
  amount: number;
  currency: string;
  status: string;
  amountRefunded: number;
  fee: number | null;
  disputed: boolean;
  receiptUrl: string | null;
  invoiceUrl: string | null;
  subscriptionStatus: string | null;
  livemode: boolean;
  createdAt: number;
}

export function listPayments(
  db: DatabaseSync,
  q: { page: number; pageSize: number; from?: number; to?: number; product?: string; status?: string },
): { rows: PaymentRow[]; total: number } {
  const where: string[] = [];
  const args: (string | number)[] = [];
  if (q.from) {
    where.push('p.created_at >= ?');
    args.push(q.from);
  }
  if (q.to) {
    where.push('p.created_at < ?');
    args.push(q.to);
  }
  if (q.product && (PRODUCT_KEYS as string[]).includes(q.product)) {
    where.push('p.product = ?');
    args.push(q.product);
  }
  if (q.status === 'succeeded') where.push("p.status = 'succeeded' AND p.amount_refunded = 0");
  if (q.status === 'refunded') where.push('p.amount_refunded > 0');
  if (q.status === 'failed') where.push("p.status IN ('requires_payment_method', 'canceled')");
  if (q.status === 'pending')
    where.push("p.status IN ('processing', 'requires_action', 'requires_confirmation')");
  if (q.status === 'disputed') where.push('p.disputed = 1');
  if (currentLivemode() !== null) where.push(`p.livemode = ${currentLivemode()}`);
  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const total = (
    db.prepare(`SELECT COUNT(*) AS n FROM billing_payment p ${clause}`).get(...args) as { n: number }
  ).n;
  const rows = db
    .prepare(
      `SELECT p.*, u.email, s.status AS subscription_status FROM billing_payment p
       LEFT JOIN user u ON u.id = p.user_id LEFT JOIN billing_subscription s ON s.id = p.subscription_id
       ${clause} ORDER BY p.created_at DESC LIMIT ? OFFSET ?`,
    )
    .all(...args, q.pageSize, (q.page - 1) * q.pageSize) as Record<string, unknown>[];
  return {
    total,
    rows: rows.map((r) => ({
      id: String(r.id),
      userId: (r.user_id as string | null) ?? null,
      email: (r.email as string | null) ?? null,
      product: String(r.product),
      kind: String(r.kind),
      amount: Number(r.amount),
      currency: String(r.currency),
      status: String(r.status),
      amountRefunded: Number(r.amount_refunded),
      fee: (r.fee as number | null) ?? null,
      disputed: r.disputed === 1,
      receiptUrl: (r.receipt_url as string | null) ?? null,
      invoiceUrl: (r.invoice_url as string | null) ?? null,
      subscriptionStatus: (r.subscription_status as string | null) ?? null,
      livemode: r.livemode === 1,
      createdAt: Number(r.created_at),
    })),
  };
}

export function listSubscriptions(db: DatabaseSync, limit = 50) {
  return db
    .prepare(
      `SELECT s.id, s.user_id AS userId, u.email, s.product, s.status, s.amount, s.currency, s.current_period_end AS periodEnd,
         s.cancel_at_period_end AS canceling, s.created_at AS createdAt
       FROM billing_subscription s LEFT JOIN user u ON u.id = s.user_id WHERE 1 = 1${mode('s.')}
       ORDER BY s.updated_at DESC LIMIT ?`,
    )
    .all(limit) as {
    id: string;
    userId: string | null;
    email: string | null;
    product: string;
    status: string;
    amount: number;
    currency: string;
    periodEnd: number | null;
    canceling: number;
    createdAt: number;
  }[];
}

export function lifetimeCount(db: DatabaseSync): number {
  return (
    db
      .prepare(
        `SELECT COUNT(DISTINCT user_id) AS n FROM billing_payment WHERE product = 'lifetime' AND status = 'succeeded' AND amount_refunded < amount AND disputed = 0${mode()}`,
      )
      .get() as { n: number }
  ).n;
}

export function recentEvents(db: DatabaseSync, limit = 15) {
  return db
    .prepare(
      'SELECT id, type, created, processed_at AS processedAt, result FROM billing_event ORDER BY processed_at DESC LIMIT ?',
    )
    .all(limit) as { id: string; type: string; created: number; processedAt: number; result: string }[];
}

/**
 * Billing health for the Payments page: webhook deliveries that still fail, deliveries stuck mid-way, accounts whose
 * stored plan differs from what their billing rows give (fixed by the next daily check or "Resync"), past-due
 * subscriptions, and the last daily check against Stripe.
 */
export function billingHealth(db: DatabaseSync, now = Date.now()) {
  const webhookErrors = (
    db
      .prepare("SELECT COUNT(*) AS n FROM billing_event WHERE result LIKE 'error%' AND processed_at >= ?")
      .get(now - 86_400_000) as { n: number }
  ).n;
  const stuck = (
    db
      .prepare("SELECT COUNT(*) AS n FROM billing_event WHERE result = 'processing' AND processed_at < ?")
      .get(now - 15 * 60_000) as { n: number }
  ).n;
  const accounts = db
    .prepare(
      `SELECT u.id, u.email, u.plan FROM user u WHERE u.plan != 'free'
         OR u.id IN (SELECT user_id FROM billing_subscription UNION SELECT user_id FROM billing_payment
                     UNION SELECT user_id FROM entitlement_grant)`,
    )
    .all() as { id: string; email: string; plan: string }[];
  const mismatches = accounts
    .map((a) => ({ ...a, expected: planSources(db, a.id, now).plan }))
    .filter((a) => a.expected !== a.plan);
  const pastDue = db
    .prepare(
      `SELECT s.user_id AS userId, u.email, s.product, s.updated_at AS since FROM billing_subscription s
       LEFT JOIN user u ON u.id = s.user_id WHERE s.status = 'past_due'${mode('s.')} ORDER BY s.updated_at`,
    )
    .all() as { userId: string | null; email: string | null; product: string; since: number }[];
  return { webhookErrors, stuck, mismatches, pastDue, last: lastReconcile(db) };
}

/** Live Stripe state: merchant account, balance, payouts and whether each configured Price matches the catalogue. */
export async function stripeOverview(stripe: Stripe) {
  const [account, balance, payouts] = await Promise.all([
    stripe.accounts.retrieveCurrent(),
    stripe.balance.retrieve(),
    stripe.payouts.list({ limit: 10 }),
  ]);
  const prices = billingEnv().prices;
  const catalog = await Promise.all(
    PRODUCT_KEYS.map(async (key) => {
      const product = PRODUCTS[key];
      const priceId = prices[product.priceEnv];
      if (!priceId) return { key, priceId: null, state: 'not set' as const };
      try {
        const price = await stripe.prices.retrieve(priceId);
        return {
          key,
          priceId,
          productId: typeof price.product === 'string' ? price.product : price.product.id,
          state: priceMatches(product, price) ? ('ok' as const) : ('mismatch' as const),
        };
      } catch {
        return { key, priceId, state: 'missing in Stripe' as const };
      }
    }),
  );
  return {
    account: {
      id: account.id,
      name: account.business_profile?.name ?? account.settings?.dashboard?.display_name ?? null,
      country: account.country ?? null,
      currency: account.default_currency ?? null,
      chargesEnabled: account.charges_enabled ?? false,
      payoutsEnabled: account.payouts_enabled ?? false,
      detailsSubmitted: account.details_submitted ?? false,
      currentlyDue: account.requirements?.currently_due ?? [],
      disabledReason: account.requirements?.disabled_reason ?? null,
      payoutSchedule: account.settings?.payouts?.schedule
        ? `${account.settings.payouts.schedule.interval}${account.settings.payouts.schedule.delay_days ? `, ${account.settings.payouts.schedule.delay_days} days delay` : ''}`
        : null,
    },
    balance: {
      available: balance.available.map((b) => ({ amount: b.amount, currency: b.currency })),
      pending: balance.pending.map((b) => ({ amount: b.amount, currency: b.currency })),
    },
    payouts: payouts.data.map((p) => ({
      id: p.id,
      amount: p.amount,
      currency: p.currency,
      status: p.status,
      arrivalDate: p.arrival_date * 1000,
      created: p.created * 1000,
    })),
    catalog,
  };
}

/** Overview business numbers from verified billing rows (USD). MRR = active monthly subscriptions. */
export function businessMetrics(db: DatabaseSync, days: number) {
  const now = Date.now();
  const from = now - days * 86_400_000;
  const one = (sql: string, ...args: (string | number)[]) =>
    (db.prepare(sql).get(...args) as { n: number | null }).n ?? 0;
  return {
    revenue: revenue(db, `${days}d`, from, now + 1),
    mrr: one(
      `SELECT SUM(amount) AS n FROM billing_subscription WHERE status IN ('active', 'past_due') AND currency = 'usd'${mode()}`,
    ),
    active: one(
      `SELECT COUNT(*) AS n FROM billing_subscription WHERE status IN ('active', 'trialing', 'past_due')${mode()}`,
    ),
    canceling: one(
      `SELECT COUNT(*) AS n FROM billing_subscription WHERE status IN ('active', 'trialing', 'past_due') AND cancel_at_period_end = 1${mode()}`,
    ),
    canceled: one(
      `SELECT COUNT(*) AS n FROM billing_subscription WHERE status = 'canceled' AND canceled_at >= ?${mode()}`,
      from,
    ),
    lifetime: lifetimeCount(db),
    paying: one(
      `SELECT COUNT(*) AS n FROM user WHERE id IN (
         SELECT user_id FROM billing_subscription WHERE status IN ('active', 'trialing', 'past_due')${mode()}
         UNION SELECT user_id FROM billing_payment WHERE product = 'lifetime' AND status = 'succeeded' AND amount_refunded < amount${mode()})`,
    ),
  };
}
