import 'server-only';
import type { DatabaseSync } from 'node:sqlite';
import { getServerEnv } from '@/lib/env';
import { apiRoute } from '@/services/api/errors';
import { assertRateLimit } from '@/services/api/rate-limit';
import { readBoundedBody } from '@/services/auth/handler';
import { getAppDatabase } from '@/services/auth/instance';
import { readSession, type AccountSession } from '@/services/auth/session';
import { assertSameOrigin } from '@/services/auth/sessions';
import { recordSecurityEvent } from '@/services/security/events';
import { writeAudit } from './audit';
import { adminError, type AdminErrorKey } from './errors';
import type { ErrorParams } from '@/i18n/errors';
import { can, isAdminRole, type AdminRole, type Permission } from './rbac';

/** A signed-in, authorized administrator for one request. */
export interface AdminContext {
  userId: string;
  email: string;
  name: string;
  role: AdminRole;
  sessionId: string;
  /** When this session's sign-in happened (ms since epoch). */
  signedInAt: number;
  db: DatabaseSync;
}

/** High-impact admin actions (team roles, deleting accounts, refunds) need a sign-in younger than this. */
export const ADMIN_RECENT_SIGN_IN_MINUTES = 60;

/** Refuses a high-impact action on a session older than ADMIN_RECENT_SIGN_IN_MINUTES (sign out and in again). */
export function requireRecentSignIn(admin: Pick<AdminContext, 'signedInAt'>, now = Date.now()): void {
  if (now - admin.signedInAt <= ADMIN_RECENT_SIGN_IN_MINUTES * 60_000) return;
  throw adminError('FORBIDDEN', 'signInAgain', { minutes: ADMIN_RECENT_SIGN_IN_MINUTES });
}

export type AdminGate =
  | { state: 'accounts-off' }
  | { state: 'signed-out' }
  | { state: 'denied' }
  | { state: 'needs-2fa'; email: string }
  | { state: 'ok'; admin: AdminContext };

/**
 * One-time bootstrap of the first Super Admin, decided on the server only: while NO active Super Admin exists,
 * the account whose verified email equals ADMIN_BOOTSTRAP_EMAIL (server .env, owner-controlled) is promoted.
 * Never the first user, never an email domain. Once a Super Admin exists the variable is ignored.
 */
function bootstrap(db: DatabaseSync, user: AccountSession['user']): void {
  const wanted = getServerEnv().ADMIN_BOOTSTRAP_EMAIL?.trim().toLowerCase();
  if (!wanted || !user.emailVerified || user.email.toLowerCase() !== wanted) return;
  const exists = db
    .prepare("SELECT 1 FROM admin_member WHERE role = 'SUPER_ADMIN' AND status = 'active' LIMIT 1")
    .get();
  if (exists) return;
  const now = Date.now();
  db.prepare(
    `INSERT INTO admin_member (user_id, role, status, created_at, created_by, updated_at)
     VALUES (?, 'SUPER_ADMIN', 'active', ?, NULL, ?)
     ON CONFLICT(user_id) DO UPDATE SET role = 'SUPER_ADMIN', status = 'active', updated_at = excluded.updated_at`,
  ).run(user.id, now, now);
  writeAudit(db, {
    actorId: user.id,
    actorEmail: user.email,
    action: 'team.bootstrap',
    targetType: 'user',
    targetId: user.id,
    result: 'ok',
    summary: 'First Super Admin created from ADMIN_BOOTSTRAP_EMAIL',
  });
}

/**
 * Who is asking, decided entirely on the server from the session cookie and the admin_member table:
 * - no session → signed-out; no active admin row, or an unverified email → denied;
 * - an admin without two-factor sign-in → needs-2fa (MFA is mandatory for every admin role).
 */
