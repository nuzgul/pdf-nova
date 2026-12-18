import { PageRangeError, parseRanges, rangesToIndices } from '@/lib/pdf/ranges';
import type { WorkFile } from '@/features/workspace/useWorkFiles';

/** Per-document merge plan derived from the user's range text and rotations. */
export interface DocPlan {
  file: WorkFile;
  rangeText: string;
  /** Shown with errorText(). */
  rangeError: PageRangeError | null;
  /** 0-based page indices to include, in order. */
  pages: number[];
  /** Extra clockwise rotation per source page index. */
  rotations: Record<number, number>;
}

export function buildPlan(file: WorkFile, rangeText: string, rotations: Record<number, number>): DocPlan {
  const count = file.pageCount ?? 0;
  const all = Array.from({ length: count }, (_, i) => i);
  if (!rangeText.trim()) return { file, rangeText, rangeError: null, pages: all, rotations };
  try {
    return {
      file,
      rangeText,
      rangeError: null,
      pages: rangesToIndices(parseRanges(rangeText, count)),
      rotations,
    };
  } catch (err) {
    if (!(err instanceof PageRangeError)) throw err;
    return { file, rangeText, rangeError: err, pages: all, rotations };
  }
}
