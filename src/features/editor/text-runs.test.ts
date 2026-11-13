import fontkit from '@pdf-lib/fontkit';
import {
  beginText,
  drawObject,
  endText,
  PDFDocument,
  PDFName,
  rgb,
  setCharacterSpacing,
  setFillingRgbColor,
  setFontAndSize,
  setTextMatrix,
  setTextRenderingMode,
  showText,
  StandardFontEmbedder,
  StandardFonts,
  type PDFOperator,
} from 'pdf-lib';
import { beforeAll, describe, expect, it } from 'vitest';
import { pageContentBytes } from '@/lib/pdf/pdf-fonts';
import { scanPage } from '@/lib/pdf/scan-page';
import { loadFixtures, type LoadedFixture } from '../../../tests/fixtures/edit-text/make-fixtures';
import { toParagraphs, type TextSegment } from './paragraphs';
import {
  pageKind,
  documentPalette,
  rememberRuns,
  textSegmentsFromPage,
  trackingOf,
  type RunCache,
  type TextRun,
} from './text-runs';

type PdfJs = typeof import('pdfjs-dist/legacy/build/pdf.mjs');
let pdfjs: PdfJs;
let fixtures: LoadedFixture[];
beforeAll(async () => {
  pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  fixtures = await loadFixtures();
}, 120_000);

const cwd = () => process.cwd().replaceAll('\\', '/');
const ARABIC = /[؀-ۿ]/;

/** Detection as the editor runs it: pdf.js items + the worker scan (or pdf.js alone), counting operator-list reads. */
async function detect(bytes: Uint8Array, pageIndex = 0, { scan = true } = {}) {
  const doc = await pdfjs.getDocument({
    data: new Uint8Array(bytes),
    standardFontDataUrl: `${cwd()}/node_modules/pdfjs-dist/standard_fonts/`,
  }).promise;
  try {
    const page = await doc.getPage(pageIndex + 1);
    let oplist = 0;
    const getOperatorList = page.getOperatorList.bind(page);
    page.getOperatorList = ((...args: Parameters<typeof getOperatorList>) => {
      oplist++;
      return getOperatorList(...args);
    }) as typeof getOperatorList;
    const scanned = scan ? scanPage(await PDFDocument.load(bytes), pageIndex) : null;
    const started = performance.now();
    const segments = await textSegmentsFromPage(page, scanned, async () => pdfjs.OPS);
    const ms = performance.now() - started;
    return { segments, runs: toParagraphs(segments), oplist, scan: scanned, ms };
  } finally {
    await doc.loadingTask.destroy();
  }
}

async function onePage(build: (doc: PDFDocument) => Promise<PDFOperator[]>) {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const page = doc.addPage([400, 400]);
  page.pushOperators(...(await build(doc)));
  return doc.save();
}

