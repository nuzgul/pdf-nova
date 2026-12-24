export interface DiffPart {
  kind: 'same' | 'removed' | 'added';
  text: string;
}
/** Bounded word-level LCS. Very large changed spans use a disclosed coarse replacement. */
export function compareText(original: string, revised: string, ignoreWhitespace = false) {
  if (ignoreWhitespace) {
    original = original.replace(/\s+/g, ' ').trim();
    revised = revised.replace(/\s+/g, ' ').trim();
  }
  const a = original.split(/(\s+)/).filter(Boolean),
    b = revised.split(/(\s+)/).filter(Boolean);
  let start = 0,
    end = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) start++;
  while (end < a.length - start && end < b.length - start && a[a.length - 1 - end] === b[b.length - 1 - end])
    end++;
  const x = a.slice(start, a.length - end),
    y = b.slice(start, b.length - end);
  const parts: DiffPart[] = [];
  const append = (kind: DiffPart['kind'], text: string) => {
    if (!text) return;
    const last = parts.at(-1);
    if (last?.kind === kind) last.text += text;
    else parts.push({ kind, text });
  };
  append('same', a.slice(0, start).join(''));
  const coarse = (x.length + 1) * (y.length + 1) > 2_000_000;
  if (coarse) {
    append('removed', x.join(''));
    append('added', y.join(''));
  } else {
    const cols = y.length + 1,
      grid = new Uint32Array((x.length + 1) * cols);
    for (let i = x.length - 1; i >= 0; i--)
      for (let j = y.length - 1; j >= 0; j--)
        grid[i * cols + j] =
          x[i] === y[j]
            ? 1 + grid[(i + 1) * cols + j + 1]
            : Math.max(grid[(i + 1) * cols + j], grid[i * cols + j + 1]);
    let i = 0,
      j = 0;
    while (i < x.length || j < y.length) {
      if (i < x.length && j < y.length && x[i] === y[j]) {
        append('same', x[i++]);
        j++;
      } else if (i < x.length && (j === y.length || grid[(i + 1) * cols + j] >= grid[i * cols + j + 1]))
        append('removed', x[i++]);
      else append('added', y[j++]);
    }
  }
  append('same', end ? a.slice(a.length - end).join('') : '');
  return { parts, coarse, changed: parts.some((p) => p.kind !== 'same') };
}
