import { NO_STORE } from '@/services/api/errors';
import { getCapabilities } from '@/services/capabilities';
import { getPublicAuthInfo } from '@/services/auth/instance';

export const dynamic = 'force-dynamic';

/**
 * GET /api/health — liveness plus which optional services are configured (booleans and provider names
 * only, never values). `accounts` says whether sign-in is on, which providers have credentials and
 * whether verification/reset emails can be sent.
 */
export function GET() {
  const { configured, providers, canSendEmail } = getPublicAuthInfo();
  return Response.json(
    { status: 'ok', capabilities: getCapabilities(), accounts: { configured, providers, canSendEmail } },
    { headers: NO_STORE },
  );
}
