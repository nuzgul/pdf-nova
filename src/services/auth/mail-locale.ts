import { stripBasePath } from '@/config/base-path';
import { isLocale, LANG_COOKIE, pickLocale, splitLocale, type Locale } from '@/i18n/config';

/**
 * The language a request was made in: the page it came from on this site (Referer: `/fr/sign-up` → fr,
 * `/sign-up` → en), else the visitor's saved choice (LANG_COOKIE), else the browser's Accept-Language.
 * Null when nothing tells (e.g. a background job).
 */
export function requestLocale(headers: Headers | null | undefined): Locale | null {
  if (!headers) return null;
  const referer = headers.get('referer');
  const host = headers.get('x-forwarded-host') ?? headers.get('host');
  if (referer && host) {
    try {
      const url = new URL(referer);
      if (url.host === host) return splitLocale(stripBasePath(url.pathname)).locale;
    } catch {
      // Not a URL: ignore it.
    }
  }
  const saved = new RegExp(`(?:^|;\\s*)${LANG_COOKIE}=([^;]+)`).exec(headers.get('cookie') ?? '')?.[1];
  if (isLocale(saved)) return saved;
  return pickLocale(headers.get('accept-language'));
}

/**
 * Language of an email to an account holder: the account's language (`user.locale`: saved at sign-up from the
 * page / browser language, changed by the language switcher), else the request's, else English.
 */
export function mailLocale(user: object | null | undefined, headers?: Headers | null): Locale {
  const saved = user && 'locale' in user ? user.locale : undefined;
  if (isLocale(saved)) return saved;
  return requestLocale(headers) ?? 'en';
}
