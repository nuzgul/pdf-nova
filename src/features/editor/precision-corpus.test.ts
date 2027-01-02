/**
 * Edit Text precision corpus (tests/fixtures/precision/corpus.ts): every case is edited the editor's way (detect,
 * lift, change the target line, export), reopened and rendered by pdf.js at 2× and 4×, and compared with
 *
 * - the ORIGINAL outside the region where the reference itself differs from it (the edited word, plus the rest of
 *   the line when the width policy moves it): no pixel may change there;
 * - the REFERENCE (the edited line drawn natively): no pixel may differ anywhere;
 * - every other page: identical;
 * - the text, the font/size/colour of the edited text, the page count, sizes, annotations, outline, form field,
 *   metadata and marked content.
 *
 * L (save, reopen, edit back, save): the export is detected again and edited back to the original text; the result
 * must render exactly as the original. Reports (JSON, Markdown, side-by-side PNGs of original | export | diff) go to
 * tests/fixtures/precision/out/.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { PDFiumLibrary } from '@hyzyla/pdfium';
import { PDFDict, PDFDocument, PDFHexString, PDFName, PDFStream, PDFString } from 'pdf-lib';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { exportEdits } from '@/lib/pdf/edit';
import type { EmbeddedFont, TextObject } from '@/lib/pdf/editor-model';
import { PdfOpError } from '@/lib/pdf/ops';
import { pageContentBytes, streamBytes } from '@/lib/pdf/pdf-fonts';
import { encodePng } from '@/lib/pdf/png';
import { scanPage } from '@/lib/pdf/scan-page';
import { buildCase, CASES, editedLine, type Case } from '../../../tests/fixtures/precision/corpus';
import { changedPixels, inspectPdf, renderPage, type Raster } from '../../../tests/support/pdf-inspect';
import { FONT_REGISTRY, libraryFontUrl } from './font-library';
import { resolveFont, type FontChoice } from './font-resolver';
import { liftRun, normalizeObject, sourceChoices } from './lift';
import { textRunsFromPage } from './text-runs';
import { verifyTextExportBytes } from './verify-export';

type PdfJs = typeof import('pdfjs-dist/legacy/build/pdf.mjs');
let pdfjs: PdfJs;
/** A second, independent engine (Chrome's): the export must open, read and render the same way there too. */
let pdfium: PDFiumLibrary;
beforeAll(async () => {
  pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  pdfium = await PDFiumLibrary.init();
});

/** A page as PDFium renders it, and its text as PDFium extracts it. */
async function pdfiumPage(bytes: Uint8Array, pageNumber: number, scale: number) {
  const doc = await pdfium.loadDocument(bytes);
  try {
    const page = doc.getPage(pageNumber - 1);
    const image = await page.render({ scale, render: 'bitmap' });
    const raster: Raster = {
      width: image.width,
      height: image.height,
      data: new Uint8ClampedArray(image.data),
    };
    return { raster, text: page.getText() };
  } finally {
    doc.destroy();
  }
}
const OUT = path.resolve('tests/fixtures/precision/out');
const SCALES = [2, 4];
const opts = () => ({
  standardFontDataUrl: `${process.cwd().replaceAll('\\', '/')}/node_modules/pdfjs-dist/standard_fonts/`,
});
const squash = (t: string) => t.replace(/\s+/g, '');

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

async function detect(bytes: Uint8Array, pageIndex: number) {
  const doc = await pdfjs.getDocument({ data: new Uint8Array(bytes), ...opts() }).promise;
  try {
    const page = await doc.getPage(pageIndex + 1);
    const runs = await textRunsFromPage(
      page,
      scanPage(await PDFDocument.load(bytes), pageIndex),
      async () => pdfjs.OPS,
    );
    return { runs, width: page.getViewport({ scale: 1 }).width };
  } finally {
    await doc.loadingTask.destroy();
  }
}

