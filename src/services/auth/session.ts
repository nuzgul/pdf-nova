import 'server-only';
import { parsePlanId, type PlanId } from '@/lib/entitlements/plans';
import { hasSessionCookie } from '@/lib/auth/cookies';
import { isLocale } from '@/i18n/config';
import type { Preferences } from '@/lib/preferences';
import { getAuth } from './instance';

/** What the site needs to know about the signed-in person. Never contains the session token. */
export interface AccountSession {
  sessionId: string;
  /** When this sign-in started (ms since epoch); used to tell the current session apart. */
  signedInAt: number;
  user: {
    id: string;
    name: string;
    email: string;
    emailVerified: boolean;
    /** Whether signing in asks for a code from the authenticator app (or a backup code). */
    twoFactorEnabled: boolean;
    planId: PlanId;
    /** Saved language/theme choice (null = never chosen while signed in). */
    preferences: Preferences;
  };
}

type RawSession = {
  session: { id: string; createdAt: Date | string };
  user: {
    id: string;
    name: string;
    email: string;
    emailVerified: boolean;
    twoFactorEnabled?: boolean | null;
    plan?: unknown;
    locale?: unknown;
    theme?: unknown;
  };
};

/** Stored text is parsed so an unknown value is simply "not chosen". */
export function parsePreferences(user: { locale?: unknown; theme?: unknown }): Preferences {
  return {
    locale: isLocale(user.locale) ? user.locale : null,
    theme: user.theme === 'light' || user.theme === 'dark' ? user.theme : null,
  };
}

function toAccountSession(raw: RawSession | null | undefined): AccountSession | null {
  if (!raw) return null;
  return {
    sessionId: raw.session.id,
    signedInAt: new Date(raw.session.createdAt).getTime(),
    user: {
      id: raw.user.id,
      name: raw.user.name,
      email: raw.user.email,
      emailVerified: raw.user.emailVerified,
      twoFactorEnabled: raw.user.twoFactorEnabled === true,
      // The stored plan is parsed against the catalogue so unknown text can never grant anything.
      planId: parsePlanId(raw.user.plan),
      preferences: parsePreferences(raw.user),
    },
  };
}

/**
 * The session for these request headers, or null (no cookie, expired, revoked, accounts off).
 * Anonymous requests return without touching the database.
 */
export async function readSession(headers: Headers): Promise<AccountSession | null> {
  if (!hasSessionCookie(headers.get('cookie'))) return null;
  const auth = await getAuth();
  if (!auth) return null;
  return toAccountSession((await auth.api.getSession({ headers })) as RawSession | null);
}

/** Like readSession, plus the headers Better Auth wants sent back (a refreshed session cookie). */
export async function readSessionWithCookies(
  headers: Headers,
): Promise<{ session: AccountSession | null; responseHeaders: Headers | null }> {
  if (!hasSessionCookie(headers.get('cookie'))) return { session: null, responseHeaders: null };
  const auth = await getAuth();
  if (!auth) return { session: null, responseHeaders: null };
  const result = await auth.api.getSession({ headers, returnHeaders: true });
  return { session: toAccountSession(result.response as RawSession | null), responseHeaders: result.headers };
}
