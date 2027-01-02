import { dirname } from 'node:path';
import { countryOf } from '@/services/analytics/geoip';
import { apiRoute } from '@/services/api/errors';
import { assertRateLimit, clientIp } from '@/services/api/rate-limit';
import { getAuthStatus } from '@/services/auth/instance';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * GET /api/geo → { country: "FR" | null } — the visitor's country (ISO 3166-1 alpha-2) from the local DB-IP file,
 * so the Invoice Generator can preset currency and tax. Nothing is stored or logged; null without accounts
 * (no data directory) or when the address is unknown. The IP is the one Apache appended (clientIp).
 */
export const GET = apiRoute('geo', async (request) => {
  assertRateLimit(request, 'analytics');
  const status = getAuthStatus();
  const country = status.configured
    ? await countryOf(clientIp(request), dirname(status.settings.dbPath))
    : null;
  return Response.json({ country }, { headers: { 'Cache-Control': 'private, max-age=3600' } });
});
