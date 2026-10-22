import { apiRoute, ApiError, NO_STORE } from '@/services/api/errors';
import { assertRateLimit } from '@/services/api/rate-limit';
import { setAccountPassword } from '@/services/auth/account-security';
import { getAuth } from '@/services/auth/instance';
import { readSession } from '@/services/auth/session';
import { assertSameOrigin } from '@/services/auth/sessions';
import { readJsonBody } from '@/services/auth/handler';

export const dynamic = 'force-dynamic';

/**
 * POST /api/account/password  { "newPassword": "…" } — adds a password to an account that has none (it signed up
 * with Google, Microsoft, Apple or Facebook), so the person can also sign in with their email. Better Auth only
 * offers this on the server, so the site has this route; the rules are in setAccountPassword.
 */
export const POST = apiRoute('account/password', async (request) => {
  assertSameOrigin(request);
  assertRateLimit(request, 'auth');
  const session = await readSession(request.headers);
  const auth = await getAuth();
  if (!session || !auth) throw new ApiError('UNAUTHORIZED', 'api.signInToAddPassword');
  const body = (await readJsonBody(request)) as { newPassword?: unknown } | null;
  await setAccountPassword(auth, request.headers, session, body?.newPassword);
  return Response.json({ ok: true }, { headers: NO_STORE });
});
