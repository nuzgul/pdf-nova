import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  clampAlpha,
  cmykToRgb,
  contrastRatio,
  cssColor,
  fullHex,
  grayToRgb,
  hexToHsv,
  hexToRgb,
  hsvToHex,
  hsvToRgb,
  normalizeHex,
  pushRecent,
  readableOn,
  rgbToCmyk,
  rgbToGray,
  rgbToHex,
  rgbToHsv,
  THEME_COLORS,
} from './color';

describe('hex parsing', () => {
  it('normalises full and shorthand hex, with or without #', () => {
    expect(normalizeHex('#3366CC')).toBe('#3366cc');
    expect(normalizeHex(' 3366cc ')).toBe('#3366cc');
    expect(normalizeHex('#36c')).toBe('#3366cc');
    expect(normalizeHex('fff')).toBe('#ffffff');
  });

  it('rejects malformed input', () => {
    for (const bad of ['', '#', '#12', '#12345', '#1234567', '#ggg', 'red', 'rgb(0,0,0)', '##123456'])
      expect(normalizeHex(bad)).toBeNull();
    expect(fullHex('#36c')).toBeNull();
    expect(fullHex('#3366CC')).toBe('#3366cc');
    expect(hexToRgb('nope')).toBeNull();
  });

  it('converts hex <-> rgb and clamps out-of-range channels', () => {
    expect(hexToRgb('#3366cc')).toEqual({ r: 51, g: 102, b: 204 });
    expect(rgbToHex({ r: 51, g: 102, b: 204 })).toBe('#3366cc');
    expect(rgbToHex({ r: -4, g: 300, b: 127.6 })).toBe('#00ff80');
    expect(rgbToHex({ r: NaN, g: 0, b: 0 })).toBe('#000000');
  });
});

describe('hsv', () => {
  it('converts the primaries and grays', () => {
    expect(rgbToHsv({ r: 255, g: 0, b: 0 })).toEqual({ h: 0, s: 1, v: 1 });
    expect(rgbToHsv({ r: 0, g: 255, b: 0 })).toEqual({ h: 120, s: 1, v: 1 });
    expect(rgbToHsv({ r: 0, g: 0, b: 255 })).toEqual({ h: 240, s: 1, v: 1 });
    expect(rgbToHsv({ r: 255, g: 0, b: 255 }).h).toBe(300);
    expect(rgbToHsv({ r: 128, g: 128, b: 128 })).toMatchObject({ h: 0, s: 0 });
    expect(hsvToHex({ h: 0, s: 1, v: 1 })).toBe('#ff0000');
    expect(hsvToHex({ h: 360, s: 1, v: 1 })).toBe('#ff0000');
    expect(hsvToHex({ h: 220, s: 0.75, v: 0.8 })).toBe('#3366cc');
    expect(hsvToHex({ h: 123, s: 0, v: 1 })).toBe('#ffffff');
  });

  it('round-trips every sampled 8-bit colour exactly', () => {
    const values = [0, 1, 2, 127, 128, 254, 255, ...Array.from({ length: 52 }, (_, i) => i * 5)];
    const mismatches: string[] = [];
    for (const r of values)
      for (const g of values)
        for (const b of values) {
          const hex = rgbToHex({ r, g, b });
          if (hsvToHex(rgbToHsv({ r, g, b })) !== hex || hsvToHex(hexToHsv(hex, 200)) !== hex)
            mismatches.push(hex);
        }
    expect(mismatches).toEqual([]);
  });

  it('keeps the current hue for achromatic colours', () => {
    expect(hexToHsv('#808080', 210).h).toBe(210);
    expect(hexToHsv('#000000', 42).h).toBe(42);
    expect(hexToHsv('#3366cc', 42).h).toBeCloseTo(220);
    expect(hsvToRgb({ h: -30, s: 1, v: 1 })).toEqual(hsvToRgb({ h: 330, s: 1, v: 1 }));
  });
});

