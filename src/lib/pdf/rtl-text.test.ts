import { describe, expect, it } from 'vitest';
import { normalizeRtlText } from './rtl-text';

const TESSERACT_RTL = `q 396.96 0 0 96 0 0 cm Q
BT
3 Tr -1 0 0 1 358.8 44.88 Tm /f-0-0 19 Tf 57.698 Tz [ <06450631062D062806270020> ] TJ 40.56 0 Td 54.33 Tz [ <0628064306450020> ] TJ
ET`;

describe('normalizeRtlText', () => {
  it('rewrites mirrored RTL words in visual order at absolute positions', () => {
    const out = normalizeRtlText(TESSERACT_RTL);
    // مرحبا (5 glyphs + space = 6): width = 6 × 0.5 × 19 × 0.57698 ≈ 32.888 → starts at 358.8 − 32.888
    expect(out).toContain('1 0 0 1 325.912 44.88 Tm 57.698 Tz [ <06270628062D063106450020> ] TJ');
    // Second word starts 40.56 further left: 318.24 − 4 × 0.5 × 19 × 0.5433
    expect(out).toContain('1 0 0 1 297.595 44.88 Tm 54.33 Tz [ <0645064306280020> ] TJ');
    expect(out).not.toContain('-1 0 0 1');
    expect(out).toContain('3 Tr');
  });

  it('leaves left-to-right text untouched', () => {
    const ltr =
      'BT\n3 Tr 1 0 0 1 10 20 Tm /f-0-0 12 Tf 90 Tz [ <00480069> ] TJ 30 0 Td [ <00480069> ] TJ\nET';
    expect(normalizeRtlText(ltr)).toBe(ltr);
  });

  it('returns unknown syntax unchanged', () => {
    const literal = 'BT /F1 12 Tf -1 0 0 1 5 5 Tm (Hello) Tj ET';
    expect(normalizeRtlText(literal)).toBe(literal);
  });
});
