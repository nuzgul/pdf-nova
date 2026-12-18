import 'server-only';
import type { DatabaseSync } from 'node:sqlite';
import { expirePasses, recomputePlan } from './entitlements';
import { currentLivemode } from './index';
import { type BillingDeps, syncCheckoutSession, syncSubscription } from './sync';

/**
 * Daily check of local billing state against Stripe, for what webhooks can miss (Stripe stops retrying a failed
 * delivery after about 3 days):
 * 1. every completed Checkout Session of the last LOOKBACK_DAYS that we do not know yet is synced (a lost
 *    checkout.session.completed would otherwise leave a paying customer on Free);
 * 2. every subscription we store for the configured mode is re-read from Stripe (renewals, cancellations);
 * 3. every account with billing rows, a grant or a paid plan gets its plan recomputed — this is also what applies
 *    the period-end safety net (entitlements.ts) and catches plans changed by hand in the database.
 * Every change converges on Stripe's own state; nothing here can give a plan Stripe does not report.
 */
const LOOKBACK_DAYS = 35;
const KEEP_RUNS = 60;

export interface ReconcileResult {
  at: number;
  mode: 'live' | 'test';
  checked: number;
  changed: number;
  errors: number;
  detail: string[];
}

const errorName = (error: unknown) => (error instanceof Error ? error.name : 'unknown');

export async function reconcileBilling(deps: BillingDeps, now = Date.now()): Promise<ReconcileResult> {
  const { db, stripe } = deps;
  const live = currentLivemode() === 1;
  const detail: string[] = [];
  let checked = 0;
  let errors = 0;

  // 1. Completed checkouts we never recorded.
  const knownPayments = new Set(
    (db.prepare('SELECT id FROM billing_payment').all() as { id: string }[]).map((r) => r.id),
  );
  const knownSubs = new Set(
    (db.prepare('SELECT id FROM billing_subscription').all() as { id: string }[]).map((r) => r.id),
  );
  const ref = (v: string | { id: string } | null) => (!v ? null : typeof v === 'string' ? v : v.id);
  try {
    for await (const session of stripe.checkout.sessions.list({
      status: 'complete',
      created: { gte: Math.floor(now / 1000) - LOOKBACK_DAYS * 86_400 },
      limit: 100,
    })) {
      const sub = ref(session.subscription);
      const pi = ref(session.payment_intent);
      if (!session.metadata?.product || (sub ? knownSubs.has(sub) : pi ? knownPayments.has(pi) : true))
        continue;
      checked++;
      try {
        const { result } = await syncCheckoutSession(deps, session.id);
        detail.push(`missed checkout ${session.id}: ${result}`);
      } catch (error) {
        errors++;
        detail.push(`checkout ${session.id}: error ${errorName(error)}`);
      }
    }
  } catch (error) {
    errors++;
    detail.push(`listing checkouts: error ${errorName(error)}`);
  }

  // 2. Stored subscriptions of this mode.
  const subs = db.prepare('SELECT id FROM billing_subscription WHERE livemode = ?').all(live ? 1 : 0) as {
    id: string;
  }[];
  for (const { id } of subs) {
    checked++;
    try {
      const result = await syncSubscription(deps, id);
      if (!/plan (\w+) → \1$/.test(result) && !result.startsWith('stored')) detail.push(result);
    } catch (error) {
      errors++;
      detail.push(`subscription ${id}: error ${errorName(error)}`);
    }
  }

  // 3. Plans recomputed from the rows (period-end safety net, hand edits).
  let changed = detail.filter((d) => d.includes(' → ')).length;
  const users = db
    .prepare(
      `SELECT id FROM user WHERE plan != 'free'
       UNION SELECT user_id FROM billing_subscription WHERE user_id IS NOT NULL
       UNION SELECT user_id FROM billing_payment WHERE user_id IS NOT NULL
       UNION SELECT user_id FROM entitlement_grant`,
    )
    .all() as { id: string }[];
  for (const { id } of users) {
    const plan = recomputePlan(db, id, now);
    if (plan && plan.before !== plan.after) {
      changed++;
      detail.push(`account ${id}: plan ${plan.before} → ${plan.after}`);
    }
  }

  const result: ReconcileResult = { at: now, mode: live ? 'live' : 'test', checked, changed, errors, detail };
  recordRun(db, result);
  return result;
}

function recordRun(db: DatabaseSync, r: ReconcileResult): void {
  db.prepare(
    `INSERT OR REPLACE INTO billing_reconcile (at, mode, checked, changed, errors, detail) VALUES (?, ?, ?, ?, ?, ?)`,
  ).run(r.at, r.mode, r.checked, r.changed, r.errors, r.detail.join('\n').slice(0, 4000));
  db.prepare(
    `DELETE FROM billing_reconcile WHERE at NOT IN (SELECT at FROM billing_reconcile ORDER BY at DESC LIMIT ${KEEP_RUNS})`,
  ).run();
}

/** Re-reads one account's subscriptions from Stripe and recomputes its plan (admin "Resync from Stripe"). */
export async function resyncUser(deps: BillingDeps, userId: string): Promise<string[]> {
  const { db, stripe } = deps;
  const out: string[] = [];
  const customer = db
    .prepare('SELECT stripe_customer_id AS id FROM billing_customer WHERE user_id = ?')
    .get(userId) as { id: string } | undefined;
  const ids = new Set(
    (db.prepare('SELECT id FROM billing_subscription WHERE user_id = ?').all(userId) as { id: string }[]).map(
      (r) => r.id,
    ),
  );
  if (customer)
    for await (const sub of stripe.subscriptions.list({ customer: customer.id, status: 'all', limit: 100 }))
      ids.add(sub.id);
  for (const id of ids) out.push(await syncSubscription(deps, id));
  const plan = recomputePlan(db, userId);
  out.push(`plan ${plan?.before} → ${plan?.after}`);
  return out;
}

export function lastReconcile(db: DatabaseSync): ReconcileResult | null {
  const row = db.prepare('SELECT * FROM billing_reconcile ORDER BY at DESC LIMIT 1').get() as
    (Omit<ReconcileResult, 'detail'> & { detail: string }) | undefined;
  return row ? { ...row, detail: row.detail ? row.detail.split('\n') : [] } : null;
}

const RUN_HOUR_UTC = 3;
const globalState = globalThis as typeof globalThis & { __pdfNovaReconcileTimer?: NodeJS.Timeout };

/**
 * Runs reconcileBilling once a day (first hourly tick after 03:00 UTC without a run that day). Started with the
 * accounts database (instance.ts). Errors are logged by type only and never reach a request.
 * ponytail: in-process timer, one app instance; move to a system timer if the app ever runs several instances.
 */
export function scheduleBillingReconcile(db: DatabaseSync, deps: () => BillingDeps | null): void {
  if (globalState.__pdfNovaReconcileTimer) return;
  const tick = () => {
    const now = Date.now();
    try {
      expirePasses(db, now);
    } catch (error) {
      console.error(`[billing] pass expiry failed: ${errorName(error)}`);
    }
    const d = new Date(now);
    if (d.getUTCHours() < RUN_HOUR_UTC) return;
    const dayStart = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
    const last = lastReconcile(db);
    if (last && last.at >= dayStart) return;
    const billing = deps();
    if (!billing) return;
    reconcileBilling(billing, now).catch((error) =>
      console.error(`[billing] reconcile failed: ${errorName(error)}`),
    );
  };
  globalState.__pdfNovaReconcileTimer = setInterval(tick, 3_600_000);
  globalState.__pdfNovaReconcileTimer.unref();
  setTimeout(tick, 60_000).unref();
}