describe('cmyk and gray', () => {
  it('converts the process colours', () => {
    expect(rgbToHex(cmykToRgb({ c: 0, m: 1, y: 1, k: 0 }))).toBe('#ff0000');
    expect(rgbToHex(cmykToRgb({ c: 0, m: 0, y: 0, k: 1 }))).toBe('#000000');
    expect(rgbToHex(cmykToRgb({ c: 0, m: 0, y: 0, k: 0 }))).toBe('#ffffff');
    expect(rgbToCmyk({ r: 255, g: 0, b: 0 })).toEqual({ c: 0, m: 1, y: 1, k: 0 });
    expect(rgbToCmyk({ r: 0, g: 0, b: 0 })).toEqual({ c: 0, m: 0, y: 0, k: 1 });
  });

  it('round-trips rgb through cmyk', () => {
    for (const hex of ['#3366cc', '#1a1a1a', '#ffdad5', '#00ff80', '#7f7f7f']) {
      const rgb = hexToRgb(hex)!;
      expect(rgbToHex(cmykToRgb(rgbToCmyk(rgb)))).toBe(hex);
    }
  });

  it('clamps cmyk components', () => {
    expect(rgbToHex(cmykToRgb({ c: -1, m: 2, y: 0.5, k: 0 }))).toBe('#ff0080');
  });

  it('converts gray with the PDF weights', () => {
    expect(rgbToHex(grayToRgb(0.5))).toBe('#808080');
    expect(rgbToHex(grayToRgb(2))).toBe('#ffffff');
    expect(rgbToGray({ r: 255, g: 255, b: 255 })).toBeCloseTo(1);
    expect(rgbToGray({ r: 255, g: 0, b: 0 })).toBeCloseTo(0.3);
    expect(rgbToGray({ r: 0, g: 255, b: 0 })).toBeCloseTo(0.59);
    expect(rgbToGray({ r: 0, g: 0, b: 255 })).toBeCloseTo(0.11);
    expect(rgbToGray(grayToRgb(0.2))).toBeCloseTo(0.2);
  });
});

describe('alpha and contrast', () => {
  it('clamps alpha and formats css colours', () => {
    expect(clampAlpha(1.5)).toBe(1);
    expect(clampAlpha(-1)).toBe(0);
    expect(clampAlpha(NaN)).toBe(1);
    expect(cssColor('#3366CC')).toBe('#3366cc');
    expect(cssColor('#3366cc', 0.7)).toBe('rgb(51 102 204 / 0.7)');
    expect(cssColor('nope', 0.5)).toBe('rgb(0 0 0 / 0.5)');
  });

  it('computes WCAG contrast and picks a readable mark colour', () => {
    expect(contrastRatio({ r: 0, g: 0, b: 0 }, { r: 255, g: 255, b: 255 })).toBeCloseTo(21);
    expect(contrastRatio({ r: 51, g: 102, b: 204 }, { r: 51, g: 102, b: 204 })).toBe(1);
    expect(readableOn('#ffffff')).toBe('#000000');
    expect(readableOn('#fde047')).toBe('#000000');
    expect(readableOn('#121114')).toBe('#ffffff');
    expect(readableOn('#a3000a')).toBe('#ffffff');
  });
});

describe('recent colours', () => {
  it('keeps the newest first, without duplicates, up to the limit', () => {
    let list: string[] = [];
    for (const c of ['#111111', '#222222', '#111111', '#333', 'nope']) list = pushRecent(list, c, 3);
    expect(list).toEqual(['#333333', '#111111', '#222222']);
    expect(pushRecent(list, '#444444', 3)).toEqual(['#444444', '#333333', '#111111']);
  });
});

describe('theme swatches', () => {
  it('match the design tokens', () => {
    const css = readFileSync(new URL('../../styles/tokens.css', import.meta.url), 'utf8');
    for (const { token, hex } of THEME_COLORS) {
      const m = new RegExp(`${token}:\\s*(#[0-9a-f]{6})\\s*;`, 'i').exec(css);
      expect(m?.[1].toLowerCase(), token).toBe(hex);
    }
    expect(new Set(THEME_COLORS.map((c) => c.hex)).size).toBe(THEME_COLORS.length);
  });
});
