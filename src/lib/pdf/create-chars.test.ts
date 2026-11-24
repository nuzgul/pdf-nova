import { describe, expect, it } from 'vitest';
import { fitChars } from './create-layout';

/** A font with Latin-1 only (like the PDF standard fonts' WinAnsi set, without the extras). */
const latin1 = (char: string) => char.codePointAt(0)! < 0x100;
/** WinAnsi-like: Latin-1 plus the usual typographic extras. */
const winAnsi = (char: string) => latin1(char) || '•–—‘’“”…€™'.includes(char);

describe('fitChars', () => {
  it('keeps text the font can draw as it is', () => {
    expect(fitChars('Crème brûlée – 12 €', winAnsi)).toBe('Crème brûlée – 12 €');
  });

  it('turns Word bullets, symbol bullets and arrows into characters the font has', () => {
    expect(fitChars(' Led a team', winAnsi)).toBe('• Led a team');
    expect(fitChars('● ▪ ➢ ✔', winAnsi)).toBe('• • • •');
    expect(fitChars('Sales → +20%', winAnsi)).toBe('Sales -> +20%');
    expect(fitChars('● Led', latin1)).toBe('· Led');
  });

  it('splits ligatures from PDF text, flattens quotes and dashes, drops invisible characters and emoji', () => {
    expect(fitChars('Oﬃce ﬁnance', winAnsi)).toBe('Office finance');
    expect(fitChars('“Hello” — it’s', latin1)).toBe('"Hello" - it\'s');
    expect(fitChars('A​b­c﻿d 🚀', winAnsi)).toBe('Abcd ');
    expect(fitChars('10 000 km', winAnsi)).toBe('10 000 km');
  });

  it('names what still cannot be drawn', () => {
    expect(() => fitChars('Name: 山田 太郎', winAnsi)).toThrow(
      expect.objectContaining({ key: 'pdf.createFontChars', params: { chars: '山 田 太 郎' } }),
    );
  });
});
