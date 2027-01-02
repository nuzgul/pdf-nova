/**
 * Colour maths for the editor's colour picker. Pure and unit tested.
 *
 * Channels: RGB 0–255, HSV hue 0–360 with saturation/value 0–1, CMYK and gray 0–1
 * (PDF DeviceCMYK / DeviceGray component ranges), alpha 0–1. Hex strings are
 * normalised to lowercase `#rrggbb`, the format the editor model stores.
 */

export interface Rgb {
  r: number;
  g: number;
  b: number;
}
export interface Hsv {
  h: number;
  s: number;
  v: number;
}
export interface Cmyk {
  c: number;
  m: number;
  y: number;
  k: number;
}

const HEX6 = /^#?([0-9a-f]{6})$/i;
const HEX3 = /^#?([0-9a-f]{3})$/i;
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/** `#rrggbb` for a complete 6-digit hex (with or without `#`), otherwise null. */
export function fullHex(input: string): string | null {
  const m = HEX6.exec(input.trim());
  return m ? `#${m[1].toLowerCase()}` : null;
}

/** Like fullHex, but also expands the 3-digit shorthand (`#36c` → `#3366cc`). */
export function normalizeHex(input: string): string | null {
  const short = HEX3.exec(input.trim());
  return short ? `#${[...short[1].toLowerCase()].map((c) => c + c).join('')}` : fullHex(input);
}

