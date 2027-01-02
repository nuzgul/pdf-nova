import { describe, expect, it } from 'vitest';
import { buildPageText, findPhrase, luhn, matchBoxes, PRESETS, snippet, type PositionedText } from './find';

const mono = (s: string) => s.length;
/** Horizontal run at (x, baseline) with a 10 pt font, 6 pt per character (visual space: y down). */
const run = (str: string, x: number, baseline: number, eol = false): PositionedText => ({
  str,
  m: [10, 0, 0, -10, x, baseline],
  width: str.length * 6,
  eol,
});

describe('redaction search', () => {
  it('joins runs into lines and finds phrases across runs and line breaks', () => {
    const items = [
      run('Contact John', 50, 100),
      run('Smith today', 50 + 12 * 6 + 3, 100, true),
      run('John', 50, 120),
    ];
    const page = buildPageText(items);
    expect(page.text).toBe('Contact John Smith today\nJohn');
    expect(findPhrase(page.text, 'john smith').map((m) => m.value)).toEqual(['John Smith']);
    expect(findPhrase(page.text, 'JOHN')).toHaveLength(2);
    expect(findPhrase(page.text, '  ')).toEqual([]);
  });

  it('boxes exactly the matched characters, with glyph height and padding', () => {
    const items = [run('Account 12345 closed', 100, 200)];
    const page = buildPageText(items);
    const [match] = findPhrase(page.text, '12345');
    const [box] = matchBoxes(match, items, page, mono, 0);
    expect(box.x).toBeCloseTo(100 + 8 * 6);
    expect(box.w).toBeCloseTo(5 * 6);
    // Ascender (size above the baseline) to descender (0.28 × size below).
    expect(box.y).toBeCloseTo(190);
    expect(box.h).toBeCloseTo(12.8);
  });

  it('splits a match across two runs into two boxes', () => {
    const items = [run('Jane', 10, 50), run('Doe', 10 + 4 * 6 + 3, 50)];
    const page = buildPageText(items);
    const boxes = matchBoxes(findPhrase(page.text, 'Jane Doe')[0], items, page, mono, 0);
    expect(boxes).toHaveLength(2);
    expect(boxes[1].x).toBeCloseTo(37);
    expect(boxes[1].w).toBeCloseTo(18);
  });

  it('measures right-to-left runs from their right edge (logical order, placed at the left edge)', () => {
    // pdf.js reports "محمد علي" with dir 'rtl' at x 100, 96 pt wide: محمد is drawn at the right, x 148–196.
    const items: PositionedText[] = [{ ...run('محمد علي', 100, 700), width: 96, dir: 'rtl' }];
    const page = buildPageText(items);
    const [first] = matchBoxes(findPhrase(page.text, 'محمد')[0], items, page, mono, 0);
    expect(first.x).toBeCloseTo(148);
    expect(first.w).toBeCloseTo(48);
    const [last] = matchBoxes(findPhrase(page.text, 'علي')[0], items, page, mono, 0);
    expect(last.x).toBeCloseTo(100);
    expect(last.w).toBeCloseTo(36);
  });

  it('covers rotated text with an axis-aligned box', () => {
    // Text running upwards (rotated 90°): baseline direction (0,-1), "up" vector (-10, 0).
    const item: PositionedText = { str: 'SECRET', m: [0, -10, -10, 0, 300, 400], width: 36 };
    const page = buildPageText([item]);
    const [box] = matchBoxes(findPhrase(page.text, 'secret')[0], [item], page, mono, 0);
    expect(box).toMatchObject({ y: 364, h: 36 });
    expect(box.x).toBeCloseTo(290);
    expect(box.w).toBeCloseTo(12.8);
  });

  it('finds emails, phone numbers and Luhn-valid card numbers, not dates', () => {
    const text =
      'Mail jane.doe@example.co.uk or +44 20 7946 0958. Card 4111 1111 1111 1111, not 4111 1111 1111 1112. Date 2026-09-29, call (555) 123-4567.';
    expect(PRESETS.email.find(text).map((m) => m.value)).toEqual(['jane.doe@example.co.uk']);
    expect(PRESETS.phone.find(text).map((m) => m.value)).toEqual(['+44 20 7946 0958', '(555) 123-4567']);
    expect(PRESETS.card.find(text).map((m) => m.value)).toEqual(['4111 1111 1111 1111']);
    expect(luhn('79927398713')).toBe(false); // too short for a card
  });

  it('shows the match in context', () => {
    const text = 'The quick brown fox jumps over the lazy dog near the riverbank';
    expect(snippet(text, findPhrase(text, 'lazy')[0], 10)).toBe('… over the [lazy] dog near …');
  });
});