/** Lift the paragraph holding `find` the editor's way: its cover and its text object, unchanged. */
async function liftFor(bytes: Uint8Array, pageIndex: number, find: string) {
  const { runs, width } = await detect(bytes, pageIndex);
  // The topmost match: a form drawn twice shows the text twice, and the reference edits the first drawing.
  const run = runs.filter((r) => r.text.includes(find)).sort((a, b) => a.y - b.y)[0];
  if (!run) throw new Error(`"${find}" not detected: ${runs.map((r) => r.text).join(' | ')}`);
  const choice = resolveFont({
    sourceFont: run.sourceFont,
    weight: run.weight ?? 400,
    italic: run.italic,
    font: run.font,
    text: run.text,
  });
  const lifted = liftRun(run, {
    ids: { cover: 'c', text: 't' },
    page: pageIndex,
    background: '#ffffff',
    choice,
    face: face(choice),
    pageRuns: runs,
    pageWidth: width,
    sourceFaces: sourceChoices(run).map((ch) => (ch ? face(ch) : undefined)),
  });
  return { ...lifted, run };
}

/** Edit the paragraph holding `find` the editor's way and export. */
async function engineEdit(
  bytes: Uint8Array,
  pageIndex: number,
  find: string,
  replace: string,
  more: Partial<TextObject> = {},
) {
  const lifted = await liftFor(bytes, pageIndex, find);
  const { run } = lifted;
  const edited = normalizeObject({
    ...lifted.text,
    ...more,
    text: lifted.text.text.replace(find, replace),
  }) as TextObject;
  const result = await exportEdits(bytes, [lifted.cover, edited]);
  // The app's own after-save check must not raise a false alarm.
  const report = await verifyTextExportBytes(
    pdfjs,
    { output: result.pdf, original: bytes },
    [edited],
    {},
    opts(),
  );
  return {
    ...result,
    removal: run.removal?.method,
    problems: report.problems,
    level: result.levels[edited.id],
    over: result.overflow.includes(edited.id),
  };
}

/** Bounding box of the pixels that differ between two renders, grown by `pad` pixels. */
function diffBox(a: Raster, b: Raster, pad: number): [number, number, number, number] | null {
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
  for (let y = 0; y < a.height; y++)
    for (let x = 0; x < a.width; x++) {
      const i = (y * a.width + x) * 4;
      if (a.data[i] !== b.data[i] || a.data[i + 1] !== b.data[i + 1] || a.data[i + 2] !== b.data[i + 2]) {
        x0 = Math.min(x0, x);
        y0 = Math.min(y0, y);
        x1 = Math.max(x1, x);
        y1 = Math.max(y1, y);
      }
    }
  if (x0 === Infinity) return null;
  return [x0 - pad, y0 - pad, x1 - x0 + 1 + 2 * pad, y1 - y0 + 1 + 2 * pad];
}

/** Side by side: original | export | diff (changed pixels red over a faded export). */
async function sideBySide(file: string, a: Raster, b: Raster) {
  const W = a.width * 3;
  const data = new Uint8ClampedArray(W * a.height * 4);
  for (let y = 0; y < a.height; y++)
    for (let x = 0; x < a.width; x++) {
      const i = (y * a.width + x) * 4;
      const put = (col: number, px: ArrayLike<number>) => data.set(px, (y * W + col * a.width + x) * 4);
      put(0, [a.data[i], a.data[i + 1], a.data[i + 2], 255]);
      put(1, [b.data[i], b.data[i + 1], b.data[i + 2], 255]);
      const hit =
        a.data[i] !== b.data[i] || a.data[i + 1] !== b.data[i + 1] || a.data[i + 2] !== b.data[i + 2];
      put(2, hit ? [255, 0, 0, 255] : [0, 1, 2].map((c) => 255 - (255 - b.data[i + c]) / 4).concat(255));
    }
  writeFileSync(file, await encodePng(W, a.height, 'rgba', data));
}

