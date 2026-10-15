import { fmt, type Plural } from './format';

/**
 * Number and plural formatting in the page language (client-safe, no dictionaries). Pass the `locale` from
 * `useI18n()` / `getT()`. Arabic uses Western digits, as the rest of the site does.
 */
export function intlLocale(locale: string): string {
  return locale === 'ar' ? 'ar-u-nu-latn' : locale;
}

const numberFormats = new Map<string, Intl.NumberFormat>();
const pluralRules = new Map<string, Intl.PluralRules>();

/** `1234.5` → "1,234.5" (en), "1 234,5" (fr). */
export function formatNumber(locale: string, value: number, options?: Intl.NumberFormatOptions): string {
  const key = options ? `${locale}|${JSON.stringify(options)}` : locale;
  let format = numberFormats.get(key);
  if (!format) {
    format = new Intl.NumberFormat(intlLocale(locale), options);
    numberFormats.set(key, format);
  }
  return format.format(value);
}

/**
 * The text of `message` for `count` in `locale`, with `{count}` (formatted) and any other `values` filled in:
 * `plural('fr', t.pages, 3)` → "3 pages".
 */
export function plural(
  locale: string,
  message: Plural,
  count: number,
  values?: Record<string, string | number>,
): string {
  let rules = pluralRules.get(locale);
  if (!rules) {
    rules = new Intl.PluralRules(intlLocale(locale));
    pluralRules.set(locale, rules);
  }
  const text = message[rules.select(count) as keyof Plural] || message.other;
  return fmt(text, { ...values, count: formatNumber(locale, count) });
}
