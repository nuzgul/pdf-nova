/**
 * S26 real removal, end to end the way the editor does it: detect the page's paragraphs (pdf.js + worker
 * scan), lift one (lift.ts), change its text, export (exportEdits), then REOPEN the bytes with pdf-lib and
 * pdf.js: the old text must be gone from the extracted text and from every stream in the file, all other
 * text must stay where it was, no pixel outside the edited box may change, and the saved-PDF check passes.
 */
import { readFileSync } from 'node:fs';
import { PDFDocument, PDFName, PDFRawStream, StandardFonts } from 'pdf-lib';
import { beforeAll, describe, expect, it } from 'vitest';
import { exportEdits } from '@/lib/pdf/edit';
import { LINE_HEIGHT, TEXT_PADDING, type EmbeddedFont, type TextObject } from '@/lib/pdf/editor-model';
import { streamBytes } from '@/lib/pdf/pdf-fonts';
import { actualTexts, KEPT } from '@/lib/pdf/remove-text';
import { scanPage } from '@/lib/pdf/scan-page';
import { loadFixtures, type LoadedFixture } from '../../../tests/fixtures/edit-text/make-fixtures';
import { diffOutside, inspectPdf, renderPage, type Box } from '../../../tests/support/pdf-inspect';
import { FONT_REGISTRY, libraryFontUrl } from './font-library';
import { resolveFont, type FontChoice } from './font-resolver';
import { textMeasure } from './fonts';
import { liftRun, normalizeObject } from './lift';
import { textRunsFromPage, type TextRun } from './text-runs';
import { verifyTextExportBytes } from './verify-export';

type PdfJs = typeof import('pdfjs-dist/legacy/build/pdf.mjs');
let pdfjs: PdfJs;
let fixtures: LoadedFixture[];
beforeAll(async () => {
  pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  fixtures = await loadFixtures();
}, 120_000);

const cwd = () => process.cwd().replaceAll('\\', '/');
const documentOptions = () => ({ standardFontDataUrl: `${cwd()}/node_modules/pdfjs-dist/standard_fonts/` });
const RTL = /[֐-ࣿ]/;
const compact = (s: string) => s.normalize('NFKC').replace(/\s+/g, '');

async function detect(bytes: Uint8Array, pageIndex: number) {
  const doc = await pdfjs.getDocument({ data: new Uint8Array(bytes), ...documentOptions() }).promise;
  try {
    const page = await doc.getPage(pageIndex + 1);
    const scan = scanPage(await PDFDocument.load(bytes), pageIndex);
    const runs = await textRunsFromPage(page, scan, async () => pdfjs.OPS);
    return { runs, width: page.getViewport({ scale: 1 }).width };
  } finally {
    await doc.loadingTask.destroy();
  }
}

/** All text pdf.js extracts from a page, in content order. */
async function pageText(bytes: Uint8Array, pageIndex: number) {
  return (await inspectPdf(bytes, pageIndex + 1)).map((i) => i.str).join(' ');
}

function face(choice: FontChoice): EmbeddedFont | undefined {
  if (choice.source !== 'library') return undefined;
  const f = FONT_REGISTRY.find((entry) => entry.name === choice.family)!;
  const file = `public/fonts/library/${libraryFontUrl(f, choice.weight, choice.italic).split('/fonts/library/')[1]}`;
  return {
    id: `${f.name}-${choice.weight}-${choice.italic}`,
    name: f.name,
    bytes: new Uint8Array(readFileSync(file)),
    subset: true,
    bold: choice.weight >= 600,
    italic: choice.italic,
    library: true,
    weight: choice.weight,
  };
}

let ids = 0;
/** Lift a paragraph and replace its text, as the editor does. */
function replace(run: TextRun, runs: TextRun[], width: number, pageIndex: number, text: string) {
  const choice = resolveFont({
    sourceFont: run.sourceFont,
    weight: run.weight ?? 400,
    italic: run.italic,
    font: run.font,
    text,
  });
  const { cover, text: lifted } = liftRun(run, {
    ids: { cover: `c${ids}`, text: `t${ids++}` },
    page: pageIndex,
    background: '#ffffff',
    choice,
    face: face(choice),
    pageRuns: runs,
    pageWidth: width,
  });
  return { cover, text: normalizeObject({ ...lifted, text }) as TextObject };
}

