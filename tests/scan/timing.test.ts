/**
 * Round 2 timing, before vs after, in one process and interleaved (the build PC is shared, so separate runs
 * are not comparable). tests/scan/before/ is the engine at 3de624c (temporary copy).
 *   SCAN_TIMING=1 SCAN_OUT=... npx vitest run tests/scan/timing.test.ts
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { it } from 'vitest';
import { detectDocument } from '@/lib/scan/detect';
import { renderPage } from '@/lib/scan/pipeline';
import { assessQuality } from '@/lib/scan/quality';
import { flattenPage } from '@/lib/scan/pipeline';
import { detectOrientation } from '@/lib/scan/orientation';
import { DEFAULT_ADJUSTMENTS, type Pixels, type ScanFilter } from '@/lib/scan/types';
import { detectDocument as detectBefore } from './before/detect';
import { renderPage as renderBefore, flattenPage as flattenBefore } from './before/pipeline';
import { detectOrientation as orientBefore } from './before/orientation';

const DIR = path.resolve(process.env.SCAN_CORPUS_DIR ?? 'tests/fixtures/scan-corpus');
const run = process.env.SCAN_TIMING === '1' && existsSync(path.join(DIR, 'truth.json'));

async function load(file: string, maxSide: number): Promise<Pixels> {
  const { data, info } = await sharp(file)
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
const median = (v: number[]) => [...v].sort((a, b) => a - b)[v.length >> 1];

it.runIf(run)(
  'times before and after',
  async () => {
    const truth = JSON.parse(readFileSync(path.join(DIR, 'truth.json'), 'utf8'));
    const t = { detect: [[], []], analyse: [[], []], render: [[], []], bw: [[], []] } as Record<
      string,
      number[][]
    >;
    const time = (f: () => unknown) => {
      const s = performance.now();
      f();
      return performance.now() - s;
    };
    for (let rep = 0; rep < 3; rep++) {
      for (const name of Object.keys(truth)) {
        const small = await load(path.join(DIR, `${name}.jpg`), 1600);
        const full = await load(path.join(DIR, `${name}.jpg`), 3667);
        const engines = [
          {
            detect: detectBefore,
            render: renderBefore,
            flat: flattenBefore,
            orient: orientBefore,
            quality: () => [],
          },
          {
            detect: detectDocument,
            render: renderPage,
            flat: flattenPage,
            orient: detectOrientation,
            quality: assessQuality,
          },
        ] as const;
        // Alternate the order per scene so drift in the machine's load falls on both.
        const order = rep % 2 ? [1, 0] : [0, 1];
        for (const k of order) {
          const e = engines[k];
          let quad = e.detect(small).quad;
          t.detect[k].push(time(() => (quad = e.detect(small).quad)));
          // What the worker does after detection: flatten at 1000, orientation (+ quality after).
          t.analyse[k].push(
            time(() => {
              const page = e.flat(small, { quad, rotation: 0 }, 1000);
              e.orient(page);
              (e.quality as (p: Pixels) => unknown)(page);
            }),
          );
          const settings = (filter: ScanFilter) => ({
            quad,
            rotation: 0 as const,
            filter,
            adjust: DEFAULT_ADJUSTMENTS,
          });
          // SCAN_TIMING_ONLY=analyse skips the renders.
          if (process.env.SCAN_TIMING_ONLY === 'analyse') continue;
          t.render[k].push(time(() => e.render(full, settings('auto'), 2200)));
          t.bw[k].push(time(() => e.render(full, settings('bw'), 2200)));
        }
      }
    }
    const out = Object.entries(t)
      .filter(([, [a]]) => a.length)
      .map(([key, [a, b]]) => {
        const ma = median(a);
        const mb = median(b);
        return `${key.padEnd(8)} before ${ma.toFixed(0)} ms  after ${mb.toFixed(0)} ms  (${((mb / ma - 1) * 100).toFixed(1)} %)  n ${a.length}`;
      });
    writeFileSync(path.join(process.env.SCAN_OUT ?? '.', 'timing.txt'), out.join('\n') + '\n');
  },
  3_600_000,
);
