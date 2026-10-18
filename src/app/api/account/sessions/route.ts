import { apiRoute, ApiError, NO_STORE } from '@/services/api/errors';
import { readSession } from '@/services/auth/session';
import { assertSameOrigin, listSessionSummaries, revokeSessionById } from '@/services/auth/sessions';
import { readJsonBody } from '@/services/auth/handler';

export const dynamic = 'force-dynamic';

async function requireSession(request: Request) {
  const session = await readSession(request.headers);
  if (!session) throw new ApiError('UNAUTHORIZED', 'api.signInToSeeSessions');
  return session;
}

/** GET /api/account/sessions — the signed-in user's active sessions (no tokens). */
export const GET = apiRoute('account/sessions', async (request) => {
  const session = await requireSession(request);
  const sessions = await listSessionSummaries(session.user.id, session.sessionId);
  return Response.json({ sessions }, { headers: NO_STORE });
});

/** DELETE /api/account/sessions  { "id": "<session id>" } — sign one of the user's other sessions out. */
export const DELETE = apiRoute('account/sessions', async (request) => {
  assertSameOrigin(request);
  const session = await requireSession(request);
  const body = (await readJsonBody(request)) as { id?: unknown } | null;
  if (!body || typeof body.id !== 'string' || body.id.length === 0 || body.id.length > 128) {
    throw new ApiError('BAD_REQUEST', 'api.chooseSession');
  }
  await revokeSessionById(session.user.id, body.id, session.sessionId);
  return Response.json({ ok: true }, { headers: NO_STORE });
});