describe('edit-text detection on the fixtures', () => {
  it('detects every visible upright run with its font, weight, size, colour and spacing', async () => {
    let checked = 0;
    // invoice-local draws a raised "°" in its header and "Tel" apart from ": +216…" on purpose (pdf.js reads them
    // as one item): exact-export.test.ts covers it.
    for (const fixture of fixtures.filter(
      (f) => f.name !== 'invoice-local' && f.name !== 'cv-mixed-weight',
    )) {
      for (const [index, pageSpec] of fixture.pages.entries()) {
        const { segments, oplist, scan } = await detect(fixture.bytes, index);
        // The worker scan supplies the style: pdf.js's operator list is not evaluated a second time.
        expect(oplist, fixture.name).toBe(0);
        for (const run of fixture.runs.filter((r) => r.page === index + 1)) {
          const offered = pageSpec.rotate === 0 && run.angle === 0 && run.renderMode === 0;
          const at = segments.find(
            (s) =>
              Math.abs(s.x - run.origin[0]) < 0.05 &&
              Math.abs(s.baseline - (pageSpec.height - run.origin[1])) < 0.05,
          );
          if (!offered) continue;
          const label = `${fixture.name}: ${run.str}`;
          expect(at, label).toBeDefined();
          const s = at!;
          expect(run.str.replace(/\s+/g, ' '), label).toContain(s.text.trim());
          expect(s.fontLabel!.startsWith(run.family), `${label} label ${s.fontLabel}`).toBe(true);
          expect(s.weight, label).toBe(run.weight);
          expect(s.bold, label).toBe(run.weight >= 600);
          expect(s.italic, label).toBe(run.italic);
          expect(s.size, label).toBeCloseTo(run.size, 3); // 10.5 stays 10.5
          expect(s.color, label).toBe(run.fillHex); // CMYK as pdf.js renders it
          expect(s.fill?.space, label).toBe(run.color.space);
          s.fill!.comps.forEach((v, i) => expect(v, label).toBeCloseTo(run.color.values[i], 3));
          expect(s.letterSpacing, label).toBeCloseTo(run.charSpacing, 3);
          expect(s.wordSpacing, label).toBeCloseTo(run.wordSpacing, 3);
          expect(s.hScale, label).toBe(run.hScale);
          expect(s.alpha, label).toBe(1);
          expect(s.dir, label).toBe(ARABIC.test(run.str) ? 'rtl' : 'ltr');
          const descriptor = scan!.fonts[s.pdfFont!.descriptorId];
          expect(descriptor.baseFont.raw, label).toBe(run.baseFont);
          expect(s.pdfFont!.path.length > 0, label).toBe(run.inForm);
          expect(s.sourceFont, label).toBe(run.baseFont);
          // What reusing the font (EXACT) needs: its own codes and widths.
          expect(s.pdfFont!.label, label).toBe(s.fontLabel);
          expect(Object.keys(s.pdfFont!.glyphs ?? {}).length, label).toBeGreaterThan(0);
          if (!ARABIC.test(s.text))
            for (const ch of s.text.replace(/\s/g, ''))
              expect(s.pdfFont!.glyphs![ch]?.[1], `${label} ${ch}`).toBeGreaterThan(0);
          // The font is disclosed by its status once lifted (font-resolver.ts), not by a warning.
          expect(s.styleWarning ?? '', label).not.toContain('Original font');
          checked++;
        }
      }
    }
    expect(checked).toBeGreaterThanOrEqual(45);
  }, 120_000);

  it('does not offer invisible OCR text (Tr 3), with or without the scan', async () => {
    const fixture = fixtures.find((f) => f.name === 'structures')!;
    for (const scan of [true, false]) {
      const { runs } = await detect(fixture.bytes, 0, { scan });
      expect(runs.map((r) => r.text)).toEqual(['Visible body text', 'Text inside a form XObject']);
    }
  });

  it('groups lines into paragraphs and recognises the justified columns and the RTL lines', async () => {
    const paragraph = await detect(fixtures.find((f) => f.name === 'paragraph')!.bytes);
    expect(paragraph.runs.map((r) => [r.align, r.text])).toEqual([
      [
        'left',
        'The quarterly report covers revenue, operating costs and the outlook for the next two quarters of the year.',
      ],
      [
        'justify',
        'Left column text is set justified with word spacing so that both of its edges line up neatly.',
      ],
      ['justify', 'The right column continues the same story in a second column on the page, ending here.'],
    ]);
    // Per-line justification word spacing is layout, not the paragraph's style.
    expect(paragraph.runs[1].wordSpacing).toBe(0);

    const arabic = await detect(fixtures.find((f) => f.name === 'arabic')!.bytes);
    expect(arabic.runs.map((r) => [r.dir, r.align, r.text])).toEqual([
      ['rtl', 'right', 'مرحبا بالعالم'],
      ['rtl', 'right', 'رقم الفاتورة 2024'],
      ['rtl', 'right', 'المجموع: Total'],
    ]);
    expect(arabic.runs[2].mixed).toBe(true);
  });

  it('keeps lines with different Tc or Tz apart, and boxes text by the font ascent and descent', async () => {
    const { runs } = await detect(fixtures.find((f) => f.name === 'spacing')!.bytes);
    expect(runs.map((r) => r.text)).toEqual([
      'Character spacing',
      'Word spacing wide here',
      'Horizontal scaling',
      'All three combined',
      'Condensed tracking',
    ]);
    // Arimo (as ABCDEF+ArialMT): Ascent 905, Descent -212.
    const [first] = runs;
    expect(first.y).toBeCloseTo(first.baseline - 12 * 0.905, 3);
    expect(first.h).toBeCloseTo(12 * (0.905 + 0.212), 3);
  });

  it('falls back to pdf.js colours when the scan is unavailable', async () => {
    const fixture = fixtures.find((f) => f.name === 'colors')!;
    const { segments, oplist } = await detect(fixture.bytes, 0, { scan: false });
    expect(oplist).toBe(1);
    expect(segments.map((s) => s.color)).toEqual(fixture.runs.map((r) => r.fillHex));
    expect(segments.every((s) => s.fill === undefined && s.pdfFont === undefined)).toBe(true);
  });
});

