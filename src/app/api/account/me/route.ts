import { apiRoute, NO_STORE } from '@/services/api/errors';
import { getAnonymousSubject, resolveSubject } from '@/services/api/subject';
import { getAuthStatus } from '@/services/auth/instance';
import { readSessionWithCookies } from '@/services/auth/session';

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
  return Response.json(
    {
      configured: true,
      user: session ? { name: session.user.name, email: session.user.email } : null,
      plan: (await resolveSubject(request)).planId,
    },
    { headers },
  );
});
