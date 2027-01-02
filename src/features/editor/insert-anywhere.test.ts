/**
 * Edit Text: a character typed, removed or replaced at ANY place of a paragraph lands exactly there, and nothing
 * else changes. Every place is checked on the layout the editor and the export share; a seeded sample is exported,
 * reopened (pdf.js and PDFium), detected again and rendered. EDIT_DIFF_REPORT=1 writes PNGs and a JSON summary to
 * tests/fixtures/precision/out/insert/.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { PDFiumLibrary } from '@hyzyla/pdfium';
import { PDFDocument } from 'pdf-lib';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { exportEdits } from '@/lib/pdf/edit';
import type { EditorObject, EmbeddedFont, TextObject } from '@/lib/pdf/editor-model';
import { caretPlace, turn, typedText, type LocalLayout } from '@/lib/pdf/local-edit';
import { encodePng } from '@/lib/pdf/png';
import { scanPage } from '@/lib/pdf/scan-page';
import {
  INSERT_FIXTURES,
  headingPdf,
  table,
  type InsertFixture,
} from '../../../tests/support/insert-fixtures';
import { inspectPdf, renderPage, type Raster } from '../../../tests/support/pdf-inspect';
import { FONT_REGISTRY, libraryFontUrl } from './font-library';
import { resolveFont, type FontChoice } from './font-resolver';
import { localLayoutOf } from './fonts';
import { liftRun, normalizeObject, sourceChoices } from './lift';
import { textRunsFromPage, type TextRun } from './text-runs';

type PdfJs = typeof import('pdfjs-dist/legacy/build/pdf.mjs');
let pdfjs: PdfJs;
let pdfium: PDFiumLibrary;
const REPORT = process.env.EDIT_DIFF_REPORT === '1';
const OUT = path.resolve('tests/fixtures/precision/out/insert');
const SCALE = 2;
const counts = { exports: 0, reopened: 0 };
const summary: object[] = [];

beforeAll(async () => {
  pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  pdfium = await PDFiumLibrary.init();
});
afterAll(() => {
  pdfium?.destroy();
  console.log(`insert-anywhere: ${counts.exports} exports, ${counts.reopened} reopened`);
  if (REPORT) {
    mkdirSync(OUT, { recursive: true });
    writeFileSync(path.join(OUT, 'summary.json'), JSON.stringify(summary, null, 2));
  }
});

const opts = () => ({
  standardFontDataUrl: `${process.cwd().replaceAll('\\', '/')}/node_modules/pdfjs-dist/standard_fonts/`,
});
const squash = (t: string) => t.replace(/\s+/g, '');

/** mulberry32: a failing case is replayed from its seed. */
function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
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

/** The page's paragraphs as the editor detects them, and its viewport (user space to visual points). */
async function detect(bytes: Uint8Array, pageIndex = 0) {
  const doc = await pdfjs.getDocument({ data: new Uint8Array(bytes), ...opts() }).promise;
  try {
    const page = await doc.getPage(pageIndex + 1);
    const scan = scanPage(await PDFDocument.load(bytes), pageIndex);
    const runs = await textRunsFromPage(page, scan, async () => pdfjs.OPS);
    return { runs, viewport: page.getViewport({ scale: 1 }) };
  } finally {
    await doc.loadingTask.destroy();
  }
}

/** Lift the paragraph whose lines are `lines`, the editor's way. */
function lift(runs: TextRun[], width: number, lines: string[]) {
  const run = runs.find((r) => r.lines.map((l) => l.text).join('\n') === lines.join('\n'));
  if (!run)
    throw new Error(
      `paragraph ${JSON.stringify(lines)} not detected: ${JSON.stringify(runs.map((r) => r.lines.map((l) => l.text)))}`,
    );
  const choice = resolveFont({
    sourceFont: run.sourceFont,
    weight: run.weight ?? 400,
    italic: run.italic,
    font: run.font,
    text: run.text,
  });
  return {
    run,
    ...liftRun(run, {
      ids: { cover: 'c', text: 't' },
      page: 0,
      background: '#ffffff',
      choice,
      face: face(choice),
      pageRuns: runs,
      pageWidth: width,
      sourceFaces: sourceChoices(run).map((c) => (c ? face(c) : undefined)),
    }),
  };
}

