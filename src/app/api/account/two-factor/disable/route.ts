import { apiRoute, ApiError, NO_STORE } from '@/services/api/errors';
import { assertRateLimit } from '@/services/api/rate-limit';
import { disableTwoFactorWithCode } from '@/services/auth/account-security';
import { getAuth } from '@/services/auth/instance';
import { readSession } from '@/services/auth/session';
import { assertSameOrigin } from '@/services/auth/sessions';
import { readJsonBody } from '@/services/auth/handler';

export const dynamic = 'force-dynamic';

/**
 * POST /api/account/two-factor/disable  { "password": "…", "code": "123456" } — turns two-factor sign-in off.
 * Needs the password AND a current authenticator or backup code (Better Auth's own endpoint only asks for the
 * password, so that one is switched off and this route calls it after checking both).
 */
export const POST = apiRoute('account/two-factor/disable', async (request) => {
  assertSameOrigin(request);
  assertRateLimit(request, 'auth');
  const session = await readSession(request.headers);
  const auth = await getAuth();
  if (!session || !auth) throw new ApiError('UNAUTHORIZED', 'api.signInToChange');
  const body = (await readJsonBody(request)) as { password?: unknown; code?: unknown } | null;
  const authHeaders = await disableTwoFactorWithCode(auth, request.headers, session.user.id, {
    password: body?.password,
    code: body?.code,
  });
  const response = Response.json({ ok: true }, { headers: NO_STORE });
  // Better Auth swaps the session when two-factor changes: pass the new session cookie on.
  for (const cookie of authHeaders.getSetCookie()) response.headers.append('set-cookie', cookie);
  return response;
});
