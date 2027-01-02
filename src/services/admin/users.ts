import 'server-only';
import type { DatabaseSync } from 'node:sqlite';
import { parsePlanId, PLAN_ORDER, PLANS, type PlanId } from '@/lib/entitlements/plans';
import { describeDevice, describeIp } from '@/lib/auth/devices';
import type { Auth } from '@/services/auth/auth';
import { isAdminRole, type AdminRole } from './rbac';

/**
 * Admin user directory over Better Auth's tables. Read queries select named columns only: never password
 * hashes, OAuth tokens, two-factor secrets or session tokens. All lists are paginated on the server.
 */
export interface UserRow {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  twoFactorEnabled: boolean;
  plan: PlanId;
  suspended: boolean;
  createdAt: string;
  lastActiveAt: string | null;
  adminRole: AdminRole | null;
  /** Has an admin_member row of any status (disabled included): protected like an active admin. */
  adminMember: boolean;
}

export const USER_STATUSES = ['active', 'suspended', 'unverified'] as const;
export type UserStatus = (typeof USER_STATUSES)[number];

export interface UserQuery {
  q?: string;
  plan?: PlanId;
  status?: UserStatus;
  /** ISO date (YYYY-MM-DD): registered on or after. */
  from?: string;
  page: number;
  pageSize: number;
}

const truthy = (value: unknown) => value === 1 || value === true;

function toRow(r: Record<string, unknown>): UserRow {
  return {
    id: String(r.id),
    name: String(r.name ?? ''),
    email: String(r.email),
    emailVerified: truthy(r.emailVerified),
    twoFactorEnabled: truthy(r.twoFactorEnabled),
    plan: parsePlanId(r.plan),
    suspended: truthy(r.suspended),
    createdAt: String(r.createdAt),
    lastActiveAt: (r.lastActiveAt as string | null) ?? null,
    adminRole: isAdminRole(r.adminRole) ? r.adminRole : null,
    adminMember: truthy(r.adminMember),
  };
}

const SELECT = `SELECT u.id, u.name, u.email, u.emailVerified, u.twoFactorEnabled, u.plan, u.suspended, u.createdAt,
  (SELECT MAX(s.updatedAt) FROM session s WHERE s.userId = u.id) AS lastActiveAt,
  (SELECT m.role FROM admin_member m WHERE m.user_id = u.id AND m.status = 'active') AS adminRole,
  EXISTS (SELECT 1 FROM admin_member m WHERE m.user_id = u.id) AS adminMember
  FROM user u`;

