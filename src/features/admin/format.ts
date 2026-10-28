import { formatNumber, intlLocale, plural } from '@/i18n/intl';
import type { Plural } from '@/i18n/format';

/**
 * Number, date, money and country formatting of the admin dashboard in its language (client-safe). Pages get
 * it from `getAdminText()` as `f`; dates stay in UTC (the server's clock), as the English dashboard showed them.
 */
export function adminFormat(locale: string, text: { none: string; unknownCountry: string }) {
  const tag = intlLocale(locale);
  const dateTime = new Intl.DateTimeFormat(tag, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: 'UTC',
    timeZoneName: 'short',
  });
  const dayOnly = new Intl.DateTimeFormat(tag, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
  const regions = new Intl.DisplayNames([tag], { type: 'region' });
  /** Unparseable values (e.g. a week label) are shown as they are. */
  const when = (format: Intl.DateTimeFormat, value: string | number | null | undefined) => {
    if (value === null || value === undefined || value === '') return text.none;
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? String(value) : format.format(d);
  };
  return {
    locale,
    /** 1234 → "1,234" / "1 234"; null → "—". */
    num: (n: number | null | undefined, options?: Intl.NumberFormatOptions) =>
      n === null || n === undefined ? text.none : formatNumber(locale, n, options),
    /** 0.42 → "42%" (a ratio, not a percentage). */
    pct: (ratio: number, digits = 0) =>
      formatNumber(locale, ratio, { style: 'percent', maximumFractionDigits: digits }),
    /** A timestamp or ISO string → "17 Oct 2026, 21:13 UTC". */
    date: (value: string | number | null | undefined) => when(dateTime, value),
    /** A timestamp, ISO string or "YYYY-MM-DD" day → "17 Oct 2026". */
    day: (value: string | number | null | undefined) => when(dayOnly, value),
    /** US dollars (AI costs): 4 decimals below $1. */
    usd: (n: number | null | undefined) =>
      n === null || n === undefined
        ? text.none
        : formatNumber(locale, n, {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: n < 1 ? 4 : 2,
          }),
    /** Durations: "850 ms", "1.2 s" (unit names in the admin language). */
    ms: (ms: number | null | undefined) =>
      ms === null || ms === undefined
        ? text.none
        : ms < 1000
          ? formatNumber(locale, Math.round(ms), { style: 'unit', unit: 'millisecond' })
          : formatNumber(locale, ms / 1000, { style: 'unit', unit: 'second', maximumFractionDigits: 1 }),
    /** "🇫🇷 France" for an ISO country code in the admin language; "Unknown" when there is none. */
    country: (code: string | null | undefined) => {
      if (!code || !/^[A-Z]{2}$/.test(code)) return text.unknownCountry;
      const flag = String.fromCodePoint(...[...code].map((c) => 0x1f1a5 + c.charCodeAt(0)));
      return `${flag} ${regions.of(code) ?? code}`;
    },
    /** `plural(t.tickets, 3)` → "3 tickets" in the admin language. */
    plural: (message: Plural, count: number, values?: Record<string, string | number>) =>
      plural(locale, message, count, values),
  };
}

export type AdminFormat = ReturnType<typeof adminFormat>;
