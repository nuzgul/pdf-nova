import type { DatabaseSync } from 'node:sqlite';
import { describe, expect, it, vi } from 'vitest';
import { resolveAuthSettings } from '@/services/auth/config';
import { openAuthDatabase } from '@/services/auth/database';
import { createMigratedAuth } from '@/services/auth/instance';
import { ApiError } from '@/services/api/errors';
import { assertToolOpen, blockedReason, TOOL_MAINTENANCE } from './enforce';
import { can, type AdminRole } from './rbac';
import { DEFAULT_SETTINGS, readSettings, validateSetting, writeSetting } from './settings';
import { isLastSuperAdmin } from './team';
import { setSuspended } from './users';

// The API routes read the switches through getAppDatabase(): point it at this test's database.
const state = vi.hoisted(() => ({ db: null as DatabaseSync | null }));
vi.mock('@/services/auth/instance', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/services/auth/instance')>()),
  getAppDatabase: async () => state.db,
}));

async function setup() {
  const status = resolveAuthSettings(
    { NODE_ENV: 'production', AUTH_SECRET: 'row-actions-test-secret-'.padEnd(48, 'x') },
    { url: 'http://localhost:3000', basePath: '' },
  );
  if (!status.configured) throw new Error('not configured');
  const db = openAuthDatabase(':memory:');
  const auth = await createMigratedAuth(status.settings, db);
  const add = async (email: string, role?: AdminRole) => {
    await auth.api.signUpEmail({ body: { name: 'x', email, password: 'a long enough passphrase' } });
    const { id } = db.prepare('SELECT id FROM user WHERE email = ?').get(email) as { id: string };
    if (role)
      db.prepare(
        "INSERT INTO admin_member (user_id, role, status, created_at, updated_at) VALUES (?, ?, 'active', 0, 0)",
      ).run(id, role);
    return id;
  };
  return { db, add };
}

describe('tool Deactivate / Activate (Admin → PDF Tools row buttons)', () => {
  it('a deactivated tool refuses its API with the maintenance message until activated again', async () => {
    const { db } = await setup();
    state.db = db;
    await expect(assertToolOpen('compress-pdf', 'server')).resolves.toBeUndefined();

    // Row button: { op: 'set', slug, message: '' } → stored with an empty note, still off.
    writeSetting(db, 'disabledTools', { 'compress-pdf': '' }, 'admin');
    expect(readSettings(db).disabledTools).toEqual({ 'compress-pdf': '' });
    const refusal = await assertToolOpen('compress-pdf', 'server').catch((e: unknown) => e);
    expect(refusal).toBeInstanceOf(ApiError);
    expect(String((refusal as ApiError).message)).toContain('Under maintenance');
    await expect(assertToolOpen('compress-pdf', 'ai')).rejects.toBeInstanceOf(ApiError);
    await expect(assertToolOpen('merge-pdf', 'server')).resolves.toBeUndefined();

    writeSetting(db, 'disabledTools', {}, 'admin');
    await expect(assertToolOpen('compress-pdf', 'server')).resolves.toBeUndefined();
    state.db = null;
  });

  it('an empty note means the translated default; an admin note is kept', () => {
    expect(validateSetting('disabledTools', { 'merge-pdf': '  ' })).toEqual({ 'merge-pdf': '' });
    expect(
      blockedReason({ ...DEFAULT_SETTINGS, disabledTools: { 'merge-pdf': '' } }, 'merge-pdf', 'server'),
    ).toBe(TOOL_MAINTENANCE);
    expect(
      blockedReason(
        { ...DEFAULT_SETTINGS, disabledTools: { 'merge-pdf': 'Back Monday' } },
        'merge-pdf',
        'ai',
      ),
    ).toBe('Back Monday');
    // Object prototype names are not tools.
    expect(blockedReason(DEFAULT_SETTINGS, 'constructor', 'server')).toBeNull();
  });

  it('only Super Admins and Admins may toggle tools', () => {
    expect(can('SUPER_ADMIN', 'tools.write')).toBe(true);
    expect(can('ADMIN', 'tools.write')).toBe(true);
    for (const role of ['BILLING_MANAGER', 'SUPPORT_AGENT', 'CONTENT_EDITOR', 'READ_ONLY_ANALYST'] as const)
      expect(can(role, 'tools.write')).toBe(false);
  });
});

describe('user row actions (Admin → Users)', () => {
  it('keeps suspend/block with Super Admins and Admins, delete with Super Admins', () => {
    for (const role of ['SUPER_ADMIN', 'ADMIN'] as const) expect(can(role, 'users.suspend')).toBe(true);
    for (const role of ['BILLING_MANAGER', 'SUPPORT_AGENT', 'CONTENT_EDITOR', 'READ_ONLY_ANALYST'] as const)
      expect(can(role, 'users.suspend')).toBe(false);
    expect(can('SUPER_ADMIN', 'users.delete')).toBe(true);
    expect(can('ADMIN', 'users.delete')).toBe(false);
  });

  it('knows the last usable Super Admin (suspended or disabled ones do not count)', async () => {
    const { db, add } = await setup();
    const owner = await add('owner@x.test', 'SUPER_ADMIN');
    const second = await add('second@x.test', 'SUPER_ADMIN');
    const staff = await add('staff@x.test', 'ADMIN');
    expect(isLastSuperAdmin(db, owner)).toBe(false);
    expect(isLastSuperAdmin(db, staff)).toBe(false);
    setSuspended(db, second, true);
    expect(isLastSuperAdmin(db, owner)).toBe(true);
    setSuspended(db, second, false);
    db.prepare("UPDATE admin_member SET status = 'disabled' WHERE user_id = ?").run(owner);
    expect(isLastSuperAdmin(db, second)).toBe(true);
    expect(isLastSuperAdmin(db, owner)).toBe(false);
  });
});
