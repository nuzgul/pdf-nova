/**
 * Dictionary comparison used by `npm run i18n:check` and the unit tests. Pure functions, no I/O.
 * - missing:    the key exists in English but not in the translation (falls back to English)
 * - empty:      the translation is '' (falls back to English)
 * - extra:      the translation has a key English does not (a typo or a removed key — never shown)
 * - mismatched: wrong type, a list of a different length, or different {placeholders} (falls back or breaks)
 * Plurals (see `Plural`) must have every category the target language uses for whole numbers up to 1000
 * (fr: one/other; ar: zero/one/two/few/many/other); placeholders are compared on `other` only.
 */
import { isPlural, PLURAL_CATEGORIES } from './format';

export interface KeyReport {
  total: number;
  missing: string[];
  empty: string[];
  extra: string[];
  mismatched: string[];
}

function emptyReport(): KeyReport {
  return { total: 0, missing: [], empty: [], extra: [], mismatched: [] };
}

const placeholders = (text: string) =>
  [...text.matchAll(/\{(\w+)\}/g)]
    .map((m) => m[1])
    .sort()
    .join(',');

/** Plural categories `locale` needs for whole numbers 0–1000 (rarer ones, like French `many`, fall back to `other`). */
export function pluralCategories(locale: string): string[] {
  const rules = new Intl.PluralRules(locale);
  const used = new Set<string>(['other']);
  for (let n = 0; n <= 1000; n++) used.add(rules.select(n));
  return PLURAL_CATEGORIES.filter((c) => used.has(c));
}

export function compareMessages(
  source: unknown,
  target: unknown,
  path = '',
  report = emptyReport(),
  locale = 'en',
): KeyReport {
  if (isPlural(source)) {
    if (target !== undefined && (!target || typeof target !== 'object' || Array.isArray(target))) {
      report.total += pluralCategories(locale).length;
      report.mismatched.push(`${path} (not a plural object)`);
      return report;
    }
    const t = target as Record<string, unknown> | undefined;
    for (const category of pluralCategories(locale)) {
      report.total++;
      const value = t?.[category];
      const at = `${path}.${category}`;
      if (value === undefined) report.missing.push(at);
      else if (typeof value !== 'string') report.mismatched.push(`${at} (not text)`);
      else if (!value.trim()) report.empty.push(at);
    }
    for (const key of Object.keys(t ?? {}))
      if (!(PLURAL_CATEGORIES as readonly string[]).includes(key)) report.extra.push(`${path}.${key}`);
    const other = t?.other;
    if (typeof other === 'string' && other.trim() && placeholders(source.other) !== placeholders(other))
      report.mismatched.push(
        `${path}.other (placeholders {${placeholders(source.other)}} vs {${placeholders(other)}})`,
      );
    return report;
  }
  if (typeof source === 'string') {
    report.total++;
    if (target === undefined) report.missing.push(path);
    else if (typeof target !== 'string') report.mismatched.push(`${path} (not text)`);
    // An empty English text (e.g. a table's action column) needs no translation.
    else if (!target.trim()) {
      if (source.trim()) report.empty.push(path);
    } else if (placeholders(source) !== placeholders(target))
      report.mismatched.push(`${path} (placeholders {${placeholders(source)}} vs {${placeholders(target)}})`);
    return report;
  }
  if (Array.isArray(source)) {
    if (target === undefined) {
      source.forEach((item, i) => compareMessages(item, undefined, `${path}[${i}]`, report, locale));
    } else if (!Array.isArray(target) || target.length !== source.length) {
      report.total += countStrings(source);
      report.mismatched.push(`${path} (list of ${source.length} expected)`);
    } else {
      source.forEach((item, i) => compareMessages(item, target[i], `${path}[${i}]`, report, locale));
    }
    return report;
  }
  if (source && typeof source === 'object') {
    const t =
      target && typeof target === 'object' && !Array.isArray(target)
        ? (target as Record<string, unknown>)
        : undefined;
    if (target !== undefined && !t) report.mismatched.push(`${path} (not an object)`);
    for (const [key, value] of Object.entries(source)) {
      compareMessages(value, t?.[key], path ? `${path}.${key}` : key, report, locale);
    }
    for (const key of Object.keys(t ?? {})) {
      if (!(key in source)) report.extra.push(path ? `${path}.${key}` : key);
    }
  }
  return report;
}

function countStrings(value: unknown): number {
  if (typeof value === 'string') return 1;
  if (Array.isArray(value)) return value.reduce((n: number, v) => n + countStrings(v), 0);
  if (value && typeof value === 'object')
    return Object.values(value).reduce((n: number, v) => n + countStrings(v), 0);
  return 0;
}

/** Structural problems that should fail the check (missing/empty only fall back to English). */
export function hasErrors(report: KeyReport): boolean {
  return report.extra.length > 0 || report.mismatched.length > 0;
}
