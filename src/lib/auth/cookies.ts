/** Name of the session cookie (`COOKIE_PREFIX` in services/auth/auth.ts + Better Auth's `session_token`). */
const SESSION_COOKIE = /(?:^|;\s*)(?:__Secure-)?pdfnova\.session_token=[^;\s]/;

/**
 * Cheap pre-check for requests that may carry a session. Anonymous visitors (almost everyone) skip the
 * database entirely; a forged value just costs one failed lookup.
 */
export function hasSessionCookie(cookieHeader: string | null | undefined): boolean {
  return SESSION_COOKIE.test(cookieHeader ?? '');
}