/** What the document holds besides its page content. */
async function structure(bytes: Uint8Array) {
  const doc = await PDFDocument.load(bytes, { updateMetadata: false });
  const pages = doc.getPages().map((p) => ({
    size: [p.getWidth(), p.getHeight()],
    rotate: p.getRotation().angle,
    annots: p.node.Annots()?.size() ?? 0,
  }));
  const outlines = doc.catalog.lookupMaybe(PDFName.of('Outlines'), PDFDict);
  const first = outlines?.lookupMaybe(PDFName.of('First'), PDFDict);
  const acro = doc.catalog.lookupMaybe(PDFName.of('AcroForm'), PDFDict);
  const field = acro?.lookup(PDFName.of('Fields'))?.toString();
  const fieldDict = acro ? doc.getForm().getFields()[0] : undefined;
  return {
    pages,
    outline: first?.lookupMaybe(PDFName.of('Title'), PDFString)?.decodeText() ?? null,
    field: field ? (fieldDict?.acroField.getPartialName() ?? null) : null,
    fieldValue: fieldDict ? String(fieldDict.acroField.dict.lookup(PDFName.of('V'))) : null,
    title: doc.getTitle() ?? null,
    producer: doc.getProducer() ?? null,
    tagged: !!doc.catalog.get(PDFName.of('StructTreeRoot')),
  };
}

/** The text inside each marked-content id, in content order (pdf.js). */
async function markedText(bytes: Uint8Array, pageIndex: number) {
  const doc = await pdfjs.getDocument({ data: new Uint8Array(bytes), ...opts() }).promise;
  try {
    const content = await (await doc.getPage(pageIndex + 1)).getTextContent({ includeMarkedContent: true });
    const out: Record<string, string> = {};
    const stack: string[] = [];
    for (const item of content.items as { type?: string; id?: string; str?: string }[]) {
      if (item.type === 'beginMarkedContentProps' || item.type === 'beginMarkedContent')
        stack.push(item.id ?? '');
      else if (item.type === 'endMarkedContent') stack.pop();
      else if (item.str !== undefined) {
        const id = stack.at(-1) ?? '(none)';
        out[id] = (out[id] ?? '') + item.str;
      }
    }
    return out;
  } finally {
    await doc.loadingTask.destroy();
  }
}

interface Row {
  name: string;
  scenario: string;
  expect: string;
  absorbed?: boolean;
  path?: string;
  /** Capability level the export reported (1 in place with the original font … 5 covered). */
  level?: number;
  overflow?: boolean;
  check?: string;
  kept?: string;
  text?: boolean;
  font?: string;
  outside: number[];
  reference: number[];
  otherPages: number;
  structure?: boolean;
  marked?: boolean;
  roundTrip?: number[];
  /** Where the page changed at all (original against export), in page points from the top left: x, y, w, h. */
  changed?: number[];
  /** PDFium at 2×: pixels changed outside the edit, pixels differing from the reference (-1: not compared). */
  pdfium?: number[];
  /** PDFium extracts the new text from the export. */
  pdfiumText?: boolean;
  pass: boolean;
  note?: string;
}
const rows: Row[] = [];

afterAll(() => {
  pdfium?.destroy();
  mkdirSync(OUT, { recursive: true });
  writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(rows, null, 2));
  const cell = (n: number[]) => n.join(' / ');
  const md = [
    '| Case | Scenario | Path | Level | Gap absorbs | Changed box (pt: x y w h) | Outside px (2× / 4×) | vs reference px (2× / 4×) | PDFium 2×: outside / vs reference px, text | Other pages px | Text | Font, size, colour | Structure | Round trip px | After-save check | Result |',
    '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |',
    ...rows.map(
      (r) =>
        `| ${r.name} | ${r.scenario} | ${r.path ?? ''}${r.overflow ? ', overflow reported' : ''} | ${r.level ?? ''} | ${r.absorbed === undefined ? '' : r.absorbed ? 'yes' : 'no'} | ${r.changed?.join(' ') ?? ''} | ${cell(r.outside)} | ${cell(r.reference)} | ${r.pdfium ? `${r.pdfium[0]} / ${r.pdfium[1] < 0 ? 'n/a' : r.pdfium[1]}, ${r.pdfiumText}` : ''} | ${r.otherPages} | ${r.text ?? ''} | ${r.font ?? ''} | ${r.structure ?? ''}${r.marked === undefined ? '' : r.marked ? ', tags kept' : ', TAGS LOST'} | ${cell(r.roundTrip ?? [])} | ${r.check ?? ''} | ${r.pass ? 'PASS' : 'FAIL'}${r.note ? ` — ${r.note}` : ''} |`,
    ),
  ].join('\n');
  writeFileSync(path.join(OUT, 'report.md'), md + '\n');
});