export function searchUsers(db: DatabaseSync, query: UserQuery): { rows: UserRow[]; total: number } {
  const where: string[] = [];
  const args: (string | number)[] = [];
  const q = query.q?.trim().slice(0, 100);
  if (q) {
    // LIKE with escaped wildcards: the search text is data, never pattern syntax.
    const pattern = `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
    where.push("(u.email LIKE ? ESCAPE '\\' OR u.name LIKE ? ESCAPE '\\' OR u.id = ?)");
    args.push(pattern, pattern, q);
  }
  if (query.plan === 'free') {
    // Unknown stored text counts as Free (parsePlanId), so Free also matches anything unrecognised.
    const paid = PLAN_ORDER.filter((p) => p !== 'free');
    where.push(`(u.plan IS NULL OR u.plan NOT IN (${paid.map(() => '?').join(',')}))`);
    args.push(...paid);
  } else if (query.plan) {
    where.push('u.plan = ?');
    args.push(query.plan);
  }
  if (query.status === 'suspended') where.push('u.suspended = 1');
  if (query.status === 'active') where.push('(u.suspended IS NULL OR u.suspended = 0)');
  if (query.status === 'unverified') where.push('u.emailVerified = 0');
  if (query.from && /^\d{4}-\d{2}-\d{2}$/.test(query.from)) {
    where.push('u.createdAt >= ?');
    args.push(query.from);
  }
  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const total = (db.prepare(`SELECT COUNT(*) AS n FROM user u ${clause}`).get(...args) as { n: number }).n;
  const rows = db
    .prepare(`${SELECT} ${clause} ORDER BY u.createdAt DESC, u.id LIMIT ? OFFSET ?`)
    .all(...args, query.pageSize, (query.page - 1) * query.pageSize) as Record<string, unknown>[];
  return { total, rows: rows.map(toRow) };
}

export interface UserDetail extends UserRow {
  providers: string[];
  sessions: {
    id: string;
    device: string;
    ipAddress: string | null;
    signedInAt: string;
    lastActiveAt: string;
  }[];
  limits: (typeof PLANS)[PlanId]['limits'];
  aiRequests30d: number;
  serverJobs30d: number;
}

export function getUser(db: DatabaseSync, id: string): UserDetail | null {
  const row = db.prepare(`${SELECT} WHERE u.id = ?`).get(id) as Record<string, unknown> | undefined;
  if (!row) return null;
  const user = toRow(row);
  const providers = (
    db.prepare('SELECT DISTINCT providerId FROM account WHERE userId = ? ORDER BY providerId').all(id) as {
      providerId: string;
    }[]
  ).map((p) => (p.providerId === 'credential' ? 'email + password' : p.providerId));
  const now = new Date().toISOString();
  const sessions = (
    db
      .prepare(
        'SELECT id, userAgent, ipAddress, createdAt, updatedAt FROM session WHERE userId = ? AND expiresAt > ? ORDER BY updatedAt DESC',
      )
      .all(id, now) as Record<string, string | null>[]
  ).map((s) => ({
    id: String(s.id),
    device: describeDevice(s.userAgent),
    ipAddress: describeIp(s.ipAddress),
    signedInAt: String(s.createdAt),
    lastActiveAt: String(s.updatedAt),
  }));
  const since = Date.now() - 30 * 86_400_000;
  const usage = db
    .prepare(
      "SELECT SUM(kind = 'ai') AS ai, SUM(kind <> 'ai') AS jobs FROM usage_event WHERE user_id = ? AND at >= ?",
    )
    .get(id, since) as { ai: number | null; jobs: number | null };
  return {
    ...user,
    providers,
    sessions,
    limits: PLANS[user.plan].limits,
    aiRequests30d: usage.ai ?? 0,
    serverJobs30d: usage.jobs ?? 0,
  };
}

/** Suspends (and signs out everywhere) or reactivates an account. Returns false when the user is unknown. */
export function setSuspended(db: DatabaseSync, id: string, suspended: boolean): boolean {
  const done = db
    .prepare('UPDATE user SET suspended = ?, updatedAt = ? WHERE id = ?')
    .run(suspended ? 1 : 0, new Date().toISOString(), id);
  if (suspended) db.prepare('DELETE FROM session WHERE userId = ?').run(id);
  return done.changes > 0;
}

/** Marks the account's email as verified by hand (the user never clicked the link). */
export function markEmailVerified(db: DatabaseSync, id: string): boolean {
  return (
    db
      .prepare('UPDATE user SET emailVerified = 1, updatedAt = ? WHERE id = ?')
      .run(new Date().toISOString(), id).changes > 0
  );
}

/** Whether a Stripe subscription of this user will still renew (deleting the account would not stop it). */
export function hasRunningSubscription(db: DatabaseSync, userId: string): boolean {
  try {
    return !!db
      .prepare(
        `SELECT 1 FROM billing_subscription WHERE user_id = ? AND cancel_at_period_end = 0
         AND status IN ('active', 'trialing', 'past_due', 'unpaid', 'incomplete')`,
      )
      .get(userId);
  } catch {
    return false; // billing tables not created
  }
}

/**
 * Deletes an account the way a self-service deletion does (Better Auth's internal adapter: sessions, sign-in
 * methods, the user row; app tables cascade or keep anonymised rows — payments, tickets — by foreign key).
 */
export async function deleteUser(auth: Auth, userId: string): Promise<void> {
  const internal = (await auth.$context).internalAdapter;
  await internal.deleteUser(userId);
  await internal.deleteUserSessions(userId);
}

/** Ends one session of this user (IDOR-safe: the session must belong to `userId`), or all of them. */
export function revokeSessions(db: DatabaseSync, userId: string, sessionId?: string): number {
  return Number(
    sessionId
      ? db.prepare('DELETE FROM session WHERE userId = ? AND id = ?').run(userId, sessionId).changes
      : db.prepare('DELETE FROM session WHERE userId = ?').run(userId).changes,
  );
}
