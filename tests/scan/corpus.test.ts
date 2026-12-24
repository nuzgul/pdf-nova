/**
 * Measures the scanner on the generated photo corpus (scripts/scan-corpus.mjs): corner accuracy against the
 * true corners, how even and white the paper becomes, whether coloured ink and light print survive, how much
 * better OCR reads the scan than the raw photo, and how long it takes. Not part of the normal test run:
 *
 *   node scripts/scan-corpus.mjs && SCAN_CORPUS=1 npx vitest run tests/scan/corpus.test.ts
 *
 * Writes docs/scan-engine/results.json and contact sheets to docs/scan-engine/examples/corpus-*.jpg.
 * SCAN_OCR=0 skips the OCR comparison (slow).
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { createWorker, PSM, type Worker as OcrWorker } from 'tesseract.js';
import { describe, expect, it } from 'vitest';
import { detectDocument } from '@/lib/scan/detect';
import { resolveAuto } from '@/lib/scan/enhance';
import { toPixels } from '@/lib/scan/geometry';
import { flattenPage, renderPage } from '@/lib/scan/pipeline';
import { assessQuality } from '@/lib/scan/quality';
import {
  CONFIDENT,
  DEFAULT_ADJUSTMENTS,
  type PageSettings,
  type Pixels,
  type Quad,
  type QuarterTurn,
  type ScanFilter,
} from '@/lib/scan/types';

/** SCAN_CORPUS_DIR picks another set, e.g. the held-out `tests/fixtures/scan-corpus-v1` (`--variant 1`). */
const DIR = path.resolve(process.env.SCAN_CORPUS_DIR ?? 'tests/fixtures/scan-corpus');
const TAG = process.env.SCAN_CORPUS_DIR ? path.basename(DIR).replace('scan-corpus', 'held-out') : 'corpus';
/** SCAN_OUT: where results and contact sheets go (default docs/scan-engine). */
const OUT = path.resolve(process.env.SCAN_OUT ?? 'docs/scan-engine');
const run = process.env.SCAN_CORPUS === '1' && existsSync(path.join(DIR, 'truth.json'));
const withOcr = process.env.SCAN_OCR !== '0';

interface Truth {
  width: number;
  height: number;
  expect: 'page' | 'hard' | 'none' | 'full';
  corners: { x: number; y: number }[] | null;
  aspect: number | null;
  text: string | null;
  lang: 'eng' | 'ara' | null;
  doc: string | null;
  /** Round 2: what the photo itself has lost ('glare' | 'dark' | 'blur'), for quality.ts. */
  lost?: string | null;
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

const jpeg = (p: Pixels, quality = 82) =>
  sharp(Buffer.from(p.data.buffer, p.data.byteOffset, p.data.byteLength), {
    raw: { width: p.width, height: p.height, channels: 4 },
  })
    .removeAlpha()
    .jpeg({ quality })
    .toBuffer();

/** Largest corner distance (share of the photo's diagonal) for the best cyclic match, and that match's turn. */
function cornerError(found: Quad, truth: { x: number; y: number }[], w: number, h: number) {
  const diagonal = Math.hypot(w, h);
  let best = { error: Infinity, shift: 0 };
  for (let shift = 0; shift < 4; shift++) {
    let worst = 0;
    for (let i = 0; i < 4; i++) {
      const t = truth[(i + shift) % 4];
      worst = Math.max(worst, Math.hypot((found[i].x - t.x) * w, (found[i].y - t.y) * h) / diagonal);
    }
    if (worst < best.error) best = { error: worst, shift };
  }
  return best;
}

const luma = (d: Uint8ClampedArray, i: number) => 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];

