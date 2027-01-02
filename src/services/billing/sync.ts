import 'server-only';
import type { DatabaseSync } from 'node:sqlite';
import type Stripe from 'stripe';
import { isProductKey, PRODUCTS, productForPrice, type Product, type ProductKey } from './catalog';
import { ENTITLED_SUBSCRIPTION_STATUSES, recomputePlan } from './entitlements';

/**
 * Turns Stripe state into billing rows and the account's plan. Every function re-reads the object from the
 * Stripe API (never trusts an event payload or a redirect), so retries, duplicates and out-of-order deliveries
 * all converge on Stripe's current state. Called by the verified webhook and by the post-checkout reconcile.
 */
export interface BillingDeps {
  db: DatabaseSync;
  stripe: Stripe;
  prices: Partial<Record<Product['priceEnv'], string>>;
  /** Receives customer-facing changes (emails are sent by the caller). */
  notify?: (notice: BillingNotice) => void;
}

export type BillingNotice =
  | {
      type: 'subscription-started' | 'subscription-canceling' | 'subscription-ended';
      userId: string;
      product: ProductKey;
    }
  | { type: 'lifetime-paid'; userId: string; amount: number; currency: string; receiptUrl: string | null }
  | { type: 'payment-failed'; userId: string; product: ProductKey; amount: number; currency: string }
  | { type: 'refunded'; userId: string; product: ProductKey; amount: number; currency: string };

const id = (value: string | { id: string } | null | undefined) =>
  !value ? null : typeof value === 'string' ? value : value.id;
const now = () => Date.now();

function userExists(db: DatabaseSync, userId: string | null | undefined): userId is string {
  return Boolean(userId && db.prepare('SELECT 1 FROM user WHERE id = ?').get(userId));
}

function userForCustomer(db: DatabaseSync, customerId: string): string | null {
  const row = db
    .prepare('SELECT user_id FROM billing_customer WHERE stripe_customer_id = ?')
    .get(customerId) as { user_id: string } | undefined;
  return row?.user_id ?? null;
}

export function customerForUser(db: DatabaseSync, userId: string): string | null {
  const row = db.prepare('SELECT stripe_customer_id FROM billing_customer WHERE user_id = ?').get(userId) as
    { stripe_customer_id: string } | undefined;
  return row?.stripe_customer_id ?? null;
}

/**
 * The account's Stripe customer if it still exists for the configured key. A link made with the test key (before
 * going live) or to a customer deleted in the Stripe dashboard is dropped, so checkout creates a new customer
 * instead of failing with "No such customer" (2026-11-02).
 */
export async function usableCustomerForUser(
  db: DatabaseSync,
  stripe: Stripe,
  userId: string,
): Promise<string | null> {
  const customer = customerForUser(db, userId);
  if (!customer) return null;
  try {
    if (!(await stripe.customers.retrieve(customer)).deleted) return customer;
  } catch (error) {
    if ((error as { code?: unknown }).code !== 'resource_missing') throw error;
  }
  db.prepare('DELETE FROM billing_customer WHERE user_id = ? AND stripe_customer_id = ?').run(
    userId,
    customer,
  );
  return null;
}

/** Links an account to its Stripe customer (first link wins; a customer never moves to another account). */
export function linkCustomer(db: DatabaseSync, userId: string, customerId: string): void {
  db.prepare(
    'INSERT OR IGNORE INTO billing_customer (user_id, stripe_customer_id, created_at) VALUES (?, ?, ?)',
  ).run(userId, customerId, now());
}

/** The account a Stripe object belongs to: the server-made customer link first, then our own metadata. */
function resolveUser(
  db: DatabaseSync,
  customerId: string | null,
  metadataUserId?: string | null,
): string | null {
  const linked = customerId ? userForCustomer(db, customerId) : null;
  if (linked) return linked;
  if (userExists(db, metadataUserId)) {
    if (customerId) linkCustomer(db, metadataUserId, customerId);
    return metadataUserId;
  }
  return null;
}