/** Every visible glyph of a page: character, origin in visual points, font and size. */
async function items(bytes: Uint8Array, pageIndex: number, viewport: Viewport) {
  const scan = scanPage(await PDFDocument.load(bytes), pageIndex);
  return scan.shows.flatMap((s) =>
    (s.chars ?? []).flatMap((ch, k) => {
      if (!ch.trim()) return [];
      const [x, y] = viewport.convertToViewportPoint(s.points[2 * k], s.points[2 * k + 1]);
      return [{ str: ch, x, y, font: scan.fonts[s.font!].baseFont.raw, size: s.size }];
    }),
  );
}
type Viewport = Awaited<ReturnType<typeof detect>>['viewport'];

interface Ctx {
  fx: InsertFixture;
  seed: number;
  bytes: Uint8Array;
  runs: TextRun[];
  viewport: Viewport;
  cover: EditorObject;
  text: TextObject;
  layout: LocalLayout;
  render: Raster;
  items: Awaited<ReturnType<typeof items>>;
}

async function prepare(fx: InsertFixture, seed: number): Promise<Ctx> {
  const bytes = await fx.build();
  const { runs, viewport } = await detect(bytes);
  const { cover, text } = lift(runs, viewport.width, fx.lines);
  const layout = localLayoutOf(text);
  if (!layout)
    throw new Error(
      `${fx.name}: not editable in place (removal ${text.removal?.method}, source ${!!text.source})`,
    );
  return {
    fx,
    seed,
    bytes,
    runs,
    viewport,
    cover,
    text,
    layout,
    render: await renderPage(bytes, 1, SCALE),
    items: await items(bytes, 0, viewport),
  };
}

/** A keystroke the way the editor applies it: the textarea's value and cursor. */
function type(o: TextObject, value: string, caret: number): TextObject {
  return normalizeObject(typedText(o, localLayoutOf(o), value, caret)) as TextObject;
}
/** Replace [from, to) of the text with `add`: typing, Backspace/Delete (add '') and typing over a selection. */
const splice = (o: TextObject, from: number, to: number, add: string) =>
  type(o, o.text.slice(0, from) + add + o.text.slice(to), from + add.length);

const lineStart = (lines: string[], i: number) => lines.slice(0, i).reduce((n, l) => n + l.length + 1, 0);
/** The line and column of an offset, worked out from the fixture's own lines. */
function place(lines: string[], offset: number) {
  let line = lines.length - 1;
  while (lineStart(lines, line) > offset) line--;
  return { line, col: offset - lineStart(lines, line) };
}
const edit = (lines: string[], line: number, from: number, to: number, add: string) =>
  lines.map((l, i) => (i === line ? l.slice(0, from) + add + l.slice(to) : l));

/** The layout reads the expected lines, one changed; every other line object is the original one. */
function expectLayout(ctx: Ctx, next: TextObject, expected: string[], line: number, label: string) {
  const layout = localLayoutOf(next);
  expect(layout, `${label}: fell back to paragraph layout`).not.toBeNull();
  expect(
    layout!.lines.map((l) => l.text),
    label,
  ).toEqual(expected);
  expect(
    layout!.edits.map((e) => e.line),
    label,
  ).toEqual(expected[line] === ctx.fx.lines[line] ? [] : [line]);
  layout!.lines.forEach((l, i) => {
    if (i !== line) expect(l, `${label}: line ${i} changed`).toBe(ctx.layout.lines[i]);
  });
  return layout!;
}

async function pdfiumText(bytes: Uint8Array) {
  const doc = await pdfium.loadDocument(bytes);
  try {
    return doc.getPage(0).getText();
  } finally {
    doc.destroy();
  }
}

