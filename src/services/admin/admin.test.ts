import { describe, expect, it } from 'vitest';
import { resolveAuthSettings } from '@/services/auth/config';
import { openAuthDatabase } from '@/services/auth/database';
import { createMigratedAuth } from '@/services/auth/instance';
import { listAudit, writeAudit } from './audit';
import { allowanceUsedUp, blockedReason, underAiCap } from './enforce';
import { aiTokensInMonth, monthBounds } from './usage';
import { PLANS } from '@/lib/entitlements/plans';
import { estimateCost, fillDays, usageMetrics, userMetrics } from './metrics';
import { DEFAULT_SETTINGS, readSettings, validateSetting, writeSetting } from './settings';
import { changeMember, grantRole, listMembers, TeamError } from './team';
import { blockEmail, isEmailBlocked, listBlockedEmails, unblockEmail } from './blocklist';
import {
  deleteUser,
  getUser,
  hasRunningSubscription,
  markEmailVerified,
  revokeSessions,
  searchUsers,
  setSuspended,
} from './users';
import { setGrant } from '../billing/entitlements';

const PASSWORD = 'a long enough passphrase';

async function setup() {
  const status = resolveAuthSettings(
    { NODE_ENV: 'production', AUTH_SECRET: 'admin-test-secret-'.padEnd(48, 'x') },
    { url: 'http://localhost:3000', basePath: '' },
  );
  if (!status.configured) throw new Error('not configured');
  const db = openAuthDatabase(':memory:');
  const auth = await createMigratedAuth(status.settings, db);
  const add = async (email: string, verified = true) => {
    await auth.api.signUpEmail({ body: { name: email.split('@')[0], email, password: PASSWORD } });
    if (verified) db.prepare('UPDATE user SET emailVerified = 1 WHERE email = ?').run(email);
    return (db.prepare('SELECT id FROM user WHERE email = ?').get(email) as { id: string }).id;
  };
  return { auth, db, add };
}

describe('admin tables', () => {
  it('keeps the audit log append-only', async () => {
    const { db } = await setup();
    writeAudit(db, {
      actorId: 'a',
      actorEmail: 'a@x.test',
      action: 'user.suspend',
      result: 'ok',
      summary: 's',
    });
    expect(() => db.prepare("UPDATE admin_audit SET summary = 'x'").run()).toThrow(/append-only/);
    expect(() => db.prepare('DELETE FROM admin_audit').run()).toThrow(/append-only/);
    const { rows, total } = listAudit(db, { page: 1, pageSize: 10, action: 'user.' });
    expect(total).toBe(1);
    expect(rows[0]).toMatchObject({ action: 'user.suspend', actorEmail: 'a@x.test', result: 'ok' });
  });
});

