import { describe, expect, it } from 'vitest';
import { boxBlur, copyPixels } from './image';
import { flattenPage } from './pipeline';
import { assessQuality } from './quality';
import { SCENES, makeScene } from './testing/synth';
import type { Pixels } from './types';

const pages = new Map<string, Pixels>();
/** The page as the worker reads it: flattened from the true corners, long side 1000. */
const flatOf = (name: string) => {
  if (!pages.has(name)) {
    const s = makeScene(SCENES.find((x) => x.name === name)!);
    pages.set(name, flattenPage(s.photo, { quad: s.truth, rotation: 0 }, 1000));
  }
  return copyPixels(pages.get(name)!);
};

/** Replaces each channel by `f(distance from the centre / radius, old value)` within 1.5 radii. */
function paint(page: Pixels, cx: number, cy: number, r: number, f: (d: number, v: number) => number): Pixels {
  const { width: W, height: H, data } = page;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const d = Math.hypot(x - cx * W, y - cy * H) / (r * W);
      if (d > 1.5) continue;
      const p = (y * W + x) * 4;
      for (let c = 0; c < 3; c++) data[p + c] = f(d, data[p + c]);
    }
  }
  return page;
}

const inside = (box: { x: number; y: number; w: number; h: number }, x: number, y: number) =>
  x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h;

describe('assessQuality: what the photo has lost', { timeout: 180_000 }, () => {
  const ordinary = [
    'wood-frontal',
    'rotated-25',
    'perspective',
    'corner-shadow',
    'yellow-lowlight',
    'receipt',
  ];

  it.each(ordinary)('%s: nothing reported', (name) => {
    expect(assessQuality(flatOf(name))).toEqual([]);
  });

  it('a burnt-out reflection over the text is glare, where it is', () => {
    // Pure white within 0.6 radius (the text there is gone), fading out to 1 radius.
    const page = paint(flatOf('wood-frontal'), 0.45, 0.35, 0.12, (d, v) =>
      d < 0.6 ? 255 : d < 1 ? v + (255 - v) * (1 - (d - 0.6) / 0.4) : v,
    );
    const issues = assessQuality(page);
    expect(issues.map((i) => i.kind)).toEqual(['glare']);
    // The burnt disc covers π · 0.072² of the width² ≈ 1.2 % of this page.
    expect(issues[0].area).toBeGreaterThan(0.006);
    expect(issues[0].area).toBeLessThan(0.03);
    expect(inside(issues[0].box, 0.45, 0.35)).toBe(true);
  });

  /** A soft shadow whose core keeps `depth` of the light. */
  const shadow = (depth: number) =>
    paint(flatOf('wood-frontal'), 0.6, 0.7, 0.2, (d, v) =>
      Math.round(v * (d < 0.7 ? depth : depth + (1 - depth) * Math.min(1, (d - 0.7) / 0.8))),
    );

  it('a shadow that leaves the paper black is dark', () => {
    const issues = assessQuality(shadow(0.03));
    expect(issues.map((i) => i.kind)).toEqual(['dark']);
    expect(inside(issues[0].box, 0.6, 0.7)).toBe(true);
  });

  it('a deep shadow whose ink still stands out is not reported (the cleaning brings it back)', () => {
    expect(assessQuality(shadow(0.1))).toEqual([]);
  });

  it('a printed black box is content, not a shadow', () => {
    const page = flatOf('wood-frontal');
    const { width: W, height: H, data } = page;
    for (let y = Math.round(H * 0.55); y < H * 0.75; y++)
      for (let x = Math.round(W * 0.3); x < W * 0.7; x++) data.fill(12, (y * W + x) * 4, (y * W + x) * 4 + 3);
    expect(assessQuality(page)).toEqual([]);
  });

  it('a page out of focus is blur', () => {
    const page = flatOf('wood-frontal');
    const { width: W, height: H, data } = page;
    for (let c = 0; c < 3; c++) {
      const ch = new Float32Array(W * H);
      for (let i = 0; i < ch.length; i++) ch[i] = data[i * 4 + c];
      boxBlur(ch, W, H, 3, 2);
      for (let i = 0; i < ch.length; i++) data[i * 4 + c] = ch[i];
    }
    const issues = assessQuality(page);
    expect(issues.map((i) => i.kind)).toEqual(['blur']);
    expect(issues[0].area).toBe(1);
  });
});
