/**
 * Page-range parsing shared by Merge, Split, Extract, Delete, etc.
 * Page numbers in user input are 1-based; returned indices are 0-based.
 */

export class PageRangeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PageRangeError';
  }
}

export interface ParsedRange {
  /** 0-based inclusive start. */
  start: number;
  /** 0-based inclusive end. */
  end: number;
}

const TOKEN = /^(\d+)?\s*(?:(-)\s*(\d+)?)?$/;

/**
 * Parse "1-3, 5, 9-" style input. Supports open ranges ("9-" = 9..last,
 * "-3" = 1..3) and "last"/"end" as the last page. Throws PageRangeError with a
 * user-friendly message on invalid input.
 */
export function parseRanges(input: string, pageCount: number): ParsedRange[] {
  if (pageCount < 1) throw new PageRangeError('The document has no pages.');
  const normalized = input.replace(/\b(last|end)\b/gi, String(pageCount)).replace(/[–—]/g, '-');
  const parts = normalized
    .split(/[,;]/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length === 0) throw new PageRangeError('Enter at least one page or range, e.g. 1-3, 5.');
  return parts.map((part) => {
    const m = TOKEN.exec(part);
    if (!m || (!m[1] && !m[3] && !m[2])) throw new PageRangeError(`“${part}” is not a valid page or range.`);
    const from = m[1] ? Number(m[1]) : 1;
    const to = m[2] ? (m[3] ? Number(m[3]) : pageCount) : from;
    if (from < 1 || to < 1) throw new PageRangeError('Page numbers start at 1.');
    if (from > pageCount || to > pageCount) {
      throw new PageRangeError(
        `Page ${Math.max(from, to)} does not exist — the document has ${pageCount} pages.`,
      );
    }
    if (from > to) throw new PageRangeError(`“${part}” goes backwards. Use ${to}-${from} instead.`);
    return { start: from - 1, end: to - 1 };
  });
}

/** Flatten ranges into 0-based page indices (keeps order, allows repeats). */
export function rangesToIndices(ranges: ParsedRange[]): number[] {
  const out: number[] = [];
  for (const r of ranges) for (let i = r.start; i <= r.end; i++) out.push(i);
  return out;
}

/** Parse input into a de-duplicated, sorted list of 0-based page indices. */
export function parsePageSelection(input: string, pageCount: number): number[] {
  return [...new Set(rangesToIndices(parseRanges(input, pageCount)))].sort((a, b) => a - b);
}

/** Format 0-based indices compactly as 1-based ranges: [0,1,2,4] → "1-3, 5". */
export function formatIndices(indices: number[]): string {
  const sorted = [...new Set(indices)].sort((a, b) => a - b);
  const parts: string[] = [];
  for (let i = 0; i < sorted.length; i++) {
    const start = sorted[i];
    let end = start;
    while (i + 1 < sorted.length && sorted[i + 1] === end + 1) end = sorted[++i];
    parts.push(start === end ? `${start + 1}` : `${start + 1}-${end + 1}`);
  }
  return parts.join(', ');
}

/** Split [0..pageCount) into consecutive chunks of `size` pages. */
export function chunkPages(pageCount: number, size: number): number[][] {
  if (!Number.isInteger(size) || size < 1)
    throw new PageRangeError('Chunk size must be a whole number of at least 1.');
  const groups: number[][] = [];
  for (let start = 0; start < pageCount; start += size) {
    groups.push(Array.from({ length: Math.min(size, pageCount - start) }, (_, i) => start + i));
  }
  return groups;
}
