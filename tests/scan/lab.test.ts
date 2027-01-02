/**
 * Diagnosis bench (round 2): OCR recall of one scene under several renderings, to find where words are lost.
 *   SCAN_LAB=1 SCAN_LAB_SCENES=09 SCAN_TESSDATA=... npx vitest run tests/scan/lab.test.ts
 * Writes $SCAN_OUT/lab.json. Not part of the normal run.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { createWorker, PSM, type Worker as OcrWorker } from 'tesseract.js';
import { describe, it } from 'vitest';
import { detectDocument } from '@/lib/scan/detect';
import { applyFilter, pageStats, resolveAuto } from '@/lib/scan/enhance';
import { downscale } from '@/lib/scan/image';
import { flattenPage } from '@/lib/scan/pipeline';
import { assessQuality, edgeSharpness } from '@/lib/scan/quality';
import { DEFAULT_ADJUSTMENTS, type Pixels, type QuarterTurn, type ScanFilter } from '@/lib/scan/types';

const DIR = path.resolve(process.env.SCAN_CORPUS_DIR ?? 'tests/fixtures/scan-corpus');
const OUT = path.resolve(process.env.SCAN_OUT ?? 'docs/scan-engine');
/** The fields of truth.json this bench reads. */
interface Scene {
  corners: { x: number; y: number }[];
  text: string | null;
  lang: string;
  lost?: string | null;
}

const run = process.env.SCAN_LAB === '1' && existsSync(path.join(DIR, 'truth.json'));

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
const jpeg = (p: Pixels, q = 90) =>
  sharp(Buffer.from(p.data.buffer, p.data.byteOffset, p.data.byteLength), {
    raw: { width: p.width, height: p.height, channels: 4 },
  })
    .removeAlpha()
    .jpeg({ quality: q })
    .toBuffer();
const words = (t: string) =>
  t
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[ً-ْ̀-ͯ]/g, '')
    .split(/[^\p{L}\p{N}]+/u)
    .filter((w) => w.length > 2);
const recall = (e: string, r: string) => {
  const f = new Set(words(r));
  const w = words(e);
  return w.filter((x) => f.has(x)).length / Math.max(1, w.length);
};

describe.runIf(run && process.env.SCAN_LAB_AUTO === '1')('lab auto', () => {
  it('what Auto decides from, per scene', async () => {
    const truth = JSON.parse(readFileSync(path.join(DIR, 'truth.json'), 'utf8'));
    const rows: unknown[] = [];
    for (const [name] of Object.entries<Scene>(truth)) {
      const photo = await load(path.join(DIR, `${name}.jpg`), 1600);
      const det = detectDocument(photo);
      const page = flattenPage(photo, { quad: det.quad, rotation: 0 }, 1400);
      const s = pageStats(page);
      rows.push({ scene: name, pick: resolveAuto(page), ...s });
    }
    mkdirSync(OUT, { recursive: true });
    writeFileSync(path.join(OUT, 'lab-auto.json'), JSON.stringify(rows, null, 1));
  }, 600_000);
});

describe.runIf(run && process.env.SCAN_LAB_CAST === '1')('lab cast', () => {
  it('paper and desk colour per scene', async () => {
    const truth = JSON.parse(readFileSync(path.join(DIR, 'truth.json'), 'utf8'));
    const rows: unknown[] = [];
    for (const [name, t] of Object.entries<Scene>(truth)) {
      if (!t.corners) continue;
      const photo = await load(path.join(DIR, `${name}.jpg`), 600);
      const { width: W, height: H, data } = photo;
      const q = t.corners.map((c: { x: number; y: number }) => ({ x: c.x * W, y: c.y * H }));
      const inside = (x: number, y: number) =>
        q.every((a: { x: number; y: number }, i: number) => {
          const b = q[(i + 1) % 4];
          return (b.x - a.x) * (y - a.y) - (b.y - a.y) * (x - a.x) >= 0;
        });
      const paper: number[][] = [];
      const desk: number[][] = [];
      for (let y = 0; y < H; y += 2)
        for (let x = 0; x < W; x += 2) {
          const p = (y * W + x) * 4;
          (inside(x, y) ? paper : desk).push([data[p], data[p + 1], data[p + 2]]);
        }
      const stat = (list: number[][]) => {
        const l = list.map((c) => 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]);
        const cut = [...l].sort((a, b) => a - b)[Math.floor(l.length * 0.8)];
        const sel = list.filter((_, i) => l[i] >= cut);
        const m = [0, 1, 2].map((k) => sel.reduce((s, c) => s + c[k], 0) / sel.length);
        return { rgb: m.map(Math.round), br: +(m[2] / m[0]).toFixed(3), gr: +(m[1] / m[0]).toFixed(3) };
      };
      rows.push({ scene: name, paper: stat(paper), desk: desk.length ? stat(desk) : null });
    }
    mkdirSync(OUT, { recursive: true });
    writeFileSync(path.join(OUT, 'lab-cast.json'), JSON.stringify(rows, null, 1));
  }, 600_000);
});

