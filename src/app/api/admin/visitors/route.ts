import { isIP } from 'node:net';
import { adminRoute, audit, badRequest, readJson } from '@/services/admin/guard';
import { setHiddenAddress } from '@/services/analytics/analytics';
import { NO_STORE } from '@/services/api/errors';
import { addressOf, clientIp } from '@/services/api/rate-limit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * POST /api/admin/visitors  { action: 'hide', ip? } | { action: 'show', address } (visitors.read)
 * hide: the owner's own address (the given IP, or this request's when none) is no longer recorded and its rows
 * leave the visitor log (IPv6 by /64). show: undoes it. Nothing is deleted. Both are audited.
 */
export const POST = adminRoute('visitors.read', async (request, admin) => {
  const body = await readJson(request);
  if (body.action === 'hide') {
    const ip = typeof body.ip === 'string' ? body.ip.trim() : clientIp(request);
    if (!ip || !isIP(ip)) badRequest('invalidValue');
    const address = addressOf(ip);
    setHiddenAddress(admin.db, address, true);
    audit(admin, 'visitors.hide', { type: 'address', id: address });
  } else if (body.action === 'show' && typeof body.address === 'string') {
    if (setHiddenAddress(admin.db, body.address, false))
      audit(admin, 'visitors.show', { type: 'address', id: body.address });
  } else badRequest('unknownAction');
  return Response.json({ ok: true }, { headers: NO_STORE });
});