/** What the export may touch: the cover and the new text box. */
function editedBox(cover: { x: number; y: number; w: number; h: number }, o: TextObject): Box {
  const measure = textMeasure(o);
  const widest = Math.max(...o.text.split('\n').map((l) => measure(l, o.size)));
  const x0 = Math.min(cover.x, o.x) - 2;
  const y0 = Math.min(cover.y, o.y) - 2;
  const x1 = Math.max(cover.x + cover.w, o.x + TEXT_PADDING * 2 + Math.min(widest, o.w)) + 2;
  const y1 = Math.max(cover.y + cover.h, o.y + o.h + o.size * (o.lineHeight ?? LINE_HEIGHT) * 0.2) + 2;
  return [x0, y0, x1 - x0, y1 - y0];
}

/** Every stream in the file, decoded, as latin1 text (old text must not survive anywhere). */
async function allStreams(bytes: Uint8Array) {
  const doc = await PDFDocument.load(bytes);
  return doc.context
    .enumerateIndirectObjects()
    .filter(([, o]) => o instanceof PDFRawStream)
    .map(([, o]) => new TextDecoder('latin1').decode(streamBytes(o) ?? new Uint8Array()))
    .join('\n');
}

/** A PDF whose pages draw raw content with Helvetica as /F1 (pages sharing one stream when `shared`). */
async function rawPdf(contents: string[], shared = false) {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const one = shared ? doc.context.register(doc.context.flateStream(contents[0])) : null;
  for (const content of contents) {
    const page = doc.addPage([595, 842]);
    page.node.setFontDictionary(PDFName.of('F1'), font.ref);
    page.node.set(PDFName.of('Contents'), one ?? doc.context.register(doc.context.flateStream(content)));
  }
  return doc.save();
}

/** Pages that draw one form XObject holding "Form text here" (shared by every page), with the given contents. */
async function formPdf(contents: string[]) {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const form = doc.context.register(
    doc.context.flateStream('BT /F1 12 Tf 72 700 Td (Form text here) Tj ET', {
      Type: 'XObject',
      Subtype: 'Form',
      BBox: [0, 0, 595, 842],
      Resources: { Font: { F1: font.ref } },
    }),
  );
  for (const content of contents) {
    const page = doc.addPage([595, 842]);
    page.node.set(PDFName.of('Resources'), doc.context.obj({ XObject: { X1: form } }));
    page.node.set(PDFName.of('Contents'), doc.context.register(doc.context.flateStream(content)));
  }
  return doc.save();
}

const origins = async (bytes: Uint8Array, page = 0) =>
  new Map((await inspectPdf(bytes, page + 1)).map((i) => [i.str.trim(), i.origin.join(',')]));

/** Lift `prefix`'s paragraph, write `text` instead, export, and check what every test needs. */
async function removeCase(bytes: Uint8Array, prefix: string, text = 'Brand new words', pageIndex = 0) {
  const { runs, width } = await detect(bytes, pageIndex);
  const run = runs.find((r) => r.text.startsWith(prefix));
  if (!run) throw new Error(`No paragraph starting ${prefix}: ${runs.map((r) => r.text).join(' | ')}`);
  const { cover, text: edited } = replace(run, runs, width, pageIndex, text);
  const result = await exportEdits(bytes, [cover, edited]);
  // Reopens without errors in both libraries.
  expect((await PDFDocument.load(result.pdf)).getPageCount()).toBeGreaterThan(0);
  const report = await verifyTextExportBytes(
    pdfjs,
    { output: result.pdf, original: bytes },
    result.kept.length ? [{ ...edited, removal: { ...edited.removal!, method: 'cover' } }] : [edited],
    {},
    documentOptions(),
  );
  expect(report.problems).toEqual([]);
  const [before, after] = [
    await renderPage(bytes, pageIndex + 1),
    await renderPage(result.pdf, pageIndex + 1),
  ];
  expect(diffOutside(before, after, editedBox(cover, edited)), `${prefix}: pixels outside the edit`).toBe(0);
  return { run, runs, cover, edited, ...result };
}