describe('edit-text detection on hand-built pages', () => {
  it('scales Tc by the text matrix: a 1 pt font with a 10.5× Tm spaces glyphs as rendered', async () => {
    let font!: Awaited<ReturnType<PDFDocument['embedFont']>>;
    const bytes = await onePage(async (doc) => {
      font = await doc.embedFont(StandardFonts.Helvetica);
      const name = doc.getPage(0).node.newFontDictionary('F', font.ref);
      return [
        beginText(),
        setFontAndSize(name, 1),
        setCharacterSpacing(0.05),
        setTextMatrix(10.5, 0, 0, 10.5, 72, 300),
        showText(font.encodeText('Spacing')),
        endText(),
      ];
    });
    const { segments } = await detect(bytes);
    const [s] = segments;
    expect(s.size).toBeCloseTo(10.5, 6);
    expect(s.letterSpacing).toBeCloseTo(0.525, 6);
    // pdf.js measures the rendered advance: the natural width plus Tc between the 7 glyphs, which is
    // also how the editor measures letter spacing (spacedMeasure).
    const natural = StandardFontEmbedder.for(
      StandardFonts.Helvetica as unknown as Parameters<typeof StandardFontEmbedder.for>[0],
    ).widthOfTextAtSize('Spacing', 10.5);
    expect(s.w).toBeCloseTo(natural + 6 * s.letterSpacing, 3);
  });

  it('does not leak a form XObject colour into the page text drawn after it', async () => {
    const bytes = await onePage(async (doc) => {
      const page = doc.getPage(0);
      const helvetica = await doc.embedFont(StandardFonts.Helvetica);
      const F = page.node.newFontDictionary('F', helvetica.ref);
      const form = doc.context.formXObject(
        [
          setFillingRgbColor(0, 0, 1),
          beginText(),
          setFontAndSize('F1', 12),
          setTextMatrix(1, 0, 0, 1, 72, 350),
          showText(helvetica.encodeText('Inside the form')),
          endText(),
        ],
        { BBox: [0, 0, 400, 400], Resources: { Font: { F1: helvetica.ref } } },
      );
      const Fm = page.node.newXObject('Fm', doc.context.register(form));
      return [
        drawObject(Fm),
        beginText(),
        setFontAndSize(F, 12),
        setTextMatrix(1, 0, 0, 1, 72, 300),
        showText(helvetica.encodeText('After the form')),
        setFillingRgbColor(0, 0.5, 0),
        setTextRenderingMode(3),
        setTextMatrix(1, 0, 0, 1, 72, 200),
        showText(helvetica.encodeText('Hidden OCR words')),
        endText(),
      ];
    });
    for (const scan of [true, false]) {
      const { segments } = await detect(bytes, 0, { scan });
      expect(Object.fromEntries(segments.map((s) => [s.text, s.color])), `scan ${scan}`).toEqual({
        'Inside the form': '#0000ff',
        'After the form': '#000000',
      });
    }
  });

  it('finds the colour of right-to-left text (pdf.js reorders it, so text matching used to fail)', async () => {
    // The Arabic fixture, recoloured: every "0 g" fill becomes a red rg.
    const doc = await PDFDocument.load(fixtures.find((f) => f.name === 'arabic')!.bytes);
    const page = doc.getPage(0);
    const content = new TextDecoder('latin1').decode(pageContentBytes(page));
    expect(content).toContain('0 g');
    const red = Uint8Array.from(content.replaceAll('0 g', '0.8 0.1 0.1 rg'), (c) => c.charCodeAt(0));
    page.node.set(PDFName.of('Contents'), doc.context.register(doc.context.stream(red)));
    const bytes = await doc.save();
    for (const scan of [true, false]) {
      const { runs } = await detect(bytes, 0, { scan });
      expect(
        runs.map((r) => [r.text, r.color]),
        `scan ${scan}`,
      ).toEqual([
        ['مرحبا بالعالم', '#cc1a1a'],
        ['رقم الفاتورة 2024', '#cc1a1a'],
        ['المجموع: Total', '#cc1a1a'],
      ]);
      if (scan) expect(runs[0].fill).toEqual({ space: 'rgb', comps: [0.8, 0.1, 0.1] });
    }
  });
});

