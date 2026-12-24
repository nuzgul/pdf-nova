import 'server-only';
import type { DatabaseSync } from 'node:sqlite';
import { AdminMessageError } from './errors';
import { isAdminRole, type AdminRole } from './rbac';

/**
 * Admin team (Super Admin only, see rbac.ts `team.write`). Access is granted to an EXISTING account with a
 * verified email; the person must also turn on two-factor sign-in before the dashboard opens for them.
 * Nobody can change their own access, and the last active Super Admin can never be removed or demoted.
 */
export interface MemberRow {
  userId: string;
  email: string;
  name: string;
  role: AdminRole;
  status: 'active' | 'disabled';
  twoFactorEnabled: boolean;
  createdAt: number;
  updatedAt: number;
  lastActiveAt: string | null;
}

export class TeamError extends AdminMessageError {}

export function listMembers(db: DatabaseSync): MemberRow[] {
  return (
    db
      .prepare(
        `SELECT m.user_id AS userId, u.email, u.name, m.role, m.status, u.twoFactorEnabled, m.created_at AS createdAt,
         m.updated_at AS updatedAt, (SELECT MAX(s.updatedAt) FROM session s WHERE s.userId = m.user_id) AS lastActiveAt
         FROM admin_member m JOIN user u ON u.id = m.user_id ORDER BY m.created_at`,
      )
      .all() as Record<string, unknown>[]
  )
    .filter((r) => isAdminRole(r.role))
    .map((r) => ({
      userId: String(r.userId),
      email: String(r.email),
      name: String(r.name ?? ''),
      role: r.role as AdminRole,
      status: r.status === 'active' ? 'active' : 'disabled',
      twoFactorEnabled: r.twoFactorEnabled === 1,
      createdAt: Number(r.createdAt),
      updatedAt: Number(r.updatedAt),
      lastActiveAt: (r.lastActiveAt as string | null) ?? null,
    }));
}

function activeSuperAdmins(db: DatabaseSync): number {
  return (
    db
      .prepare("SELECT COUNT(*) AS n FROM admin_member WHERE role = 'SUPER_ADMIN' AND status = 'active'")
      .get() as {
      n: number;
    }
  ).n;
}

/** Whether the account is on the admin team at all, active or disabled (team rules apply to both). */
export function isAdminTeamMember(db: DatabaseSync, userId: string): boolean {
  try {
    return !!current(db, userId);
  } catch {
    return false; // admin tables not created
  }
}

function current(db: DatabaseSync, userId: string) {
  return db.prepare('SELECT role, status FROM admin_member WHERE user_id = ?').get(userId) as
    { role: string; status: string } | undefined;
}

/** Whether this account is the only active Super Admin whose account is not suspended (it must stay usable). */
export function isLastSuperAdmin(db: DatabaseSync, userId: string): boolean {
  const self = current(db, userId);
  if (self?.role !== 'SUPER_ADMIN' || self.status !== 'active') return false;
  const others = db
    .prepare(
      `SELECT COUNT(*) AS n FROM admin_member m JOIN user u ON u.id = m.user_id
        WHERE m.role = 'SUPER_ADMIN' AND m.status = 'active' AND COALESCE(u.suspended, 0) = 0 AND m.user_id <> ?`,
    )
    .get(userId) as { n: number };
  return others.n === 0;
}

/** Fails when the change would leave no active Super Admin. */
function keepLastSuperAdmin(db: DatabaseSync, userId: string, next: { role?: AdminRole; active: boolean }) {
  const now = current(db, userId);
  const wasActiveSuper = now?.role === 'SUPER_ADMIN' && now.status === 'active';
  const staysActiveSuper = next.active && (next.role ?? now?.role) === 'SUPER_ADMIN';
  if (wasActiveSuper && !staysActiveSuper && activeSuperAdmins(db) <= 1)
    throw new TeamError('lastSuperAdmin');
}

/** Grants (or changes) a role for the account with this email. Returns the user id and the previous role. */
export function grantRole(
  db: DatabaseSync,
  actorId: string,
  email: string,
  role: AdminRole,
): { userId: string; before: string | null } {
  const user = db
    .prepare('SELECT id, emailVerified FROM user WHERE lower(email) = lower(?)')
    .get(email.trim().slice(0, 254)) as { id: string; emailVerified: number } | undefined;
  if (!user) throw new TeamError('noAccountEmail');
  if (user.emailVerified !== 1) throw new TeamError('emailUnconfirmed');
  if (user.id === actorId) throw new TeamError('cannotChangeOwn');
  keepLastSuperAdmin(db, user.id, { role, active: true });
  const before = current(db, user.id);
  const now = Date.now();
  db.prepare(
    `INSERT INTO admin_member (user_id, role, status, created_at, created_by, updated_at) VALUES (?, ?, 'active', ?, ?, ?)
     ON CONFLICT(user_id) DO UPDATE SET role = excluded.role, status = 'active', updated_at = excluded.updated_at`,
  ).run(user.id, role, now, actorId, now);
  return { userId: user.id, before: before ? `${before.role} (${before.status})` : null };
}

/** Disables, re-enables or removes a member. Disabling or removing also signs them out everywhere. */
export function changeMember(
  db: DatabaseSync,
  actorId: string,
  userId: string,
  action: 'disable' | 'enable' | 'remove',
): { before: string } {
  if (userId === actorId) throw new TeamError('cannotChangeOwn');
  const before = current(db, userId);
  if (!before) throw new TeamError('notOnTeam');
  keepLastSuperAdmin(db, userId, { active: action === 'enable' });
  if (action === 'remove') db.prepare('DELETE FROM admin_member WHERE user_id = ?').run(userId);
  else
    db.prepare('UPDATE admin_member SET status = ?, updated_at = ? WHERE user_id = ?').run(
      action === 'enable' ? 'active' : 'disabled',
      Date.now(),
      userId,
    );
  if (action !== 'enable') db.prepare('DELETE FROM session WHERE userId = ?').run(userId);
  return { before: `${before.role} (${before.status})` };
}
