import { isLocale } from '@/i18n/config';
import { apiRoute, ApiError, NO_STORE } from '@/services/api/errors';
import { getAnonymousSubject, resolveSubject } from '@/services/api/subject';
import { getAuth, getAuthStatus } from '@/services/auth/instance';
import { readSession, readSessionWithCookies } from '@/services/auth/session';
import { assertSameOrigin } from '@/services/auth/sessions';
import { readJsonBody } from '@/services/auth/handler';
import { aiAllowance } from '@/services/admin/enforce';

export const dynamic = 'force-dynamic';

/**
 * GET /api/account/me — the minimum the header menu needs: whether accounts exist here and who is
 * signed in, and the plan that unlocks paid tools for this visitor. Replaces Better Auth's /get-session, which would hand the session token to the page's JavaScript.
 */
export const GET = apiRoute('account/me', async (request) => {
  if (!getAuthStatus().configured)
    return Response.json(
      { configured: false, user: null, plan: getAnonymousSubject().planId },
      { headers: NO_STORE },
    );
  const { session, responseHeaders } = await readSessionWithCookies(request.headers);
  const headers = new Headers(NO_STORE);
  // A session that was just refreshed comes with a renewed cookie.
  for (const cookie of responseHeaders?.getSetCookie() ?? []) headers.append('set-cookie', cookie);
  const subject = await resolveSubject(request);
  return Response.json(
    {
      configured: true,
      user: session ? { name: session.user.name, email: session.user.email } : null,
      plan: subject.planId,
      ...(session
        ? {
            preferences: session.user.preferences,
            aiAllowance: await aiAllowance(subject, session.user.id),
          }
        : {}),
    },
    { headers },
  );
});

/**
 * PATCH /api/account/me { locale?, theme? } — saves the signed-in person's language/theme choice so their
 * other devices use it. Only known values are accepted.
 */
export const PATCH = apiRoute('account/me', async (request) => {
  assertSameOrigin(request);
  const session = await readSession(request.headers);
  // A guest's choice lives in the browser only: nothing to save (204, not a 401 in the console on every switch).
  if (!session) return new Response(null, { status: 204, headers: NO_STORE });
  const body = (await readJsonBody(request)) as { locale?: unknown; theme?: unknown } | null;
  const update: { locale?: string; theme?: string } = {};
  if (body && 'locale' in body) {
    if (!isLocale(body.locale)) throw new ApiError('BAD_REQUEST', 'api.invalidOptions');
    update.locale = body.locale;
  }
  if (body && 'theme' in body) {
    if (body.theme !== 'light' && body.theme !== 'dark')
      throw new ApiError('BAD_REQUEST', 'api.invalidOptions');
    update.theme = body.theme;
  }
  if (!update.locale && !update.theme) throw new ApiError('BAD_REQUEST', 'api.invalidOptions');
  const auth = await getAuth();
  if (!auth) throw new ApiError('NOT_CONFIGURED', 'api.accountsNotConfigured');
  await (await auth.$context).internalAdapter.updateUser(session.user.id, update);
  return Response.json({ ok: true }, { headers: NO_STORE });
});
