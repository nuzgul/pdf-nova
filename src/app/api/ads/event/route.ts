import {
  AD_PLACEMENTS,
  AD_STATUSES,
  adsensePublisherId,
  type AdPlacement,
  type AdStatus,
} from '@/config/ads';
import { getServerEnv } from '@/lib/env';
import { readSettings } from '@/services/admin/settings';
import { recordAdEvent } from '@/services/ads/ads';
import { readOptionalJson } from '@/services/api/body';
import { ApiError, apiRoute } from '@/services/api/errors';
import { assertRateLimit } from '@/services/api/rate-limit';
import { getAppDatabase } from '@/services/auth/instance';
import { assertSameOrigin } from '@/services/auth/sessions';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * POST /api/ads/event { placement, status: 'requested' | 'filled' | 'unfilled' } → 204.
 * Sent by AdSlot; adds 1 to that day's counter. Nothing else is stored (no id, no IP, no account, no page).
 * Counted only for active placements, so a disabled site cannot be filled with fake numbers.
 */
export const POST = apiRoute('ads-event', async (request) => {
  assertRateLimit(request, 'ads');
  assertSameOrigin(request);
  const body = (await readOptionalJson(request)) as { placement?: unknown; status?: unknown } | null;
  const placement = body?.placement as AdPlacement;
  const status = body?.status as AdStatus;
  if (!AD_PLACEMENTS.includes(placement) || !AD_STATUSES.includes(status))
    throw new ApiError('BAD_REQUEST', { text: 'Unknown placement or status.' });
  const db = await getAppDatabase().catch(() => null);
  const ads = readSettings(db).ads;
  if (
    db &&
    adsensePublisherId(getServerEnv().ADSENSE_PUBLISHER_ID) &&
    ads.enabled &&
    ads.placements[placement].enabled
  )
    recordAdEvent(db, placement, status);
  return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
});
