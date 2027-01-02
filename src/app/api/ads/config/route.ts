import { adsensePublisherId } from '@/config/ads';
import { getServerEnv } from '@/lib/env';
import { readSettings } from '@/services/admin/settings';
import { adsConfigFor } from '@/services/ads/ads';
import { apiRoute } from '@/services/api/errors';
import { resolveRequester } from '@/services/api/subject';
import { getAppDatabase } from '@/services/auth/instance';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * GET /api/ads/config → { client, placements: { placement: adUnitId } } for Free-plan visitors when ads are on,
 * otherwise { client: null }. Plan-dependent, so never cached by browsers or proxies.
 */
export const GET = apiRoute('ads-config', async (request) => {
  const publisherId = adsensePublisherId(getServerEnv().ADSENSE_PUBLISHER_ID);
  const settings = readSettings(publisherId ? await getAppDatabase().catch(() => null) : null);
  const { subject } = await resolveRequester(request);
  return Response.json(adsConfigFor(publisherId, settings.ads, subject), {
    headers: { 'Cache-Control': 'private, no-store' },
  });
});