export async function syncSubscription(deps: BillingDeps, subscriptionId: string): Promise<string> {
  const { db, stripe } = deps;
  const sub = await stripe.subscriptions.retrieve(subscriptionId);
  const customerId = id(sub.customer)!;
  const userId = resolveUser(db, customerId, sub.metadata?.userId);
  const item = sub.items.data[0];
  const product = productForPrice(item?.price.id, deps.prices);
  if (!product) return `ignored: subscription ${sub.id} has no PDF NOVA price`;
  const before = db
    .prepare('SELECT status, cancel_at_period_end FROM billing_subscription WHERE id = ?')
    .get(sub.id) as { status: string; cancel_at_period_end: number } | undefined;
  db.prepare(
    `INSERT INTO billing_subscription (id, user_id, stripe_customer_id, product, price_id, status, amount, currency,
       current_period_end, cancel_at_period_end, canceled_at, created_at, updated_at, livemode)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET user_id = excluded.user_id, product = excluded.product, price_id = excluded.price_id,
       status = excluded.status, amount = excluded.amount, currency = excluded.currency,
       current_period_end = excluded.current_period_end, cancel_at_period_end = excluded.cancel_at_period_end,
       canceled_at = excluded.canceled_at, updated_at = excluded.updated_at, livemode = excluded.livemode`,
  ).run(
    sub.id,
    userId,
    customerId,
    product.key,
    item.price.id,
    sub.status,
    item.price.unit_amount ?? product.amount,
    item.price.currency,
    item.current_period_end ? item.current_period_end * 1000 : null,
    sub.cancel_at_period_end || sub.cancel_at ? 1 : 0,
    sub.canceled_at ? sub.canceled_at * 1000 : null,
    sub.created * 1000,
    now(),
    sub.livemode ? 1 : 0,
  );
  if (!userId) return `stored: subscription ${sub.id} (no account linked)`;
  const entitled = (s?: string) => (ENTITLED_SUBSCRIPTION_STATUSES as readonly string[]).includes(s ?? '');
  const canceling = Boolean(sub.cancel_at_period_end || sub.cancel_at);
  if (entitled(sub.status) && !entitled(before?.status))
    deps.notify?.({ type: 'subscription-started', userId, product: product.key });
  else if (entitled(sub.status) && canceling && !before?.cancel_at_period_end)
    deps.notify?.({ type: 'subscription-canceling', userId, product: product.key });
  else if (!entitled(sub.status) && entitled(before?.status))
    deps.notify?.({ type: 'subscription-ended', userId, product: product.key });
  const plan = recomputePlan(db, userId);
  return `subscription ${sub.id} ${sub.status}; plan ${plan?.before} → ${plan?.after}`;
}

export async function syncPaymentIntent(
  deps: BillingDeps,
  paymentIntentId: string,
  context: {
    product?: ProductKey;
    kind?: 'subscription' | 'one_time';
    subscriptionId?: string | null;
    invoiceId?: string | null;
    invoiceUrl?: string | null;
    userId?: string | null;
  } = {},
): Promise<string> {
  const { db, stripe } = deps;
  const pi = await stripe.paymentIntents.retrieve(paymentIntentId, {
    expand: ['latest_charge.balance_transaction'],
  });
  const existing = db.prepare('SELECT * FROM billing_payment WHERE id = ?').get(pi.id) as
    Record<string, unknown> | undefined;
  const productKey = context.product ?? (existing?.product as string | undefined) ?? pi.metadata?.product;
  if (!isProductKey(productKey)) return `ignored: payment ${pi.id} is not a PDF NOVA product`;
  const customerId = id(pi.customer);
  const userId = resolveUser(
    db,
    customerId,
    context.userId ?? (existing?.user_id as string | null) ?? pi.metadata?.userId,
  );
  const charge = (typeof pi.latest_charge === 'object' ? pi.latest_charge : null) as Stripe.Charge | null;
  const bt = (
    charge && typeof charge.balance_transaction === 'object' ? charge.balance_transaction : null
  ) as Stripe.BalanceTransaction | null;
  const amount = pi.amount_received || pi.amount;
  const refunded = charge?.amount_refunded ?? 0;
  db.prepare(
    `INSERT INTO billing_payment (id, user_id, stripe_customer_id, product, kind, subscription_id, invoice_id, charge_id,
       amount, currency, status, amount_refunded, fee, net, receipt_url, invoice_url, livemode, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET user_id = COALESCE(excluded.user_id, user_id), charge_id = excluded.charge_id,
       subscription_id = COALESCE(excluded.subscription_id, subscription_id),
       invoice_id = COALESCE(excluded.invoice_id, invoice_id), invoice_url = COALESCE(excluded.invoice_url, invoice_url),
       amount = excluded.amount, status = excluded.status, amount_refunded = excluded.amount_refunded,
       fee = COALESCE(excluded.fee, fee), net = COALESCE(excluded.net, net),
       receipt_url = COALESCE(excluded.receipt_url, receipt_url), updated_at = excluded.updated_at`,
  ).run(
    pi.id,
    userId,
    customerId,
    productKey,
    context.kind ??
      (existing?.kind as string | undefined) ??
      (PRODUCTS[productKey].mode === 'payment' ? 'one_time' : 'subscription'),
    context.subscriptionId ?? null,
    context.invoiceId ?? null,
    charge?.id ?? null,
    amount,
    pi.currency,
    pi.status,
    refunded,
    bt?.fee ?? null,
    bt?.net ?? null,
    charge?.receipt_url ?? null,
    context.invoiceUrl ?? null,
    pi.livemode ? 1 : 0,
    pi.created * 1000,
    now(),
  );
  if (!userId) return `stored: payment ${pi.id} (no account linked)`;
  if (pi.status === 'succeeded' && existing?.status !== 'succeeded' && productKey === 'lifetime')
    deps.notify?.({
      type: 'lifetime-paid',
      userId,
      amount,
      currency: pi.currency,
      receiptUrl: charge?.receipt_url ?? null,
    });
  if (refunded > Number(existing?.amount_refunded ?? 0))
    deps.notify?.({ type: 'refunded', userId, product: productKey, amount: refunded, currency: pi.currency });
  const plan = recomputePlan(db, userId);
  return `payment ${pi.id} ${pi.status}${refunded ? ` (refunded ${refunded})` : ''}; plan ${plan?.before} → ${plan?.after}`;
}

