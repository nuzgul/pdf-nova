/**
 * Text state that is not a plain Tf size at Tz 100, from untrusted PDFs: a squeezed text matrix and a zero
 * Tz, through the page scan, the lift and the export.
 */
import { PDFDocument, PDFName, PDFRawStream, decodePDFRawStream } from 'pdf-lib';
import { beforeAll, describe, expect, it } from 'vitest';
import { applyEdits } from '@/lib/pdf/edit';
import type { TextObject } from '@/lib/pdf/editor-model';
import { scanPage } from '@/lib/pdf/scan-page';
import { resolveFont } from './font-resolver';
import { textMeasure } from './fonts';
import { liftRun } from './lift';
import { textRunsFromPage } from './text-runs';

type PdfJs = typeof import('pdfjs-dist/legacy/build/pdf.mjs');
let pdfjs: PdfJs;
beforeAll(async () => {
  pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
});
const standardFontDataUrl = () =>
  `${process.cwd().replaceAll('\\', '/')}/node_modules/pdfjs-dist/standard_fonts/`;

/** One page showing `content` in Helvetica (F1). */
async function pdfWith(content: string): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([595, 842]);
  const ctx = doc.context;
  const font = ctx.register(ctx.obj({ Type: 'Font', Subtype: 'Type1', BaseFont: 'Helvetica' }));
  page.node.set(PDFName.of('Resources'), ctx.obj({ Font: { F1: font } }));
  page.node.set(PDFName.of('Contents'), ctx.register(ctx.stream(content)));
  return doc.save();
}

async function detect(bytes: Uint8Array) {
  const doc = await pdfjs.getDocument({
    data: new Uint8Array(bytes),
    standardFontDataUrl: standardFontDataUrl(),
  }).promise;
  try {
    const page = await doc.getPage(1);
    const scan = scanPage(await PDFDocument.load(bytes), 0);
    return { scan, runs: await textRunsFromPage(page, scan, async () => pdfjs.OPS) };
  } finally {
    await doc.loadingTask.destroy();
  }
}

/** The widths pdf.js reports for every text item with this string. */
async function itemWidths(bytes: Uint8Array, str: string) {
  const doc = await pdfjs.getDocument({
    data: new Uint8Array(bytes),
    standardFontDataUrl: standardFontDataUrl(),
  }).promise;
  try {
    const content = await (await doc.getPage(1)).getTextContent();
    return content.items.flatMap((i) => ('str' in i && i.str === str ? [i.width] : []));
  } finally {
    await doc.loadingTask.destroy();
  }
}

function lift(run: Awaited<ReturnType<typeof detect>>['runs'][number]) {
  const choice = resolveFont({
    sourceFont: run.sourceFont,
    weight: run.weight ?? 400,
    italic: run.italic,
    font: run.font,
    text: run.text,
  });
  return liftRun(run, {
    ids: { cover: 'c', text: 't' },
    page: 0,
    background: '#ffffff',
    choice,
    pageWidth: 595,
  });
}

/** Every content stream of page 1, decoded. */
async function pageContent(bytes: Uint8Array) {
  const doc = await PDFDocument.load(bytes);
  const contents = doc.getPage(0).node.Contents();
  const streams = contents && 'asArray' in contents ? contents.asArray() : [contents];
  return streams
    .map((ref) => doc.context.lookup(ref as never))
    .filter((s): s is PDFRawStream => s instanceof PDFRawStream)
    .map((s) => Buffer.from(decodePDFRawStream(s).decode()).toString('latin1'))
    .join('\n');
}

describe('a squeezed text matrix (sx ≠ sy)', () => {
  // Font size 1 with Tm 9 0 0 12: 12 pt tall glyphs drawn 9 pt per em wide.
  const content = 'BT /F1 1 Tf 9 0 0 12 72 700 Tm (Hello World) Tj ET';

  it('is scanned as the size it is drawn at and the width ratio as horizontal scale', async () => {
    const { scan } = await detect(await pdfWith(content));
    expect(scan.shows[0].size).toBeCloseTo(12, 6);
    expect(scan.shows[0].hScale).toBeCloseTo(75, 6);
  });

  it('scales Tc and Tw like the size, so the spacing advances as the original does', async () => {
    const { scan } = await detect(
      await pdfWith('BT /F1 1 Tf 0.5 Tc 1 Tw 9 0 0 12 72 700 Tm (Hello World) Tj ET'),
    );
    expect(scan.shows[0].charSpacing).toBeCloseTo(6, 6); // 0.5 em of 12 pt; × 75 % = the 4.5 pt the page shows
    expect(scan.shows[0].wordSpacing).toBeCloseTo(12, 6);
  });

  it('keeps uniform scaling at exactly 100 percent', async () => {
    const { scan } = await detect(await pdfWith('BT /F1 1 Tf 0.7 0.7 -0.7 0.7 72 700 Tm (Hi) Tj ET'));
    expect(scan.shows[0].hScale).toBe(100);
  });

  it('is replaced by text exactly as wide as the original', async () => {
    const bytes = await pdfWith(content);
    const { runs } = await detect(bytes);
    const { cover, text } = lift(runs[0]);
    expect(text.size).toBeCloseTo(12, 6);
    expect(text.hScale).toBeCloseTo(75, 6);
    expect(textMeasure(text)(text.text, text.size)).toBeCloseTo(runs[0].w, 1);

    const out = await applyEdits(bytes, [cover, text]);
    const [original] = await itemWidths(bytes, 'Hello World');
    const widths = await itemWidths(out, 'Hello World');
    expect(widths).toHaveLength(1); // the original is removed from the page; only the replacement is left
    expect(widths[0]).toBeCloseTo(original, 1);
  });
});

describe('a Tz that is not a usable percentage', () => {
  const object = (over: Partial<TextObject>): TextObject => ({
    id: 't',
    type: 'text',
    page: 0,
    x: 50,
    y: 50,
    w: 170,
    h: 80,
    text: 'aa bb cc dd ee ff gg hh ii jj kk ll mm nn oo pp',
    font: 'Helvetica',
    size: 12,
    bold: false,
    italic: false,
    underline: false,
    color: '#000000',
    align: 'justify',
    ...over,
  });

  it('is clamped to what the Inspector offers when the text is lifted', async () => {
    const { runs } = await detect(await pdfWith('BT /F1 12 Tf 72 700 Td (Hello World) Tj ET'));
    expect(lift({ ...runs[0], hScale: 0 }).text.hScale).toBe(10);
    expect(lift({ ...runs[0], hScale: -50 }).text.hScale).toBe(10);
    expect(lift({ ...runs[0], hScale: 9000 }).text.hScale).toBe(400);
    expect(lift({ ...runs[0], hScale: Infinity }).text.hScale).toBeUndefined();
    expect(lift({ ...runs[0], hScale: 85 }).text.hScale).toBe(85);
  });

  it.each([0, -100, NaN])('never writes an infinite gap or a %s Tz into the export', async (hScale) => {
    const blank = await PDFDocument.create();
    blank.addPage([595, 842]);
    const out = await applyEdits(await blank.save(), [object({ hScale })]);
    const content = await pageContent(out);
    expect(content).toContain(' Tj');
    expect(content).not.toMatch(/Infinity|NaN/);
    expect(content).not.toMatch(/\bTz\b/); // written at normal width
  });
});
