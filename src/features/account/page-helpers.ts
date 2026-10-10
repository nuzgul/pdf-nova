import 'server-only';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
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
  const next = safeNextPath(first(search.next));
  if (info.configured) {
    const session = await readSession(await headers());
    if (session) redirect(next);
  }
  return { info, next, search };
}
