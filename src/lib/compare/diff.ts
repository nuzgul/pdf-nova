/**
 * Diffing for Compare PDF. Pure and unit tested: Myers' O(ND) algorithm over
 * arbitrary tokens, a word-level diff, and page alignment for documents whose
 * pages were inserted or removed.
 */

export type Op = 'equal' | 'delete' | 'insert';

export interface Edit {
  op: Op;
  /** Index range in `a` (for equal/delete) and `b` (for equal/insert). */
  aStart: number;
  aEnd: number;
  bStart: number;
  bEnd: number;
}

/**
 * Shortest edit script between two sequences (Myers 1986), returned as runs.
 * `max` bounds the work: beyond it the remainder is reported as one
 * delete + insert (still correct, just not minimal).
 */
export function diffSequences<T>(
  a: readonly T[],
  b: readonly T[],
  eq: (x: T, y: T) => boolean,
  max = 4000,
): Edit[] {
  // Trim the common prefix and suffix first (cheap and very effective).
  let start = 0;
  while (start < a.length && start < b.length && eq(a[start], b[start])) start++;
  let endA = a.length;
  let endB = b.length;
  while (endA > start && endB > start && eq(a[endA - 1], b[endB - 1])) {
    endA--;
    endB--;
  }
  const n = endA - start;
  const m = endB - start;
  const pairs: [number, number][] = []; // matched (i, j) in the trimmed middle, in order

  if (n > 0 && m > 0) {
    const offset = n + m;
    const v = new Int32Array(2 * offset + 2);
    const trace: Int32Array[] = [];
    let found = -1;
    const limit = Math.min(n + m, max);
    outer: for (let d = 0; d <= limit; d++) {
      trace.push(v.slice());
      for (let k = -d; k <= d; k += 2) {
        let x =
          k === -d || (k !== d && v[offset + k - 1] < v[offset + k + 1])
            ? v[offset + k + 1]
            : v[offset + k - 1] + 1;
        let y = x - k;
        while (x < n && y < m && eq(a[start + x], b[start + y])) {
          x++;
          y++;
        }
        v[offset + k] = x;
        if (x >= n && y >= m) {
          found = d;
          break outer;
        }
      }
    }
    if (found >= 0) {
      // Backtrack through the saved V arrays to recover the matched diagonals.
      let x = n;
      let y = m;
      for (let d = found; d > 0; d--) {
        const prev = trace[d];
        const k = x - y;
        const prevK = k === -d || (k !== d && prev[offset + k - 1] < prev[offset + k + 1]) ? k + 1 : k - 1;
        const prevX = prev[offset + prevK];
        const prevY = prevX - prevK;
        while (x > prevX && y > prevY) {
          x--;
          y--;
          pairs.push([x, y]);
        }
        x = prevX;
        y = prevY;
      }
      while (x > 0 && y > 0) {
        x--;
        y--;
        pairs.push([x, y]);
      }
      pairs.reverse();
    }
  }

  // Turn prefix + matched pairs + suffix into runs.
  const edits: Edit[] = [];
  const push = (op: Op, aStart: number, aEnd: number, bStart: number, bEnd: number) => {
    if (aEnd === aStart && bEnd === bStart) return;
    const last = edits.at(-1);
    if (last && last.op === op && last.aEnd === aStart && last.bEnd === bStart) {
      last.aEnd = aEnd;
      last.bEnd = bEnd;
    } else edits.push({ op, aStart, aEnd, bStart, bEnd });
  };
  push('equal', 0, start, 0, start);
  let i = 0;
  let j = 0;
  for (const [pi, pj] of pairs) {
    push('delete', start + i, start + pi, start + j, start + j);
    push('insert', start + pi, start + pi, start + j, start + pj);
    push('equal', start + pi, start + pi + 1, start + pj, start + pj + 1);
    i = pi + 1;
    j = pj + 1;
  }
  push('delete', start + i, endA, start + j, start + j);
  push('insert', endA, endA, start + j, endB);
  push('equal', endA, a.length, endB, b.length);
  return edits;
}

export interface Word {
  text: string;
  /** Character range in the page text. */
  start: number;
  end: number;
}

/** Split page text into words (punctuation stays attached; whitespace separates). */
export function words(text: string): Word[] {
  const out: Word[] = [];
  for (const m of text.matchAll(/\S+/g))
    out.push({ text: m[0], start: m.index!, end: m.index! + m[0].length });
  return out;
}

const norm = (s: string) => s.normalize('NFKC');

/** Word diff between two page texts. */
export function diffWords(a: string, b: string): { a: Word[]; b: Word[]; edits: Edit[] } {
  const wa = words(a);
  const wb = words(b);
  return { a: wa, b: wb, edits: diffSequences(wa, wb, (x, y) => norm(x.text) === norm(y.text)) };
}

/** Similarity of two page texts (Jaccard over word sets), 0–1. */
export function similarity(a: string, b: string): number {
  const sa = new Set(words(a).map((w) => norm(w.text).toLowerCase()));
  const sb = new Set(words(b).map((w) => norm(w.text).toLowerCase()));
  if (!sa.size && !sb.size) return 1;
  let shared = 0;
  for (const w of sa) if (sb.has(w)) shared++;
  return shared / (sa.size + sb.size - shared);
}

export type PagePair =
  | { kind: 'same' | 'changed'; a: number; b: number }
  | { kind: 'removed'; a: number }
  | { kind: 'added'; b: number };

/**
 * Pair up pages of two versions. Identical pages anchor the alignment; pages
 * between anchors are paired when similar enough, otherwise reported as
 * removed (only in A) or added (only in B).
 */
export function alignPages(a: string[], b: string[], threshold = 0.3): PagePair[] {
  const key = (s: string) => norm(s).replace(/\s+/g, ' ').trim();
  const edits = diffSequences(a.map(key), b.map(key), (x, y) => x === y);
  const out: PagePair[] = [];
  for (let e = 0; e < edits.length; e++) {
    const edit = edits[e];
    if (edit.op === 'equal') {
      for (let k = 0; k < edit.aEnd - edit.aStart; k++)
        out.push({ kind: 'same', a: edit.aStart + k, b: edit.bStart + k });
      continue;
    }
    // Collect the whole gap (a delete and/or insert run) between anchors.
    let aStart = edit.aStart;
    let aEnd = edit.aEnd;
    let bStart = edit.bStart;
    let bEnd = edit.bEnd;
    while (edits[e + 1] && edits[e + 1].op !== 'equal') {
      e++;
      aStart = Math.min(aStart, edits[e].aStart);
      aEnd = Math.max(aEnd, edits[e].aEnd);
      bStart = Math.min(bStart, edits[e].bStart);
      bEnd = Math.max(bEnd, edits[e].bEnd);
    }
    // Greedy in-order pairing by similarity inside the gap.
    let j = bStart;
    for (let i = aStart; i < aEnd; i++) {
      let best = -1;
      let bestScore = threshold;
      for (let k = j; k < bEnd; k++) {
        const score = similarity(a[i], b[k]);
        if (score >= bestScore) {
          best = k;
          bestScore = score;
          if (score === 1) break;
        }
      }
      if (best < 0) {
        out.push({ kind: 'removed', a: i });
        continue;
      }
      for (; j < best; j++) out.push({ kind: 'added', b: j });
      out.push({ kind: 'changed', a: i, b: best });
      j = best + 1;
    }
    for (; j < bEnd; j++) out.push({ kind: 'added', b: j });
  }
  return out;
}
