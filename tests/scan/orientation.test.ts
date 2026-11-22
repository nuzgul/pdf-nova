/**
 * Measures the automatic turning of scanned pages (src/lib/scan/orientation.ts) on the photo corpus: every page
 * is flattened upright (from the true corners), then turned by 0, 90, 180 and 270 degrees, and the detector must
 * say which turn brings it back. Not part of the normal test run:
 *
 *   SCAN_CORPUS=1 npx vitest run tests/scan/orientation.test.ts
 *   SCAN_CORPUS=1 SCAN_CORPUS_DIR=tests/fixtures/scan-corpus-v1 npx vitest run tests/scan/orientation.test.ts
 *
 * Writes docs/scan-engine/orientation-<set>.json and .txt (vitest hides console output here).
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { detectDocument } from '@/lib/scan/detect';
import { detectOrientation, measureOrientation } from '@/lib/scan/orientation';
import { flattenPage } from '@/lib/scan/pipeline';
import { FULL_QUAD, type Pixels, type Quad, type QuarterTurn } from '@/lib/scan/types';

const DIR = path.resolve(process.env.SCAN_CORPUS_DIR ?? 'tests/fixtures/scan-corpus');
const TAG = process.env.SCAN_CORPUS_DIR ? path.basename(DIR).replace('scan-corpus', 'held-out') : 'corpus';
const OUT = path.resolve(process.env.SCAN_OUT ?? 'docs/scan-engine');
const run = process.env.SCAN_CORPUS === '1' && existsSync(path.join(DIR, 'truth.json'));
/** The size the site looks at (scan.worker.ts): the flattened page from the 1600 px analysis copy. */
const SIDE = 1000;

interface Truth {
  width: number;
  height: number;
  expect: 'page' | 'hard' | 'none' | 'full';
  corners: { x: number; y: number }[] | null;
  doc: string | null;
}

async function load(file: string, maxSide: number): Promise<Pixels> {
  const { data, info } = await sharp(file)
    .rotate()
    .resize({ width: maxSide, height: maxSide, fit: 'inside', withoutEnlargement: true })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return {
    data: new Uint8ClampedArray(data.buffer, data.byteOffset, data.byteLength),
    width: info.width,
    height: info.height,
  };
}

/** How many quarter turns the detected corner order is away from the sheet's own reading order. */
function turnOf(found: Quad, truth: { x: number; y: number }[], w: number, h: number) {
  let best = { error: Infinity, shift: 0 };
  for (let shift = 0; shift < 4; shift++) {
    let worst = 0;
    for (let i = 0; i < 4; i++) {
      const t = truth[(i + shift) % 4];
      worst = Math.max(worst, Math.hypot((found[i].x - t.x) * w, (found[i].y - t.y) * h));
    }
    if (worst < best.error) best = { error: worst, shift };
  }
  return best.shift;
}

/** The cues behind a decision, for the json (line evidence, ink centroid). */
function cuesOf(page: Pixels): string {
  const m = measureOrientation(page);
  return `lineZ ${m.lineZ.toFixed(2)} layout ${m.cues.layout.toFixed(2)}`;
}

describe.runIf(run)('automatic page turning on the photo corpus', () => {
  it('finds the turn that makes each page upright', () => {
    return (async () => {
      const truth = JSON.parse(readFileSync(path.join(DIR, 'truth.json'), 'utf8')) as Record<string, Truth>;
      const rows: {
        scene: string;
        doc: string | null;
        turned: number;
        got: number;
        confidence: number;
        exact: boolean;
        axis: boolean;
        cues: string;
      }[] = [];
      const empty: { scene: string; got: number; confidence: number }[] = [];
      for (const [name, t] of Object.entries(truth)) {
        const photo = await load(path.join(DIR, `${name}.jpg`), 1600);
        const detection = detectDocument(photo);
        if (!t.corners || t.expect === 'full') {
          // No page (or one that fills the frame, whose reading direction the photo already has): never turn
          // a photo that shows no text lines.
          if (t.expect === 'none') {
            const o = detectOrientation(flattenPage(photo, { quad: FULL_QUAD, rotation: 0 }, SIDE));
            empty.push({ scene: name, got: o.rotation, confidence: +o.confidence.toFixed(2) });
          }
          continue;
        }
        if (!detection.found) continue;
        const upright = (turnOf(detection.quad, t.corners, t.width, t.height) * 90) % 360;
        for (const turned of [0, 90, 180, 270]) {
          const page = flattenPage(
            photo,
            { quad: detection.quad, rotation: ((upright + turned) % 360) as QuarterTurn },
            SIDE,
          );
          const o = detectOrientation(page);
          const wanted = (360 - turned) % 360;
          rows.push({
            scene: name,
            doc: t.doc,
            turned,
            got: o.rotation,
            confidence: +o.confidence.toFixed(2),
            exact: o.rotation === wanted,
            axis: o.rotation % 180 === wanted % 180,
            cues: cuesOf(page),
          });
        }
      }
      const share = (list: typeof rows, key: 'exact' | 'axis') =>
        list.length ? `${list.filter((r) => r[key]).length}/${list.length}` : '-';
      const docs = [...new Set(rows.map((r) => r.doc))];
      const lines = [
        `${TAG}: axis (upright or sideways) ${share(rows, 'axis')}, exact turn ${share(rows, 'exact')}`,
        ...docs.map((d) => {
          const list = rows.filter((r) => r.doc === d);
          return `  ${String(d).padEnd(12)} axis ${share(list, 'axis')}  exact ${share(list, 'exact')}`;
        }),
        `wrong: ${
          rows
            .filter((r) => !r.exact)
            .map((r) => `${r.scene.slice(0, 2)}@${r.turned}->${r.got}(${r.confidence})`)
            .join(' ') || 'none'
        }`,
        `photos without a page: ${empty.map((e) => `${e.scene.slice(0, 2)}->${e.got}(${e.confidence})`).join(' ')}`,
      ];
      writeFileSync(path.join(OUT, `orientation-${TAG}.txt`), lines.join('\n') + '\n');
      writeFileSync(path.join(OUT, `orientation-${TAG}.json`), JSON.stringify({ rows, empty }, null, 1));
      // The bar: a sideways page is recognised as sideways, and a photo without text is left alone.
      expect(rows.filter((r) => r.axis).length / rows.length).toBeGreaterThanOrEqual(0.95);
      for (const e of empty) expect(e.got, e.scene).toBe(0);
    })();
  }, 600_000);
});
