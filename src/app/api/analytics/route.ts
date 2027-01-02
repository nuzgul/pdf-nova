import { dirname } from 'node:path';
import { siteConfig } from '@/config/site';
import { getTool } from '@/features/tools/registry';
import { isAdminAccount, isHiddenIp, parseHit, recordHit, skipRequest } from '@/services/analytics/analytics';
import { isDataCenterIp } from '@/services/analytics/datacenter';
import { countryOf } from '@/services/analytics/geoip';
import { readOptionalJson } from '@/services/api/body';
import { ApiError, apiRoute } from '@/services/api/errors';
import { assertRateLimit, clientAddress, clientIp } from '@/services/api/rate-limit';
import { resolveRequester } from '@/services/api/subject';
import { getAppDatabase, getAuthStatus } from '@/services/auth/instance';
import { refererOutsideApp, trustedOriginsFor } from '@/services/auth/config';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const noContent = () => new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });

function ownOrigin(request: Request): boolean {
  const status = getAuthStatus();
  if (!status.configured) return false;
  const origin = request.headers.get('origin');
  return (
    !!origin &&
    trustedOriginsFor(status.settings, request, true).includes(origin) &&
    !refererOutsideApp(request.headers.get('referer'), status.settings)
  );
}

/**
 * POST /api/analytics → 204, body one of: { kind: 'view', id, path, landing?, ref?, src? } |
 * { kind: 'run', id, tool, outcome: 'ok' | 'error' } | { kind: 'limit', limit, tool }.
 * Cookieless first-party analytics (services/analytics/analytics.ts, docs/ANALYTICS.md). Bots and requests with
 * Global Privacy Control / Do Not Track are dropped, and so are guests from data-center / crawler networks
 * (services/analytics/datacenter.ts: mail link scanners and previews that run JavaScript); nothing is recorded while accounts (the database) are off.
 * Addresses the owner hid in admin → Visitor Logs are not recorded either.
 * The IP is the one Apache appended to X-Forwarded-For (clientIp), never a header the browser chose.
 */
export const POST = apiRoute('analytics', async (request) => {
  assertRateLimit(request, 'analytics');
  const db = await getAppDatabase().catch(() => null);
  if (!db) return noContent();
  // A beacon from a foreign or missing origin is dropped quietly: not a security event (unlike assertSameOrigin).
  if (!ownOrigin(request)) return noContent();
  const hit = parseHit(
    await readOptionalJson(request),
    (slug) => !!getTool(slug),
    new URL(siteConfig.url).hostname,
  );
  if (!hit) throw new ApiError('BAD_REQUEST', { text: 'Unknown analytics event.' });
  if (skipRequest(request.headers)) return noContent();
  const { subject, userId } = await resolveRequester(request);
  if (isAdminAccount(db, userId)) return noContent();
  const ip = clientIp(request);
  if (isHiddenIp(db, ip)) return noContent();
  const status = getAuthStatus();
  const dataDir = status.configured ? dirname(status.settings.dbPath) : null;
  if (!userId && dataDir && (await isDataCenterIp(ip, dataDir))) return noContent();
  recordHit(db, hit, {
    address: clientAddress(request),
    ip,
    country: dataDir ? await countryOf(ip, dataDir) : null,
    userAgent: request.headers.get('user-agent') ?? '',
    userId,
    plan: userId ? subject.planId : null,
  });
  return noContent();
});
