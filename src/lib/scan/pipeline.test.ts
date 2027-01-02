import { afterAll, describe, expect, it } from 'vitest';
import { detectDocument } from './detect';
import { outputSize } from './geometry';
import { flattenPage, renderPage } from './pipeline';
import { cornerError, findMarks } from './testing/measure';
import { SCENES, SCENE_12MP, makeScene } from './testing/synth';
import { DEFAULT_ADJUSTMENTS, FULL_QUAD } from './types';

const rows: string[] = [];

describe('flattenPage / renderPage', () => {
  afterAll(() =>
    console.log(['flatten: scene             marks max err %  aspect err %', ...rows].join('\n')),
  );

  // (cloth-hand-shadow is left out: its finger covers one of the marks.)
  it.each(['wood-frontal', 'rotated-25', 'perspective', 'corner-shadow', 'gray-desk', 'blurry'])(
    'puts the page back in place after detection: %s',
    (name) => {
      const scene = makeScene(SCENES.find((s) => s.name === name)!);
      const d = detectDocument(scene.photo);
      const flat = renderPage(
        scene.photo,
        { quad: d.quad, rotation: 0, filter: 'original', adjust: DEFAULT_ADJUSTMENTS },
        1414,
      );
      const diag = Math.hypot(flat.width, flat.height);
      let worst = 0;
      for (const m of findMarks(scene, flat)) {
        expect(m.found).not.toBeNull();
        worst = Math.max(worst, Math.hypot(m.found!.x - m.expected.x, m.found!.y - m.expected.y) / diag);
      }
      const aspectErr = Math.abs(flat.height / flat.width / Math.SQRT2 - 1);
      rows.push(
        `${name.padEnd(26)} ${(worst * 100).toFixed(2).padStart(6)}  ${(aspectErr * 100).toFixed(2).padStart(6)}`,
      );
      expect(worst).toBeLessThan(0.01);
      expect(aspectErr).toBeLessThan(0.03);
    },
  );

  it("'original' is exactly the flattened page", () => {
    const scene = makeScene(SCENES[0]);
    const settings = { quad: scene.truth, rotation: 0 as const };
    const a = flattenPage(scene.photo, settings, 900);
    const b = renderPage(scene.photo, { ...settings, filter: 'original', adjust: DEFAULT_ADJUSTMENTS }, 900);
    expect(b.width).toBe(a.width);
    expect(Buffer.compare(Buffer.from(a.data), Buffer.from(b.data))).toBe(0);
  });

  it('keeps the whole photo as it is: own aspect, no inset, no snapping', () => {
    const scene = makeScene(SCENES[0]); // 1200 × 1600, i.e. 3:4, within 3 % of US Letter
    expect(outputSize(FULL_QUAD, 1200, 1600, 0, 4000)).toEqual({ width: 1200, height: 1600 });
    const flat = flattenPage(scene.photo, { quad: FULL_QUAD, rotation: 0 }, 4000);
    expect(Buffer.compare(Buffer.from(flat.data), Buffer.from(scene.photo.data))).toBe(0);
  });

  it('turns the page a quarter clockwise', () => {
    const scene = makeScene(SCENES[0]);
    const up = flattenPage(scene.photo, { quad: scene.truth, rotation: 0 }, 700);
    const turned = flattenPage(scene.photo, { quad: scene.truth, rotation: 90 }, 700);
    expect([turned.width, turned.height]).toEqual([up.height, up.width]);
    // The top-left pixel of the turned page is the bottom-left of the upright one.
    const at = (p: typeof up, x: number, y: number) => p.data[(y * p.width + x) * 4];
    let diff = 0;
    for (let k = 0; k < 40; k++) diff += Math.abs(at(turned, 30 + k, 30) - at(up, 30, up.height - 31 - k));
    expect(diff / 40).toBeLessThan(6);
  });

  it('12 MP photo: detection and an ~8 MP clean page in time', () => {
    const scene = makeScene(SCENE_12MP);
    let t = performance.now();
    const d = detectDocument(scene.photo);
    const detectMs = performance.now() - t;
    t = performance.now();
    const out = renderPage(
      scene.photo,
      { quad: d.quad, rotation: 0, filter: 'clean', adjust: DEFAULT_ADJUSTMENTS },
      4000,
    );
    const renderMs = performance.now() - t;
    const err = cornerError(d.quad, scene.truth, scene.photo.width, scene.photo.height);
    console.log(
      `12 MP: detect ${detectMs.toFixed(0)} ms (corner error ${err.toFixed(3)} %), clean ${out.width}×${out.height} ` +
        `(${((out.width * out.height) / 1e6).toFixed(1)} MP) in ${renderMs.toFixed(0)} ms`,
    );
    expect(err).toBeLessThan(1.5);
    expect(out.width * out.height).toBeGreaterThan(7e6);
    // Generous bounds for slow machines; the measured numbers are printed above.
    expect(detectMs).toBeLessThan(3000);
    expect(renderMs).toBeLessThan(8000);
  }, 120_000);
});