describe('site settings', () => {
  it('validates values and falls back to defaults', async () => {
    const { db } = await setup();
    expect(readSettings(db)).toEqual(DEFAULT_SETTINGS);
    expect(() => validateSetting('aiEnabled', 'yes')).toThrow();
    expect(() => validateSetting('aiDailyCapPerUser', -1)).toThrow();
    expect(() => validateSetting('disabledTools', { '../x': 'm' })).toThrow();
    expect(() => validateSetting('aiPrices', { m: { input: -1, output: 1 } })).toThrow();
    expect(validateSetting('notice', '  hi\u0007there  ')).toBe('hi there');
    const change = writeSetting(db, 'aiEnabled', false, 'admin');
    expect(change).toEqual({ before: true, after: false });
    expect(readSettings(db).aiEnabled).toBe(false);
    // A corrupted row is ignored, not trusted.
    db.prepare("UPDATE site_setting SET value = '\"nope\"' WHERE key = 'aiEnabled'").run();
    expect(readSettings(db).aiEnabled).toBe(true);
  });

  it('blocks tools and AI on the server side', () => {
    const settings = { ...DEFAULT_SETTINGS, disabledTools: { 'merge-pdf': 'Maintenance until 5 pm' } };
    expect(blockedReason(settings, 'merge-pdf', 'server')).toBe('Maintenance until 5 pm');
    expect(blockedReason(settings, 'split-pdf', 'server')).toBeNull();
    expect(blockedReason({ ...DEFAULT_SETTINGS, aiEnabled: false }, 'ask-pdf', 'ai')).toMatch(/unavailable/);
    expect(
      blockedReason({ ...DEFAULT_SETTINGS, serverProcessingEnabled: false }, 'ask-pdf', 'ai'),
    ).toBeNull();
    expect(underAiCap({ ...DEFAULT_SETTINGS, aiDailyCapPerUser: 3 }, 2)).toBe(true);
    expect(underAiCap({ ...DEFAULT_SETTINGS, aiDailyCapPerUser: 3 }, 3)).toBe(false);
    // Fair-use default (200/day); the admin can clear it (null = no cap).
    expect(underAiCap(DEFAULT_SETTINGS, 199)).toBe(true);
    expect(underAiCap(DEFAULT_SETTINGS, 200)).toBe(false);
    expect(underAiCap({ ...DEFAULT_SETTINGS, aiDailyCapPerUser: null }, 10_000)).toBe(true);
  });

  it('counts AI tokens per calendar month (UTC) for the plan allowance', async () => {
    const { db, add } = await setup();
    const id = await add('ai@x.test');
    const now = Date.UTC(2026, 9, 19, 12);
    const { start, next } = monthBounds(now);
    expect([start, next]).toEqual([Date.UTC(2026, 9, 1), Date.UTC(2026, 10, 1)]);
    expect(monthBounds(Date.UTC(2026, 11, 31, 23)).next).toBe(Date.UTC(2027, 0, 1));
    const insert = db.prepare(
      `INSERT INTO usage_event (at, kind, tool, outcome, duration_ms, input_tokens, output_tokens, user_id)
       VALUES (?, ?, 'ask-pdf', 'ok', 1, ?, ?, ?)`,
    );
    insert.run(start - 1, 'ai', 900_000, 0, id); // last month: not counted
    insert.run(start, 'ai', 1_500_000, 400_000, id);
    insert.run(now, 'convert', 5_000_000, 0, id); // not AI
    insert.run(now, 'ai', 50_000, 50_000, 'someone-else');
    expect(aiTokensInMonth(db, id, now)).toBe(1_900_000);
    const pro = PLANS.pro.limits.aiMonthlyTokens;
    expect(allowanceUsedUp({ used: 1_900_000, limit: pro, resetsAt: next })).toBe(false);
    expect(allowanceUsedUp({ used: pro, limit: pro, resetsAt: next })).toBe(true);
    expect(allowanceUsedUp(null)).toBe(false);
    expect([PLANS.free.limits.aiMonthlyTokens, pro, PLANS.enterprise.limits.aiMonthlyTokens]).toEqual([
      0, 2_000_000, 10_000_000,
    ]);
  });
});

describe('admin team', () => {
  it('grants roles to verified accounts only and never lets the last Super Admin go', async () => {
    const { db, add } = await setup();
    const owner = await add('owner@x.test');
    const staff = await add('staff@x.test');
    await add('pending@x.test', false);
    db.prepare(
      "INSERT INTO admin_member (user_id, role, status, created_at, updated_at) VALUES (?, 'SUPER_ADMIN', 'active', 0, 0)",
    ).run(owner);

    expect(() => grantRole(db, owner, 'nobody@x.test', 'ADMIN')).toThrow(TeamError);
    expect(() => grantRole(db, owner, 'pending@x.test', 'ADMIN')).toThrow(/confirmed/);
    expect(() => grantRole(db, owner, 'OWNER@x.test', 'ADMIN')).toThrow(/own access/);
    expect(grantRole(db, owner, 'Staff@X.test', 'SUPPORT_AGENT')).toEqual({ userId: staff, before: null });
    expect(listMembers(db).map((m) => [m.email, m.role])).toEqual([
      ['owner@x.test', 'SUPER_ADMIN'],
      ['staff@x.test', 'SUPPORT_AGENT'],
    ]);

    // staff becomes Super Admin, then cannot remove the owner while... the owner can still be removed (two exist).
    grantRole(db, owner, 'staff@x.test', 'SUPER_ADMIN');
    expect(() => changeMember(db, owner, owner, 'remove')).toThrow(/own access/);
    changeMember(db, staff, owner, 'disable');
    expect(() => changeMember(db, owner, staff, 'disable')).toThrow(/last active Super Admin/);
    expect(() => grantRole(db, owner, 'staff@x.test', 'ADMIN')).toThrow(/last active Super Admin/);
  });
});