export async function getAdminGate(headers: Headers): Promise<AdminGate> {
  const db = await getAppDatabase();
  if (!db) return { state: 'accounts-off' };
  const session = await readSession(headers);
  if (!session) return { state: 'signed-out' };
  bootstrap(db, session.user);
  const member = db
    .prepare('SELECT role, status FROM admin_member WHERE user_id = ?')
    .get(session.user.id) as { role: string; status: string } | undefined;
  if (!member || member.status !== 'active' || !isAdminRole(member.role) || !session.user.emailVerified)
    return { state: 'denied' };
  if (!session.user.twoFactorEnabled) return { state: 'needs-2fa', email: session.user.email };
  return {
    state: 'ok',
    admin: {
      userId: session.user.id,
      email: session.user.email,
      name: session.user.name,
      role: member.role,
      sessionId: session.sessionId,
      signedInAt: session.signedInAt,
      db,
    },
  };
}

/**
 * Wraps an /api/admin route: rate limit, same-origin check on every state-changing method, authenticated
 * admin with MFA, and the route's permission. Refusals of a signed-in admin are written to the audit log.
 * `recentSignIn`: the action also needs a sign-in from the last ADMIN_RECENT_SIGN_IN_MINUTES.
 */
export function adminRoute<Args extends unknown[]>(
  permission: Permission,
  handler: (request: Request, admin: AdminContext, ...args: Args) => Promise<Response>,
  { recentSignIn = false }: { recentSignIn?: boolean } = {},
): (request: Request, ...args: Args) => Promise<Response> {
  return apiRoute('admin', async (request: Request, ...args: Args) => {
    assertRateLimit(request, 'admin');
    if (request.method !== 'GET' && request.method !== 'HEAD') assertSameOrigin(request);
    const gate = await getAdminGate(request.headers);
    if (gate.state === 'accounts-off') throw adminError('NOT_CONFIGURED', 'accountsOff');
    if (gate.state !== 'ok') recordSecurityEvent('admin_denied');
    if (gate.state === 'signed-out') throw adminError('UNAUTHORIZED', 'signIn');
    if (gate.state === 'needs-2fa') throw adminError('FORBIDDEN', 'needs2fa');
    if (gate.state === 'denied') throw adminError('FORBIDDEN', 'denied');
    const { admin } = gate;
    if (!can(admin.role, permission)) {
      recordSecurityEvent('admin_denied');
      writeAudit(admin.db, {
        actorId: admin.userId,
        actorEmail: admin.email,
        action: `denied.${permission}`,
        result: 'denied',
        summary: `${request.method} ${new URL(request.url).pathname}`,
      });
      throw adminError('FORBIDDEN', 'roleNotAllowed');
    }
    if (recentSignIn) requireRecentSignIn(admin);
    return handler(request, admin, ...args);
  });
}

/** Reads a JSON object body (admin routes take small JSON bodies only; the cap counts the bytes actually sent). */
export async function readJson(request: Request, maxBytes = 64 * 1024): Promise<Record<string, unknown>> {
  let bytes: Uint8Array | undefined;
  try {
    bytes = await readBoundedBody(request, maxBytes);
  } catch {
    throw adminError('PAYLOAD_TOO_LARGE', 'tooLarge');
  }
  let body: unknown;
  try {
    body = JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    throw adminError('BAD_REQUEST', 'expectedJson');
  }
  if (!body || typeof body !== 'object' || Array.isArray(body))
    throw adminError('BAD_REQUEST', 'expectedObject');
  return body as Record<string, unknown>;
}

export function badRequest(key: AdminErrorKey, params?: ErrorParams): never {
  throw adminError('BAD_REQUEST', key, params);
}

/** A second permission check inside a route (for routes whose actions need different permissions). */
export function requirePermission(admin: AdminContext, permission: Permission, target?: string): void {
  if (can(admin.role, permission)) return;
  recordSecurityEvent('admin_denied');
  writeAudit(admin.db, {
    actorId: admin.userId,
    actorEmail: admin.email,
    action: `denied.${permission}`,
    targetId: target,
    result: 'denied',
  });
  throw adminError('FORBIDDEN', 'roleNotAllowed');
}

/** Writes an audit entry for a successful admin action by `admin`. */
export function audit(
  admin: AdminContext,
  action: string,
  target: { type: string; id: string } | null,
  summary?: string,
): void {
  writeAudit(admin.db, {
    actorId: admin.userId,
    actorEmail: admin.email,
    action,
    targetType: target?.type,
    targetId: target?.id,
    result: 'ok',
    summary,
  });
}
