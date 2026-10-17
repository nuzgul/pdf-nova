/**
 * Locale configuration and URL helpers. Client-safe: no server imports, no dictionaries.
 *
 * URLs: English (the default) is unprefixed (`/merge-pdf`); every other locale is prefixed (`/fr/merge-pdf`).
 * Internally every page lives under `app/[lang]/`; `src/proxy.ts` rewrites unprefixed URLs to `/en/…` and
 * 308-redirects `/en/…` back to the unprefixed URL. See docs/I18N.md.
 */

export const LOCALES = ['en', 'fr', 'es', 'de', 'it', 'ar'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';

/** Each language in its own name (the language switcher shows these). */
export const LOCALE_NAMES: Record<Locale, string> = {
  en: 'English',
  fr: 'Français',
  es: 'Español',
  de: 'Deutsch',
  it: 'Italiano',
  ar: 'العربية',
};

/** Open Graph locale tags. */
export const OG_LOCALES: Record<Locale, string> = {
  en: 'en_US',
  fr: 'fr_FR',
  es: 'es_ES',
  de: 'de_DE',
  it: 'it_IT',
  ar: 'ar_AR',
};

/**
 * Locales whose translation is complete enough to advertise: only these get hreflang links, sitemap
 * entries and indexable pages. Other locales still render (falling back to English text) but stay
 * `noindex` so search engines never see English content labelled as another language.
 * Flip a locale to true once its dictionaries are translated and `npm run i18n:check` is clean.
 */
export const LOCALE_READY: Record<Locale, boolean> = {
  en: true,
  fr: true,
  es: true,
  de: true,
  it: true,
  ar: true,
};

/**
 * The visitor's chosen language: set by the language switcher (and by the account's saved language on a
 * new device). On unprefixed (English) URLs `src/proxy.ts` sends a visitor with this cookie to their language;
 * without it, to the browser's language. Never set automatically from Accept-Language.
 */
export const LANG_COOKIE = 'pdfnova-lang';

/** Remembers a manual language choice for a year (read by src/proxy.ts). Browser only. */
export function rememberLocale(locale: Locale): void {
  document.cookie = `${LANG_COOKIE}=${locale}; Path=/; Max-Age=31536000; SameSite=Lax`;
}

/**
 * The best published locale for an Accept-Language header, or null when none matches. Honours q-values
 * (q=0 means "not this one"); `fr-CA` matches `fr`; the first listed wins on equal q.
 */
export function pickLocale(acceptLanguage: string | null): Locale | null {
  if (!acceptLanguage) return null;
  let best: { locale: Locale; q: number } | null = null;
  for (const part of acceptLanguage.split(',')) {
    const [tag = '', ...params] = part.trim().split(';');
    const base = tag.trim().toLowerCase().split('-')[0];
    const qParam = params.map((p) => p.trim()).find((p) => p.startsWith('q='));
    const q = qParam ? Number(qParam.slice(2)) : 1;
    if (!isLocale(base) || !LOCALE_READY[base] || !(q > 0)) continue;
    if (!best || q > best.q) best = { locale: base, q };
  }
  return best?.locale ?? null;
}

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (LOCALES as readonly string[]).includes(value);
}

export function localeDir(locale: Locale): 'ltr' | 'rtl' {
  return locale === 'ar' ? 'rtl' : 'ltr';
}

/**
 * Split a router pathname (without the base path) into its locale and the locale-free path.
 * `/fr/merge-pdf` → fr + `/merge-pdf`; `/merge-pdf` and `/en/merge-pdf` (the internal, rewritten form
 * seen while prerendering) → en + `/merge-pdf`.
 */
export function splitLocale(pathname: string): { locale: Locale; path: string } {
  const match = /^\/([^/?#]+)(.*)$/.exec(pathname);
  if (match && isLocale(match[1])) return { locale: match[1], path: match[2] || '/' };
  return { locale: DEFAULT_LOCALE, path: pathname || '/' };
}

/**
 * `/merge-pdf` in a locale: unchanged for English, `/fr/merge-pdf` for French, `/fr` for the French home.
 * Query strings and #fragments are kept. Non-root-relative hrefs (https:, mailto:, #id, //host) and API
 * routes are returned unchanged. The base path is added by next/link and the router, not here.
 */
export function localizePath(locale: Locale, href: string): string {
  if (!href.startsWith('/') || href.startsWith('//') || href.startsWith('/api/')) return href;
  if (locale === DEFAULT_LOCALE) return href;
  const rest = /^\/(?=[?#]|$)/.test(href) ? href.slice(1) : href;
  return `/${locale}${rest}`;
}