describe.runIf(run && process.env.SCAN_LAB_QUALITY === '1')('lab quality', () => {
  it('assesses every scene as the worker does', async () => {
    const truth = JSON.parse(readFileSync(path.join(DIR, 'truth.json'), 'utf8'));
    const rows: unknown[] = [];
    for (const [name, t] of Object.entries<Scene>(truth)) {
      const photo = await load(path.join(DIR, `${name}.jpg`), 1600);
      const det = detectDocument(photo);
      const page = flattenPage(photo, { quad: det.quad, rotation: 0 }, 1000);
      const small = downscale(page, 1000);
      const lum = new Float32Array(small.width * small.height);
      for (let i = 0; i < lum.length; i++)
        lum[i] = 0.299 * small.data[i * 4] + 0.587 * small.data[i * 4 + 1] + 0.114 * small.data[i * 4 + 2];
      rows.push({
        scene: name,
        lost: t.lost,
        sharp: +(edgeSharpness(lum, small.width, small.height) ?? -1).toFixed(3),
        issues: assessQuality(page),
      });
    }
    mkdirSync(OUT, { recursive: true });
    writeFileSync(path.join(OUT, 'lab-quality.json'), JSON.stringify(rows, null, 1));
  }, 600_000);
});

describe.runIf(
  run && !process.env.SCAN_LAB_QUALITY && !process.env.SCAN_LAB_CAST && !process.env.SCAN_LAB_AUTO,
)('lab', () => {
  it('renders and reads', async () => {
    const truth = JSON.parse(readFileSync(path.join(DIR, 'truth.json'), 'utf8'));
    const scenes = (process.env.SCAN_LAB_SCENES ?? '09').split(',');
    const filters = (process.env.SCAN_LAB_FILTERS ?? 'original,auto,clean,gray,bw,color').split(',');
    const engines: Record<string, OcrWorker> = {};
    mkdirSync(OUT, { recursive: true });
    const out: Record<string, unknown>[] = [];
    for (const [name, t] of Object.entries<Scene>(truth)) {
      if (!scenes.some((s) => name.startsWith(s)) || !t.text) continue;
      const lang = t.lang as string;
      engines[lang] ??= await (async () => {
        const e = await createWorker(lang, 1, {
          langPath: path.resolve(process.env.SCAN_TESSDATA ?? 'public/vendor/tessdata'),
          cacheMethod: 'none',
          gzip: true,
        });
        await e.setParameters({ tessedit_pageseg_mode: PSM.AUTO, preserve_interword_spaces: '1' });
        return e;
      })();
      const file = path.join(DIR, `${name}.jpg`);
      const det = detectDocument(await load(file, 1600));
      const full = await load(file, 3667);
      // Upright turn from the true corners.
      let shift = 0;
      let best = Infinity;
      for (let s = 0; s < 4; s++) {
        let worst = 0;
        for (let i = 0; i < 4; i++) {
          const c = t.corners[(i + s) % 4];
          worst = Math.max(worst, Math.hypot(det.quad[i].x - c.x, det.quad[i].y - c.y));
        }
        if (worst < best) [best, shift] = [worst, s];
      }
      const flat = flattenPage(full, { quad: det.quad, rotation: ((shift * 90) % 360) as QuarterTurn }, 2200);
      const read = async (p: Pixels, factor = 1.5) => {
        let img = await jpeg(p);
        const f = Math.min(factor, 3300 / Math.max(p.width, p.height));
        if (f > 1.1)
          img = await sharp(img)
            .resize({ width: Math.round(p.width * f) })
            .jpeg({ quality: 92 })
            .toBuffer();
        const text = (await engines[lang].recognize(img)).data.text;
        return +recall(t.text ?? '', text).toFixed(2);
      };
      const row: Record<string, unknown> = { scene: name, size: `${flat.width}x${flat.height}` };
      for (const f of filters) {
        // "auto:sharpness=0:strength=0.2" → filter with adjustments; ":scale=2" enlarges before OCR.
        const [filter, ...opts] = f.split(':');
        const adj = { ...DEFAULT_ADJUSTMENTS };
        let factor = 1.5;
        for (const o of opts) {
          const [k, v] = o.split('=');
          if (k === 'scale') factor = +v;
          else (adj as Record<string, number>)[k] = +v;
        }
        const img = applyFilter(flat, filter as ScanFilter, adj);
        row[f] = await read(img, factor);
        if (process.env.SCAN_LAB_SAVE)
          writeFileSync(path.join(OUT, `lab-${name}-${f.replace(/[:=]/g, '_')}.jpg`), await jpeg(img));
        continue;
        row[f] = await read(img);
        if (process.env.SCAN_LAB_SAVE) writeFileSync(path.join(OUT, `lab-${name}-${f}.jpg`), await jpeg(img));
      }
      out.push(row);
      writeFileSync(path.join(OUT, 'lab.json'), JSON.stringify(out, null, 1));
    }
    for (const e of Object.values(engines)) await e.terminate();
  }, 1_800_000);
});