async function runCase(c: Case): Promise<Row> {
  const expectKind = c.expect ?? 'exact';
  const row: Row = {
    name: c.name,
    scenario: c.scenario,
    expect: expectKind,
    outside: [],
    reference: [],
    otherPages: 0,
    pass: false,
  };
  const { bytes: original } = await buildCase(c);
  if (!c.target) {
    const { runs } = await detect(original, 0);
    row.pass = runs.length === 0;
    row.note = `${runs.length} editable paragraphs detected`;
    return row;
  }
  const { page } = c.target;
  const line = c.pages[page].lines[c.target.line];
  const { bytes: reference, absorbed } = await buildCase(c, true);
  row.absorbed = absorbed;
  const newLine = (await editedLine(line, c.edit)).line.text;
  const out = await engineEdit(original, page, c.edit[0], c.edit[1]);
  row.kept = out.kept.map((k) => k.reason).join(' ') || undefined;
  row.path = out.inPlace.length ? 'in place' : 'line rewritten';
  row.level = out.level;
  row.overflow = out.over;
  row.check = out.problems.length ? out.problems.join(' ') : 'clean';

  const items = await inspectPdf(out.pdf, page + 1);
  const text = squash(items.map((i) => i.str).join(''));
  // The new line is there, and the old one is there once less than before (a form drawn twice still shows it once;
  // a new text that contains the old one is taken out before counting).
  const count = (hay: string, needle: string) => hay.split(needle).length - 1;
  const [oldLine, nowLine] = [squash(line.text), squash(newLine)];
  const was = count(squash((await inspectPdf(original, page + 1)).map((i) => i.str).join('')), oldLine);
  row.text =
    text.includes(nowLine) &&
    (oldLine === nowLine || count(text.split(nowLine).join('\u0000'), oldLine) === was - 1);
  const before = (await inspectPdf(original, page + 1)).find((i) =>
    squash(i.str).includes(squash(c.edit[0])),
  );
  const after = items.find((i) => squash(i.str).includes(squash(c.edit[1])));
  if (before && after)
    row.font =
      before.fontName === after.fontName &&
      Math.abs(before.size - after.size) < 0.01 &&
      before.fillHex === after.fillHex
        ? 'same'
        : `${before.fontName} ${before.size} ${before.fillHex} → ${after.fontName} ${after.size} ${after.fillHex}`;

  for (const scale of SCALES) {
    const [o, r, e] = await Promise.all([
      renderPage(original, page + 1, scale),
      renderPage(reference, page + 1, scale),
      renderPage(out.pdf, page + 1, scale),
    ]);
    const box = diffBox(o, r, 2 * scale);
    row.outside.push(changedPixels(o, e, 0) - (box ? changedPixels(o, e, 0, box) : 0));
    row.reference.push(changedPixels(r, e, 0));
    if (scale === 2) {
      const changed = diffBox(o, e, 0);
      row.changed = changed?.map((v) => Math.round((v / scale) * 10) / 10);
      mkdirSync(OUT, { recursive: true });
      await sideBySide(path.join(OUT, `${c.name}.png`), o, e);
    }
  }
  // The same in PDFium: nothing changes outside the edit, the edit renders as the native reference, the new text
  // is what it extracts.
  {
    const [o, r, e] = await Promise.all(
      [original, reference, out.pdf].map((b) => pdfiumPage(b, page + 1, 2)),
    );
    const box = diffBox(o.raster, r.raster, 4);
    row.pdfium = [
      changedPixels(o.raster, e.raster, 0) - (box ? changedPixels(o.raster, e.raster, 0, box) : 0),
      expectKind === 'exact' ? changedPixels(r.raster, e.raster, 0) : -1,
    ];
    // PDFium must read the new line wherever it read the old one (it gives some right-to-left text in another
    // order than pdf.js does, in the original file already: such a line is checked with pdf.js alone).
    row.pdfiumText = !squash(o.text).includes(squash(line.text)) || squash(e.text).includes(squash(newLine));
  }
  for (let p = 0; p < c.pages.length; p++)
    if (p !== page)
      row.otherPages += changedPixels(
        await renderPage(original, p + 1, 1),
        await renderPage(out.pdf, p + 1, 1),
        0,
      );

  const [s0, s1] = [await structure(original), await structure(out.pdf)];
  row.structure = JSON.stringify(s0) === JSON.stringify(s1);
  if (c.extras?.includes('tags')) {
    const [m0, m1] = [await markedText(original, page), await markedText(out.pdf, page)];
    const target = Object.keys(m0).find((k) => m0[k].includes(c.edit[0]))!;
    row.marked = !!m1[target] && squash(m1[target]) === squash(newLine);
  }

  // A line left overlapping the next text reads as one line with it afterwards: there is no way back from there.
  if (expectKind === 'exact' && !c.overflow) {
    // L: reopen the export, edit back, save: the original again. P: several times over, with the edit made again
    // in between, which must render as the reference every time (no drift builds up).
    row.roundTrip = SCALES.map(() => 0);
    let current = out.pdf;
    for (let n = 0; n < (c.repeat ?? 1); n++) {
      const back = await engineEdit(current, page, c.edit[1], c.edit[0]);
      for (const [i, scale] of SCALES.entries())
        row.roundTrip[i] += changedPixels(
          await renderPage(original, page + 1, scale),
          await renderPage(back.pdf, page + 1, scale),
          0,
        );
      if (n + 1 === (c.repeat ?? 1)) break;
      current = (await engineEdit(back.pdf, page, c.edit[0], c.edit[1])).pdf;
      for (const [i, scale] of SCALES.entries())
        row.roundTrip[i] += changedPixels(
          await renderPage(reference, page + 1, scale),
          await renderPage(current, page + 1, scale),
          0,
        );
    }
  }

  const zero = (n: number[]) => n.every((v) => v === 0);
  const common =
    !row.kept &&
    row.text &&
    row.otherPages === 0 &&
    row.structure &&
    row.marked !== false &&
    row.check === 'clean' &&
    row.pdfium?.[0] === 0 &&
    (row.pdfium[1] ?? 0) <= 0 &&
    row.pdfiumText &&
    (!c.inPlace || row.path === 'in place') &&
    (c.level === undefined || row.level === c.level) &&
    !!c.overflow === !!row.overflow;
  row.pass =
    !!common &&
    zero(row.outside) &&
    (expectKind !== 'exact' ||
      (zero(row.reference) && zero(row.roundTrip ?? []) && row.font !== undefined && row.font === 'same'));
  return row;
}