describe('user administration', () => {
  it('searches, suspends, revokes sessions and grants plans without leaking secrets', async () => {
    const { auth, db, add } = await setup();
    const alice = await add('alice@x.test');
    await add('b_ob@x.test');
    await auth.api.signInEmail({ body: { email: 'alice@x.test', password: PASSWORD } });
    await auth.api.signInEmail({ body: { email: 'alice@x.test', password: PASSWORD } });

    expect(searchUsers(db, { q: 'alice', page: 1, pageSize: 10 }).total).toBe(1);
    // Wildcards in the search text are literal.
    expect(searchUsers(db, { q: '_', page: 1, pageSize: 10 }).rows.map((r) => r.email)).toEqual([
      'b_ob@x.test',
    ]);
    expect(searchUsers(db, { q: '%', page: 1, pageSize: 10 }).total).toBe(0);
    expect(searchUsers(db, { page: 1, pageSize: 1 }).total).toBe(2);
    expect(searchUsers(db, { page: 2, pageSize: 1 }).rows).toHaveLength(1);

    const detail = getUser(db, alice)!;
    expect(detail.sessions).toHaveLength(2);
    expect(detail.providers).toEqual(['email + password']);
    expect(JSON.stringify(detail)).not.toMatch(
      /"(token|password|secret|accessToken|refreshToken|idToken)":/i,
    );

    expect(revokeSessions(db, alice, 'not-a-session')).toBe(0);
    expect(revokeSessions(db, alice, detail.sessions[0].id)).toBe(1);

    setSuspended(db, alice, true);
    expect(getUser(db, alice)!.sessions).toHaveLength(0);
    expect(searchUsers(db, { status: 'suspended', page: 1, pageSize: 10 }).total).toBe(1);
    await expect(
      auth.api.signInEmail({ body: { email: 'alice@x.test', password: PASSWORD } }),
    ).rejects.toThrow(/suspended/);
    setSuspended(db, alice, false);
    await auth.api.signInEmail({ body: { email: 'alice@x.test', password: PASSWORD } });

    expect(setGrant(db, alice, 'pro', 'admin', 'test')).toEqual({ before: 'free', after: 'pro' });
    expect(searchUsers(db, { plan: 'pro', page: 1, pageSize: 10 }).rows[0].email).toBe('alice@x.test');
    expect(searchUsers(db, { plan: 'free', page: 1, pageSize: 10 }).total).toBe(1);
    // Stop Pro: the grant goes, the account is back on Free.
    expect(setGrant(db, alice, 'free', 'admin', 'test')).toEqual({ before: 'pro', after: 'free' });

    const carol = await add('carol@x.test', false);
    expect(searchUsers(db, { status: 'unverified', page: 1, pageSize: 10 }).total).toBe(1);
    expect(markEmailVerified(db, carol)).toBe(true);
    expect(getUser(db, carol)!.emailVerified).toBe(true);
    expect(searchUsers(db, { status: 'unverified', page: 1, pageSize: 10 }).total).toBe(0);
    expect(markEmailVerified(db, 'no-such-user')).toBe(false);
  });

  it('refuses new accounts while sign-ups are paused', async () => {
    const { auth, db, add } = await setup();
    writeSetting(db, 'registrationsOpen', false, 'admin');
    await expect(add('late@x.test')).rejects.toThrow(/paused/);
    writeSetting(db, 'registrationsOpen', true, 'admin');
    await add('late@x.test');
    expect(searchUsers(db, { page: 1, pageSize: 10 }).total).toBe(1);
    void auth;
  });
});

