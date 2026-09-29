/**
 * Turn pdf.js text content into readable text or Markdown. Pure — unit tested.
 */
export interface TextItemLike {
  str: string;
  /** pdf.js transform: [a, b, c, d, e, f]; e/f = position, |d| ≈ font size. */
  transform: number[];
  hasEOL?: boolean;
}

export interface PageText {
  page: number;
  lines: { text: string; size: number }[];
}

/** Group items into lines (by baseline) in reading order. */
export function itemsToLines(items: TextItemLike[]): { text: string; size: number }[] {
  const lines: { y: number; x: number; parts: { x: number; str: string }[]; size: number }[] = [];
  for (const item of items) {
    if (!item.str && !item.hasEOL) continue;
    const [, , , d, x, y] = item.transform;
    const size = Math.abs(d) || 10;
    const line = lines.find((l) => Math.abs(l.y - y) <= Math.max(2, size * 0.4));
    if (line) {
      line.parts.push({ x, str: item.str });
      line.size = Math.max(line.size, size);
    } else lines.push({ y, x, parts: [{ x, str: item.str }], size });
  }
  lines.sort((a, b) => b.y - a.y || a.x - b.x);
  return lines
    .map((l) => ({
      text: l.parts
        .sort((a, b) => a.x - b.x)
        .map((p) => p.str)
        .join('')
        .replace(/\s+/g, ' ')
        .trim(),
      size: l.size,
    }))
    .filter((l) => l.text.length > 0);
}

export function toPlainText(pages: PageText[], separators: boolean): string {
  return pages
    .map((p) => (separators ? `--- Page ${p.page} ---\n` : '') + p.lines.map((l) => l.text).join('\n'))
    .join('\n\n')
    .trim();
}

/** Markdown with headings inferred from font size relative to the body text. */
export function toMarkdown(pages: PageText[], separators: boolean): string {
  const sizes = pages.flatMap((p) => p.lines.map((l) => l.size)).sort((a, b) => a - b);
  const body = sizes.length ? sizes[Math.floor(sizes.length / 2)] : 10;
  return pages
    .map((p) => {
      const lines = p.lines.map((l) => {
        if (l.text.length < 120 && l.size >= body * 1.6) return `# ${l.text}`;
        if (l.text.length < 120 && l.size >= body * 1.25) return `## ${l.text}`;
        if (/^[•●▪◦‣-]\s*/.test(l.text)) return `- ${l.text.replace(/^[•●▪◦‣-]\s*/, '')}`;
        return l.text;
      });
      return (separators ? `<!-- Page ${p.page} -->\n` : '') + lines.join('\n\n');
    })
    .join(separators ? '\n\n---\n\n' : '\n\n')
    .trim();
}
