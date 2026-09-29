import { NO_STORE } from '@/services/api/errors';
import { getCapabilities } from '@/services/capabilities';

export const dynamic = 'force-dynamic';

/** GET /api/health — liveness plus which optional services are configured (booleans only, never values). */
export function GET() {
  return Response.json({ status: 'ok', capabilities: getCapabilities() }, { headers: NO_STORE });
}
