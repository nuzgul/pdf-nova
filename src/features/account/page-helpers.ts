import 'server-only';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { localizePath } from '@/i18n/config';
import { getLocale } from '@/i18n/server';
import { safeNextPath } from '@/lib/auth/next-url';
import { getPublicAuthInfo } from '@/services/auth/instance';
import { readSession } from '@/services/auth/session';

type Search = Record<string, string | string[] | undefined>;

/** First value of a query parameter. */
export function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/**
 * Common start of the sign-in, sign-up and password pages: what sign-in methods exist, where to go
 * afterwards (validated against open redirects), and an immediate redirect for people already signed in.
 */
export async function authPageContext(searchParams: Promise<Search>) {
  const search = await searchParams;
  const info = getPublicAuthInfo();
  // Without a (valid) `?next=`, people land on their account page in the language they signed in with.
  const next = safeNextPath(first(search.next), localizePath(await getLocale(), '/account'));
  if (info.configured) {
    // A broken account database must not break the sign-in page itself: show the form as signed out.
    const session = await readSession(await headers()).catch(() => null);
    if (session) redirect(next);
  }
  return { info, next, search };
}
