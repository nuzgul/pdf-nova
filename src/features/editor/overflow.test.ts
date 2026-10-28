/**
 * S21 overflow modes: one pure fitText() decides the size and scale; the preview (TextLines), the export
 * (writeText) and the saved-PDF check all draw its result. Exports are reopened with pdf.js.
 */
import { PDFDocument } from 'pdf-lib';
import { beforeAll, describe, expect, it } from 'vitest';
import { applyEdits } from '@/lib/pdf/edit';
import {
  FIT_MIN_SCALE,
  FIT_MIN_SIZE,
  fitText,
  textHeight,
  wrapText,
  type TextObject,
} from '@/lib/pdf/editor-model';
import { inspectPdf } from '../../../tests/support/pdf-inspect';
import { baseMeasure, fittedText, textMeasure } from './fonts';
import { normalizeObject, sizePatch } from './lift';
import { verifyTextExportBytes } from './verify-export';

type PdfJs = typeof import('pdfjs-dist/legacy/build/pdf.mjs');
let pdfjs: PdfJs;
beforeAll(async () => {
  pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
});

const box = (over: Partial<TextObject> = {}): TextObject => ({
  id: 't',
  type: 'text',
  page: 0,
  x: 72,
  y: 100,
  w: 200,
  h: textHeight(1, 14),
  text: 'Short title',
  font: 'Helvetica',
  size: 14,
  color: '#000000',
  bold: false,
  italic: false,
  underline: false,
  align: 'left',
  ...over,
});
const LONG = 'A much longer replacement title that no longer fits';
const MEDIUM = `${LONG} today or tomorrow`;
const HUGE = `${LONG} and keeps going on and on well past any sensible length`;
const linesOf = (o: TextObject) => wrapText(o.text, o.w, o.size, textMeasure(o));

describe('fitText', () => {
  it('draws text that fits as set, in every mode', () => {
    for (const overflow of ['auto', 'fit', 'expand', 'wrap'] as const) {
      const o = box({ overflow });
      expect(fitText(o, baseMeasure(o))).toBe(o);
    }
  });

  it('Auto and Fit shrink longer text into the box, no lower than 60 %', () => {
    for (const overflow of ['auto', 'fit'] as const) {
      const o = box({ overflow, text: LONG });
      const f = fittedText(o);
      expect(f.size).toBeLessThan(14);
      expect(f.size).toBeGreaterThanOrEqual(14 * FIT_MIN_SIZE);
      expect(f.hScale).toBe(o.hScale);
      expect(textHeight(linesOf(f).length, f.size)).toBeLessThanOrEqual(o.h + 0.01);
      // The largest size that fits (to 0.01 pt).
      const bigger = { ...f, size: f.size + 0.02 };
      expect(textHeight(linesOf(bigger).length, bigger.size)).toBeGreaterThan(o.h);
    }
  });

  it('then Fit narrows the glyphs (Tz) to stay inside; Auto never narrows them', () => {
    const fit = fittedText(box({ overflow: 'fit', text: MEDIUM }));
    expect(fit.size).toBe(Math.ceil(14 * FIT_MIN_SIZE * 100) / 100);
    expect(fit.hScale).toBeLessThan(100);
    expect(fit.hScale).toBeGreaterThan(100 * FIT_MIN_SCALE);
    expect(linesOf(fit)).toHaveLength(1);
    const auto = fittedText(box({ overflow: 'auto', text: MEDIUM }));
    expect(auto.size).toBe(fit.size);
    expect(auto.hScale).toBeUndefined();
    expect(linesOf(auto).length).toBeGreaterThan(1); // runs below the box rather than distorting
    // Past both limits Fit stops at 60 % size and 50 % width (the text then runs below the box).
    expect(fittedText(box({ overflow: 'fit', text: HUGE })).hScale).toBe(100 * FIT_MIN_SCALE);
  });
});

describe('normalizeObject boxes per mode', () => {
  it('Wrap grows the box downward; Fit and Auto keep it', () => {
    expect((normalizeObject(box({ text: LONG })) as TextObject).h).toBeGreaterThan(box().h);
    for (const overflow of ['auto', 'fit'] as const)
      expect((normalizeObject(box({ overflow, text: LONG })) as TextObject).h).toBe(box().h);
  });

  it('a larger size scales the box Auto keeps, so it is not shrunk straight back', () => {
    const o = box({ overflow: 'auto' });
    const bigger = normalizeObject({ ...o, ...sizePatch(o, 20) }) as TextObject;
    expect(fittedText(bigger).size).toBe(20);
    expect(sizePatch(box(), 20)).toEqual({ size: 20 });
  });

  it('Expand widens the box to the line, keeping the aligned edge, and never wraps', () => {
    const left = normalizeObject(box({ overflow: 'expand', text: LONG })) as TextObject;
    expect(left.x).toBe(72);
    expect(left.w).toBeGreaterThan(200);
    expect(linesOf(left)).toEqual([LONG]);
    const right = normalizeObject(box({ overflow: 'expand', text: LONG, align: 'right' })) as TextObject;
    expect(right.x + right.w).toBeCloseTo(272, 6);
    const center = normalizeObject(box({ overflow: 'expand', text: LONG, align: 'center' })) as TextObject;
    expect(center.x + center.w / 2).toBeCloseTo(172, 6);
  });
});

describe('the export draws exactly what the preview fits', () => {
  it('writes the fitted size and Tz, found where the editor shows them', async () => {
    const page = await PDFDocument.create();
    page.addPage([595, 842]);
    const bytes = await page.save();
    for (const [overflow, text] of [
      ['auto', LONG],
      ['fit', LONG],
      ['fit', MEDIUM],
      ['expand', LONG],
    ] as const) {
      const o = normalizeObject(box({ overflow, text })) as TextObject;
      const f = fittedText(o);
      const out = await applyEdits(bytes, [o]);
      const items = (await inspectPdf(out)).filter((i) => i.str.trim());
      expect(items.length, `${overflow}: ${text}`).toBeGreaterThan(0);
      for (const item of items) {
        expect(item.size, overflow).toBeCloseTo(f.size, 2);
        expect(item.hScale, overflow).toBeCloseTo(f.hScale ?? 100, 2);
      }
      const report = await verifyTextExportBytes(
        pdfjs,
        { output: out },
        [o],
        {},
        {
          standardFontDataUrl: `${process.cwd().replaceAll('\\', '/')}/node_modules/pdfjs-dist/standard_fonts/`,
        },
      );
      expect(report.problems, `${overflow}: ${text}`).toEqual([]);
      expect(report.checked).toBe(1);
    }
  });
});
