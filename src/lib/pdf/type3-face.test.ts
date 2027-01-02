import fontkit from '@pdf-lib/fontkit';
import { describe, expect, it } from 'vitest';
import type { Matrix } from './content-stream';
import { type3Outline, type3Program } from './type3-face';

const enc = (s: string) => new TextEncoder().encode(s);
/** Glyph space of a thousand units to the em, y up. */
const UP: Matrix = [0.001, 0, 0, 0.001, 0, 0];
/** As Chromium writes it: two thousand units to the em, y down. */
const SKIA: Matrix = [0.0005, 0, 0, -0.0005, 0, 0];

describe('type3Outline', () => {
  it('reads a filled path as a contour in em, y up', () => {
    const [box] = type3Outline(enc('600 0 50 0 550 700 d1 50 0 500 700 re f'), UP)!;
    expect(box).toHaveLength(4);
    const span = (v: number[]) => [+Math.min(...v).toFixed(6), +Math.max(...v).toFixed(6)];
    expect(span(box.map((p) => p.x))).toEqual([0.05, 0.55]);
    expect(span(box.map((p) => p.y))).toEqual([0, 0.7]);
    // The same glyph drawn y down (Chromium) is the same outline.
    const [flipped] = type3Outline(
      enc('1200 0 100 -1400 1100 0 d1 100 0 m 1100 0 l 1100 -1400 l 100 -1400 l h f'),
      SKIA,
    )!;
    expect(Math.max(...flipped.map((p) => p.y))).toBeCloseTo(0.7);
    expect(Math.min(...flipped.map((p) => p.x))).toBeCloseTo(0.05);
  });

  it('turns curves into quadratics that stay on the curve', () => {
    // A circle of radius 500 about (500, 500), as four cubics.
    const k = 276.142;
    const circle = `1000 0 0 0 1000 1000 d1 1000 500 m 1000 ${500 + k} ${500 + k} 1000 500 1000 c ${500 - k} 1000 0 ${500 + k} 0 500 c 0 ${500 - k} ${500 - k} 0 500 0 c ${500 + k} 0 1000 ${500 - k} 1000 500 c h f`;
    const [ring] = type3Outline(enc(circle), UP)!;
    expect(ring.length).toBeGreaterThanOrEqual(8);
    const radius = (x: number, y: number) => Math.hypot(x - 0.5, y - 0.5);
    for (let i = 0; i < ring.length; i++) {
      const p = ring[i];
      if (p.on) expect(radius(p.x, p.y)).toBeCloseTo(0.5, 2);
      else {
        // The middle of the quadratic through this control point.
        const [a, b] = [ring[(i + ring.length - 1) % ring.length], ring[(i + 1) % ring.length]];
        expect(radius(a.x / 4 + p.x / 2 + b.x / 4, a.y / 4 + p.y / 2 + b.y / 4)).toBeCloseTo(0.5, 2);
      }
    }
  });

  it('refuses anything but filled outlines', () => {
    for (const body of [
      '0 0 m 100 0 l 100 100 l S', // a stroke
      '0 0 100 100 re f*', // the even-odd rule
      '1 0 0 rg 0 0 100 100 re f', // a colour of its own
      '0 0 100 100 re W n 0 0 50 50 re f', // a clip
      '/Im0 Do', // a picture
      '0 0 100 100 re', // a path never painted
    ])
      expect(type3Outline(enc(`600 0 0 0 600 700 d1 ${body}`), UP), body).toBeNull();
  });
});

describe('type3Program', () => {
  const glyphs = [
    {
      text: 'a',
      width: 1200,
      proc: enc('1200 0 100 -1400 1100 0 d1 100 0 m 1100 0 l 1100 -1400 l 100 -1400 l h f'),
    },
    {
      text: 'o',
      width: 1400,
      proc: enc(
        '1400 0 0 -1000 1000 0 d1 500 -1000 m 1166 -1000 1166 0 500 0 c -166 0 -166 -1000 500 -1000 c h f',
      ),
    },
    { text: ' ', width: 600, proc: enc('600 0 0 0 0 0 d1') },
  ];

  it('is a TrueType font a parser reads back: a glyph per character, its advance and its outline', () => {
    const font = fontkit.create(type3Program(glyphs, SKIA)! as never) as unknown as {
      numGlyphs: number;
      unitsPerEm: number;
      glyphForCodePoint(code: number): {
        id: number;
        advanceWidth: number;
        bbox: { minX: number; minY: number; maxX: number; maxY: number };
        path: { commands: unknown[] };
      };
    };
    expect(font.numGlyphs).toBe(4); // .notdef and the three
    const em = font.unitsPerEm;
    const a = font.glyphForCodePoint(97);
    expect(a.id).toBeGreaterThan(0);
    expect(a.advanceWidth / em).toBeCloseTo(0.6, 3);
    expect(
      [a.bbox.minX / em, a.bbox.minY / em, a.bbox.maxX / em, a.bbox.maxY / em].map((v) => +v.toFixed(3)),
    ).toEqual([0.05, 0, 0.55, 0.7]);
    const o = font.glyphForCodePoint(111);
    expect(o.advanceWidth / em).toBeCloseTo(0.7, 3);
    expect(o.bbox.maxY / em).toBeCloseTo(0.5, 2);
    expect(o.path.commands.length).toBeGreaterThan(4);
    const space = font.glyphForCodePoint(32);
    expect(space.advanceWidth / em).toBeCloseTo(0.3, 3);
    expect(space.path.commands).toHaveLength(0);
    // A character the font does not hold has no glyph: the editor then says so, it never shows a wrong letter.
    expect(font.glyphForCodePoint(98).id).toBe(0);
  });

  it('is not made when a glyph is not a plain outline, or the font is skewed', () => {
    expect(
      type3Program([...glyphs, { text: 'x', width: 600, proc: enc('600 0 d0 1 0 0 rg 0 0 9 9 re f') }], SKIA),
    ).toBeNull();
    expect(type3Program(glyphs, [0.0005, 0.0002, 0, -0.0005, 0, 0])).toBeNull();
    expect(type3Program([], SKIA)).toBeNull();
  });
});
