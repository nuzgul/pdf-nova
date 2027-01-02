import { getServerEnv } from '@/lib/env';
import { NO_STORE } from '@/services/api/errors';
import { getCapabilities } from '@/services/capabilities';
import { getAppDatabase, getPublicAuthInfo } from '@/services/auth/instance';

export const dynamic = 'force-dynamic';

/** 'ok' when the accounts database answers a read, 'off' when accounts are off, 'error' when it fails. */
async function databaseStatus(configured: boolean): Promise<'ok' | 'off' | 'error'> {
  if (!configured) return 'off';
  try {
    const db = await getAppDatabase();
    if (!db) return 'error';
    db.prepare('SELECT 1 FROM user LIMIT 1').get();
    return 'ok';
  } catch {
    return 'error';
  }
}

/**
 * GET /api/health — liveness plus which optional services are configured (booleans and provider names
 * only, never values). `accounts` says whether sign-in is on, which providers have credentials and
 * whether verification/reset emails can be sent; `revision` is the deployed git commit (scripts/deploy.sh). When accounts are on and their database does not answer,
 * the answer is 503 with status "error", so the watchdog (deploy/watchdog) mails the owner.
 */
export async function GET() {
  const { configured, providers, canSendEmail } = getPublicAuthInfo();
  const database = await databaseStatus(configured);
  return Response.json(
    {
      status: database === 'error' ? 'error' : 'ok',
      revision: getServerEnv().APP_REVISION ?? null,
      database,
      capabilities: getCapabilities(),
      accounts: { configured, providers, canSendEmail },
    },
    { status: database === 'error' ? 503 : 200, headers: NO_STORE },
  );
}
