/**
 * S23 Arabic / right-to-left text on save: lifted from the Arabic fixture (embedded Noto Naskh Arabic) the way
 * the editor does it, written by the export, then reopened: pdf.js must extract the text in reading order with
 * no stray control characters, and the rendered glyphs must match a reference drawn piece by piece in visual
 * order (the fixture itself, or pdf-lib pieces for new mixed text).
 */
import { readFileSync } from 'node:fs';
import fontkit from '@pdf-lib/fontkit';
import bidiFactory from 'bidi-js';
import { PDFDocument } from 'pdf-lib';
import { beforeAll, describe, expect, it } from 'vitest';
import { rtlLine, visualRuns } from '@/lib/pdf/bidi';
import { exportEdits } from '@/lib/pdf/edit';
import type { EmbeddedFont, TextObject } from '@/lib/pdf/editor-model';
import { scanPage } from '@/lib/pdf/scan-page';
import { loadFixture, type LoadedFixture } from '../../../tests/fixtures/edit-text/make-fixtures';
import {
  changedPixels,
  diffOutside,
  inspectPdf,
  renderPage,
  type Box,
} from '../../../tests/support/pdf-inspect';
import { FONT_REGISTRY, libraryFontUrl } from './font-library';
import { resolveFont, type FontChoice } from './font-resolver';
import { textMeasure } from './fonts';
import { liftRun, normalizeObject } from './lift';
import { textRunsFromPage, type TextRun } from './text-runs';

type PdfJs = typeof import('pdfjs-dist/legacy/build/pdf.mjs');
let pdfjs: PdfJs;
let fixture: LoadedFixture;
let runs: TextRun[];
beforeAll(async () => {
  pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  fixture = await loadFixture('arabic');
  const doc = await pdfjs.getDocument({
    data: new Uint8Array(fixture.bytes),
    standardFontDataUrl: `${process.cwd().replaceAll('\\', '/')}/node_modules/pdfjs-dist/standard_fonts/`,
  }).promise;
  runs = await textRunsFromPage(
    await doc.getPage(1),
    scanPage(await PDFDocument.load(fixture.bytes), 0),
    async () => pdfjs.OPS,
  );
  await doc.loadingTask.destroy();
}, 120_000);

const CONTROL = /[\u0000-\u001f]/;
const compact = (s: string) => s.normalize('NFKC').replace(/\s+/g, '');
const bidi = bidiFactory();

function libraryFile(family: string, weight = 400) {
  const f = FONT_REGISTRY.find((entry) => entry.name === family)!;
  return `public/fonts/library/${libraryFontUrl(f, weight, false).split('/fonts/library/')[1]}`;
}
function face(choice: FontChoice): EmbeddedFont | undefined {
  if (choice.source !== 'library') return undefined;
  const file = libraryFile(choice.family!, choice.weight);
  return {
    id: file,
    name: choice.family!,
    bytes: new Uint8Array(readFileSync(file)),
    subset: true,
    bold: choice.weight >= 600,
    italic: false,
    library: true,
    weight: choice.weight,
  };
}

let ids = 0;
function replace(run: TextRun, text: string, over: Partial<TextObject> = {}) {
  const choice = resolveFont({
    sourceFont: run.sourceFont,
    weight: run.weight ?? 400,
    italic: run.italic,
    font: run.font,
    text,
  });
  const lifted = liftRun(run, {
    ids: { cover: `c${ids}`, text: `t${ids++}` },
    page: 0,
    background: '#ffffff',
    choice,
    face: face(choice),
    pageRuns: runs,
    pageWidth: 595,
  });
  return { cover: lifted.cover, text: normalizeObject({ ...lifted.text, ...over, text }) as TextObject };
}

const box = (o: { x: number; y: number; w: number; h: number }, pad = 2): Box => [
  o.x - pad,
  o.y - pad,
  o.w + pad * 2,
  o.h + pad * 2,
];

