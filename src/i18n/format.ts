/** Dictionary helpers shared by the server loader, the client provider and the i18n check. */

/** A translation file: same shape as English, every key optional (missing or '' falls back to English). */
export type DeepPartial<T> = T extends string
  ? string
  : T extends readonly (infer U)[]
    ? readonly DeepPartial<U>[]
    : { [K in keyof T]?: DeepPartial<T[K]> };

/** `fmt('Is {tool} free?', { tool: 'Merge PDF' })` → `Is Merge PDF free?`. Unknown placeholders stay as is. */
export function fmt(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (whole, key: string) =>
    key in values ? String(values[key]) : whole,
  );
}

/**
 * English with a translation laid over it. Missing keys, empty strings and arrays of a different length
 * (the English list changed since it was translated) keep the English value; keys English does not have
 * are ignored.
 */
export function mergeMessages<T>(base: T, override: unknown): T {
  if (override === undefined || override === null) return base;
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
