import { describe, expect, it } from 'vitest';
import { resolveAuthSettings } from '@/services/auth/config';
import { openAuthDatabase } from '@/services/auth/database';
import { createMigratedAuth } from '@/services/auth/instance';
import { exportAccountData } from './export';

async function setup() {
  const status = resolveAuthSettings(
    { NODE_ENV: 'production', AUTH_SECRET: 'export-test-secret-'.padEnd(48, 'x') },
    { url: 'http://localhost:3000', basePath: '' },
  );
  if (!status.configured) throw new Error('not configured');
  const db = openAuthDatabase(':memory:');
  const auth = await createMigratedAuth(status.settings, db);
  const add = async (email: string) => {
    await auth.api.signUpEmail({ body: { name: 'Ada', email, password: 'a long enough passphrase' } });
    return (db.prepare('SELECT id FROM user WHERE email = ?').get(email) as { id: string }).id;
  };
  return { db, add };
}

describe('exportAccountData', () => {
  it('holds the person’s own data, no secrets and nobody else’s', async () => {
    const { db, add } = await setup();
    const me = await add('me@example.test');
    const other = await add('other@example.test');
    db.prepare(
      "INSERT INTO session (id, expiresAt, token, createdAt, updatedAt, ipAddress, userAgent, userId) VALUES ('s1', 2, 'SESSION-TOKEN-SECRET', 1, 1, '203.0.113.7', 'UA', ?)",
    ).run(me);
    db.prepare(
      "UPDATE account SET accessToken = 'OAUTH-ACCESS-SECRET', refreshToken = 'OAUTH-REFRESH-SECRET' WHERE userId = ?",
    ).run(me);
    db.prepare('INSERT INTO billing_customer (user_id, stripe_customer_id, created_at) VALUES (?, ?, 1)').run(
      me,
      'cus_me',
    );
    db.prepare('INSERT INTO billing_customer (user_id, stripe_customer_id, created_at) VALUES (?, ?, 1)').run(
      other,
      'cus_other',
    );
    const ticket = (userId: string, subject: string) =>
      Number(
        db
          .prepare(
            `INSERT INTO support_ticket (ref, year, seq, user_id, name, email, subject, category, access_token_hash, created_at, updated_at)
             VALUES (?, 2026, ?, ?, 'n', 'e@example.test', ?, 'other', 'TICKET-HASH-SECRET', 1, 1)`,
          )
          .run(subject, subject === 'mine' ? 1 : 2, userId, subject).lastInsertRowid,
      );
    const mine = ticket(me, 'mine');
    ticket(other, 'theirs');
    const message = db.prepare(
      "INSERT INTO support_message (ticket_id, author_type, body, internal, created_at) VALUES (?, 'staff', ?, ?, 1)",
    );
    message.run(mine, 'visible reply', 0);
    message.run(mine, 'STAFF-NOTE', 1);
    db.prepare(
      "INSERT INTO admin_audit (at, actor_id, actor_email, action, target_type, target_id, result) VALUES (1, 'a', 'admin@example.test', 'user.suspend', 'user', ?, 'ok')",
    ).run(me);
    const usage = db.prepare(
      "INSERT INTO usage_event (at, kind, tool, outcome, duration_ms, user_id) VALUES (1, 'ai', 'translate', 'ok', 5, ?)",
    );
    usage.run(me);
    usage.run(other);

    const data = exportAccountData(db, me);
    const text = JSON.stringify(data);

    expect(data.account).toMatchObject({ id: me, email: 'me@example.test', plan: 'free' });
    expect(data.signInMethods).toMatchObject([{ providerId: 'credential' }]);
    expect(data.sessions).toMatchObject([{ ipAddress: '203.0.113.7' }]);
    expect(text).toContain('cus_me');
    expect(text).toContain('visible reply');
    expect(text).toContain('user.suspend');
    expect((data.usage as { aiAndConversionEvents: unknown[] }).aiAndConversionEvents).toHaveLength(1);

    for (const secret of [
      'SESSION-TOKEN-SECRET',
      'OAUTH-ACCESS-SECRET',
      'OAUTH-REFRESH-SECRET',
      'TICKET-HASH-SECRET',
      'STAFF-NOTE',
      'admin@example.test',
      'cus_other',
      'theirs',
      'other@example.test',
    ])
      expect(text).not.toContain(secret);
    const passwordHash = (
      db.prepare('SELECT password FROM account WHERE userId = ?').get(me) as { password: string }
    ).password;
    expect(text).not.toContain(passwordHash);
  }, 60_000);

  it('answers with no account for an unknown id', async () => {
    const { db } = await setup();
    expect(exportAccountData(db, 'nope').account).toBeNull();
  });
});
