/**
 * Edit Text performance on a realistic document: 100 pages of 42 lines (about 2,400 glyphs a page), one letter
 * changed on page 50. Measured, not asserted against a machine-dependent budget beyond a generous ceiling; run with
 * `EDIT_PERF=1 npx vitest run src/features/editor/edit-perf.test.ts` (results: tests/fixtures/precision/out/perf.json).
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { PDFDocument } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import { exportEdits } from '@/lib/pdf/edit';
import type { TextObject } from '@/lib/pdf/editor-model';
import { scanPage } from '@/lib/pdf/scan-page';
import { buildCase, type Case, type Line } from '../../../tests/fixtures/precision/corpus';
import { localLayoutOf } from './fonts';
import { resolveFont } from './font-resolver';
import { liftRun, normalizeObject } from './lift';
import { textRunsFromPage } from './text-runs';

const SENTENCE = 'The quarterly figures were reviewed by the committee and approved for release';
const PAGES = 100;
const LINES = 42;
const TARGET = 49;

function bigCase(): Case {
  const page = (p: number) => ({
    size: [595, 842] as [number, number],
    lines: Array.from({ length: LINES }, (_, i): Line => ({
      font: i % 7 === 0 ? 'arialBoldTT' : 'arialTT',
      size: 10,
      x: 56,
      y: 800 - i * 18,
      text: `${SENTENCE.slice(0, 50 + ((i * 7) % 26))} ${p + 1}.${i + 1}`,
    })),
  });
  return {
    name: 'perf',
    scenario: 'perf',
    pages: Array.from({ length: PAGES }, (_, p) => page(p)),
    target: { page: TARGET, line: 20 },
    edit: ['committee', 'committed'],
  };
}

const time = async <T>(fn: () => Promise<T> | T): Promise<[T, number]> => {
  const t0 = performance.now();
  const value = await fn();
  return [value, Math.round((performance.now() - t0) * 10) / 10];
};

describe.skipIf(!process.env.EDIT_PERF)('Edit Text performance', () => {
  it('100 pages, one letter changed on page 50', async () => {
    const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
    const opts = {
      standardFontDataUrl: `${process.cwd().replaceAll('\\', '/')}/node_modules/pdfjs-dist/standard_fonts/`,
    };
    const { bytes } = await buildCase(bigCase());
    const [loaded, load] = await time(() => PDFDocument.load(bytes));
    const [scan, scanMs] = await time(() => scanPage(loaded, TARGET));
    const doc = await pdfjs.getDocument({ data: new Uint8Array(bytes), ...opts }).promise;
    const page = await doc.getPage(TARGET + 1);
    const [runs, detect] = await time(() => textRunsFromPage(page, scan, async () => pdfjs.OPS));
    const run = runs.find((r) => r.text.includes(`${TARGET + 1}.21`))!;
    const [lifted, lift] = await time(() =>
      liftRun(run, {
        ids: { cover: 'c', text: 't' },
        page: TARGET,
        background: '#ffffff',
        choice: resolveFont({
          sourceFont: run.sourceFont,
          weight: run.weight ?? 400,
          italic: run.italic,
          font: run.font,
          text: run.text,
        }),
        pageRuns: runs,
        pageWidth: page.getViewport({ scale: 1 }).width,
      }),
    );
    const edited = normalizeObject({
      ...lifted.text,
      text: lifted.text.text.replace('committee', 'committed'),
    }) as TextObject;
    // One keystroke: the layout the preview draws (run 200 times, per call).
    const [, keystrokes] = await time(() => {
      for (let i = 0; i < 200; i++) localLayoutOf(edited);
    });
    const [out, save] = await time(() => exportEdits(bytes, [lifted.cover, edited]));
    await doc.loadingTask.destroy();
    const result = {
      pages: PAGES,
      glyphsOnPage: scan.shows.reduce((n, s) => n + (s.codes?.length ?? 0), 0),
      fileKB: Math.round(bytes.length / 1024),
      savedKB: Math.round(out.pdf.length / 1024),
      ms: {
        'open (pdf-lib parse, once per document)': load,
        'read one page (content interpreter)': scanMs,
        'detect paragraphs on one page (pdf.js text + glyph matching)': detect,
        'lift one paragraph': lift,
        'layout per keystroke': Math.round((keystrokes / 200) * 1000) / 1000,
        'save (parse, in-place edit, verify, write 100 pages)': save,
      },
      level: out.levels.t,
      inPlace: out.inPlace.length === 1,
    };
    const dir = path.resolve('tests/fixtures/precision/out');
    mkdirSync(dir, { recursive: true });
    writeFileSync(path.join(dir, 'perf.json'), JSON.stringify(result, null, 2));
    console.log(JSON.stringify(result, null, 2));
    expect(result.inPlace).toBe(true);
    expect(result.level).toBe(1);
    // A generous ceiling: a regression to seconds per keystroke or minutes per save must fail.
    expect(result.ms['layout per keystroke']).toBeLessThan(20);
    expect(save).toBeLessThan(60_000);
  }, 300_000);
});