/** Changed pixels inside and outside a box of visual points. */
function compare(a: Raster, b: Raster, box: [number, number, number, number] | null) {
  expect([b.width, b.height]).toEqual([a.width, a.height]);
  let [inside, outside] = [0, 0];
  const [x0, y0, x1, y1] = box ? box.map((v) => v * SCALE) : [0, 0, -1, -1];
  for (let y = 0; y < a.height; y++)
    for (let x = 0; x < a.width; x++) {
      const i = (y * a.width + x) * 4;
      if (a.data[i] === b.data[i] && a.data[i + 1] === b.data[i + 1] && a.data[i + 2] === b.data[i + 2])
        continue;
      if (x + 0.5 >= x0 && x + 0.5 <= x1 && y + 0.5 >= y0 && y + 0.5 <= y1) inside++;
      else outside++;
    }
  return { inside, outside };
}

async function png(name: string, a: Raster, b: Raster) {
  const W = a.width * 3;
  const data = new Uint8ClampedArray(W * a.height * 4);
  for (let y = 0; y < a.height; y++)
    for (let x = 0; x < a.width; x++) {
      const i = (y * a.width + x) * 4;
      const put = (col: number, px: ArrayLike<number>) => data.set(px, (y * W + col * a.width + x) * 4);
      put(0, a.data.subarray(i, i + 4));
      put(1, b.data.subarray(i, i + 4));
      const hit =
        a.data[i] !== b.data[i] || a.data[i + 1] !== b.data[i + 1] || a.data[i + 2] !== b.data[i + 2];
      put(2, hit ? [255, 0, 0, 255] : [0, 1, 2].map((c) => 255 - (255 - b.data[i + c]) / 4).concat(255));
    }
  mkdirSync(OUT, { recursive: true });
  writeFileSync(
    path.join(OUT, `${name.replace(/[^\w-]+/g, '_')}.png`),
    await encodePng(W, a.height, 'rgba', data),
  );
}

/**
 * The horizontal band of one line (in the text's own frame, full page width; turned text: the turned band), and
 * whether a point is on the edited line's own stretch of it.
 */
function lineArea(ctx: Ctx, next: LocalLayout, line: number, grow = 0) {
  const o = ctx.text;
  const [cx, cy] = [o.x + o.w / 2, o.y + o.h / 2];
  const rot = o.rotation ?? 0;
  const { baseline } = ctx.layout.lines[line];
  const [y0, y1] = [baseline - o.size, baseline + 0.35 * o.size];
  const reach = ctx.viewport.width + ctx.viewport.height;
  const corners = [
    [-reach, y0],
    [reach, y0],
    [reach, y1],
    [-reach, y1],
  ].map(([x, y]) => (rot ? turn(x, y, rot, cx, cy) : [x, y]));
  const xs = corners.map((c) => c[0]);
  const ys = corners.map((c) => c[1]);
  const box: [number, number, number, number] = [
    Math.min(...xs),
    Math.min(...ys),
    Math.max(...xs),
    Math.max(...ys),
  ];
  const [before, after] = [ctx.layout.lines[line], next.lines[line]];
  const left = Math.min(before.xs[0], after.xs[0] ?? after.end) - 0.5 - grow;
  const right = Math.max(before.end, after.end) - 0.5 + grow;
  const onLine = (x: number, y: number) => {
    const [fx, fy] = rot ? turn(x, y, -rot, cx, cy) : [x, y];
    return Math.abs(fy - baseline) < o.size * 0.3 && fx >= left && fx <= right;
  };
  return { box, onLine };
}

/** Every detected line of a page, except the ones on the edited line's own stretch. */
function otherLines(runs: TextRun[]) {
  return runs.flatMap((r) =>
    r.lines.map((l) => ({ text: l.text, x: l.x, y: r.y, rotation: r.rotation ?? 0 })),
  );
}

/** Glyphs not on the edited line's stretch, comparable between two files. */
const still = (list: Ctx['items'], onLine: (x: number, y: number) => boolean) =>
  list
    .filter((i) => !onLine(i.x, i.y))
    .map((i) => `${i.str}|${i.x.toFixed(2)}|${i.y.toFixed(2)}|${i.font}|${i.size}`)
    .sort();

