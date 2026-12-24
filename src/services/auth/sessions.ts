import 'server-only';
import { describeDevice, describeIp } from '@/lib/auth/devices';
import { ApiError } from '@/services/api/errors';
import { recordSecurityEvent } from '@/services/security/events';
import { getAuth, getAuthStatus } from './instance';
import { refererOutsideApp, trustedOriginsFor } from './config';

/** A session as shown to its owner. The session token is deliberately not part of it. */
export interface SessionSummary {
  id: string;
  device: string;
  ipAddress: string | null;
  signedInAt: string;
  lastActiveAt: string;
  current: boolean;
}

async function internalAdapter() {
  const auth = await getAuth();
  if (!auth) throw new ApiError('NOT_CONFIGURED', 'api.accountsNotConfigured');
  return (await auth.$context).internalAdapter;
}

/** Active (unexpired) sessions of a user, newest activity first. */
export async function listSessionSummaries(
  userId: string,
  currentSessionId?: string,
): Promise<SessionSummary[]> {
  const adapter = await internalAdapter();
  const now = new Date();
  const sessions = (await adapter.listSessions(userId, { onlyActiveSessions: true })).filter(
    (session) => session.expiresAt > now,
  );
  return sessions
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .map((session) => ({
      id: session.id,
      device: describeDevice(session.userAgent),
      ipAddress: describeIp(session.ipAddress),
      signedInAt: new Date(session.createdAt).toISOString(),
      lastActiveAt: new Date(session.updatedAt).toISOString(),
      current: session.id === currentSessionId,
    }));
}

/**
 * Ends one of the user's own sessions by id. A session id from another account is treated exactly like
 * an unknown one (IDOR-safe), and the session making the request cannot be ended this way (sign out).
 */
export async function revokeSessionById(
  userId: string,
  sessionId: string,
  exceptSessionId?: string,
): Promise<void> {
  const adapter = await internalAdapter();
  const target = (await adapter.listSessions(userId)).find((session) => session.id === sessionId);
  if (!target) throw new ApiError('NOT_FOUND', 'api.sessionGone');
  if (target.id === exceptSessionId) throw new ApiError('BAD_REQUEST', 'api.useSignOut');
  await adapter.deleteSession(target.token);
  recordSecurityEvent('account_security_change');
}

/** The plan stored on the account, for session-limit decisions outside Better Auth's own hooks. */
export async function findUserPlan(userId: string): Promise<unknown> {
  const user = await (await internalAdapter()).findUserById(userId);
  return (user as { plan?: unknown } | null)?.plan;
}

/**
 * State-changing account routes accept only requests whose Origin is this site (CSRF defence in depth
 * next to SameSite=Lax cookies). Browsers always send Origin on fetch POST/DELETE. The site shares its
 * origin with other apps, so a Referer that points at one of them (not under our base path) is refused too;
 * see docs/ACCOUNTS.md for what this does not cover.
 */
export function assertSameOrigin(request: Request): void {
  const status = getAuthStatus();
  if (!status.configured) throw new ApiError('NOT_CONFIGURED', 'api.accountsNotConfigured');
  const origin = request.headers.get('origin');
  if (
    !origin ||
    !trustedOriginsFor(status.settings, request, true).includes(origin) ||
    refererOutsideApp(request.headers.get('referer'), status.settings)
  ) {
    recordSecurityEvent('origin_rejected');
    throw new ApiError('FORBIDDEN', 'api.foreignOrigin');
  }
}