describe('documentPalette', () => {
  const run = (color: string, text: string) => ({ color, text }) as TextRun;
  it('lists distinct colours, most used first, up to the limit', () => {
    const pages = [
      [run('#000000', 'long body text here'), run('#3366CC', 'link')],
      [run('#3366cc', 'another link'), run('#FF0000', 'x')],
    ];
    expect(documentPalette(pages)).toEqual(['#000000', '#3366cc', '#ff0000']);
    expect(documentPalette(pages, 2)).toEqual(['#000000', '#3366cc']);
    expect(documentPalette([])).toEqual([]);
  });
});

describe('rememberRuns', () => {
  it('keeps the recently used pages of the current file only', () => {
    const [a, b] = [new Blob(['a']), new Blob(['b'])];
    const recent: number[] = [];
    let cache: RunCache = { file: null, pages: new Map() };
    for (let page = 0; page < 10; page++) {
      recent.push(page);
      cache = rememberRuns(cache, a, page, [], recent.slice(-8));
    }
    expect([...cache.pages.keys()]).toEqual([2, 3, 4, 5, 6, 7, 8, 9]);
    // Page 2 was used again before page 10 is read, so page 3 is the one dropped.
    cache = rememberRuns(cache, a, 10, [], [4, 5, 6, 7, 8, 9, 2, 10]);
    expect([...cache.pages.keys()].sort((x, y) => x - y)).toEqual([2, 4, 5, 6, 7, 8, 9, 10]);
    expect([...rememberRuns(cache, b, 0, [], [0]).pages.keys()]).toEqual([0]);
  });
});

