/**
 * S22 rotated text: paragraphs at any angle are detected, lifted with their rotation, written at the same
 * angle and origin, and their originals removed. Exports are reopened with pdf.js (text, origin, angle) and
 * compared pixel by pixel outside the edited area.
 */
import { PDFDocument } from 'pdf-lib';
import { beforeAll, describe, expect, it } from 'vitest';
import { exportEdits } from '@/lib/pdf/edit';
import type { Box as ModelBox, TextObject } from '@/lib/pdf/editor-model';
import { scanPage } from '@/lib/pdf/scan-page';
import { loadFixture, type LoadedFixture } from '../../../tests/fixtures/edit-text/make-fixtures';
import { diffOutside, inspectPdf, renderPage, type Box } from '../../../tests/support/pdf-inspect';
import { resolveFont } from './font-resolver';
import { liftRun, normalizeObject } from './lift';
import { textRunsFromPage, type TextRun } from './text-runs';
import { verifyTextExportBytes } from './verify-export';

type PdfJs = typeof import('pdfjs-dist/legacy/build/pdf.mjs');
let pdfjs: PdfJs;
let fixture: LoadedFixture;
let runs: TextRun[];
const documentOptions = () => ({
  standardFontDataUrl: `${process.cwd().replaceAll('\\', '/')}/node_modules/pdfjs-dist/standard_fonts/`,
});
beforeAll(async () => {
  pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  fixture = await loadFixture('rotated');
  const doc = await pdfjs.getDocument({ data: new Uint8Array(fixture.bytes), ...documentOptions() }).promise;
  runs = await textRunsFromPage(
    await doc.getPage(1),
    scanPage(await PDFDocument.load(fixture.bytes), 0),
    async () => pdfjs.OPS,
  );
  await doc.loadingTask.destroy();
}, 120_000);

/** Axis-aligned bounds of a box turned clockwise by `deg` about its centre, plus a margin. */
function bounds(o: ModelBox & { rotation?: number }, pad = 2): Box {
  const t = ((o.rotation ?? 0) * Math.PI) / 180;
  const [cx, cy] = [o.x + o.w / 2, o.y + o.h / 2];
  const corners = [
    [o.x, o.y],
    [o.x + o.w, o.y],
    [o.x, o.y + o.h],
    [o.x + o.w, o.y + o.h],
  ].map(([x, y]) => [
    cx + (x - cx) * Math.cos(t) - (y - cy) * Math.sin(t),
    cy + (x - cx) * Math.sin(t) + (y - cy) * Math.cos(t),
  ]);
  const xs = corners.map((c) => c[0]);
  const ys = corners.map((c) => c[1]);
  const [x0, y0] = [Math.min(...xs) - pad, Math.min(...ys) - pad];
  return [x0, y0, Math.max(...xs) + pad - x0, Math.max(...ys) + pad - y0];
}
const union = (a: Box, b: Box): Box => {
  const [x0, y0] = [Math.min(a[0], b[0]), Math.min(a[1], b[1])];
  return [x0, y0, Math.max(a[0] + a[2], b[0] + b[2]) - x0, Math.max(a[1] + a[3], b[1] + b[3]) - y0];
};

describe('rotated text', () => {
  it('is detected at its angle (clockwise, as the reader sees it)', () => {
    expect(runs.map((r) => [r.text, r.rotation ?? 0])).toEqual([
      ['Upright reference', 0],
      ['Rotated ninety degrees', 270],
      ['Rotated thirty degrees', 330],
    ]);
  });

  it('is replaced at the same angle, origin and size, and the original is removed', async () => {
    const before = await renderPage(fixture.bytes, 1);
    for (const run of runs.filter((r) => r.rotation)) {
      const expected = fixture.runs.find((r) => r.str === run.text)!;
      const choice = resolveFont({
        sourceFont: run.sourceFont,
        weight: run.weight ?? 400,
        italic: run.italic,
        font: run.font,
        text: run.text,
      });
      const lifted = liftRun(run, {
        ids: { cover: 'c', text: 't' },
        page: 0,
        background: '#ffffff',
        choice,
        pageRuns: runs,
        pageWidth: 595,
      });
      expect(lifted.cover.rotation).toBe(run.rotation);
      expect(lifted.text.rotation).toBe(run.rotation);
      expect(lifted.text.fontStatus).toBe('exact');
      const replacement = run.text.replace('degrees', 'turned');
      const text = normalizeObject({ ...lifted.text, text: replacement }) as TextObject;
      const { pdf, kept } = await exportEdits(fixture.bytes, [lifted.cover, text]);
      expect(kept, run.text).toEqual([]);

      const items = await inspectPdf(pdf);
      expect(
        items.some((i) => i.str === run.text),
        `${run.text}: still extractable`,
      ).toBe(false);
      const item = items.find((i) => i.str === replacement);
      expect(item, run.text).toBeDefined();
      expect(Math.abs(item!.origin[0] - expected.origin[0]), `${run.text} x`).toBeLessThan(0.5);
      expect(Math.abs(item!.origin[1] - expected.origin[1]), `${run.text} y`).toBeLessThan(0.5);
      expect(Math.abs(item!.angle - expected.angle), `${run.text} angle`).toBeLessThan(0.05);
      expect(item!.size).toBeCloseTo(12, 2);

      const report = await verifyTextExportBytes(
        pdfjs,
        { output: pdf, original: fixture.bytes },
        [text],
        {},
        documentOptions(),
      );
      expect(report.problems, run.text).toEqual([]);
      expect(report.checked).toBe(1);
      const after = await renderPage(pdf, 1);
      expect(diffOutside(before, after, union(bounds(lifted.cover), bounds(text))), run.text).toBe(0);
    }
  }, 120_000);
});
