import { EntitlementService } from '@/lib/entitlements/service';
import { parsePlanId } from '@/lib/entitlements/plans';
import { apiRoute, ApiError, NO_STORE } from '@/services/api/errors';
import { getAuthStatus } from '@/services/auth/instance';
import { LIMIT_COOKIE, readCookie, verifyLimitTicket } from '@/services/auth/limit-ticket';
import {
  assertSameOrigin,
  findUserPlan,
  listSessionSummaries,
  revokeSessionById,
} from '@/services/auth/sessions';

export const dynamic = 'force-dynamic';

/**
 * Sign-ins refused by the plan's session limit (Enterprise: 4) set a 5-minute HttpOnly cookie proving
 * who just authenticated. With it — and nothing else — the person can see their sessions and sign one
 * out, then sign in again. The cookie can never create a session.
 */
function userFromTicket(request: Request): string {
  const status = getAuthStatus();
  if (!status.configured) throw new ApiError('NOT_CONFIGURED', 'Accounts are not set up on this site yet.');
  const userId = verifyLimitTicket(
    status.settings.secret,
    readCookie(request.headers.get('cookie'), LIMIT_COOKIE),
  );
  if (!userId) throw new ApiError('UNAUTHORIZED', 'This step expired. Please sign in again.');
  return userId;
}

/** GET — the sessions that are using up the limit. */
export const GET = apiRoute('account/session-limit', async (request) => {
  const userId = userFromTicket(request);
  const planId = parsePlanId(await findUserPlan(userId));
  const limit = EntitlementService.limit({ planId }, 'maxSessions');
  const sessions = await listSessionSummaries(userId);
  return Response.json({ limit, sessions }, { headers: NO_STORE });
});

/** DELETE { "id" } — sign one of them out, then the person signs in again. */
export const DELETE = apiRoute('account/session-limit', async (request) => {
  assertSameOrigin(request);
  const userId = userFromTicket(request);
  const body = (await request.json().catch(() => null)) as { id?: unknown } | null;
  if (!body || typeof body.id !== 'string' || body.id.length === 0 || body.id.length > 128) {
    throw new ApiError('BAD_REQUEST', 'Choose a session to sign out.');
  }
  await revokeSessionById(userId, body.id);
  const status = getAuthStatus();
  const basePath = status.configured ? status.settings.basePath : '';
  return Response.json(
    { ok: true },
    {
      headers: {
        ...NO_STORE,
        // One use: the next refusal issues a fresh ticket.
        'Set-Cookie': `${LIMIT_COOKIE}=; Max-Age=0; Path=${basePath}/api/account/session-limit; HttpOnly; SameSite=Lax`,
      },
    },
  );
});
