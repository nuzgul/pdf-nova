import { describe, expect, it } from 'vitest';
import { joinPieces, parseMarkup, toBatches, toMarkup, toPieces } from './markup';

describe('translation markup', () => {
  it('round-trips headings, list items and paragraphs, escaping look-alike markers', () => {
    const markup = toMarkup([
      { kind: 'heading1', text: 'Service  Agreement' },
      { kind: 'paragraph', text: 'This agreement starts\non 1 May.' },
      { kind: 'bullet', text: 'Monthly fee' },
      { kind: 'paragraph', text: '- not a list item' },
      { kind: 'paragraph', text: '   ' },
      { kind: 'heading2', text: 'Signatures' },
    ]);
    expect(markup).toBe(
      '# Service Agreement\n\nThis agreement starts on 1 May.\n\n- Monthly fee\n\n\\- not a list item\n\n## Signatures',
    );
    expect(parseMarkup(markup)).toEqual([
      { kind: 'heading1', text: 'Service Agreement' },
      { kind: 'paragraph', text: 'This agreement starts on 1 May.' },
      { kind: 'bullet', text: 'Monthly fee' },
      { kind: 'paragraph', text: '- not a list item' },
      { kind: 'heading2', text: 'Signatures' },
    ]);
  });

  it('round-trips marker-like text in every kind of block without stray backslashes', () => {
    const blocks = (['heading1', 'heading2', 'bullet', 'paragraph'] as const).flatMap((kind) =>
      ['- dash', '# hash', '## hashes', '\\path', 'plain'].map((text) => ({ kind, text })),
    );
    expect(parseMarkup(toMarkup(blocks))).toEqual(blocks);
  });

  it('splits long pages between paragraphs, and inside a paragraph only when it must', () => {
    const para = (n: number, len: number) => `P${n} ${'x'.repeat(len - 3)}`;
    const pieces = toPieces(
      [
        { page: 1, markup: [para(1, 40), para(2, 40), para(3, 40)].join('\n\n') },
        { page: 2, markup: '' },
        { page: 3, markup: `${'word '.repeat(30).trim()}` },
      ],
      90,
    );
    expect(pieces.map((p) => [p.page, p.glue, p.text.length])).toEqual([
      [1, '\n\n', 82], // two paragraphs fit together
      [1, '\n\n', 40],
      [3, '\n\n', 89], // one long paragraph cut at a space…
      [3, ' ', 59], // …and continued with a space, not a paragraph break
    ]);
    expect(pieces.map((p) => p.id)).toEqual([0, 1, 2, 3]);
  });

  it('batches pieces within limits and joins translated parts back into pages', () => {
    const pieces = toPieces(
      [
        { page: 1, markup: 'a'.repeat(50) },
        { page: 2, markup: 'b'.repeat(50) },
        { page: 3, markup: 'c'.repeat(30) },
      ],
      100,
    );
    expect(toBatches(pieces, 100, 10).map((b) => b.map((p) => p.page))).toEqual([[1, 2], [3]]);
    expect(toBatches(pieces, 1000, 2).map((b) => b.map((p) => p.page))).toEqual([[1, 2], [3]]);

    const split = toPieces([{ page: 4, markup: `${'one '.repeat(20).trim()}\n\nTwo` }], 50);
    const done = joinPieces(split, new Map(split.map((p) => [p.id, p.text.toUpperCase()])));
    expect(done.get(4)).toBe(`${'ONE '.repeat(12).trim()} ${'ONE '.repeat(8).trim()}\n\nTWO`);
    // A page with a missing part is not shown half translated.
    expect(joinPieces(split, new Map([[split[0].id, 'x']])).has(4)).toBe(false);
  });
});