describe('scan performance', () => {
  it('scans a page of a 150-page document in well under 300 ms once the document is loaded', async () => {
    const doc = await PDFDocument.create();
    const font = await doc.embedFont(StandardFonts.Helvetica);
    for (let p = 0; p < 150; p++) {
      const page = doc.addPage([595, 842]);
      for (let l = 0; l < 45; l++)
        page.drawText(`Page ${p + 1}, line ${l + 1}: the quick brown fox jumps over the lazy dog.`, {
          x: 50,
          y: 800 - l * 16,
          size: 11,
          font,
          color: rgb(0.1, 0.1, 0.1),
        });
    }
    const bytes = await doc.save();
    const started = performance.now();
    const loaded = await PDFDocument.load(bytes);
    const load = performance.now() - started;
    const times: number[] = [];
    for (const index of [0, 74, 149]) {
      const t = performance.now();
      const scan = scanPage(loaded, index);
      times.push(performance.now() - t);
      expect(scan.shows).toHaveLength(45);
    }
    const fallback = await detect(bytes, 74, { scan: false });
    const joined = await detect(bytes, 74);
    expect(fallback.oplist).toBe(1);
    expect(joined.oplist).toBe(0);
    expect(joined.segments.map((s) => s.color)).toEqual(fallback.segments.map((s) => s.color));
    console.info(
      `[scan timing] load ${load.toFixed(0)} ms; per page ${times.map((t) => t.toFixed(1)).join(' / ')} ms; ` +
        `main-thread extraction: before (text + operator list) ${fallback.ms.toFixed(0)} ms, ` +
        `after (text content + scan join) ${joined.ms.toFixed(0)} ms`,
    );
    expect(Math.max(...times)).toBeLessThan(300);
  }, 120_000);
});

describe('trackingOf', () => {
  const glyphs = { a: [1, 0.5], b: [2, 0.5], ' ': [3, 0.25] } as const;
  const pdfFont = { descriptorId: 'F', resourceName: 'F', objectRef: '1 0 R', path: [], glyphs };
  // 'ab ab ab ab' at 12 pt: (8 × 0.5 + 3 × 0.25) × 12 = 57 pt wide, 10 gaps between its characters.
  const piece = (w: number, over: Partial<TextSegment> = {}): TextSegment => ({
    text: 'ab ab ab ab',
    x: 0,
    baseline: 0,
    w,
    size: 12,
    font: 'Helvetica',
    bold: false,
    italic: false,
    color: '#000000',
    sourceFont: 'F',
    letterSpacing: 0,
    pdfFont,
    ...over,
  });
  it('measures a piece laid out tighter or looser than its own glyph widths, Tc, Tw and Tz', () => {
    // The owner's invoice: words placed one by one, tighter than the font's widths.
    expect(trackingOf(piece(52))).toBeCloseTo(-0.5);
    expect(trackingOf(piece(57 + 10 * 0.2 + 3 * 1, { letterSpacing: 0.2, wordSpacing: 1 }))).toBeUndefined();
    expect(trackingOf(piece(23.5, { hScale: 50 }))).toBeCloseTo(-1);
  });
  it('ignores rounding, gaps, other fonts and right-to-left text', () => {
    expect(trackingOf(piece(56))).toBeUndefined();
    expect(trackingOf(piece(97))).toBeUndefined();
    expect(trackingOf(piece(52, { pdfFont: undefined }))).toBeUndefined();
    expect(trackingOf(piece(52, { text: 'ab ac ab ab' }))).toBeUndefined();
    expect(trackingOf(piece(52, { dir: 'rtl' }))).toBeUndefined();
  });
});

describe('pageKind: what Edit Text is looking at', () => {
  const show = (renderMode: number) => ({ renderMode }) as never;
  const page = (shows: number[], images: number, fills: number) => ({
    shows: shows.map(show),
    images,
    fills,
  });

  it('tells native text, scans, OCR layers, outlines and unreadable text apart', () => {
    expect(pageKind(page([0, 0], 1, 3), 2)).toBe('text');
    // An image and nothing else: a scan.
    expect(pageKind(page([], 1, 0), 0)).toBe('scan');
    // An image under invisible text (Tr 3): the OCR layer of a scan, never offered as the page's text.
    expect(pageKind(page([3, 3, 3], 1, 0), 0)).toBe('ocr');
    // Many filled shapes, no text, no image: letters converted to outlines.
    expect(pageKind(page([], 0, 400), 0)).toBe('outlines');
    expect(pageKind(page([], 0, 6), 0)).toBe('empty');
    // Visible text shows that could not be read as text (fonts without usable codes, mirrored text).
    expect(pageKind(page([0, 0], 0, 0), 0)).toBe('unreadable');
    expect(pageKind(null, 0)).toBe('empty');
  });
});