describe('Edit Text precision corpus', () => {
  it('has at least 100 cases', () => expect(CASES.length).toBeGreaterThanOrEqual(100));
  for (const c of CASES)
    it(
      c.name,
      async () => {
        const row = await runCase(c);
        rows.push(row);
        expect(row.pass, JSON.stringify(row)).toBe(true);
      },
      120_000,
    );
});

/** What the corpus table cannot hold: files that must be refused, edits undone, and the capability levels. */
describe('Edit Text: safe handling and capability levels', () => {
  const simple = () => buildCase(CASES.find((c) => c.name === 'A1-helvetica-equal-width')!);

  it('M refuses an encrypted PDF with a clear error (nothing is written)', async () => {
    const doc = await PDFDocument.load((await simple()).bytes);
    doc.context.trailerInfo.Encrypt = doc.context.register(
      doc.context.obj({
        Filter: 'Standard',
        V: 1,
        R: 2,
        O: PDFHexString.of('00'.repeat(32)),
        U: PDFHexString.of('00'.repeat(32)),
        P: -44,
      }),
    );
    const locked = await doc.save({ useObjectStreams: false });
    await expect(exportEdits(locked, [])).rejects.toMatchObject({ code: 'ENCRYPTED' });
  });

  it('M refuses a damaged file with a clear error instead of crashing', async () => {
    const { bytes } = await simple();
    const garbage = new Uint8Array(400).map((_, i) => (i * 37) % 251);
    await expect(exportEdits(garbage, [])).rejects.toBeInstanceOf(PdfOpError);
    // Cut in the middle: either read as far as it goes or refused, never an unexpected exception.
    await exportEdits(bytes.slice(0, Math.floor(bytes.length / 2)), []).catch((err) =>
      expect(err).toBeInstanceOf(PdfOpError),
    );
  });

  it('O an edit undone (the text as it was) leaves the page content untouched', async () => {
    const { bytes } = await simple();
    const { cover, text } = await liftFor(bytes, 0, 'lazy');
    // Edited, then undone: the object is the lifted one again.
    const out = await exportEdits(bytes, [cover, normalizeObject(text) as TextObject]);
    expect(out.levels).toEqual({});
    expect(out.inPlace).toEqual([]);
    const content = async (b: Uint8Array) =>
      new TextDecoder().decode(pageContentBytes((await PDFDocument.load(b)).getPage(0)));
    expect(await content(out.pdf)).toBe(await content(bytes));
    for (const scale of SCALES)
      expect(changedPixels(await renderPage(bytes, 1, scale), await renderPage(out.pdf, 1, scale), 0)).toBe(
        0,
      );
  });

  it('an in-place edit adds nothing else to the page: its content is the original with one show rewritten', async () => {
    const { bytes } = await simple();
    const out = await engineEdit(bytes, 0, 'lazy', 'lezy');
    expect(out.level).toBe(1);
    const page = (await PDFDocument.load(out.pdf)).getPage(0);
    const content = new TextDecoder().decode(pageContentBytes(page));
    // No wrapper streams, no cover rectangle, no second text object.
    expect(content.match(/\bBT\b/g)?.length).toBe(1);
    expect(content).not.toMatch(/\bre\b/);
    expect(page.node.Contents()).not.toBeInstanceOf(Array);
  });

  it('replaced text inside a form leaves no copy of the old form (or its old resources) in the saved file', async () => {
    const { bytes } = await buildCase(CASES.find((c) => c.name === 'Z4-form-xobject')!);
    // Page resources as an indirect object, the way most producers write them.
    const doc = await PDFDocument.load(bytes);
    const first = doc.getPage(0);
    first.node.set(PDFName.of('Resources'), doc.context.register(first.node.Resources()!));
    const out = await engineEdit(await doc.save({ useObjectStreams: false }), 0, '2026', '2029');
    expect(out.level).toBe(1);
    const saved = await PDFDocument.load(out.pdf);
    const forms = saved.context
      .enumerateIndirectObjects()
      .flatMap(([, o]) =>
        o instanceof PDFStream && o.dict.get(PDFName.of('Subtype')) === PDFName.of('Form') ? [o] : [],
      );
    // One form: the rewritten copy. The original (with "2026") and the old resources that pointed to it are gone.
    expect(forms).toHaveLength(1);
    const content = new TextDecoder().decode(streamBytes(forms[0])!).toLowerCase();
    expect(content).toContain('32303239');
    expect(content).not.toContain('32303236');
    const resources = saved.context
      .enumerateIndirectObjects()
      .filter(([, o]) => o instanceof PDFDict && o.has(PDFName.of('XObject')) && o.has(PDFName.of('Font')));
    expect(resources.length).toBeLessThanOrEqual(1);
  });

  it('levels: 1 in place, 2 with a look-alike letter, 3 for a paragraph laid out again, 5 covered', async () => {
    const { bytes } = await simple();
    expect((await engineEdit(bytes, 0, 'lazy', 'lezy')).level).toBe(1);
    // Controlled Reflow: the paragraph is laid out again (its lines may break elsewhere).
    const reflow = await engineEdit(bytes, 0, 'lazy', 'very lazy and sleepy', { layoutMode: 'reflow' });
    expect(reflow.level).toBe(3);
    expect(reflow.inPlace).toEqual([]);
    expect(reflow.kept).toEqual([]);
    // A letter the subset lacks, in a look-alike face.
    const subset = await buildCase(CASES.find((c) => c.name === 'S2-letter-missing-from-subset')!);
    expect((await engineEdit(subset.bytes, 0, 'World', 'Wzrld')).level).toBe(2);
    // Text that also clips cannot be rewritten: covered, original kept, and said so.
    const clip = await PDFDocument.load(bytes);
    const page = clip.getPage(0);
    page.node.set(
      PDFName.of('Contents'),
      clip.context.register(
        clip.context.flateStream(new TextDecoder().decode(pageContentBytes(page)).replace('BT', 'BT 4 Tr')),
      ),
    );
    const clipped = await engineEdit(await clip.save({ useObjectStreams: false }), 0, 'lazy', 'lezy');
    expect(clipped.removal).toBe('cover');
    expect(clipped.level).toBe(5);
  });
});