/** Paper level per block (90th percentile, so ink does not count): how white and how even the page is. */
function paperStats(p: Pixels) {
  const cols = 12;
  const rows = 16;
  const levels: number[] = [];
  let cast = 0;
  for (let by = 0; by < rows; by++) {
    for (let bx = 0; bx < cols; bx++) {
      const x0 = Math.floor(((bx + 0.1) * p.width) / cols);
      const x1 = Math.floor(((bx + 0.9) * p.width) / cols);
      const y0 = Math.floor(((by + 0.1) * p.height) / rows);
      const y1 = Math.floor(((by + 0.9) * p.height) / rows);
      const values: number[] = [];
      let r = 0;
      let b = 0;
      let n = 0;
      for (let y = y0; y < y1; y += 2) {
        for (let x = x0; x < x1; x += 2) {
          const i = (y * p.width + x) * 4;
          values.push(luma(p.data, i));
          r += p.data[i];
          b += p.data[i + 2];
          n++;
        }
      }
      values.sort((a, c) => a - c);
      levels.push(values[Math.floor(values.length * 0.9)]);
      cast += (r - b) / n;
    }
  }
  levels.sort((a, c) => a - c);
  return {
    /** Median paper level 0–255. */
    paper: Math.round(levels[levels.length >> 1]),
    /** Darkest 5 % block vs brightest 5 % block: what a shadow or a light falloff leaves. */
    spread: Math.round(levels[Math.floor(levels.length * 0.95)] - levels[Math.floor(levels.length * 0.05)]),
    /** Mean red minus blue: a yellow cast is positive. */
    cast: Math.round(cast / levels.length),
  };
}

/** A region given in the document's own layout pixels (docW × docH), measured on the upright scan. */
function region(p: Pixels, docW: number, docH: number, x0: number, y0: number, x1: number, y1: number) {
  const sx = p.width / docW;
  const sy = p.height / docH;
  let red = 0;
  let blue = 0;
  const lumas: number[] = [];
  for (let y = Math.floor(y0 * sy); y < Math.floor(y1 * sy); y++) {
    for (let x = Math.floor(x0 * sx); x < Math.floor(x1 * sx); x++) {
      const i = (y * p.width + x) * 4;
      const [r, g, b] = [p.data[i], p.data[i + 1], p.data[i + 2]];
      red = Math.max(red, r - (g + b) / 2);
      blue = Math.max(blue, b - (r + g) / 2);
      lumas.push(luma(p.data, i));
    }
  }
  lumas.sort((a, c) => a - c);
  return {
    red: Math.round(red),
    blue: Math.round(blue),
    dark: Math.round(lumas[Math.floor(lumas.length * 0.02)]),
    light: Math.round(lumas[Math.floor(lumas.length * 0.9)]),
  };
}

const words = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[ً-ْ̀-ͯ]/g, '')
    .split(/[^\p{L}\p{N}]+/u)
    .filter((w) => w.length > 2);

/** Share of the document's words that OCR finds. */
function recall(expected: string, read: string) {
  const found = new Set(words(read));
  const wanted = words(expected);
  return wanted.filter((w) => found.has(w)).length / Math.max(1, wanted.length);
}

async function outline(photo: Pixels, quad: Quad, found: boolean) {
  const q = toPixels(quad, photo.width, photo.height);
  const svg = `<svg width="${photo.width}" height="${photo.height}" xmlns="http://www.w3.org/2000/svg"><polygon points="${q.map((p) => `${p.x},${p.y}`).join(' ')}" fill="none" stroke="${found ? '#00e676' : '#ff5252'}" stroke-width="${Math.max(3, photo.width / 200)}"/></svg>`;
  return sharp(await jpeg(photo, 90))
    .composite([{ input: Buffer.from(svg) }])
    .jpeg({ quality: 82 })
    .toBuffer();
}

