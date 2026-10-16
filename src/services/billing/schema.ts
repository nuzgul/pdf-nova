import 'server-only';
import type { DatabaseSync } from 'node:sqlite';

/**
 * Billing tables (same SQLite file as accounts; applied at every start after the admin schema). Stripe is the
 * authority: these rows are written ONLY from verified webhook events or from objects fetched from the Stripe
 * API on the server, never from anything the browser sends. Card data never reaches PDF NOVA (Stripe Checkout).
 *
 * - billing_customer: account ↔ Stripe customer (one each, both unique).
 * - billing_subscription: current state of each Stripe subscription (re-fetched from Stripe on every event, so
 *   out-of-order deliveries cannot roll it back).
 * - billing_payment: one row per PaymentIntent (subscription invoices and one-time purchases), with Stripe's
 *   fee/net and refunds.
 * - billing_event: processed webhook event ids (idempotency).
 * - entitlement_grant: complimentary plans given by a Super Admin (separate from paid state).
 * The account's effective plan (`user.plan`, read by EntitlementService) is recomputed from these
 * (entitlements.ts).
 */
export function ensureBillingSchema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS billing_customer (
      user_id TEXT PRIMARY KEY REFERENCES user(id) ON DELETE CASCADE,
      stripe_customer_id TEXT NOT NULL UNIQUE,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS billing_subscription (
      id TEXT PRIMARY KEY,
      user_id TEXT REFERENCES user(id) ON DELETE SET NULL,
      stripe_customer_id TEXT NOT NULL,
      product TEXT NOT NULL,
      price_id TEXT NOT NULL,
      status TEXT NOT NULL,
      amount INTEGER NOT NULL,
      currency TEXT NOT NULL,
      current_period_end INTEGER,
      cancel_at_period_end INTEGER NOT NULL DEFAULT 0,
      canceled_at INTEGER,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS billing_subscription_user ON billing_subscription(user_id);
    CREATE TABLE IF NOT EXISTS billing_payment (
      id TEXT PRIMARY KEY,
      user_id TEXT REFERENCES user(id) ON DELETE SET NULL,
      stripe_customer_id TEXT,
      product TEXT NOT NULL,
      kind TEXT NOT NULL,
      subscription_id TEXT,
      invoice_id TEXT,
      charge_id TEXT,
      amount INTEGER NOT NULL,
      currency TEXT NOT NULL,
      status TEXT NOT NULL,
      amount_refunded INTEGER NOT NULL DEFAULT 0,
      fee INTEGER,
      net INTEGER,
      disputed INTEGER NOT NULL DEFAULT 0,
      receipt_url TEXT,
      invoice_url TEXT,
      livemode INTEGER NOT NULL,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS billing_payment_user ON billing_payment(user_id);
    CREATE INDEX IF NOT EXISTS billing_payment_created ON billing_payment(created_at);
    CREATE TABLE IF NOT EXISTS billing_event (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      created INTEGER NOT NULL,
      processed_at INTEGER NOT NULL,
      result TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS entitlement_grant (
      user_id TEXT PRIMARY KEY REFERENCES user(id) ON DELETE CASCADE,
      plan TEXT NOT NULL,
      granted_by TEXT,
      reason TEXT,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS billing_migration (name TEXT PRIMARY KEY, at INTEGER NOT NULL);
  `);
  // Once: plans set by hand before billing existed become complimentary grants, so recomputing from billing
  // state never takes them away.
  const done = db.prepare("SELECT 1 FROM billing_migration WHERE name = 'seed-grants'").get();
  if (!done) {
    db.exec('BEGIN IMMEDIATE');
    try {
      db.prepare(
        `INSERT OR IGNORE INTO entitlement_grant (user_id, plan, granted_by, reason, created_at)
         SELECT id, plan, NULL, 'Plan set before billing existed', ? FROM user WHERE plan IN ('pro', 'enterprise')`,
      ).run(Date.now());
      db.prepare("INSERT INTO billing_migration (name, at) VALUES ('seed-grants', ?)").run(Date.now());
      db.exec('COMMIT');
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  }
}