describe('right-to-left text on save', () => {
  it('splits mixed lines into visual runs that fontkit turns into visual glyph order', () => {
    expect(rtlLine('المجموع: Total')).toBe(true);
    expect(rtlLine('Total: المجموع')).toBe(false);
    // Visual left to right: the Latin word, then the Arabic run with the space between (fontkit reverses it).
    expect(visualRuns(bidi, 'المجموع: Total')).toEqual(['Total', 'المجموع: ']);
    expect(visualRuns(bidi, 'رقم الفاتورة 2024')).toEqual(['2024', 'رقم الفاتورة ']);
    expect(visualRuns(bidi, 'الإجمالي: 1,250.00 EUR')).toEqual(['EUR', ' ', '1,250.00', 'الإجمالي: ']);
    // Brackets inside right-to-left text are mirrored.
    expect(visualRuns(bidi, 'نص (مهم)')).toEqual(['نص )مهم(']);
  });

  it('rewrites every Arabic paragraph in the same font, extractable in reading order, glyphs in place', async () => {
    const arabic = runs.filter((r) => r.dir === 'rtl');
    expect(arabic.map((r) => r.text)).toEqual(['مرحبا بالعالم', 'رقم الفاتورة 2024', 'المجموع: Total']);
    const before = await renderPage(fixture.bytes, 1);
    for (const run of arabic) {
      const { cover, text: lifted } = replace(run, run.text);
      expect(lifted.fontLabel, run.text).toBe('Noto Naskh Arabic');
      // Keep layout (the default): an unchanged paragraph is not written again at all, the page keeps its glyphs.
      const untouched = await exportEdits(fixture.bytes, [cover, lifted]);
      expect(untouched.levels, run.text).toEqual({});
      expect(changedPixels(before, await renderPage(untouched.pdf, 1), 0), run.text).toBe(0);
      // Reflow: the paragraph is shaped and written again.
      const text = { ...lifted, layoutMode: 'reflow' as const };
      const { pdf, kept } = await exportEdits(fixture.bytes, [cover, text]);
      expect(kept).toEqual([]);
      const items = (await inspectPdf(pdf)).filter((i) => i.str.trim());
      expect(
        items.some((i) => CONTROL.test(i.str)),
        run.text,
      ).toBe(false);
      expect(compact(items.map((i) => i.str).join(' ')), run.text).toContain(compact(run.text));
      const after = await renderPage(pdf, 1);
      expect(diffOutside(before, after, box(cover)), run.text).toBe(0);
      // Same font and size as the original: inside the box only anti-aliasing may differ (the mixed line's
      // "Total" was Arial Bold and is now Noto Naskh, so it is checked against its own reference below).
      if (run.text !== 'المجموع: Total') {
        const area = cover.w * cover.h;
        expect(changedPixels(before, after, 30, box(cover)) / area, run.text).toBeLessThan(0.02);
        // The line starts where the original started (right-aligned, same advance).
        const first = items.find(
          (i) =>
            i.rawFontName.includes('NotoNaskhArabic') && Math.abs(i.origin[1] - (842 - run.baseline)) < 0.5,
        );
        expect(Math.abs(first!.origin[0] - run.x), run.text).toBeLessThan(0.5);
      }
    }
  }, 120_000);

  it('writes new mixed Arabic / Latin / digit text in visual order (pixels match a piecewise reference)', async () => {
    const run = runs.find((r) => r.text === 'مرحبا بالعالم')!;
    const mixed = 'الإجمالي: 1,250.00 EUR';
    // Expand: one line at the set size, growing leftwards from the original right edge.
    const { cover, text } = replace(run, mixed, { overflow: 'expand' });
    expect(text.x + text.w).toBeCloseTo(run.x + run.w + 2, 1);
    const { pdf } = await exportEdits(fixture.bytes, [cover, text]);
    const extracted = compact((await inspectPdf(pdf)).map((i) => i.str).join(' '));
    expect(extracted).toContain('1,250.00');
    expect(extracted).toContain('EUR');
    expect(extracted).toContain(compact('الإجمالي:'));
    expect(CONTROL.test(extracted)).toBe(false);

    // Reference: the same face drawn by pdf-lib piece by piece, left to right, where the editor laid the line.
    const doc = await PDFDocument.create();
    doc.registerFontkit(fontkit);
    const font = await doc.embedFont(readFileSync(libraryFile('Noto Naskh Arabic')), {
      subset: true,
      features: { ccmp: false },
    });
    const page = doc.addPage([595, 842]);
    const measure = textMeasure(text);
    const right = text.x + text.w - 2; // right-aligned inside the padding
    let x = right - measure(mixed, text.size);
    const baseline = 842 - (text.y + 2 + text.size);
    for (const piece of visualRuns(bidi, mixed)) {
      page.drawText(piece, { x, y: baseline, size: text.size, font });
      x += font.widthOfTextAtSize(piece, text.size);
    }
    const reference = await renderPage(await doc.save(), 1);
    const after = await renderPage(pdf, 1);
    const region = box(text, 0);
    const area = region[2] * region[3];
    expect(changedPixels(reference, after, 30, region) / area).toBeLessThan(0.01);
    // A wrong order (e.g. the digits or Latin reversed) changes far more than that.
    const wrong = await PDFDocument.create();
    wrong.registerFontkit(fontkit);
    const wrongFont = await wrong.embedFont(readFileSync(libraryFile('Noto Naskh Arabic')), {
      subset: true,
      features: { ccmp: false },
    });
    wrong.addPage([595, 842]).drawText(mixed, {
      x: right - measure(mixed, text.size),
      y: baseline,
      size: text.size,
      font: wrongFont,
    });
    const naive = await renderPage(await wrong.save(), 1);
    expect(changedPixels(naive, after, 30, region) / area).toBeGreaterThan(0.03);
  }, 120_000);
});
