import 'server-only';
import type { DatabaseSync } from 'node:sqlite';
import { parsePlanId, PLAN_ORDER, type PlanId } from '@/lib/entitlements/plans';
import { isProductKey, PRODUCTS } from './catalog';
import { currentLivemode } from './index';

/**
 * The account's effective plan, from verified state only:
 * - a subscription that Stripe reports as active, trialing or past_due (Stripe is still retrying the card:
 *   the grace period is Stripe's own retry schedule; when it gives up the subscription becomes unpaid or
 *   canceled and access ends);
 * - a paid Lifetime purchase that is not fully refunded and not under a lost/open dispute;
 * - a complimentary grant by a Super Admin.
 * The highest wins. Written to `user.plan`, which every entitlement check reads on the server.
 * Only rows of the configured Stripe mode count (test purchases never grant access once live keys are set),
 * and a subscription whose stored period ended more than PERIOD_GRACE_MS ago no longer counts: a safety net for
 * missed webhooks, applied by the daily reconcile (reconcile.ts), which also re-reads every subscription.
 */
export const ENTITLED_SUBSCRIPTION_STATUSES = ['active', 'trialing', 'past_due'] as const;

const PERIOD_GRACE_MS = 3 * 86_400_000;

const rank = (plan: PlanId) => PLAN_ORDER.indexOf(plan);
const best = (plans: PlanId[]) => plans.reduce<PlanId>((a, b) => (rank(b) > rank(a) ? b : a), 'free');

export interface PlanSources {
  plan: PlanId;
  subscription: PlanId | null;
  lifetime: boolean;
  grant: PlanId | null;
}

export function planSources(db: DatabaseSync, userId: string, now = Date.now()): PlanSources {
  const livemode = currentLivemode();
  const mode = livemode === null ? '' : ` AND livemode = ${livemode}`;
  const subs = db
    .prepare(
      `SELECT product FROM billing_subscription WHERE user_id = ? AND status IN (${ENTITLED_SUBSCRIPTION_STATUSES.map(() => '?').join(',')})
       AND (current_period_end IS NULL OR current_period_end > ?)${mode}`,
    )
    .all(userId, ...ENTITLED_SUBSCRIPTION_STATUSES, now - PERIOD_GRACE_MS) as { product: string }[];
  const subscription = subs.length
    ? best(subs.map((s) => (isProductKey(s.product) ? PRODUCTS[s.product].plan : 'free')))
    : null;
  const lifetime = Boolean(
    db
      .prepare(
        `SELECT 1 FROM billing_payment WHERE user_id = ? AND product = 'lifetime' AND status = 'succeeded'
         AND amount_refunded < amount AND disputed = 0${mode} LIMIT 1`,
      )
      .get(userId),
  );
  const grantRow = db.prepare('SELECT plan FROM entitlement_grant WHERE user_id = ?').get(userId) as
    { plan: string } | undefined;
  const grant = grantRow ? parsePlanId(grantRow.plan) : null;
  return {
    plan: best([subscription ?? 'free', lifetime ? 'pro' : 'free', grant ?? 'free']),
    subscription,
    lifetime,
    grant,
  };
}

/** Recomputes and stores the effective plan. Returns { before, after }. */
export function recomputePlan(
  db: DatabaseSync,
  userId: string,
  now = Date.now(),
): { before: PlanId; after: PlanId } | null {
  const row = db.prepare('SELECT plan FROM user WHERE id = ?').get(userId) as { plan: unknown } | undefined;
  if (!row) return null;
  const before = parsePlanId(row.plan);
  const after = planSources(db, userId, now).plan;
  if (after !== before)
    db.prepare('UPDATE user SET plan = ?, updatedAt = ? WHERE id = ?').run(
      after,
      new Date().toISOString(),
      userId,
    );
  return { before, after };
}

/** Sets (or removes, with 'free') a complimentary plan, then recomputes. Super Admin only (route checks). */
export function setGrant(
  db: DatabaseSync,
  userId: string,
  plan: PlanId,
  by: string,
  reason: string,
): { before: PlanId; after: PlanId } | null {
  if (plan === 'free') db.prepare('DELETE FROM entitlement_grant WHERE user_id = ?').run(userId);
  else
    db.prepare(
      `INSERT INTO entitlement_grant (user_id, plan, granted_by, reason, created_at) VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET plan = excluded.plan, granted_by = excluded.granted_by,
       reason = excluded.reason, created_at = excluded.created_at`,
    ).run(userId, plan, by, reason.slice(0, 300), Date.now());
  return recomputePlan(db, userId);
}
