import { describe, expect, it } from 'vitest';
import { ApiError } from '@/services/api/errors';
import { ensureAdminSchema } from '../admin/schema';
import { deleteAccountWithChecks } from './account-security';
import { resolveAuthSettings } from './config';
import { openAuthDatabase } from './database';
import { createMigratedAuth } from './instance';

const PASSWORD = 'a long enough passphrase';

async function setup() {
  const status = resolveAuthSettings(
    {
      NODE_ENV: 'production',
      AUTH_SECRET: 'delete-test-secret-'.padEnd(48, 'x'),
      RATE_LIMIT_AUTH_PER_MINUTE: '0',
    },
    { url: 'http://localhost:3000', basePath: '' },
  );
  if (!status.configured) throw new Error('not configured');
  const db = openAuthDatabase(':memory:');
  const auth = await createMigratedAuth(status.settings, db);
  ensureAdminSchema(db);
  const email = 'subscriber@example.com';
  await auth.api.signUpEmail({ body: { name: 'Sub', email, password: PASSWORD } });
  const id = (db.prepare('SELECT id FROM user WHERE email = ?').get(email) as { id: string }).id;
  const signIn = await auth.api.signInEmail({ body: { email, password: PASSWORD }, returnHeaders: true });
  const cookie = signIn.headers
    .getSetCookie()
    .map((c) => c.split(';')[0])
    .join('; ');
  const headers = new Headers({ cookie, origin: 'http://localhost:3000' });
  const remove = () =>
    deleteAccountWithChecks(
      auth,
      headers,
      { user: { id, twoFactorEnabled: false } } as never,
      { password: PASSWORD, code: undefined },
      db,
    );
  const exists = () => !!db.prepare('SELECT 1 FROM user WHERE id = ?').get(id);
  const subscribe = (cancelAtPeriodEnd: 0 | 1) => {
    db.prepare('INSERT INTO billing_customer (user_id, stripe_customer_id, created_at) VALUES (?, ?, 0)').run(
      id,
      'cus_1',
    );
    db.prepare(
      `INSERT INTO billing_subscription (id, user_id, stripe_customer_id, product, price_id, status, amount, currency,
         current_period_end, cancel_at_period_end, created_at, updated_at, livemode)
       VALUES ('sub_1', ?, 'cus_1', 'pro-monthly', 'price_1', 'active', 299, 'usd', ?, ?, 0, 0, 0)`,
    ).run(id, Date.now() + 20 * 86_400_000, cancelAtPeriodEnd);
  };
  return { db, id, remove, exists, subscribe };
}

describe('self-service account deletion', () => {
  it('refuses while a Stripe subscription still renews (it would keep charging a deleted account)', async () => {
    const { remove, exists, subscribe } = await setup();
    subscribe(0);
    const refused = await remove().catch((e: unknown) => e);
    expect(refused).toBeInstanceOf(ApiError);
    expect((refused as ApiError).message).toMatch(/subscription still renews/);
    expect(exists()).toBe(true);
  });

  it('deletes once the subscription is set to end', async () => {
    const { remove, exists, subscribe } = await setup();
    subscribe(1);
    await remove();
    expect(exists()).toBe(false);
  });

  it('refuses for an admin team member, even a disabled one', async () => {
    const { db, id, remove, exists } = await setup();
    db.prepare(
      `INSERT INTO admin_member (user_id, role, status, created_at, created_by, updated_at)
       VALUES (?, 'SUPER_ADMIN', 'disabled', 0, NULL, 0)`,
    ).run(id);
    const refused = await remove().catch((e: unknown) => e);
    expect((refused as ApiError).message).toMatch(/admin team/);
    expect(exists()).toBe(true);
  });

  it('deletes a plain account', async () => {
    const { remove, exists } = await setup();
    await remove();
    expect(exists()).toBe(false);
  });
});
