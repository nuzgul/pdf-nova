import 'server-only';
import type { DatabaseSync } from 'node:sqlite';
import { getServerEnv } from '@/lib/env';
import { ApiError, apiRoute } from '@/services/api/errors';
import { assertRateLimit } from '@/services/api/rate-limit';
import { getAppDatabase } from '@/services/auth/instance';
import { readSession, type AccountSession } from '@/services/auth/session';
import { assertSameOrigin } from '@/services/auth/sessions';
import { writeAudit } from './audit';
import { can, isAdminRole, type AdminRole, type Permission } from './rbac';

/** A signed-in, authorized administrator for one request. */
export interface AdminContext {
  userId: string;
  email: string;
  name: string;
  role: AdminRole;
  sessionId: string;
  db: DatabaseSync;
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
      db,
    },
  };
}

const text = (message: string) => ({ text: message });

/**
 * Wraps an /api/admin route: rate limit, same-origin check on every state-changing method, authenticated
 * admin with MFA, and the route's permission. Refusals of a signed-in admin are written to the audit log.
 */
export function adminRoute<Args extends unknown[]>(
  permission: Permission,
  handler: (request: Request, admin: AdminContext, ...args: Args) => Promise<Response>,
): (request: Request, ...args: Args) => Promise<Response> {
  return apiRoute('admin', async (request: Request, ...args: Args) => {
    assertRateLimit(request, 'admin');
    if (request.method !== 'GET' && request.method !== 'HEAD') assertSameOrigin(request);
    const gate = await getAdminGate(request.headers);
    if (gate.state === 'accounts-off') throw new ApiError('NOT_CONFIGURED', text('Accounts are not set up.'));
    if (gate.state === 'signed-out') throw new ApiError('UNAUTHORIZED', text('Sign in first.'));
    if (gate.state === 'needs-2fa')
      throw new ApiError('FORBIDDEN', text('Turn on two-factor sign-in to use the admin dashboard.'));
    if (gate.state === 'denied') throw new ApiError('FORBIDDEN', text('Access denied.'));
    const { admin } = gate;
    if (!can(admin.role, permission)) {
      writeAudit(admin.db, {
        actorId: admin.userId,
        actorEmail: admin.email,
        action: `denied.${permission}`,
        result: 'denied',
        summary: `${request.method} ${new URL(request.url).pathname}`,
      });
      throw new ApiError('FORBIDDEN', text('Your admin role does not allow this.'));
    }
    return handler(request, admin, ...args);
  });
}

/** Reads a JSON object body (admin routes take small JSON bodies only). */
export async function readJson(request: Request, maxBytes = 64 * 1024): Promise<Record<string, unknown>> {
  if (Number(request.headers.get('content-length') ?? 0) > maxBytes)
    throw new ApiError('PAYLOAD_TOO_LARGE', text('Request too large.'));
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new ApiError('BAD_REQUEST', text('Expected JSON.'));
  }
  if (!body || typeof body !== 'object' || Array.isArray(body))
    throw new ApiError('BAD_REQUEST', text('Expected a JSON object.'));
  return body as Record<string, unknown>;
}

export function badRequest(message: string): never {
  throw new ApiError('BAD_REQUEST', text(message));
}

/** A second permission check inside a route (for routes whose actions need different permissions). */
export function requirePermission(admin: AdminContext, permission: Permission, target?: string): void {
  if (can(admin.role, permission)) return;
  writeAudit(admin.db, {
    actorId: admin.userId,
    actorEmail: admin.email,
    action: `denied.${permission}`,
    targetId: target,
    result: 'denied',
  });
  throw new ApiError('FORBIDDEN', text('Your admin role does not allow this.'));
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
