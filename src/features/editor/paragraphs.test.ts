import { describe, expect, it } from 'vitest';
import { toParagraphs, type TextSegment } from './paragraphs';

/** Helvetica-ish: half an em per character. */
const seg = (text: string, x: number, baseline: number, over: Partial<TextSegment> = {}): TextSegment => ({
  text,
  x,
  baseline,
  w: text.length * (over.size ?? 11) * 0.5,
  size: 11,
  font: 'Helvetica',
  bold: false,
  italic: false,
  color: '#000000',
  sourceFont: 'Helvetica',
  letterSpacing: 0,
  ...over,
});

describe('editor paragraphs', () => {
  it('joins the lines of a paragraph, re-joining hyphenated words, and keeps the heading apart', () => {
    const paragraphs = toParagraphs([
      seg('Terms of service', 72, 100, { size: 18, bold: true }),
      seg('This agreement starts on the first day of the month and con-', 72, 130),
      seg('tinues for twelve months unless either party ends it in', 72, 144),
      seg('writing.', 72, 158),
      seg('A new paragraph begins after the short line.', 72, 186),
    ]);
    expect(paragraphs.map((p) => p.text)).toEqual([
      'Terms of service',
      'This agreement starts on the first day of the month and continues for twelve months unless either party ends it in writing.',
      'A new paragraph begins after the short line.',
    ]);
    const body = paragraphs[1];
    expect(body).toMatchObject({ x: 72, baseline: 130, size: 11, align: 'left', mixed: false });
    expect(body.lineHeight).toBeCloseTo(14 / 11);
    expect(body.lines.map((l) => l.baseline)).toEqual([130, 144, 158]);
    expect(body.h).toBeCloseTo(28 + 11 * 1.18);
  });

  it('keeps a bold word inside its line and edits the line in its main style', () => {
    const [p] = toParagraphs([
      seg('Total due is', 72, 100),
      seg('1,250.00', 72 + 12 * 5.5 + 3, 100, { bold: true }),
      seg('by Friday.', 72 + 20 * 5.5 + 6, 100),
    ]);
    expect(p.text).toBe('Total due is 1,250.00 by Friday.');
    expect(p).toMatchObject({ bold: false, mixed: true });
  });

  it('keeps a word whose first letter is in another font on its line despite float noise in the baseline', () => {
    // The owner's invoice: "M" in one font, "aintenance Site Web" in another, baselines a hair apart.
    const paragraphs = toParagraphs([
      seg('aintenance Site Web', 84.1, 355.186, { size: 12, sourceFont: 'F2' }),
      seg('M', 74.64, 355.18600001, { size: 12, sourceFont: 'F4', w: 9.44 }),
      seg('Other line', 300, 355.18600002, { size: 12, sourceFont: 'F2' }),
    ]);
    expect(paragraphs.map((p) => p.text)).toEqual(['Maintenance Site Web', 'Other line']);
    expect(paragraphs[0]).toMatchObject({ x: 74.64, sourceFont: 'F2', mixed: true });
  });

  it("lists the line's other fonts in its style, not those of a bold word", () => {
    const font = (id: string) => ({
      descriptorId: id,
      resourceName: id,
      objectRef: null,
      path: [],
      glyphs: {},
    });
    const [p] = toParagraphs([
      seg('M', 72, 100, { sourceFont: 'F4', pdfFont: font('F4') }),
      seg('aintenance and', 77.5, 100, { sourceFont: 'F2', pdfFont: font('F2') }),
      seg('bold', 157, 100, { sourceFont: 'F9', pdfFont: font('F9'), bold: true, weight: 700 }),
      seg('text', 183, 100, { sourceFont: 'F2', pdfFont: font('F2') }),
    ]);
    expect(p.text).toBe('Maintenance and bold text');
    expect(p.pdfFont?.descriptorId).toBe('F2');
    expect(p.otherFonts?.map((f) => f.descriptorId)).toEqual(['F4']);
  });

  it('separates columns, list items, other colours and uneven spacing', () => {
    const texts = toParagraphs([
      seg('Left column first line', 50, 100),
      seg('Right column first line', 320, 100),
      seg('Left column second line', 50, 114),
      seg('Right column second line', 320, 114),
      seg('• First item', 50, 160),
      seg('• Second item', 50, 174),
      seg('Red note', 50, 220, { color: '#cc0000' }),
      seg('Black line', 50, 234),
      seg('Far below', 50, 300),
    ]).map((p) => p.text);
    expect(texts).toEqual([
      'Left column first line Left column second line',
      'Right column first line Right column second line',
      '• First item',
      '• Second item',
      'Red note',
      'Black line',
      'Far below',
    ]);
  });

  it('recognises centred paragraphs', () => {
    const mid = (text: string, baseline: number) => seg(text, 300 - (text.length * 5.5) / 2, baseline);
    const [p] = toParagraphs([mid('Thank you for your business', 400), mid('See you next year', 414)]);
    expect(p).toMatchObject({ align: 'center', text: 'Thank you for your business See you next year' });
  });

  it('marks blocks whose lines all reach both edges as justified, but not ragged text', () => {
    // Four lines stretched to 72..300 (Tw 0: e.g. per-word positioning), last line short.
    const justified = toParagraphs([
      seg('Justified text has lines that', 72, 100, { w: 228 }),
      seg('reach both edges of the column', 72, 114, { w: 228.4 }),
      seg('because spacing is stretched', 72, 128, { w: 227.8 }),
      seg('to fit.', 72, 142, { w: 36 }),
    ]);
    expect(justified).toHaveLength(1);
    expect(justified[0].align).toBe('justify');

    const ragged = toParagraphs([
      seg('Ragged text lines', 72, 100, { w: 200 }),
      seg('end wherever the', 72, 114, { w: 192 }),
      seg('words run out.', 72, 128, { w: 150 }),
    ]);
    expect(ragged[0].align).toBe('left');

    // Two lines only: word spacing on the first line is the evidence.
    const tw = toParagraphs([
      seg('Two justified lines with', 72, 100, { w: 228, wordSpacing: 2.5 }),
      seg('word spacing.', 72, 114, { w: 70 }),
    ]);
    expect(tw[0]).toMatchObject({ align: 'justify', wordSpacing: 0 });
    const twoRagged = toParagraphs([seg('Two plain lines that', 72, 100), seg('stay left.', 72, 114)]);
    expect(twoRagged[0].align).toBe('left');
  });

  it('does not merge lines in different fonts, weights, Tc or Tz, but ignores the subset tag', () => {
    const texts = (segments: TextSegment[]) => toParagraphs(segments).map((p) => p.text);
    expect(
      texts([
        seg('Arial body line one', 72, 100, { sourceFont: 'ABCDEF+ArialMT' }),
        seg('Arimo body line two', 72, 114, { sourceFont: 'Arimo-Regular' }),
      ]),
    ).toHaveLength(2);
    expect(
      texts([
        seg('Subset one line', 72, 100, { sourceFont: 'ABCDEF+ArialMT' }),
        seg('Subset two line', 72, 114, { sourceFont: 'BCDEFG+ArialMT' }),
      ]),
    ).toEqual(['Subset one line Subset two line']);
    expect(
      texts([seg('Light line', 72, 100, { weight: 300 }), seg('Regular line', 72, 114, { weight: 400 })]),
    ).toHaveLength(2);
    expect(
      texts([seg('Tracked line', 72, 100, { letterSpacing: 0.5 }), seg('Plain line', 72, 114)]),
    ).toHaveLength(2);
    expect(texts([seg('Scaled line', 72, 100, { hScale: 80 }), seg('Plain line', 72, 114)])).toHaveLength(2);
  });

  it('joins right-to-left pieces in reading order and aligns them right', () => {
    const rtl = { dir: 'rtl' as const };
    const [p] = toParagraphs([
      seg('بالعالم', 100, 100, { ...rtl, w: 40 }),
      seg('مرحبا', 144, 100, { ...rtl, w: 30 }),
    ]);
    expect(p).toMatchObject({ text: 'مرحبا بالعالم', dir: 'rtl', align: 'right', x: 100, w: 74 });

    // A Latin word inside an Arabic line keeps its place; the line stays RTL.
    const [mixed] = toParagraphs([
      seg('Total ', 100, 100, { w: 30 }),
      seg('المجموع:', 130, 100, { ...rtl, w: 50 }),
    ]);
    expect(mixed).toMatchObject({ text: 'المجموع: Total', dir: 'rtl' });

    // Right-aligned RTL lines with ragged left edges form one paragraph.
    const [para] = toParagraphs([
      seg('السطر الأول من الفقرة', 300, 100, { ...rtl, w: 200 }),
      seg('والسطر الثاني', 380, 114, { ...rtl, w: 120 }),
    ]);
    expect(para).toMatchObject({ align: 'right', dir: 'rtl', text: 'السطر الأول من الفقرة والسطر الثاني' });
  });

  it('boxes text by the font ascent and descent, capping very tall line metrics', () => {
    const [p] = toParagraphs([seg('Arial line', 72, 100, { size: 10, ascent: 0.905, descent: -0.212 })]);
    expect(p.y).toBeCloseTo(100 - 9.05);
    expect(p.h).toBeCloseTo(11.17);
    const [naskh] = toParagraphs([seg('Naskh line', 72, 100, { size: 10, ascent: 1.069, descent: -0.634 })]);
    expect(naskh.y).toBeCloseTo(100 - 10.69);
    expect(naskh.h).toBeCloseTo(10 * (1.069 + 0.45));
    const [broken] = toParagraphs([seg('Bad metrics', 72, 100, { size: 10, ascent: 0, descent: 0 })]);
    expect(broken.h).toBeCloseTo(11.8);
  });

  it('groups rotated text in its own frame and returns the box the editor rotates about its centre', () => {
    // Two lines rotated 90° clockwise (reading downwards); the second line sits to the left.
    const page = (x: number, y: number): [number, number] => [300 - y, x]; // rotate 90° then shift
    const pieces = [
      { text: 'Rotated paragraph line one', local: [72, 100] },
      { text: 'and its second line here', local: [72, 114] },
    ].map(({ text, local }) => {
      const [x, baseline] = page(local[0], local[1]);
      return seg(text, x, baseline, { rotation: 90 });
    });
    const paragraphs = toParagraphs([seg('Upright title', 72, 40), ...pieces]);
    expect(paragraphs.map((p) => [p.text, p.rotation ?? 0])).toEqual([
      ['Upright title', 0],
      ['Rotated paragraph line one and its second line here', 90],
    ]);
    const p = paragraphs[1];
    // The first line's start, rotated 90° about the box centre, is where the text starts on the page.
    const [cx, cy] = [p.x + p.w / 2, p.y + p.h / 2];
    const [dx, dy] = [p.lines[0].x - cx, p.lines[0].baseline - cy];
    expect(cx - dy).toBeCloseTo(pieces[0].x, 6);
    expect(cy + dx).toBeCloseTo(pieces[0].baseline, 6);
    expect(p.w).toBeCloseTo(pieces[0].w, 6);
    expect(p.lineHeight).toBeCloseTo(14 / 11);
  });
});
