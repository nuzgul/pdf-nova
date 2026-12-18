import { afterAll, describe, expect, it } from 'vitest';
import { detectDocument } from './detect';
import { clipToFrame, cornerError } from './testing/measure';
import { SCENES, makeScene, type SceneSpec } from './testing/synth';
import { CONFIDENT, type Point, type Quad } from './types';

const rows: string[] = [];

function inside(q: Quad, p: Point, tol: number): boolean {
  for (let k = 0; k < 4; k++) {
    const a = q[k];
    const b = q[(k + 1) % 4];
    if ((b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x) < -tol * Math.hypot(b.x - a.x, b.y - a.y))
      return false;
  }
  return true;
}

describe('detectDocument on synthetic phone photos', () => {
  afterAll(() => {
    console.log(['scene                 err%   conf  found    ms', ...rows].join('\n'));
  });

  it.each(SCENES.map((s) => [s.name, s] as [string, SceneSpec]))('%s', (_name, spec) => {
    const scene = makeScene(spec);
    const t = performance.now();
    const r = detectDocument(scene.photo);
    const ms = performance.now() - t;
    const { width: W, height: H } = scene.photo;
    let err = NaN;
    if (spec.empty) {
      expect(!r.found || r.confidence < CONFIDENT).toBe(true);
      if (!r.found)
        expect(r.quad).toEqual([
          { x: 0, y: 0 },
          { x: 1, y: 0 },
          { x: 1, y: 1 },
          { x: 0, y: 1 },
        ]);
    } else if (spec.fullFrame) {
      // The visible page must lie inside the result: never a crop through the text.
      for (const p of clipToFrame(scene.truth)) expect(inside(r.quad, p, 0.003)).toBe(true);
    } else if (spec.weak && (!r.found || r.confidence < CONFIDENT)) {
      // Allowed to be unsure (the user checks the corners); a confident answer must still be right.
    } else {
      const visible = clipToFrame(scene.truth);
      expect(visible).toHaveLength(4);
      err = cornerError(r.quad, visible as Quad, W, H);
      expect(r.found).toBe(true);
      expect(r.confidence).toBeGreaterThanOrEqual(CONFIDENT);
      expect(err).toBeLessThanOrEqual(spec.hard || spec.weak ? 3 : 1.5);
    }
    // Generous bound for slow or busy machines (about 1 s when idle; 2 s failed while other test runs shared the
    // CPU); it still catches a several-fold slowdown. The measured time is printed in the table.
    expect(ms).toBeLessThan(4000);
    rows.push(
      `${spec.name.padEnd(20)} ${Number.isNaN(err) ? '   -  ' : err.toFixed(3).padStart(6)}  ${r.confidence.toFixed(2)}  ${String(r.found).padEnd(5)}  ${ms.toFixed(0).padStart(4)}`,
    );
  });
});
