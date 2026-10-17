import { siteConfig } from '@/config/site';
import { getTool } from '@/features/tools/registry';
import { parseHit, recordHit, skipRequest } from '@/services/analytics/analytics';
import { ApiError, apiRoute } from '@/services/api/errors';
import { assertRateLimit, clientAddress } from '@/services/api/rate-limit';
import { resolveRequester } from '@/services/api/subject';
import { getAppDatabase } from '@/services/auth/instance';
import { assertSameOrigin } from '@/services/auth/sessions';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const noContent = () => new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });

/**
 * POST /api/analytics → 204, body one of: { kind: 'view', path, landing?, ref? } |
 * { kind: 'run', id, tool, outcome: 'ok' | 'error' } | { kind: 'limit', limit, tool }.
 * Cookieless first-party analytics (services/analytics/analytics.ts, docs/ANALYTICS.md). Bots and requests with
 * Global Privacy Control / Do Not Track are dropped; nothing is recorded while accounts (the database) are off.
 */
export const POST = apiRoute('analytics', async (request) => {
  assertRateLimit(request, 'analytics');
  const db = await getAppDatabase().catch(() => null);
  if (!db) return noContent();
  assertSameOrigin(request);
  const hit = parseHit(
    await request.json().catch(() => null),
    (slug) => !!getTool(slug),
    new URL(siteConfig.url).hostname,
  );
  if (!hit) throw new ApiError('BAD_REQUEST', { text: 'Unknown analytics event.' });
  if (skipRequest(request.headers)) return noContent();
  const { subject, userId } = await resolveRequester(request);
  recordHit(db, hit, {
    address: clientAddress(request),
    userAgent: request.headers.get('user-agent') ?? '',
    userId,
    plan: userId ? subject.planId : null,
  });
  return noContent();
});