/**
 * Export `next`, reopen it, and check: line texts (both engines), untouched text items, no pixel changed outside
 * the edited line's band, other pages identical.
 */
async function roundTrip(
  ctx: Ctx,
  next: TextObject,
  line: number,
  op: string,
  /** Whether the saved file, read again, must show the edited line as a text of its own. */
  apart = true,
) {
  const label = `${ctx.fx.name} seed ${ctx.seed} ${op}`;
  const layout = localLayoutOf(next)!;
  expect(layout, label).not.toBeNull();
  const result = await exportEdits(ctx.bytes, [ctx.cover, next]);
  counts.exports++;
  expect(result.kept, `${label}: original text kept under a cover`).toEqual([]);
  const { runs, viewport } = await detect(result.pdf);
  counts.reopened++;
  const { box, onLine } = lineArea(ctx, layout, line);
  const expected = layout.lines.map((l) => l.text.trim());
  const actualItems = await items(result.pdf, 0, viewport);
  const after = await renderPage(result.pdf, 1, SCALE);
  const pixels = compare(ctx.render, after, box);
  const all = runs.flatMap((r) => r.lines.map((l) => l.text.trim()));
  const problems: string[] = [];
  if (pixels.outside) problems.push(`${pixels.outside} pixels changed outside the edited line`);
  if (!all.includes(expected[line]))
    problems.push(`line "${expected[line]}" not detected, got ${JSON.stringify(all)}`);
  if (REPORT) {
    summary.push({
      fixture: ctx.fx.name,
      operation: op,
      expected,
      actual: all,
      changedInside: pixels.inside,
      changedOutside: pixels.outside,
      pass: !problems.length,
      reason: problems.join('; '),
    });
    await png(`${ctx.fx.name} ${op}`, ctx.render, after);
  }

  // Text not on the edited line keeps its place, font and size.
  expect(still(actualItems, onLine), `${label}: untouched glyphs`).toEqual(still(ctx.items, onLine));
  expect(pixels.outside, `${label}: pixels outside the edited line's band`).toBe(0);
  if (expected[line] !== ctx.fx.lines[line].trim())
    expect(pixels.inside, `${label}: the page does not show the edit`).toBeGreaterThan(0);
  // PDFium opens it and reads the edited text.
  expect(squash(await pdfiumText(result.pdf)), `${label}: PDFium text`).toContain(squash(expected[line]));
  for (let p = 1; p < (await PDFDocument.load(ctx.bytes)).getPageCount(); p++) {
    const other = compare(
      await renderPage(ctx.bytes, p + 1, 1),
      await renderPage(result.pdf, p + 1, 1),
      null,
    );
    expect(other.outside, `${label}: page ${p + 1} pixels`).toBe(0);
    // (loadedName is pdf.js's own id of a font in one opened document.)
    const plain = async (b: Uint8Array) =>
      (await inspectPdf(b, p + 1)).map((i) => ({ ...i, loadedName: '' }));
    expect(await plain(result.pdf), `${label}: page ${p + 1} text`).toEqual(await plain(ctx.bytes));
  }
  // Last, so a failure here says preservation held.
  // The edited line reads as expected, and every other detected line reads as before.
  const was = otherLines(ctx.runs).map((l) => l.text.trim());
  was.splice(was.indexOf(ctx.fx.lines[line].trim()), 1);
  const over = result.overflow.length ? ' (overflow reported)' : ' (no overflow reported)';
  if (apart)
    expect([...all].sort(), `${label}: detected lines${over}`).toEqual([...was, expected[line]].sort());
  return { pdf: result.pdf, runs, viewport, layout };
}