describe('blocked emails and account deletion', () => {
  it('blocks sign-up (any letter case) and email changes to a blocked address; unblocking lifts it', async () => {
    const { auth, db, add } = await setup();
    const id = await add('bad@x.test');
    expect(blockEmail(db, ' Bad@X.test ', 'admin', 'spam')).toBe(id);
    expect(isEmailBlocked(db, 'BAD@x.test')).toBe(true);
    expect(listBlockedEmails(db).map((b) => b.email)).toEqual(['bad@x.test']);
    blockEmail(db, 'new@x.test', 'admin', 'spam');
    await expect(add('NEW@x.test')).rejects.toMatchObject({ body: { code: 'EMAIL_BLOCKED' } });
    expect(unblockEmail(db, 'new@x.test')).toBe(true);
    await add('new@x.test');
    expect(unblockEmail(db, 'new@x.test')).toBe(false);
    void auth;
  });

  it('deletes an account with its sessions and sign-in methods, keeping payments anonymised', async () => {
    const { auth, db, add } = await setup();
    const id = await add('gone@x.test');
    await auth.api.signInEmail({ body: { email: 'gone@x.test', password: PASSWORD } });
    db.prepare(
      `INSERT INTO billing_subscription (id, user_id, stripe_customer_id, product, price_id, status, amount, currency,
       cancel_at_period_end, created_at, updated_at) VALUES ('sub_1', ?, 'cus_1', 'pro', 'price', 'active', 299, 'usd', 0, 0, 0)`,
    ).run(id);
    expect(hasRunningSubscription(db, id)).toBe(true);
    db.prepare("UPDATE billing_subscription SET cancel_at_period_end = 1 WHERE id = 'sub_1'").run();
    expect(hasRunningSubscription(db, id)).toBe(false);
    await deleteUser(auth, id);
    const count = (table: string, column: string) =>
      (db.prepare(`SELECT COUNT(*) AS n FROM ${table} WHERE ${column} = ?`).get(id) as { n: number }).n;
    expect([count('user', 'id'), count('session', 'userId'), count('account', 'userId')]).toEqual([0, 0, 0]);
    expect(db.prepare("SELECT user_id FROM billing_subscription WHERE id = 'sub_1'").get()).toEqual({
      user_id: null,
    });
  });
});

describe('metrics', () => {
  it('counts real rows only and fills empty days with zero', async () => {
    const { db, add } = await setup();
    await add('a@x.test');
    const users = userMetrics(db, 7);
    expect(users.total).toBe(1);
    expect(users.registrations).toHaveLength(7);
    expect(users.registrations.at(-1)!.value).toBe(1);
    expect(users.byPlan).toEqual({ free: 1, pro: 0, enterprise: 0 });

    expect(usageMetrics(db, 7, ['ai']).requests).toBe(0);
    const now = Date.now();
    db.prepare(
      `INSERT INTO usage_event (at, kind, tool, provider, model, outcome, duration_ms, input_tokens, output_tokens)
       VALUES (?, 'ai', 'ask-pdf', 'groq', 'm1', 'ok', 1200, 1000, 200), (?, 'ai', 'ask-pdf', 'groq', 'm1', 'error', 300, 0, 0)`,
    ).run(now, now);
    const ai = usageMetrics(db, 7, ['ai']);
    expect(ai).toMatchObject({ requests: 2, errors: 1, inputTokens: 1000, outputTokens: 200 });
    expect(ai.byModel[0]).toMatchObject({ model: 'm1', n: 2, inTok: 1000, outTok: 200 });
    expect(estimateCost({}, 'm1', 1000, 200)).toBeNull();
    expect(estimateCost({ m1: { input: 1, output: 10 } }, 'm1', 1_000_000, 100_000)).toBeCloseTo(2);
    expect(fillDays(3, new Map(), Date.parse('2026-01-03T12:00:00Z')).map((d) => d.day)).toEqual([
      '2026-01-01',
      '2026-01-02',
      '2026-01-03',
    ]);
  });
});

describe('admin membership of a user row', () => {
  it('marks a disabled team member as a member (protected) while the displayed role stays null', async () => {
    const { db, add } = await setup();
    const id = await add('ex-admin@x.test');
    expect(getUser(db, id)).toMatchObject({ adminMember: false, adminRole: null });
    db.prepare(
      "INSERT INTO admin_member (user_id, role, status, created_at, updated_at) VALUES (?, 'SUPER_ADMIN', 'disabled', 0, 0)",
    ).run(id);
    expect(getUser(db, id)).toMatchObject({ adminMember: true, adminRole: null });
    db.prepare("UPDATE admin_member SET status = 'active' WHERE user_id = ?").run(id);
    expect(getUser(db, id)).toMatchObject({ adminMember: true, adminRole: 'SUPER_ADMIN' });
  });
});