async function syncInvoice(deps: BillingDeps, invoiceId: string, failed = false): Promise<string> {
  const { db, stripe } = deps;
  const invoice = await stripe.invoices.retrieve(invoiceId, { expand: ['payments'] });
  const subscriptionId = id(invoice.parent?.subscription_details?.subscription ?? null);
  const results: string[] = [];
  if (subscriptionId) results.push(await syncSubscription(deps, subscriptionId));
  const sub = subscriptionId
    ? (db.prepare('SELECT user_id, product FROM billing_subscription WHERE id = ?').get(subscriptionId) as
        { user_id: string | null; product: ProductKey } | undefined)
    : undefined;
  if (!sub) return results.join('; ') || `ignored: invoice ${invoice.id} has no PDF NOVA subscription`;
  const paymentIntentId = id(
    invoice.payments?.data.find((p) => p.payment.type === 'payment_intent')?.payment.payment_intent ?? null,
  );
  if (paymentIntentId)
    results.push(
      await syncPaymentIntent(deps, paymentIntentId, {
        product: sub.product,
        kind: 'subscription',
        subscriptionId,
        invoiceId: invoice.id,
        invoiceUrl: invoice.hosted_invoice_url ?? null,
        userId: sub.user_id,
      }),
    );
  if (failed && sub.user_id)
    deps.notify?.({
      type: 'payment-failed',
      userId: sub.user_id,
      product: sub.product,
      amount: invoice.amount_due,
      currency: invoice.currency,
    });
  return results.join('; ');
}

/**
 * A finished Checkout Session (from the webhook, or from the success page with `expectUserId`): links the
 * customer to the account that created the session on our server, then syncs its subscription or payment.
 */
export async function syncCheckoutSession(
  deps: BillingDeps,
  sessionId: string,
  expectUserId?: string,
): Promise<{ result: string; paid: boolean }> {
  const { db, stripe } = deps;
  const session = await stripe.checkout.sessions.retrieve(sessionId);
  const userId = session.client_reference_id;
  if (expectUserId && userId !== expectUserId) throw new Error('checkout session belongs to another account');
  const customerId = id(session.customer);
  if (!userExists(db, userId))
    return { result: `ignored: session ${session.id} has no known account`, paid: false };
  if (customerId) linkCustomer(db, userId, customerId);
  const product = session.metadata?.product;
  if (!isProductKey(product))
    return { result: `ignored: session ${session.id} has no PDF NOVA product`, paid: false };
  const subscriptionId = id(session.subscription);
  const paymentIntentId = id(session.payment_intent);
  const results: string[] = [];
  if (session.mode === 'subscription' && subscriptionId) {
    results.push(await syncSubscription(deps, subscriptionId));
    const invoiceId = id(session.invoice);
    if (invoiceId) results.push(await syncInvoice(deps, invoiceId));
  } else if (session.mode === 'payment' && paymentIntentId)
    results.push(await syncPaymentIntent(deps, paymentIntentId, { product, kind: 'one_time', userId }));
  return {
    result: results.join('; ') || `session ${session.id} ${session.status}`,
    paid: session.payment_status === 'paid',
  };
}