describe.runIf(run)('scanner on the photo corpus', () => {
  it('measures every scene', async () => {
    const truth = JSON.parse(readFileSync(path.join(DIR, 'truth.json'), 'utf8')) as Record<string, Truth>;
    mkdirSync(path.join(OUT, 'examples'), { recursive: true });
    const ocr: Partial<Record<'eng' | 'ara', OcrWorker>> = {};
    // Same engine settings as the site (src/lib/ocr/ocr.worker.ts): automatic page segmentation.
    const reader = async (lang: 'eng' | 'ara') => {
      if (!ocr[lang]) {
        const engine = await createWorker(lang, 1, {
          // SCAN_TESSDATA: the models when public/vendor is not populated (a fresh worktree).
          langPath: path.resolve(process.env.SCAN_TESSDATA ?? 'public/vendor/tessdata'),
          cacheMethod: 'none',
          gzip: true,
        });
        await engine.setParameters({ tessedit_pageseg_mode: PSM.AUTO, preserve_interword_spaces: '1' });
        ocr[lang] = engine;
      }
      return ocr[lang]!;
    };
    // What the export does before recognition (features/scan/export.ts): small pages are enlarged up to 1.5×.
    // The raw photo gets the same treatment, so the comparison is the scanning alone.
    const forOcr = async (image: Buffer) => {
      const meta = await sharp(image).metadata();
      const factor = Math.min(1.5, 3300 / Math.max(meta.width ?? 1, meta.height ?? 1));
      return factor > 1.1
        ? sharp(image)
            .resize({ width: Math.round((meta.width ?? 1) * factor) })
            .jpeg({ quality: 92 })
            .toBuffer()
        : image;
    };
    const rows: Record<string, unknown>[] = [];
    const only = process.env.SCAN_ONLY?.split(',');

    for (const [name, t] of Object.entries(truth)) {
      if (only && !only.some((n) => name.includes(n))) continue;
      const file = path.join(DIR, `${name}.jpg`);
      const small = await load(file, 1600);
      let started = performance.now();
      const detection = detectDocument(small);
      const detectMs = Math.round(performance.now() - started);
      const row: Record<string, unknown> = {
        scene: name,
        expect: t.expect,
        found: detection.found,
        confidence: +detection.confidence.toFixed(2),
        detectMs,
        // What the photo has lost, as the worker reads it (flattened at 1000 px, before cleaning).
        lost: t.lost ?? null,
        quality: assessQuality(flattenPage(small, { quad: detection.quad, rotation: 0 }, 1000)),
      };
      let shift = 0;
      if (t.corners && t.expect !== 'full') {
        const match = cornerError(detection.quad, t.corners, t.width, t.height);
        row.cornerErrorPct = +(match.error * 100).toFixed(2);
        shift = match.shift;
      }
      if (t.expect === 'full') {
        // The sheet is larger than the photo: any crop that keeps (almost) the whole photo is right.
        const xs = detection.quad.map((p) => p.x);
        const ys = detection.quad.map((p) => p.y);
        row.keptAreaPct = Math.round(
          (Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys)) * 100,
        );
      }

      // Export as the site does at "Balanced": decode with headroom, page long side 2200.
      const full = await load(file, Math.min(4096, Math.ceil(2200 / 0.6)));
      // The scanner cannot know which way the text runs: turn the page as the user would with Rotate.
      const rotation = ((shift * 90) % 360) as QuarterTurn;
      const settings = (filter: ScanFilter): PageSettings => ({
        quad: detection.quad,
        rotation: t.corners && detection.found ? rotation : 0,
        filter,
        adjust: DEFAULT_ADJUSTMENTS,
      });
      row.rotatedByUser = settings('auto').rotation;
      const before = flattenPage(full, settings('original'), 2200);
      started = performance.now();
      const auto = renderPage(full, settings('auto'), 2200);
      row.renderMs = Math.round(performance.now() - started);
      row.output = `${auto.width}×${auto.height}`;
      row.autoPicks = resolveAuto(before);
      const clean = renderPage(full, settings('clean'), 2200);
      const bw = renderPage(full, settings('bw'), 2200);
      if (t.aspect && detection.found && t.expect !== 'full')
        row.aspectErrorPct = +(Math.abs(auto.width / auto.height / t.aspect - 1) * 100).toFixed(1);

      const b = paperStats(before);
      const a = paperStats(auto);
      Object.assign(row, {
        paperBefore: b.paper,
        paperAfter: a.paper,
        spreadBefore: b.spread,
        spreadAfter: a.spread,
        castBefore: b.cast,
        castAfter: a.cast,
      });

      if ((t.doc === 'letter' || t.doc === 'small') && detection.found && t.expect !== 'full') {
        // Layout pixels of scripts/scan-corpus.mjs (page 794 × 1123): stamp, signature, grey address line.
        const stampB = region(before, 794, 1123, 574, 853, 724, 1003);
        const stampA = region(auto, 794, 1123, 574, 853, 724, 1003);
        const stampC = region(clean, 794, 1123, 574, 853, 724, 1003);
        Object.assign(row, {
          stampRedBefore: stampB.red,
          stampRedAuto: stampA.red,
          stampRedClean: stampC.red,
        });
        if (t.doc === 'letter') {
          const greyB = region(before, 794, 1123, 84, 112, 600, 136);
          const greyA = region(auto, 794, 1123, 84, 112, 600, 136);
          row.greyTextContrastBefore = greyB.light - greyB.dark;
          row.greyTextContrastAfter = greyA.light - greyA.dark;
        }
      }

      if (withOcr && t.text && t.lang && detection.found) {
        const engine = await reader(t.lang);
        const rawPhoto = await sharp(file)
          .rotate(shift * 90)
          .resize({ width: 2200, height: 2200, fit: 'inside' })
          .jpeg({ quality: 90 })
          .toBuffer();
        const read = async (image: Buffer) => (await engine.recognize(await forOcr(image))).data.text;
        row.ocrPhoto = +recall(t.text, await read(rawPhoto)).toFixed(2);
        row.ocrScan = +recall(t.text, await read(await jpeg(auto, 90))).toFixed(2);
        row.ocrScanBw = +recall(t.text, await read(await jpeg(bw, 90))).toFixed(2);
      }

      // Contact sheet: photo with the detected outline | auto | clean | black & white.
      const cell = 520;
      const tiles = await Promise.all(
        [
          await outline(small, detection.quad, detection.found),
          await jpeg(auto),
          await jpeg(clean),
          await jpeg(bw),
        ].map((buffer) =>
          sharp(buffer)
            .resize({ width: cell, height: Math.round(cell * 1.42), fit: 'contain', background: '#222' })
            .toBuffer(),
        ),
      );
      await sharp({
        create: { width: cell * 4 + 30, height: Math.round(cell * 1.42), channels: 3, background: '#222' },
      })
        .composite(tiles.map((input, i) => ({ input, left: i * (cell + 10), top: 0 })))
        .jpeg({ quality: 70 })
        .toFile(path.join(OUT, 'examples', `${TAG}-${name}.jpg`));
      rows.push(row);
      // Written after every scene (vitest hides console output; a long run can be followed in the file).
      writeFileSync(
        path.join(OUT, `${TAG === 'corpus' ? 'results' : `results-${TAG}`}${only ? '-partial' : ''}.json`),
        JSON.stringify(rows, null, 1),
      );
    }
    for (const engine of Object.values(ocr)) await engine?.terminate();

    // The bar every scene must clear. Numbers in docs/scan-engine/RESULTS.md come from results.json.
    for (const row of rows) {
      const scene = row.scene as string;
      if (row.expect === 'none')
        expect(row.found === false || (row.confidence as number) < CONFIDENT, scene).toBe(true);
      if (row.expect === 'page') {
        expect(row.found, scene).toBe(true);
        expect(row.cornerErrorPct as number, scene).toBeLessThan(1.5);
      }
      if (row.expect === 'full') expect(row.keptAreaPct as number, scene).toBeGreaterThan(90);
      // Lost information is reported where the photo lost it, and nowhere else.
      const kinds = (row.quality as { kind: string }[]).map((q) => q.kind);
      if (row.lost) expect(kinds, scene).toContain(row.lost);
      else expect(kinds, scene).toEqual([]);
      // A doubtful page may be missed, but then it must say so; it must never be confidently wrong.
      if (row.expect === 'hard' && (row.confidence as number) >= CONFIDENT)
        expect(row.cornerErrorPct as number, scene).toBeLessThan(3);
    }
  }, 1_200_000);
});