/** Glyph places of the edited line, detected in the export, against the layout's. */
function expectSameXs(
  out: Awaited<ReturnType<typeof roundTrip>>,
  line: number,
  turned: boolean,
  label: string,
) {
  const want = out.layout.lines[line];
  const found = out.runs
    .flatMap((r) =>
      r.lines.map((l, i) => ({ text: l.text, xs: r.glyphLines?.lines[i]?.xs, baseline: l.baseline })),
    )
    .find(
      (l) => l.text.trim() === want.text.trim() && (turned || Math.abs(l.baseline - want.baseline) < 0.5),
    );
  expect(found?.xs, `${label}: edited line not found with glyph positions`).toBeDefined();
  const skip = want.text.length - want.text.trimStart().length;
  const xs = found!.xs!;
  // Turned text: the reopened file has its own frame, so places are compared from the line's first character.
  const [a, b] = turned ? [xs[0], want.xs[skip]] : [0, 0];
  const off = xs.map((x, k) => Math.abs(x - a - (want.xs[k + skip] - b)));
  expect(Math.max(...off), `${label}: glyph x, got ${xs} want ${want.xs}`).toBeLessThanOrEqual(0.02);
}

/** The character typed at offset n: the one before (or after) it, or one of the fixture's letters. */
function typedChar(fx: InsertFixture, n: number) {
  const text = fx.lines.join(' ');
  const neighbour = [text[n - 1], text[n]].find((c) => c && /[\p{L}\p{N}]/u.test(c));
  const pick = [neighbour ?? fx.letters[0], fx.letters[0], fx.letters[1]];
  return pick[n % 3];
}

/** First, last, both sides of every line joint, beside an identical character, and four seeded random places. */
function sample(fx: InsertFixture, seed: number) {
  const length = fx.lines.join(' ').length;
  const out = new Set([0, length]);
  fx.lines.slice(0, -1).forEach((_, i) => {
    out.add(lineStart(fx.lines, i + 1) - 1);
    out.add(lineStart(fx.lines, i + 1));
  });
  const rnd = random(seed);
  const size = out.size + 5;
  // A place whose typed character is its neighbour.
  for (let n = 3; n < length; n += 3) {
    if (!out.has(n)) {
      out.add(n);
      break;
    }
  }
  while (out.size < Math.min(size, length + 1)) out.add(Math.floor(rnd() * (length + 1)));
  return [...out].sort((a, b) => a - b);
}

describe('detection the fixtures above steer around', () => {
  const lines = async (bytes: Uint8Array) =>
    (await detect(bytes)).runs.map((r) => r.lines.map((l) => l.text));

  it('a centred 3-line heading of similar line widths is one paragraph', async () => {
    const heading = ['Relevé de compte', 'Titres et Espèces', 'Exercice clos en 2026'];
    expect(await lines(await headingPdf(heading))).toEqual([heading]);
  });

  it('limit: decimal cells closer than a thousands separator (2 pt at 11 pt) read as one text', async () => {
    // Nothing tells such a gap from the space inside "11 384": the row is edited as one text, glyph by glyph.
    const found = (await lines(await table([195, 252, 309]))).flat();
    expect(found).toContain('11 384,601 22 915,007 34 299,608');
  });
});

