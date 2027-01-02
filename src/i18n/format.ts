/** Dictionary helpers shared by the server loader, the client provider and the i18n check. */

/** A translation file: same shape as English, every key optional (missing or '' falls back to English). */
export type DeepPartial<T> = T extends string
  ? string
  : T extends readonly (infer U)[]
    ? readonly DeepPartial<U>[]
    : { [K in keyof T]?: DeepPartial<T[K]> };

/**
 * A message that depends on a number: one text per plural category of the language (Intl.PluralRules).
 * English needs `one` and `other`; French `one`/`other`; Arabic `zero`/`one`/`two`/`few`/`many`/`other`.
 * Missing categories use `other`. Mark English entries with `as Plural` so translations may add categories:
 * `pages: { one: '{count} page', other: '{count} pages' } as Plural`. Format with `plural()` (./intl).
 */
export interface Plural {
  zero?: string;
  one?: string;
  two?: string;
  few?: string;
  many?: string;
  other: string;
}

export const PLURAL_CATEGORIES = ['zero', 'one', 'two', 'few', 'many', 'other'] as const;

/** A dictionary object whose keys are all plural categories, `other` included. */
export function isPlural(value: unknown): value is Plural {
  if (!value || typeof value !== 'object' || Array.isArray(value) || !('other' in value)) return false;
  return Object.keys(value).every((k) => (PLURAL_CATEGORIES as readonly string[]).includes(k));
}

/** `fmt('Is {tool} free?', { tool: 'Merge PDF' })` → `Is Merge PDF free?`. Unknown placeholders stay as is. */
export function fmt(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (whole, key: string) =>
    key in values ? String(values[key]) : whole,
  );
}

/**
 * English with a translation laid over it. Missing keys, empty strings and arrays of a different length
 * (the English list changed since it was translated) keep the English value; keys English does not have
 * are ignored (except a plural's extra categories).
 */
export function mergeMessages<T>(base: T, override: unknown): T {
  if (override === undefined || override === null) return base;
  // Plurals: the translation's own categories, all or nothing (never English mixed into another language).
  if (isPlural(base)) {
    if (!isPlural(override) || !override.other.trim()) return base;
    return Object.fromEntries(
      Object.entries(override).filter(([, v]) => typeof v === 'string' && v.trim()),
    ) as T;
  }
  if (typeof base === 'string')
    return (typeof override === 'string' && override.trim() ? override : base) as T;
  if (Array.isArray(base)) {
    if (!Array.isArray(override) || override.length !== base.length) return base;
    return base.map((item, i) => mergeMessages(item, override[i])) as T;
  }
  if (typeof base === 'object' && typeof override === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(base as Record<string, unknown>)) {
      out[key] = mergeMessages(value, (override as Record<string, unknown>)[key]);
    }
    return out as T;
  }
  return base;
}
