/**
 * Translate PDF text handling. Pure — unit tested.
 *
 * Page structure travels as light markup: blocks separated by blank lines,
 * "# " / "## " start headings and "- " list items. Paragraph text that happens
 * to start with a marker is escaped with a backslash.
 */

import type { BlockKind } from '@/lib/convert/pdf-structure';

export interface MarkupBlock {
  kind: BlockKind;
  text: string;
}

const PREFIX: Record<BlockKind, string> = { heading1: '# ', heading2: '## ', bullet: '- ', paragraph: '' };

export function toMarkup(blocks: MarkupBlock[]): string {
  return blocks
    .map((b) => {
      const text = b.text.replace(/\s+/g, ' ').trim();
      if (!text) return '';
      // Only paragraph text can be mistaken for a marker; parseMarkup unescapes paragraphs only.
      if (b.kind !== 'paragraph') return PREFIX[b.kind] + text;
      return /^(#{1,2} |- |\\)/.test(text) ? `\\${text}` : text;
    })
    .filter(Boolean)
    .join('\n\n');
}

export function parseMarkup(markup: string): MarkupBlock[] {
  return markup
    .split(/\n[ \t]*\n/)
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .map((chunk) => {
      if (chunk.startsWith('## ')) return { kind: 'heading2' as const, text: chunk.slice(3).trim() };
      if (chunk.startsWith('# ')) return { kind: 'heading1' as const, text: chunk.slice(2).trim() };
      if (chunk.startsWith('- ')) return { kind: 'bullet' as const, text: chunk.slice(2).trim() };
      return { kind: 'paragraph' as const, text: chunk.startsWith('\\') ? chunk.slice(1) : chunk };
    });
}

/** A piece of a page sent for translation. Long pages are split into parts. */
export interface Piece {
  id: number;
  page: number;
  /** How this part attaches to the previous part of the same page. */
  glue: '\n\n' | ' ';
  text: string;
}

/** Split `text` into parts of at most `max` characters: between paragraphs, else at a space. */
function splitText(text: string, max: number): { glue: Piece['glue']; text: string }[] {
  const parts: { glue: Piece['glue']; text: string }[] = [];
  for (const para of text.split('\n\n')) {
    let rest = para;
    let glue: Piece['glue'] = '\n\n';
    while (rest.length > max) {
      const cut = rest.lastIndexOf(' ', max);
      const at = cut > max / 2 ? cut : max;
      parts.push({ glue, text: rest.slice(0, at).trimEnd() });
      rest = rest.slice(at).trimStart();
      glue = ' ';
    }
    const last = parts.at(-1);
    if (glue === '\n\n' && last && last.text.length + 2 + rest.length <= max) last.text += `\n\n${rest}`;
    else parts.push({ glue, text: rest });
  }
  return parts;
}

/** Pages with text → translation pieces of at most `max` characters each. */
export function toPieces(pages: { page: number; markup: string }[], max: number): Piece[] {
  const pieces: Piece[] = [];
  for (const { page, markup } of pages) {
    if (!markup.trim()) continue;
    for (const part of splitText(markup, max)) pieces.push({ id: pieces.length, page, ...part });
  }
  return pieces;
}

/** Group pieces into request batches (in order) within the character and item limits. */
export function toBatches(pieces: Piece[], maxChars: number, maxItems: number): Piece[][] {
  const batches: Piece[][] = [];
  let current: Piece[] = [];
  let chars = 0;
  for (const piece of pieces) {
    if (current.length && (chars + piece.text.length > maxChars || current.length >= maxItems)) {
      batches.push(current);
      current = [];
      chars = 0;
    }
    current.push(piece);
    chars += piece.text.length;
  }
  if (current.length) batches.push(current);
  return batches;
}

/** Translated markup per page, joining the parts of split pages. Pages with a missing part are left out. */
export function joinPieces(pieces: Piece[], translated: ReadonlyMap<number, string>): Map<number, string> {
  const pages = new Map<number, string>();
  const incomplete = new Set<number>();
  for (const piece of pieces) {
    const text = translated.get(piece.id);
    if (text === undefined) {
      incomplete.add(piece.page);
      continue;
    }
    const before = pages.get(piece.page);
    pages.set(piece.page, before === undefined ? text : before + piece.glue + text);
  }
  for (const page of incomplete) pages.delete(page);
  return pages;
}