describe.each(INSERT_FIXTURES.map((fx, i) => [fx.name, fx, 1000 + i] as const))(
  '%s',
  { timeout: 60_000 },
  (_name, fx, seed) => {
    let ctx: Ctx;
    beforeAll(async () => {
      ctx = await prepare(fx, seed);
    }, 60_000);
    const text = fx.lines.join(' ');
    const turned = () => !!ctx.text.rotation;
    const label = (op: string) => `${fx.name} seed ${seed} ${op}`;

    it('detects the paragraph as written, editable in place', () => {
      expect(ctx.text.text).toBe(text);
      expect(ctx.text.fontStatus).toBe('exact');
      expect(ctx.layout.lines.map((l) => l.text)).toEqual(fx.lines);
    });

    it('P9 lifted and saved unchanged renders pixel-identical', async () => {
      const out = await exportEdits(ctx.bytes, [ctx.cover, ctx.text]);
      counts.exports++;
      for (let p = 0; p < (await PDFDocument.load(ctx.bytes)).getPageCount(); p++)
        expect(
          compare(await renderPage(ctx.bytes, p + 1, SCALE), await renderPage(out.pdf, p + 1, SCALE), null)
            .outside,
          label(`no-op page ${p + 1}`),
        ).toBe(0);
    });

    const offsets = Array.from({ length: text.length + 1 }, (_, n) => n);
    it.each(offsets)('P1 insert at offset %i lands there (layout)', (n) => {
      const ch = typedChar(fx, n);
      const { line, col } = place(fx.lines, n);
      const caret = caretPlace(ctx.text, ctx.layout, n);
      expect([caret.line, caret.col], label(`caret at ${n}`)).toEqual([line, col]);
      const next = splice(ctx.text, n, n, ch);
      expectLayout(ctx, next, edit(fx.lines, line, col, col, ch), line, label(`insert "${ch}" at ${n}`));
    });

    it.each(sample(fx, seed))('P1-P4, P10 insert at offset %i, saved and reopened', async (n) => {
      const ch = typedChar(fx, n);
      const { line } = place(fx.lines, n);
      const op = `insert "${ch}" at ${n}`;
      const out = await roundTrip(ctx, splice(ctx.text, n, n, ch), line, op);
      expectSameXs(out, line, turned(), label(op));
    });

    const deletions = fx.lines.flatMap((l, line) =>
      [0, l.length >> 1, l.length - 1].map((col) => ({ line, col })),
    );
    it.each(deletions)('delete line $line col $col (layout)', ({ line, col }) => {
      const n = lineStart(fx.lines, line) + col;
      // Backspace after the character and Delete before it report the same value and cursor.
      const next = splice(ctx.text, n, n + 1, '');
      expectLayout(ctx, next, edit(fx.lines, line, col, col + 1, ''), line, label(`delete at ${n}`));
    });

    // Exported: first, middle and last character, each on a seeded line.
    const pick = random(seed * 7);
    const exported = [0, 1, 2].map((k) => deletions[Math.floor(pick() * fx.lines.length) * 3 + k]);
    it.each(exported)('delete line $line col $col, saved and reopened', async ({ line, col }) => {
      const n = lineStart(fx.lines, line) + col;
      await roundTrip(ctx, splice(ctx.text, n, n + 1, ''), line, `delete at ${n}`);
    });

    it.each([1, 3])('replace %i selected characters, saved and reopened', async (length) => {
      const rnd = random(seed * 11 + length);
      const line = Math.floor(rnd() * fx.lines.length);
      const col = Math.floor(rnd() * (fx.lines[line].length - length + 1));
      const n = lineStart(fx.lines, line) + col;
      const add = fx.letters[1] + fx.letters[0];
      const next = splice(ctx.text, n, n + length, add);
      const op = `replace ${n}..${n + length} with "${add}"`;
      expectLayout(ctx, next, edit(fx.lines, line, col, col + length, add), line, label(op));
      await roundTrip(ctx, next, line, op);
    });

    if (fx.lines.length > 1)
      it.each(fx.lines.slice(0, -1).map((_, i) => i))(
        'the same characters at the end of line %i and at the start of the next stay apart',
        async (i) => {
          const ch = fx.letters[0];
          const end = lineStart(fx.lines, i) + fx.lines[i].length;
          const atEnd = splice(splice(ctx.text, end, end, ' '), end + 1, end + 1, ch);
          const start = lineStart(fx.lines, i + 1);
          const atStart = splice(splice(ctx.text, start, start, ch), start + 1, start + 1, ' ');
          expect(atStart.text, label(`joint ${i}`)).toBe(atEnd.text);
          const one = edit(fx.lines, i, fx.lines[i].length, fx.lines[i].length, ` ${ch}`);
          const two = edit(fx.lines, i + 1, 0, 0, `${ch} `);
          expectLayout(ctx, atEnd, one, i, label(`" ${ch}" at end of line ${i}`));
          expectLayout(ctx, atStart, two, i + 1, label(`"${ch} " at start of line ${i + 1}`));
          // A limit, not a misplaced character: in a row of amounts 4 pt apart, an amount that no longer ends with
          // its decimals ("11 384,601 0") is read as one text with the amount after it when the file is opened
          // again. Its glyphs and every other pixel are still checked.
          await roundTrip(ctx, atEnd, i, `" ${ch}" at end of line ${i}`, fx.name !== 'table-cell');
          await roundTrip(ctx, atStart, i + 1, `"${ch} " at start of line ${i + 1}`);
        },
      );

    it('P5 insert then undo leaves no edit and renders as the original', async () => {
      const n = 1 + Math.floor(random(seed * 13)() * (text.length - 1));
      const ch = typedChar(fx, n);
      const undone = splice(splice(ctx.text, n, n, ch), n, n + 1, '');
      expect(undone.text).toBe(text);
      expect(localLayoutOf(undone)?.edits, label(`undo at ${n}`)).toEqual([]);
      const out = await exportEdits(ctx.bytes, [ctx.cover, undone]);
      counts.exports++;
      const after = await renderPage(out.pdf, 1, SCALE);
      expect(compare(ctx.render, after, null).outside, label(`undo at ${n}`)).toBe(0);
    });

    it('P8 six keystrokes, save, reopen, type once more: no drift', async () => {
      const rnd = random(seed * 17);
      const line = Math.floor(rnd() * fx.lines.length);
      let lines = [...fx.lines];
      let o = ctx.text;
      const log: string[] = [];
      for (let k = 0; k < 6; k++) {
        const back = rnd() < 0.35 && lines[line].length > 2;
        const col = back
          ? 1 + Math.floor(rnd() * (lines[line].length - 1))
          : Math.floor(rnd() * (lines[line].length + 1));
        const n = lineStart(lines, line) + col;
        const ch = fx.letters[Math.floor(rnd() * fx.letters.length)];
        o = back ? splice(o, n - 1, n, '') : splice(o, n, n, ch);
        lines = back ? edit(lines, line, col - 1, col, '') : edit(lines, line, col, col, ch);
        log.push(back ? `backspace@${n}` : `"${ch}"@${n}`);
      }
      const op = `keys ${log.join(' ')}`;
      expectLayout(ctx, o, lines, line, label(op));
      // The same final text set at once lays out the same.
      const once = localLayoutOf({ ...ctx.text, text: lines.join(' '), lineTexts: lines })!;
      expect(localLayoutOf(o)!.lines[line].xs, label(op)).toEqual(once.lines[line].xs);
      const out = await roundTrip(ctx, o, line, op);

      // Reopen the export, lift the same paragraph, type one more character, save again. Turned text is not
      // re-centred by an edit (lift.ts lineAnchor keeps its start), so a centred turned heading is detected as two
      // texts once its lines differ: only the edited line's text is lifted then. Upright text stays one paragraph.
      const trimmed = lines.map((l) => l.trim());
      const whole = turned()
        ? out.runs.find((r) => r.lines.some((l) => l.text === trimmed[line]))!.lines.map((l) => l.text)
        : trimmed;
      const again = lift(out.runs, out.viewport.width, whole);
      const row = whole.indexOf(trimmed[line]);
      const at = lineStart(whole, row) + 1;
      const ch = fx.letters[0];
      const second = splice(again.text, at, at, ch);
      expect(localLayoutOf(second), label(`${op} then "${ch}"@${at}`)).not.toBeNull();
      const saved = await exportEdits(out.pdf, [again.cover, second]);
      counts.exports++;
      const reread = await detect(saved.pdf);
      counts.reopened++;
      const want = (second.lineTexts?.[row] ?? second.text).trim();
      const got = reread.runs.flatMap((r) => r.lines.map((l) => l.text.trim()));
      expect(got, label(`${op} then "${ch}"@${at}`)).toContain(want);
      // The second save's extra character widens the line by under 1 em.
      const { box, onLine } = lineArea(ctx, localLayoutOf(o)!, line, ctx.text.size);
      expect(still(await items(saved.pdf, 0, reread.viewport), onLine), label(`${op}: drift`)).toEqual(
        still(ctx.items, onLine),
      );
      const pixels = compare(ctx.render, await renderPage(saved.pdf, 1, SCALE), box);
      expect(pixels.outside, label(`${op}: second save, pixels outside the line`)).toBe(0);
    });
  },
);