export function hexToRgb(hex: string): Rgb | null {
  const h = normalizeHex(hex);
  if (!h) return null;
  const n = parseInt(h.slice(1), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

/** Rounds and clamps each channel. */
export function rgbToHex({ r, g, b }: Rgb): string {
  const c = (n: number) =>
    Math.round(clamp(Number.isFinite(n) ? n : 0, 0, 255))
      .toString(16)
      .padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`;
}

/** Unrounded HSV, so hsvToRgb(rgbToHsv(x)) rounds back to x exactly. */
export function rgbToHsv({ r, g, b }: Rgb): Hsv {
  const R = r / 255;
  const G = g / 255;
  const B = b / 255;
  const max = Math.max(R, G, B);
  const d = max - Math.min(R, G, B);
  let h = 0;
  if (d) h = 60 * (max === R ? ((G - B) / d) % 6 : max === G ? (B - R) / d + 2 : (R - G) / d + 4);
  return { h: h < 0 ? h + 360 : h, s: max ? d / max : 0, v: max };
}

/** Unrounded channels; pass through rgbToHex to round. */
export function hsvToRgb({ h, s, v }: Hsv): Rgb {
  const hue = ((h % 360) + 360) % 360;
  const f = (n: number) => {
    const k = (n + hue / 60) % 6;
    return 255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1)));
  };
  return { r: f(5), g: f(3), b: f(1) };
}

/**
 * HSV of a hex colour. Grays and black have no hue of their own, so the caller's
 * current hue is kept for them; otherwise the picker's hue would jump to red.
 */
export function hexToHsv(hex: string, keepHue = 0): Hsv {
  const hsv = rgbToHsv(hexToRgb(hex) ?? { r: 0, g: 0, b: 0 });
  return hsv.s === 0 || hsv.v === 0 ? { ...hsv, h: keepHue } : hsv;
}

export const hsvToHex = (hsv: Hsv) => rgbToHex(hsvToRgb(hsv));

/** Naive DeviceCMYK → RGB (no ICC profile). */
export function cmykToRgb({ c, m, y, k }: Cmyk): Rgb {
  const w = 255 * (1 - clamp(k, 0, 1));
  return { r: w * (1 - clamp(c, 0, 1)), g: w * (1 - clamp(m, 0, 1)), b: w * (1 - clamp(y, 0, 1)) };
}

/** Naive RGB → DeviceCMYK with full black generation. */
export function rgbToCmyk({ r, g, b }: Rgb): Cmyk {
  const R = clamp(r, 0, 255) / 255;
  const G = clamp(g, 0, 255) / 255;
  const B = clamp(b, 0, 255) / 255;
  const k = 1 - Math.max(R, G, B);
  if (k >= 1) return { c: 0, m: 0, y: 0, k: 1 };
  return { c: (1 - R - k) / (1 - k), m: (1 - G - k) / (1 - k), y: (1 - B - k) / (1 - k), k };
}

export const grayToRgb = (gray: number): Rgb => {
  const v = 255 * clamp(gray, 0, 1);
  return { r: v, g: v, b: v };
};

/** RGB → DeviceGray with the weights of ISO 32000-1 §10.3.2. */
export const rgbToGray = ({ r, g, b }: Rgb) => clamp((0.3 * r + 0.59 * g + 0.11 * b) / 255, 0, 1);

export const clampAlpha = (alpha: number) => (Number.isFinite(alpha) ? clamp(alpha, 0, 1) : 1);

/** CSS colour for a hex plus alpha (plain hex when opaque). */
export function cssColor(hex: string, alpha = 1): string {
  const a = clampAlpha(alpha);
  const rgb = hexToRgb(hex) ?? { r: 0, g: 0, b: 0 };
  return a >= 1 ? rgbToHex(rgb) : `rgb(${rgb.r} ${rgb.g} ${rgb.b} / ${Math.round(a * 1000) / 1000})`;
}

/** WCAG 2 relative luminance. */
function relativeLuminance({ r, g, b }: Rgb): number {
  const lin = (c: number) => {
    const s = clamp(c, 0, 255) / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

/** WCAG 2 contrast ratio, 1–21. */
export function contrastRatio(a: Rgb, b: Rgb): number {
  const [hi, lo] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Black or white, whichever reads better on the given background (marks drawn on swatches). */
export function readableOn(hex: string): '#000000' | '#ffffff' {
  const bg = hexToRgb(hex) ?? { r: 255, g: 255, b: 255 };
  const white = { r: 255, g: 255, b: 255 };
  const black = { r: 0, g: 0, b: 0 };
  return contrastRatio(bg, white) >= contrastRatio(bg, black) ? '#ffffff' : '#000000';
}

/** Most-recent-first list without duplicates. Invalid colours are ignored. */
export function pushRecent(list: readonly string[], hex: string, max = 8): string[] {
  const c = normalizeHex(hex);
  return c ? [c, ...list.filter((x) => x !== c)].slice(0, max) : [...list];
}

/**
 * Theme swatches: the PDF NOVA design tokens (src/styles/tokens.css, kept in
 * sync by color.test.ts).
 */
export const THEME_COLORS: readonly {
  /** English name, and the key of the translated name (`colors.themeNames` of the editor strings). */
  name: string;
  key: string;
  token: string;
  hex: string;
}[] = [
  { name: 'Obsidian', key: 'obsidian', token: '--color-obsidian', hex: '#121114' },
  { name: 'Ink', key: 'ink', token: '--color-on-surface', hex: '#1b1c1a' },
  { name: 'Graphite', key: 'graphite', token: '--color-secondary', hex: '#605d61' },
  { name: 'Mineral', key: 'mineral', token: '--color-tertiary', hex: '#534e47' },
  { name: 'Clay', key: 'clay', token: '--color-outline', hex: '#906f6b' },
  { name: 'Vermilion', key: 'vermilion', token: '--color-primary', hex: '#a3000a' },
  { name: 'Signal red', key: 'signalRed', token: '--color-primary-container', hex: '#c9201d' },
  { name: 'Blush', key: 'blush', token: '--color-primary-fixed', hex: '#ffdad5' },
  { name: 'Bone', key: 'bone', token: '--color-tertiary-fixed', hex: '#e9e1d7' },
  { name: 'Mist', key: 'mist', token: '--color-secondary-container', hex: '#e3dee2' },
  { name: 'Alabaster', key: 'alabaster', token: '--color-background', hex: '#fbf9f6' },
  { name: 'White', key: 'white', token: '--color-surface-container-lowest', hex: '#ffffff' },
];
