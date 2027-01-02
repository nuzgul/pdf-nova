import { apiRoute, ApiError } from '@/services/api/errors';
import { assertRateLimit } from '@/services/api/rate-limit';
import { exportAccountData } from '@/services/account/export';
import { getAppDatabase } from '@/services/auth/instance';
import { readSession } from '@/services/auth/session';

export const dynamic = 'force-dynamic';

/**
 * GET /api/account/export — the signed-in person's data as a JSON download (GDPR Art. 15 and 20).
 * A GET that only reads; the session cookie is SameSite, so a cross-site page cannot read the answer.
 */
export const GET = apiRoute('account/export', async (request) => {
  assertRateLimit(request, 'auth');
  const session = await readSession(request.headers);
  const db = await getAppDatabase();
  if (!session || !db) throw new ApiError('UNAUTHORIZED', 'api.signInToExport');
  const now = new Date();
  const body = JSON.stringify(exportAccountData(db, session.user.id, now), null, 2);
  return new Response(body, {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Disposition': `attachment; filename="pdf-nova-data-${now.toISOString().slice(0, 10)}.json"`,
      'Cache-Control': 'no-store',
    },
  });
});