/** Marks a payment's dispute state from a dispute event (a lost dispute ends Lifetime access). */
function syncDispute(db: DatabaseSync, dispute: Stripe.Dispute): string {
  const chargeId = id(dispute.charge);
  const open = !['won', 'warning_closed'].includes(dispute.status);
  const row = db.prepare('SELECT user_id FROM billing_payment WHERE charge_id = ?').get(chargeId) as
    { user_id: string | null } | undefined;
  if (!row) return `ignored: dispute on unknown charge`;
  db.prepare('UPDATE billing_payment SET disputed = ?, updated_at = ? WHERE charge_id = ?').run(
    open ? 1 : 0,
    now(),
    chargeId,
  );
  if (row.user_id) recomputePlan(db, row.user_id);
  return `dispute ${dispute.status}`;
}

/** Processes one VERIFIED webhook event (signature already checked by the route). */
export async function handleEvent(deps: BillingDeps, event: Stripe.Event): Promise<string> {
  const object = event.data.object as unknown as { id: string };
  switch (event.type) {
    case 'checkout.session.completed':
    case 'checkout.session.async_payment_succeeded':
    case 'checkout.session.async_payment_failed':
      return (await syncCheckoutSession(deps, object.id)).result;
    case 'customer.subscription.created':
    case 'customer.subscription.updated':
    case 'customer.subscription.deleted':
    case 'customer.subscription.paused':
    case 'customer.subscription.resumed':
      return syncSubscription(deps, object.id);
    case 'invoice.paid':
    case 'invoice.payment_succeeded':
      return syncInvoice(deps, object.id);
    case 'invoice.payment_failed':
    // A renewal that needs the card holder's authentication (3-D Secure): same notice as a failure.
    case 'invoice.payment_action_required':
      return syncInvoice(deps, object.id, true);
    case 'charge.refunded':
    case 'charge.succeeded':
    case 'charge.failed': {
      const pi = id((object as unknown as Stripe.Charge).payment_intent);
      return pi ? syncPaymentIntent(deps, pi) : 'ignored: charge without payment intent';
    }
    case 'refund.created':
    case 'refund.updated': {
      const pi = id((object as unknown as Stripe.Refund).payment_intent);
      return pi ? syncPaymentIntent(deps, pi) : 'ignored: refund without payment intent';
    }
    case 'charge.dispute.created':
    case 'charge.dispute.updated':
    case 'charge.dispute.closed':
      return syncDispute(deps.db, object as unknown as Stripe.Dispute);
    default:
      return `ignored: ${event.type}`;
  }
}

/** Idempotency: true when this event id was already processed successfully. */
export function alreadyProcessed(db: DatabaseSync, eventId: string): boolean {
  return Boolean(
    db.prepare("SELECT 1 FROM billing_event WHERE id = ? AND result NOT LIKE 'error%'").get(eventId),
  );
}

/** A delivery stuck in 'processing' this long (crashed mid-way) may be claimed again. */
const CLAIM_STALE_MS = 5 * 60_000;

/**
 * Atomically claims an event for processing: true for exactly one of several simultaneous deliveries of the same
 * id (Stripe may send one twice), false when it is done or another delivery is working on it. Failed events
 * (result 'error…') and stale claims can be claimed again, so Stripe's retries still get through.
 */
export function claimEvent(db: DatabaseSync, event: Stripe.Event): boolean {
  const at = now();
  const { changes } = db
    .prepare(
      `INSERT INTO billing_event (id, type, created, processed_at, result) VALUES (?, ?, ?, ?, 'processing')
       ON CONFLICT(id) DO UPDATE SET processed_at = excluded.processed_at, result = 'processing'
       WHERE billing_event.result LIKE 'error%'
          OR (billing_event.result = 'processing' AND billing_event.processed_at < ?)`,
    )
    .run(event.id, event.type, event.created * 1000, at, at - CLAIM_STALE_MS);
  return Number(changes) > 0;
}

export function recordEvent(db: DatabaseSync, event: Stripe.Event, result: string): void {
  db.prepare(
    `INSERT INTO billing_event (id, type, created, processed_at, result) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET processed_at = excluded.processed_at, result = excluded.result`,
  ).run(event.id, event.type, event.created * 1000, now(), result.slice(0, 500));
}
