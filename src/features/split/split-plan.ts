import { chunkPages, formatIndices, PageRangeError, parseRanges, rangesToIndices } from '@/lib/pdf/ranges';

export type SplitMode = 'ranges' | 'every' | 'single' | 'odd-even' | 'extract';

interface SplitPart {
  /** 0-based page indices in output order. */
  pages: number[];
}

export interface SplitPlan {
  parts: SplitPart[];
  /** Shown with errorText(). */
  error: PageRangeError | null;
}

/** Build the list of output documents for the chosen mode. Pure — unit tested. */
export function planSplit(
  mode: SplitMode,
  pageCount: number,
  opts: { ranges?: string; every?: number },
): SplitPlan {
  try {
    switch (mode) {
      case 'ranges':
        return {
          parts: parseRanges(opts.ranges ?? '', pageCount).map((r) => ({
            pages: rangesToIndices([r]),
          })),
          error: null,
        };
      case 'extract':
        return {
          parts: [{ pages: rangesToIndices(parseRanges(opts.ranges ?? '', pageCount)) }],
          error: null,
        };
      case 'every':
        return { parts: chunkPages(pageCount, opts.every ?? 1).map((pages) => ({ pages })), error: null };
      case 'single':
        return { parts: chunkPages(pageCount, 1).map((pages) => ({ pages })), error: null };
      case 'odd-even': {
        const odd = Array.from({ length: Math.ceil(pageCount / 2) }, (_, i) => i * 2);
        const even = Array.from({ length: Math.floor(pageCount / 2) }, (_, i) => i * 2 + 1);
        return { parts: [{ pages: odd }, ...(even.length ? [{ pages: even }] : [])], error: null };
      }
    }
  } catch (err) {
    if (!(err instanceof PageRangeError)) throw err;
    return { parts: [], error: err };
  }
}

/** Apply a naming pattern: {name}, {n} (01, 02…), {pages} ("1-5", "2_4-5"). `fallback` is used for an empty pattern. */
export function partName(
  pattern: string,
  base: string,
  index: number,
  pages: number[],
  total: number,
  fallback = '{name}_part_{n}',
): string {
  const width = Math.max(2, String(total).length);
  const range = formatIndices(pages).replace(/, /g, '_');
  return (pattern || fallback)
    .replaceAll('{name}', base)
    .replaceAll('{n}', String(index + 1).padStart(width, '0'))
    .replaceAll('{pages}', range);
}
