import { describe, expect, it } from 'vitest';
import { purgeUnverifiedAccounts } from './cleanup';
import { resolveAuthSettings } from './config';
import { openAuthDatabase } from './database';
import { createMigratedAuth } from './instance';
import { WindowCounter } from './window-counter';

const PASSWORD = 'a long enough passphrase';
const DAY = 24 * 60 * 60 * 1000;

async function setup() {
  const status = resolveAuthSettings(
    { NODE_ENV: 'production', AUTH_SECRET: 'cleanup-secret-'.padEnd(48, 'x') },
    { url: 'http://localhost:3000', basePath: '' },
  );
  if (!status.configured) throw new Error('not configured');
  const db = openAuthDatabase(':memory:');
  const auth = await createMigratedAuth(status.settings, db);
  /** A sign-up made `ageDays` ago (no mail here, so it is unverified). */
  const signUp = async (email: string, ageDays: number) => {
    await auth.api.signUpEmail({ body: { name: 'Test', email, password: PASSWORD } });
    const id = (db.prepare('SELECT id FROM user WHERE email = ?').get(email) as { id: string }).id;
    db.prepare('UPDATE user SET createdAt = ? WHERE id = ?').run(
      new Date(Date.now() - ageDays * DAY).toISOString(),
      id,
    );
    return id;
  };
  const emails = () =>
    (db.prepare('SELECT email FROM user ORDER BY email').all() as { email: string }[]).map((r) => r.email);
  return { auth, db, signUp, emails };
}

describe('cleaning up sign-ups that were never confirmed', () => {
  it('deletes only old, unverified, unused and unreferenced accounts', async () => {
    const { auth, db, signUp, emails } = await setup();
    await signUp('junk@example.com', 8);
    await signUp('recent@example.com', 2);
    const verified = await signUp('verified@example.com', 30);
    db.prepare('UPDATE user SET emailVerified = 1 WHERE id = ?').run(verified);
    await signUp('signed-in@example.com', 30);
    await auth.api.signInEmail({ body: { email: 'signed-in@example.com', password: PASSWORD } });
    const social = await signUp('social@example.com', 30);
    db.prepare(
      `INSERT INTO account (id, accountId, providerId, userId, createdAt, updatedAt)
       VALUES ('acc-google', 'google-1', 'google', ?, ?, ?)`,
    ).run(social, new Date().toISOString(), new Date().toISOString());
    const admin = await signUp('admin@example.com', 30);
    db.prepare(
      "INSERT INTO admin_member (user_id, role, status, created_at, updated_at) VALUES (?, 'SUPPORT', 'active', 0, 0)",
    ).run(admin);
    const customer = await signUp('customer@example.com', 30);
    db.prepare('INSERT INTO billing_customer (user_id, stripe_customer_id, created_at) VALUES (?, ?, 0)').run(
      customer,
      'cus_test',
    );

    expect(purgeUnverifiedAccounts(db)).toBe(1);
    expect(emails()).toEqual([
      'admin@example.com',
      'customer@example.com',
      'recent@example.com',
      'signed-in@example.com',
      'social@example.com',
      'verified@example.com',
    ]);
    // Its password row went with it; nobody else lost theirs.
    expect((db.prepare('SELECT COUNT(*) AS n FROM account').get() as { n: number }).n).toBe(7);
    expect(purgeUnverifiedAccounts(db)).toBe(0);
  });
});

describe('the auth mail cap when its table is full', () => {
  it('forgets the oldest recipient instead of refusing new ones (the default refuses)', () => {
    const now = 1_000_000;
    const strict = new WindowCounter(60_000, 2);
    const evicting = new WindowCounter(60_000, 2, true);
    for (const counter of [strict, evicting]) {
      counter.hit('a', now);
      counter.hit('b', now + 1);
    }
    expect(strict.hit('c', now + 2)).toBe(false);
    expect(strict.retryAfter('c', 5, now + 2)).toBeGreaterThan(0);

    expect(evicting.retryAfter('c', 5, now + 2)).toBe(0);
    expect(evicting.hit('c', now + 2)).toBe(true);
    expect(evicting.count('a', now + 2)).toBe(0); // the oldest went
    expect(evicting.count('b', now + 2)).toBe(1);
    expect(evicting.count('c', now + 2)).toBe(1);
  });
});
