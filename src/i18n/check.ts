/**
 * Dictionary comparison used by `npm run i18n:check` and the unit tests. Pure functions, no I/O.
 * - missing:    the key exists in English but not in the translation (falls back to English)
 * - empty:      the translation is '' (falls back to English)
 * - extra:      the translation has a key English does not (a typo or a removed key — never shown)
 * - mismatched: wrong type, a list of a different length, or different {placeholders} (falls back or breaks)
 */
export interface KeyReport {
  total: number;
  missing: string[];
  empty: string[];
  extra: string[];
  mismatched: string[];
}

export function emptyReport(): KeyReport {
  return { total: 0, missing: [], empty: [], extra: [], mismatched: [] };
}

const placeholders = (text: string) =>
  [...text.matchAll(/\{(\w+)\}/g)]
    .map((m) => m[1])
    .sort()
    .join(',');

export function compareMessages(
  source: unknown,
  target: unknown,
  path = '',
  report = emptyReport(),
): KeyReport {
  if (typeof source === 'string') {
    report.total++;
    if (target === undefined) report.missing.push(path);
    else if (typeof target !== 'string') report.mismatched.push(`${path} (not text)`);
    else if (!target.trim()) report.empty.push(path);
    else if (placeholders(source) !== placeholders(target))
      report.mismatched.push(`${path} (placeholders {${placeholders(source)}} vs {${placeholders(target)}})`);
    return report;
  }
  if (Array.isArray(source)) {
    if (target === undefined) {
      source.forEach((item, i) => compareMessages(item, undefined, `${path}[${i}]`, report));
    } else if (!Array.isArray(target) || target.length !== source.length) {
      report.total += countStrings(source);
      report.mismatched.push(`${path} (list of ${source.length} expected)`);
    } else {
      source.forEach((item, i) => compareMessages(item, target[i], `${path}[${i}]`, report));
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
      compareMessages(value, t?.[key], path ? `${path}.${key}` : key, report);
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
