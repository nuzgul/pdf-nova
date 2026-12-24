import { apiRoute, ApiError, NO_STORE } from '@/services/api/errors';
import { assertRateLimit } from '@/services/api/rate-limit';
import { deleteAccountWithChecks } from '@/services/auth/account-security';
import { getAppDatabase, getAuth } from '@/services/auth/instance';
import { readSession } from '@/services/auth/session';
import { assertSameOrigin } from '@/services/auth/sessions';
import { readJsonBody } from '@/services/auth/handler';

export const dynamic = 'force-dynamic';

/**
 * POST /api/account/delete  { "password": "…", "code": "123456" } — deletes the signed-in account for good.
 * The password is needed when the account has one, and a current authenticator or backup code when two-factor
 * sign-in is on (Better Auth's own /delete-user is switched off because it would only ask for the password).
 */
export const POST = apiRoute('account/delete', async (request) => {
  assertSameOrigin(request);
  assertRateLimit(request, 'auth');
  const session = await readSession(request.headers);
  const auth = await getAuth();
  if (!session || !auth) throw new ApiError('UNAUTHORIZED', 'api.signInToDelete');
  const body = (await readJsonBody(request)) as { password?: unknown; code?: unknown } | null;
  const authHeaders = await deleteAccountWithChecks(
    auth,
    request.headers,
    session,
    { password: body?.password, code: body?.code },
    await getAppDatabase(),
  );
  const response = Response.json({ ok: true }, { headers: NO_STORE });
  // The account and its sessions are gone: pass on the headers that clear the session cookie.
  for (const cookie of authHeaders.getSetCookie()) response.headers.append('set-cookie', cookie);
  return response;
});
