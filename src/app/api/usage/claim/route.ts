import { PLANS } from '@/lib/entitlements/plans';
import { getServerEnv } from '@/lib/env';
import { apiRoute, ApiError, NO_STORE } from '@/services/api/errors';
import { assertRateLimit, clientAddress } from '@/services/api/rate-limit';
import { resolveRequester } from '@/services/api/subject';
import { getAppDatabase } from '@/services/auth/instance';
import { assertSameOrigin } from '@/services/auth/sessions';
import { claimQuota, quotaState, quotaSubject } from '@/services/usage/free-quota';

export const dynamic = 'force-dynamic';

/** The only tool with a daily free allowance today (plans.ts `dailyEditExports`). */
const TOOL = 'edit-pdf';

async function context(request: Request) {
  const { subject, userId } = await resolveRequester(request);
  const limit =
    getServerEnv().FREE_DAILY_LIMITS === 'off' ? null : PLANS[subject.planId].limits.dailyEditExports;
  const db = limit === null ? null : await getAppDatabase();
  // No accounts database: nothing can be counted (and nothing can be sold), so there is no limit.
  if (!db) return null;
  const key = quotaSubject(db, {
    userId,
    address: clientAddress(request),
    userAgent: request.headers.get('user-agent') ?? '',
  });
  return { db, key, limit };
}

/** GET /api/usage/claim → { used, limit } for today (limit null = unlimited). */
export const GET = apiRoute('usage/claim', async (request) => {
  const c = await context(request);
  return Response.json(c ? quotaState(c.db, c.key, TOOL, c.limit) : { used: 0, limit: null }, {
    headers: NO_STORE,
  });
});

/**
 * POST /api/usage/claim → { allowed, used, limit }: takes one Edit PDF download from today's free allowance.
 * Called by the editor right before it downloads a new edit (a second download of the same edit is free).
 */
export const POST = apiRoute('usage/claim', async (request) => {
  assertRateLimit(request, 'analytics');
  const c = await context(request);
  if (!c) return Response.json({ allowed: true, used: 0, limit: null }, { headers: NO_STORE });
  assertSameOrigin(request);
  try {
    return Response.json(claimQuota(c.db, c.key, TOOL, c.limit), { headers: NO_STORE });
  } catch {
    throw new ApiError('INTERNAL', 'api.internal');
  }
});