describe('S26: removing the original text of a replaced paragraph', () => {
  const SOURCE = [
    'BT /F1 12 Tf 72 700 Td (Remove this line) Tj ET',
    'BT /F1 12 Tf 72 655 Td (Keep this line) Tj ET',
    'q 1 0 0 rg 60 640 300 4 re f Q',
    'BT /F1 12 Tf 72 600 Td [(Left column) -9000 (Right column)] TJ ET',
    'BT /F1 12 Tf 72 560 Td (First show) Tj [-6000] TJ (Second show) Tj ET',
    'BT /F1 12 Tf 14 TL 72 500 Td (Quote line one) Tj (Quote line two) \' 2 0.5 (Quote three) " 0 -40 Td (Tail after quotes) Tj ET',
  ].join('\n');

  it('removes a whole line from the page content and from the file, keeping everything else', async () => {
    const bytes = await rawPdf([SOURCE]);
    const { pdf, kept, edited } = await removeCase(bytes, 'Remove this line');
    expect(edited.removal?.method).toBe('content');
    expect(kept).toEqual([]);
    const text = await pageText(pdf, 0);
    expect(text).not.toContain('Remove this line');
    expect(text).toContain('Brand new words');
    expect(await allStreams(pdf)).not.toContain('Remove this line');
    const [was, now] = [await origins(bytes), await origins(pdf)];
    for (const keep of ['Keep this line', 'Right column', 'Second show', 'Tail after quotes'])
      expect(now.get(keep), keep).toBe(was.get(keep));
  });

  it('splits a TJ when only part of it is the paragraph, and keeps the rest exactly in place', async () => {
    const bytes = await rawPdf([SOURCE]);
    const { pdf, kept } = await removeCase(bytes, 'Left column', 'Changed');
    expect(kept).toEqual([]);
    expect(await pageText(pdf, 0)).not.toContain('Left column');
    expect(await allStreams(pdf)).not.toMatch(/Left column/);
    expect((await origins(pdf)).get('Right column')).toBe((await origins(bytes)).get('Right column'));
  });

  it('keeps the pen position for later shows of the same text object (Tj, TJ, \' and ")', async () => {
    const bytes = await rawPdf([SOURCE]);
    const first = await removeCase(bytes, 'First show', 'X');
    expect((await origins(first.pdf)).get('Second show')).toBe((await origins(bytes)).get('Second show'));
    // Tj + ' (the third line has its own Tc, so it is another paragraph).
    const quotes = await removeCase(bytes, 'Quote line one', 'Q');
    expect(quotes.run.lines.length).toBe(2);
    const text = await pageText(quotes.pdf, 0);
    for (const gone of ['Quote line one', 'Quote line two']) expect(text).not.toContain(gone);
    const was = await origins(bytes);
    for (const keep of ['Quote three', 'Tail after quotes'])
      expect((await origins(quotes.pdf)).get(keep), keep).toBe(was.get(keep));
    // " sets Tw and Tc for what follows: removing it must keep both.
    const third = await removeCase(bytes, 'Quote three', 'R');
    expect(await pageText(third.pdf, 0)).not.toContain('Quote three');
    expect((await origins(third.pdf)).get('Tail after quotes')).toBe(was.get('Tail after quotes'));
    const tail = (await inspectPdf(third.pdf)).find((i) => i.str.startsWith('Tail'))!;
    expect([tail.charSpacing, tail.wordSpacing]).toEqual([0.5, 2]);
  });

  it('never changes another page that shares the content stream', async () => {
    const shared =
      'BT /F1 12 Tf 72 700 Td (Shared heading) Tj ET\nBT /F1 12 Tf 72 680 Td (Shared body) Tj ET';
    const bytes = await rawPdf([shared, shared], true);
    const { pdf, kept } = await removeCase(bytes, 'Shared heading');
    expect(kept).toEqual([]);
    expect(await pageText(pdf, 0)).not.toContain('Shared heading');
    expect(await pageText(pdf, 1)).toContain('Shared heading');
    const [before, after] = [await renderPage(bytes, 2), await renderPage(pdf, 2)];
    expect(diffOutside(before, after, [0, 0, 0, 0])).toBe(0);
  });

  it('covers (and says so) text that also clips, keeping the original in the file', async () => {
    const bytes = await rawPdf([
      'BT /F1 12 Tf 4 Tr 72 700 Td (Clipping text) Tj ET\nBT /F1 12 Tf 72 600 Td (Plain) Tj ET',
    ]);
    const { pdf, kept, edited } = await removeCase(bytes, 'Clipping text', 'Other');
    expect(edited.removal).toMatchObject({ method: 'cover', reason: KEPT.clip });
    expect(kept).toEqual([]);
    expect(await pageText(pdf, 0)).toContain('Clipping text');
  });

  it('removes text inside a form XObject the page draws once (fixture)', async () => {
    const fixture = fixtures.find((f) => f.name === 'structures')!;
    const { pdf, kept, edited } = await removeCase(fixture.bytes, 'Text inside a form', 'Form text changed');
    expect(edited.removal?.method).toBe('content');
    expect(kept).toEqual([]);
    const text = await pageText(pdf, 0);
    expect(text).not.toContain('Text inside a form XObject');
    expect(text).toContain('Form text changed');
    expect(text).toContain('Visible body text');
  });

  it('rewrites one drawing of a form the page draws twice, and keeps a form other pages draw', async () => {
    const twice = await formPdf(['q /X1 Do Q q 1 0 0 1 0 -100 cm /X1 Do Q']);
    const { pdf, kept, edited } = await removeCase(twice, 'Form text', 'Changed');
    expect(edited.removal?.method).toBe('content');
    expect(kept).toEqual([]);
    // The edited drawing gets its own copy of the form; the other drawing still shows the original.
    const text = await pageText(pdf, 0);
    expect(text).toContain('Changed');
    expect(text.split('Form text').length - 1).toBe(1);

    const shared = await formPdf(['q /X1 Do Q', 'q /X1 Do Q']);
    const result = await removeCase(shared, 'Form text', 'Changed');
    expect(result.kept).toEqual([]);
    expect(await pageText(result.pdf, 0)).not.toContain('Form text');
    // Page 2 still draws the original form, which stays in the file.
    expect(await pageText(result.pdf, 1)).toContain('Form text');
  });

  it('removes every upright paragraph of the fixtures and keeps all other text', async () => {
    const report: string[] = [];
    // invoice-local draws a raised "°" in its header and "Tel" apart from ": +216…" on purpose (pdf.js reads them
    // as one item): exact-export.test.ts covers it.
    for (const fixture of fixtures.filter((f) => f.name !== 'invoice-local' && f.name !== 'cv-mixed-weight'))
      for (const [pageIndex] of fixture.pages.entries()) {
        const { runs } = await detect(fixture.bytes, pageIndex);
        const original = compact(await pageText(fixture.bytes, pageIndex));
        for (const run of runs) {
          if (RTL.test(run.text) || run.rotation) continue;
          const label = `${fixture.name} p${pageIndex + 1}: ${run.text}`;
          const { pdf, kept, edited } = await removeCase(
            fixture.bytes,
            run.text,
            `New ${run.text.length}`,
            pageIndex,
          );
          if (edited.removal?.method !== 'content') {
            report.push(`${label} → cover (${edited.removal?.reason})`);
            continue;
          }
          expect(kept, label).toEqual([]);
          const now = compact(await pageText(pdf, pageIndex));
          expect(original.includes(compact(run.text)), label).toBe(true);
          expect(now.includes(compact(run.text)), `${label}: still extractable`).toBe(false);
          for (const other of runs)
            if (other !== run && !compact(run.text).includes(compact(other.text)))
              expect(now.includes(compact(other.text)), `${label}: lost ${other.text}`).toBe(true);
          report.push(`${label} → removed`);
        }
      }
    // Text in a form XObject the page draws once is removed too.
    expect(report.filter((r) => r.includes('→ cover'))).toEqual([]);
    expect(report.filter((r) => r.endsWith('→ removed')).length).toBeGreaterThanOrEqual(30);
  }, 600_000);
});

describe('actualTexts: the /ActualText of spans still open at a show', () => {
  const at = (content: string, marker: string) => {
    const bytes = new TextEncoder().encode(content);
    return actualTexts(bytes, content.indexOf(marker)).map((r) => content.slice(r.start, r.end));
  };
  it('finds the span around a ligature (Skia) and not the closed or named ones', () => {
    const content =
      '/P <</MCID 0>> BDC BT /Span <</ActualText (fi)>> BDC <0128> Tj EMC <00BDC1> Tj ' +
      '/Span <</ActualText <FEFF0066>>> BDC <0129> Tj EMC /Span /MC0 BDC <012A> Tj EMC ET EMC';
    expect(at(content, '<0128>')).toEqual(['/ActualText (fi)']);
    expect(at(content, '<00BDC1>')).toEqual([]);
    expect(at(content, '<0129>')).toEqual(['/ActualText <FEFF0066>']);
    expect(at(content, '<012A>')).toEqual([]);
  });
});
