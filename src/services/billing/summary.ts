import 'server-only';
import type { DatabaseSync } from 'node:sqlite';
import type { PlanId } from '@/lib/entitlements/plans';
import { isProductKey, type ProductKey } from './catalog';
import { ENTITLED_SUBSCRIPTION_STATUSES, planSources } from './entitlements';
import { currentLivemode } from './index';

/**
 * What the account page shows about one account's billing — only rows written from verified Stripe state.
 * No card data exists here (Stripe keeps it).
 */
export interface BillingSummary {
  plan: PlanId;
  /** Where the plan comes from. */
  source: 'subscription' | 'lifetime' | 'pass' | 'grant' | 'free';
  subscription: {
    product: ProductKey;
    status: string;
    amount: number;
    currency: string;
    currentPeriodEnd: number | null;
    cancelAtPeriodEnd: boolean;
  } | null;
  lifetime: boolean;
  /** When the running 7-day pass ends (ms), or null. */
  passUntil: number | null;
  hasBillingAccount: boolean;
  payments: {
    id: string;
    product: ProductKey;
    amount: number;
    currency: string;
    status: string;
    amountRefunded: number;
    createdAt: number;
    receiptUrl: string | null;
    invoiceUrl: string | null;
  }[];
}

export function billingSummary(db: DatabaseSync, userId: string): BillingSummary {
  const sources = planSources(db, userId);
  // Rows of the configured Stripe mode only (a test purchase is not shown once live keys are set).
  const livemode = currentLivemode();
  const mode = livemode === null ? '' : ` AND livemode = ${livemode}`;
  const sub = db
    .prepare(
      `SELECT product, status, amount, currency, current_period_end, cancel_at_period_end FROM billing_subscription
       WHERE user_id = ?${mode} ORDER BY (status IN (${ENTITLED_SUBSCRIPTION_STATUSES.map(() => '?').join(',')})) DESC, updated_at DESC LIMIT 1`,
    )
    .get(userId, ...ENTITLED_SUBSCRIPTION_STATUSES) as Record<string, unknown> | undefined;
  const payments = (
    db
      .prepare(
        `SELECT id, product, amount, currency, status, amount_refunded, created_at, receipt_url, invoice_url
         FROM billing_payment WHERE user_id = ?${mode} ORDER BY created_at DESC LIMIT 24`,
      )
      .all(userId) as Record<string, unknown>[]
  )
    .filter((p) => isProductKey(p.product))
    .map((p) => ({
      id: String(p.id),
      product: p.product as ProductKey,
      amount: Number(p.amount),
      currency: String(p.currency),
      status: String(p.status),
      amountRefunded: Number(p.amount_refunded),
      createdAt: Number(p.created_at),
      receiptUrl: (p.receipt_url as string | null) ?? null,
      invoiceUrl: (p.invoice_url as string | null) ?? null,
    }));
  const source =
    sources.plan === 'free'
      ? 'free'
      : sources.subscription === sources.plan
        ? 'subscription'
        : sources.lifetime && sources.plan === 'pro'
          ? 'lifetime'
          : sources.passUntil && sources.plan === 'pro' && !sources.grant
            ? 'pass'
            : 'grant';
  return {
    plan: sources.plan,
    source,
    subscription:
      sub && isProductKey(sub.product)
        ? {
            product: sub.product,
            status: String(sub.status),
            amount: Number(sub.amount),
            currency: String(sub.currency),
            currentPeriodEnd: (sub.current_period_end as number | null) ?? null,
            cancelAtPeriodEnd: sub.cancel_at_period_end === 1,
          }
        : null,
    lifetime: sources.lifetime,
    passUntil: sources.passUntil,
    hasBillingAccount: Boolean(db.prepare('SELECT 1 FROM billing_customer WHERE user_id = ?').get(userId)),
    payments,
  };
}
