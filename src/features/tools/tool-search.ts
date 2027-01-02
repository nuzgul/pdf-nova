/**
 * Tool search shared by the header search field, the tool finder dialog and the directory's list view.
 * Pure functions (no React, no DOM): the tool index route uses `normalizeSearch` too, so both sides of a
 * comparison are folded the same way.
 */

/** What a search needs from a tool-index entry (`/tools-index/<locale>.json`). */
export interface SearchableTool {
  name: string;
  /** Already folded by the index route with `normalizeSearch`. */
  terms: string;
  available?: boolean;
}

/**
 * Lower-case, accent-free form of a text: "Sécurité" → "securite", "Größe" → "grosse", Arabic without vowel
 * marks and with one spelling for alef and ta marbuta. Punctuation becomes spaces.
 */
export function normalizeSearch(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/ß/g, 'ss')
      .normalize('NFD')
      // Latin combining accents; Arabic vowel marks, hamza/madda marks and tatweel.
      .replace(/[̀-ًͯ-ٰٟـ]/g, '')
      .replace(/ة/g, 'ه') // ة → ه
      .replace(/ى/g, 'ي') // ى → ي
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
      .trim()
  );
}

/** True when a word of `text` starts with `token` (both folded). */
function wordStarts(text: string, token: string): boolean {
  return text.startsWith(token) || text.includes(` ${token}`);
}

function tokenScore(name: string, terms: string, token: string): number {
  if (wordStarts(name, token)) return 30;
  if (name.includes(token)) return 20;
  if (wordStarts(terms, token)) return 10;
  if (terms.includes(token)) return 5;
  return 0;
}

/**
 * Tools matching every word of the query, best first: a word that starts a word of the name counts most, then
 * a match inside the name, then the description and search synonyms. Tools that are not available yet come
 * after the ones that work. An empty query gives no result.
 */
export function searchTools<T extends SearchableTool>(entries: readonly T[], query: string, limit = 8): T[] {
  const q = normalizeSearch(query);
  if (!q) return [];
  const tokens = q.split(' ');
  const hits: { entry: T; score: number; order: number }[] = [];
  entries.forEach((entry, order) => {
    const name = normalizeSearch(entry.name);
    let score = 0;
    for (const token of tokens) {
      const s = tokenScore(name, entry.terms, token);
      if (s === 0) return;
      score += s;
    }
    if (name === q) score += 60;
    else if (name.startsWith(q)) score += 40;
    else if (name.includes(q)) score += 20;
    if (entry.available === false) score -= 25;
    hits.push({ entry, score, order });
  });
  return hits
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .slice(0, limit)
    .map((h) => h.entry);
}

/**
 * The parts of `label` that match the query, as [start, end) ranges in the ORIGINAL string, for highlighting.
 * Each query word marks its first match (a word start first). Accents and case are ignored like in the search.
 */
export function matchRanges(label: string, query: string): [number, number][] {
  const tokens = normalizeSearch(query).split(' ').filter(Boolean);
  if (tokens.length === 0) return [];
  // Fold one character at a time, remembering where each folded character came from.
  let folded = '';
  const origin: number[] = [];
  let i = 0;
  for (const ch of label) {
    // A separator must stay one space so word starts line up; `normalizeSearch` alone would trim it away.
    const f = normalizeSearch(ch) || (/[^\p{L}\p{N}\p{M}]/u.test(ch) ? ' ' : '');
    for (const c of f) {
      folded += c;
      origin.push(i);
    }
    i += ch.length;
  }
  const ranges: [number, number][] = [];
  for (const token of tokens) {
    let at = -1;
    if (folded.startsWith(token)) at = 0;
    else {
      const wordStart = folded.indexOf(` ${token}`);
      at = wordStart >= 0 ? wordStart + 1 : folded.indexOf(token);
    }
    if (at < 0) continue;
    const start = origin[at];
    const lastChar = origin[at + token.length - 1];
    // End after the last matched original character (and any accents that follow it).
    let end = lastChar + String.fromCodePoint(label.codePointAt(lastChar)!).length;
    while (end < label.length && /\p{M}/u.test(label[end])) end += 1;
    ranges.push([start, end]);
  }
  // Sorted and merged, so the caller can slice the label in one pass.
  ranges.sort((a, b) => a[0] - b[0]);
  const merged: [number, number][] = [];
  for (const r of ranges) {
    const last = merged[merged.length - 1];
    if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1]);
    else merged.push([r[0], r[1]]);
  }
  return merged;
}
