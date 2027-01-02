/**
 * Edit Text end to end on the fixtures, the way the editor does it: detect the page's text (pdf.js + the
 * worker scan), lift a paragraph (font-resolver + lift.ts), change a few characters, export (applyEdits),
 * then REOPEN the bytes and check font, size, colour (space and value), position and the pixels around.
 */
import { readFileSync } from 'node:fs';
import fontkit from '@pdf-lib/fontkit';
import { PDFDict, PDFDocument, PDFName } from 'pdf-lib';
import { beforeAll, describe, expect, it } from 'vitest';
import { applyEdits, exportEdits } from '@/lib/pdf/edit';
import { LINE_HEIGHT, TEXT_PADDING, type EmbeddedFont, type TextObject } from '@/lib/pdf/editor-model';
import { streamBytes } from '@/lib/pdf/pdf-fonts';
import { pathKey, scanPageText } from '@/lib/pdf/pdf-fonts';
import { scanPage } from '@/lib/pdf/scan-page';
import {
  loadFixtures,
  type ExpectedRun,
  type LoadedFixture,
} from '../../../tests/fixtures/edit-text/make-fixtures';
import {
  changedPixels,
  diffOutside,
  inspectPdf,
  renderPage,
  type Box,
  type InspectedItem,
} from '../../../tests/support/pdf-inspect';
import { FONT_REGISTRY, libraryFontUrl } from './font-library';
import { resolveFont, type FontChoice } from './font-resolver';
import { textMeasure } from './fonts';
import { liftRun, normalizeObject, sourceChoices } from './lift';
import { textRunsFromPage, type TextRun } from './text-runs';

type PdfJs = typeof import('pdfjs-dist/legacy/build/pdf.mjs');
let pdfjs: PdfJs;
let fixtures: LoadedFixture[];
beforeAll(async () => {
  pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  fixtures = await loadFixtures();
}, 120_000);

const cwd = () => process.cwd().replaceAll('\\', '/');
const RTL = /[֐-ࣿ]/;

/** The page's paragraphs as the editor detects them. */
async function detect(bytes: Uint8Array, pageIndex: number) {
  const doc = await pdfjs.getDocument({
    data: new Uint8Array(bytes),
    standardFontDataUrl: `${cwd()}/node_modules/pdfjs-dist/standard_fonts/`,
  }).promise;
  try {
    const page = await doc.getPage(pageIndex + 1);
    const scan = scanPage(await PDFDocument.load(bytes), pageIndex);
    const runs = await textRunsFromPage(page, scan, async () => pdfjs.OPS);
    return { runs, width: page.getViewport({ scale: 1 }).width };
  } finally {
    await doc.loadingTask.destroy();
  }
}

/** A library face read from public/ (the editor fetches the same file). */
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
function lift(run: TextRun, runs: TextRun[], width: number, pageIndex: number) {
  const choice = resolveFont({
    sourceFont: run.sourceFont,
    weight: run.weight ?? 400,
    italic: run.italic,
    font: run.font,
    text: run.text,
  });
  return liftRun(run, {
    ids: { cover: `c${ids}`, text: `t${ids++}` },
    page: pageIndex,
    background: '#ffffff',
    choice,
    face: face(choice),
    pageRuns: runs,
    pageWidth: width,
    sourceFaces: sourceChoices(run).map((c) => (c ? face(c) : undefined)),
  });
}

/**
 * Swap two neighbouring different letters near the start: same characters, different text. The
 * first word changes, so the new text item pdf.js reports is the one at the line's origin even
 * when wide word spacing splits the line into one item per word.
 */
function swapped(text: string): string {
  const chars = [...text];
  for (let i = 0; i < chars.length - 1; i++)
    if (/\S/.test(chars[i]) && /\S/.test(chars[i + 1]) && chars[i] !== chars[i + 1]) {
      [chars[i], chars[i + 1]] = [chars[i + 1], chars[i]];
      return chars.join('');
    }
  throw new Error(`Nothing to swap in ${text}`);
}

/** What the export touched: the cover, and the text box as far as its lines reach. */
function editedBox(cover: Box, o: TextObject): Box {
  const measure = textMeasure(o);
  const widest = Math.max(...o.text.split('\n').map((l) => measure(l, o.size)));
  const x0 = Math.min(cover[0], o.x) - 2;
  const y0 = Math.min(cover[1], o.y) - 2;
  const x1 = Math.max(cover[0] + cover[2], o.x + TEXT_PADDING * 2 + Math.min(widest, o.w)) + 2;
  const y1 = Math.max(cover[1] + cover[3], o.y + o.h + o.size * (o.lineHeight ?? LINE_HEIGHT) * 0.2) + 2;
  return [x0, y0, x1 - x0, y1 - y0];
}

const fontObjects = async (bytes: Uint8Array) =>
  (await PDFDocument.load(bytes)).context
    .enumerateIndirectObjects()
    .filter(([, o]) => o instanceof PDFDict && o.get(PDFName.of('Type')) === PDFName.of('Font')).length;

/** The fill operator the export wrote for a run's original colour, e.g. "0 1 1 0 k". */
function fillOperator(run: ExpectedRun): string {
  const op = { gray: 'g', rgb: 'rg', cmyk: 'k' }[run.color.space];
  return `${run.color.values.join(' ')} ${op}`;
}

/** The content stream the export appended to a page (its last one), or with `all` the page's whole content. */
async function addedContent(bytes: Uint8Array, pageIndex: number, all = false) {
  const page = (await PDFDocument.load(bytes)).getPage(pageIndex);
  const contents = page.node.Contents();
  const parts = contents && 'asArray' in contents ? contents.asArray() : [contents];
  return (all ? parts : parts.slice(-1))
    .map((p) =>
      new TextDecoder('latin1').decode(
        streamBytes(page.doc.context.lookup(p ?? undefined)) ?? new Uint8Array(),
      ),
    )
    .join(' ');
}

/** The text item the export added: one the original page does not have, nearest the expected origin. */
async function addedItem(original: Uint8Array, out: Uint8Array, pageIndex: number, at: [number, number]) {
  const key = (i: InspectedItem) => `${i.str}@${i.origin.join(',')}`;
  const before = new Set((await inspectPdf(original, pageIndex + 1)).map(key));
  return (await inspectPdf(out, pageIndex + 1))
    .filter((i) => i.str.trim() && !before.has(key(i)))
    .sort(
      (a, b) =>
        Math.hypot(a.origin[0] - at[0], a.origin[1] - at[1]) -
        Math.hypot(b.origin[0] - at[0], b.origin[1] - at[1]),
    )[0];
}

interface Case {
  fixture: LoadedFixture;
  pageIndex: number;
  run: TextRun;
  expected: ExpectedRun;
  runs: TextRun[];
  width: number;
}

/** Every upright left-to-right paragraph offered for editing, with the fixture's style table entry. */
/** Texts in one font, one style: split-first-letter and invoice-local mix them on a line and have their own tests. */
const oneFont = (c: Case) =>
  !['split-first-letter', 'invoice-local', 'cv-mixed-weight'].includes(c.fixture.name);

async function cases(filter: (c: Case) => boolean = oneFont): Promise<Case[]> {
  const out: Case[] = [];
  for (const fixture of fixtures)
    for (const [pageIndex, pageSpec] of fixture.pages.entries()) {
      const { runs, width } = await detect(fixture.bytes, pageIndex);
      for (const run of runs) {
        if (RTL.test(run.text) || run.rotation) continue;
        // The style table entry of the run's first line (on upright pages, user y = height - baseline).
        const expected = fixture.runs.find(
          (r) =>
            r.page === pageIndex + 1 &&
            run.text.startsWith(r.str.trim()) &&
            (pageSpec.rotate !== 0 ||
              (Math.abs(r.origin[0] - run.x) < 0.5 &&
                Math.abs(pageSpec.height - r.origin[1] - run.baseline) < 0.5)),
        );
        if (!expected) continue;
        const c = { fixture, pageIndex, run, expected, runs, width };
        if (filter(c)) out.push(c);
      }
    }
  return out;
}

describe('replacing existing text with the PDF’s own font (EXACT)', () => {
  it('exports every fixture edit in the original font, size, colour space, position, with no other pixel changed', async () => {
    const all = await cases();
    expect(all.length).toBeGreaterThanOrEqual(30);
    const report: string[] = [];
    for (const { fixture, pageIndex, run, expected, runs, width } of all) {
      const label = `${fixture.name} p${pageIndex + 1}: ${run.text}`;
      const { cover, text } = lift(run, runs, width, pageIndex);
      // The lifted text is the original, in the original font.
      expect(text.fontStatus, label).toBe('exact');
      const edited = normalizeObject({ ...text, text: swapped(text.text) }) as TextObject;
      expect(edited.fontStatus, label).toBe('exact');
      expect(edited.fontLabel, label).toBe(run.fontLabel);

      const { pdf: out, inPlace } = await exportEdits(fixture.bytes, [cover, edited]);
      // Nothing new embedded: the text uses the font object already in the file.
      expect(await fontObjects(out), label).toBe(await fontObjects(fixture.bytes));

      const item = await addedItem(fixture.bytes, out, pageIndex, expected.origin);
      expect(item, label).toBeDefined();
      expect(edited.text.startsWith(item.str.trim()), `${label} = ${item.str}`).toBe(true);
      expect(item.rawFontName, label).toBe(expected.baseFont);
      expect(Math.abs(item.size - expected.size), label).toBeLessThan(0.01);
      expect(item.fillHex, label).toBe(expected.fillHex);
      expect(Math.abs(item.origin[0] - expected.origin[0]), `${label} x`).toBeLessThan(0.5);
      expect(Math.abs(item.origin[1] - expected.origin[1]), `${label} baseline`).toBeLessThan(0.5);
      expect(item.hScale, label).toBe(expected.hScale);
      expect(item.charSpacing, label).toBeCloseTo(expected.charSpacing, 3);
      // The colour is written in its original space with its original components (an edit in place keeps the
      // original operator before the show it changed).
      expect(await addedContent(out, pageIndex, inPlace.length > 0), label).toContain(fillOperator(expected));

      const before = await renderPage(fixture.bytes, pageIndex + 1);
      const after = await renderPage(out, pageIndex + 1);
      const box = editedBox([cover.x, cover.y, cover.w, cover.h], edited);
      expect(diffOutside(before, after, box), `${label} pixels outside the edit`).toBe(0);
      report.push(`${label} → ${item.rawFontName} ${item.size}pt ${item.fillHex}`);
    }
    expect(report.length).toBe(all.length);
  }, 240_000);

  it('switches to the matched or closest font for characters the subset lacks, and exports it', async () => {
    const all = await cases((c) => oneFont(c) && c.pageIndex === 0);
    const seen = new Map<string, string>();
    for (const { fixture, pageIndex, run, expected, runs, width } of all) {
      const key = `${run.sourceFont}|${run.weight}|${run.italic}`;
      if (seen.has(key)) continue;
      const label = `${fixture.name}: ${run.text}`;
      const { cover, text } = lift(run, runs, width, pageIndex);
      // Fonts with a full WinAnsi map have 'Z': Latin Extended characters are tested below.
      if (Object.hasOwn(text.pdfFont!.glyphs!, 'Z')) continue;
      const edited = normalizeObject({ ...text, text: `Z${text.text}` }) as TextObject;
      seen.set(key, `${edited.fontStatus} ${edited.fontLabel}`);

      const out = await applyEdits(fixture.bytes, [cover, edited]);
      const item = await addedItem(fixture.bytes, out, pageIndex, expected.origin);
      expect(item?.str.startsWith('Z'), label).toBe(true);
      // EXACT: another subset of the same typeface on the page has the letter (the PDF's own font is used).
      const family =
        edited.fontStatus === 'exact'
          ? run.sourceFont.replace(/^[A-Z]{6}\+/, '')
          : (edited.embeddedFont?.name ?? edited.font).replaceAll(' ', '');
      expect(item!.rawFontName, label).toContain(family);
      expect(Math.abs(item!.size - expected.size), label).toBeLessThan(0.01);
      expect(item!.fillHex, label).toBe(expected.fillHex);
      expect(Math.abs(item!.origin[0] - expected.origin[0]), label).toBeLessThan(0.5);
      expect(Math.abs(item!.origin[1] - expected.origin[1]), label).toBeLessThan(0.5);
      const before = await renderPage(fixture.bytes, pageIndex + 1);
      const after = await renderPage(out, pageIndex + 1);
      expect(diffOutside(before, after, editedBox([cover.x, cover.y, cover.w, cover.h], edited)), label).toBe(
        0,
      );
    }
    // The subsets of the fixtures that lack 'Z' (Type0 Identity-H), and what they switched to. Arial Bold has a
    // second subset on its page (a TrueType font with 'Z'): the letter is that font's own glyph, so it stays EXACT.
    expect(Object.fromEntries(seen)).toEqual({
      'ABCDEE+Arial-BoldMT|700|false': 'exact Arial Bold',
      'BCDFEE+Calibri-Light|300|false': 'matched Carlito',
      'GHIJKL+Calibri-Bold|700|false': 'matched Carlito Bold',
      'HIJKLM+Montserrat-Bold|700|false': 'matched Montserrat Bold',
      'DEFGHI+Arial-BoldItalicMT|700|true': 'matched Arimo Bold Italic',
      'KLMNOP+Helvetica-Bold|700|false': 'matched Helvetica Bold',
    });
  }, 240_000);

  it('uses a Latin Extended face for characters no WinAnsi font has, and says when it is only the closest', async () => {
    const pick = async (name: string, prefix: string) =>
      (await cases((c) => c.fixture.name === name && c.run.text.startsWith(prefix)))[0];
    const results: Record<string, string> = {};
    for (const [name, prefix] of [
      ['arial-regular', 'Invoice'],
      ['times-serif', 'Times standard'],
      ['times-serif', 'Embedded Times'],
      ['calibri', 'Calibri body'],
      ['custom-subset', 'CFF outlines'],
    ] as const) {
      const { fixture, pageIndex, run, expected, runs, width } = await pick(name, prefix);
      const choice = resolveFont({
        sourceFont: run.sourceFont,
        weight: run.weight ?? 400,
        italic: run.italic,
        font: run.font,
        text: `ő${run.text}`,
      });
      const { cover, text } = liftRun(run, {
        ids: { cover: 'c', text: 't' },
        page: pageIndex,
        background: '#ffffff',
        choice,
        face: face(choice),
        pageRuns: runs,
        pageWidth: width,
      });
      expect(text.fontStatus).toBe('exact');
      const edited = normalizeObject({ ...text, text: `ő${text.text}` }) as TextObject;
      results[`${name}: ${prefix}`] = `${edited.fontStatus} ${edited.fontLabel}`;
      const out = await applyEdits(fixture.bytes, [cover, edited]);
      const item = await addedItem(fixture.bytes, out, pageIndex, expected.origin);
      expect(item?.str.startsWith('ő')).toBe(true);
      expect(item?.rawFontName).toContain(edited.embeddedFont!.name.replaceAll(' ', ''));
      expect(item!.fillHex).toBe(expected.fillHex);
      expect(Math.abs(item!.origin[1] - expected.origin[1])).toBeLessThan(0.5);
    }
    expect(results).toEqual({
      'arial-regular: Invoice': 'matched Arimo',
      'times-serif: Times standard': 'matched Tinos',
      'times-serif: Embedded Times': 'matched Tinos',
      // Carlito has Latin-1 only (Reserved Font Name, not subset): the closest font with ő is disclosed.
      'calibri: Calibri body': 'fallback Noto Sans',
      'custom-subset: CFF outlines': 'fallback Source Sans 3',
    });
  }, 240_000);

  it('never writes right-to-left text with the original codes', async () => {
    const fixture = fixtures.find((f) => f.name === 'arabic')!;
    const { runs, width } = await detect(fixture.bytes, 0);
    const arabic = runs.filter((r) => RTL.test(r.text));
    expect(arabic.length).toBeGreaterThan(0);
    for (const run of arabic) {
      const { text } = lift(run, runs, width, 0);
      expect(text.fontStatus, run.text).not.toBe('exact');
      expect(text.pdfFont?.glyphs, run.text).toBeDefined();
    }
  });
});

describe('the owner’s "Facture" bug: a bold sans subset flagged Serif', () => {
  const SERIF = /times|tinos|serif|georgia/i;

  it('replaces "Facture" with "2Y F Facture" in a sans face, and the export keeps the original glyphs’ look', async () => {
    const all = await cases((c) => c.fixture.name === 'facture-serif-flag');
    expect(all.length).toBe(3);
    const results: Record<string, string> = {};
    for (const { fixture, pageIndex, run, expected, runs, width } of all) {
      const label = `${run.sourceFont}: ${run.text}`;
      expect(run.font, label).toBe('Helvetica');
      const { cover, text } = lift(run, runs, width, pageIndex);
      expect(text.fontStatus, label).toBe('exact');

      // The subset has no '2' or 'Y': the whole text moves to a sans face of the same weight, never a serif.
      const edited = normalizeObject({ ...text, text: '2Y F Facture' }) as TextObject;
      expect(edited.fontStatus, label).not.toBe('exact');
      expect(edited.fontLabel, label).not.toMatch(SERIF);
      expect(edited.bold, label).toBe(true);
      expect(edited.size, label).toBe(run.size);
      results[run.sourceFont] = `${edited.fontStatus} ${edited.fontLabel}`;
      // Exported: the letters the original font has stay in it, '2', 'Y' and the spaces use the sans stand-in.
      const out = await applyEdits(fixture.bytes, [cover, edited]);
      const known = new Set(
        (await inspectPdf(fixture.bytes, pageIndex + 1)).map((i) => `${i.str}@${i.origin.join(',')}`),
      );
      // Left to right: the original "Facture" glyphs stay in the page content (moved), the new text follows them there.
      const added = (await inspectPdf(out, pageIndex + 1))
        .filter(
          (i) =>
            i.str.trim() &&
            !known.has(`${i.str}@${i.origin.join(',')}`) &&
            Math.abs(i.origin[1] - expected.origin[1]) < 0.5,
        )
        .sort((a, b) => a.origin[0] - b.origin[0]);
      expect(
        added
          .map((i) => i.str)
          .join('')
          .replace(/\s+/g, ''),
        label,
      ).toBe('2YFFacture');
      for (const i of added) {
        expect(i.rawFontName, `${label} ${i.str}`).not.toMatch(SERIF);
        expect(Math.abs(i.size - expected.size), label).toBeLessThan(0.01);
        if (/^(F|Facture)$/.test(i.str.trim()))
          expect(i.rawFontName, `${label} ${i.str}`).toBe(expected.baseFont);
      }
      expect(Math.abs(added[0].origin[0] - expected.origin[0]), `${label} x`).toBeLessThan(0.5);

      // Pixels: "Facture 2Y" keeps "Facture" where it was, so its box must look like the original glyphs.
      const appended = normalizeObject({ ...text, text: 'Facture 2Y' }) as TextObject;
      const out2 = await applyEdits(fixture.bytes, [cover, appended]);
      const page = pageIndex + 1;
      const [before, after] = [await renderPage(fixture.bytes, page, 2), await renderPage(out2, page, 2)];
      const box: Box = [run.x * 2, run.y * 2, run.w * 2, run.h * 2];
      const ratio = changedPixels(before, after, 60, box) / (box[2] * box[3]);
      // The original glyphs are written again: "Facture" is pixel-identical (anti-aliasing aside).
      expect(ratio, `${label} changed pixels in "Facture"`).toBeLessThan(0.01);
      expect(
        diffOutside(
          before,
          after,
          editedBox([cover.x, cover.y, cover.w, cover.h], appended).map((v) => v * 2) as Box,
        ),
        label,
      ).toBe(0);
    }
    expect(results).toEqual({
      'KLMNOP+Helvetica-Bold': 'matched Helvetica Bold',
      'LMNOPQ+Gilroy-Bold': 'fallback Noto Sans Bold',
      'MNOPQR+F7': 'fallback Noto Sans Bold',
    });
  }, 240_000);
});

describe('the owner’s invoice: a first letter in another subset of the same font', () => {
  it('edits "Maintenance Site Web" as one text and writes every letter with its own original font', async () => {
    const [c] = await cases((c) => c.fixture.name === 'split-first-letter');
    const { fixture, pageIndex, run, runs, width } = c;
    expect(run.text).toBe('Maintenance Site Web');
    expect(run.sourceFont).toBe('OPQRST+Arial-BoldMT');
    expect(run.otherFonts?.map((f) => f.label)).toEqual(['Arial Bold']);
    const { cover, text } = lift(run, runs, width, pageIndex);
    // The two subsets together have every letter: the text keeps its original fonts, no stand-in.
    expect(text.fontStatus).toBe('exact');

    const edited = normalizeObject({ ...text, text: 'Web Maintenance Site Mai' }) as TextObject;
    expect(edited.fontStatus).toBe('exact');
    const out = await applyEdits(fixture.bytes, [cover, edited]);
    const added = (await inspectPdf(out, pageIndex + 1)).filter((i) => i.str.trim());
    expect(
      added
        .map((i) => i.str)
        .join('')
        .replace(/\s+/g, ''),
    ).toBe('WebMaintenanceSiteMai');
    for (const i of added)
      expect(i.rawFontName, i.str).toBe(i.str.trim() === 'M' ? 'NOPQRS+Arial-BoldMT' : 'OPQRST+Arial-BoldMT');

    // Unchanged text written again is pixel-identical to the original (anti-aliasing aside).
    const page = pageIndex + 1;
    const again = await applyEdits(fixture.bytes, [cover, text]);
    const [before, after] = [await renderPage(fixture.bytes, page, 2), await renderPage(again, page, 2)];
    const box: Box = [run.x * 2, run.y * 2, run.w * 2, run.h * 2];
    expect(changedPixels(before, after, 60, box) / (box[2] * box[3])).toBeLessThan(0.01);
  }, 120_000);
});

describe('editing one field of the owner’s invoice changes nothing else on the page', () => {
  /** Every glyph drawn on the page: its text and origin (user space, 0.01 pt). */
  async function glyphs(bytes: Uint8Array) {
    const scan = scanPageText((await PDFDocument.load(bytes)).getPage(0));
    return scan.shows.flatMap((s) => {
      const d = s.font ? scan.fonts.get(pathKey(s.path))?.get(s.font) : undefined;
      const text = new Map([...(d?.fromUnicode ?? [])].map(([u, c]) => [c, u]));
      return (s.glyphs ?? []).map((g) => `${text.get(g.code) ?? g.code}@${g.x.toFixed(2)},${g.y.toFixed(2)}`);
    });
  }
  async function invoice(bytes?: Uint8Array) {
    const fixture = fixtures.find((f) => f.name === 'invoice-local')!;
    const { runs, width } = await detect(bytes ?? fixture.bytes, 0);
    return { fixture, runs, width, run: runs.find((r) => r.text.startsWith('N '))! };
  }
  /** Edit the header block's text, export, and render the page before and after at 2×. */
  async function edit(text: (before: string) => string) {
    const { fixture, run, runs, width } = await invoice();
    const { cover, text: lifted } = lift(run, runs, width, 0);
    expect(lifted.source, 'glyph positions matched').toBeDefined();
    const edited = normalizeObject({ ...lifted, text: text(lifted.text) }) as TextObject;
    const out = await applyEdits(fixture.bytes, [cover, edited]);
    const [before, after] = [await renderPage(fixture.bytes, 1, 2), await renderPage(out, 1, 2)];
    return { fixture, run, out, before, after };
  }
  const y = (g: string) => Number(g.split(',')[1]);

  it('reads the header as drawn: the raised ° apart, the gap before ":" not a space', async () => {
    const { run, runs } = await invoice();
    expect(run.lines.map((l) => l.text)).toEqual(['N Facture: 0198', 'DATE : 12 Mars 2026']);
    expect(run.glyphLines?.lines.length).toBe(2);
    expect(runs.find((r) => r.text.startsWith('Tel'))?.text).toMatch(/^Tel ?: \+21658912279$/);
  });

  it('A: changing 0198 to 0199 rewrites only that digit; every other glyph and pixel stays', async () => {
    const { fixture, run, out, before, after } = await edit((t) => t.replace('0198', '0199'));
    const [was, now] = [await glyphs(fixture.bytes), await glyphs(out)];
    const gone = was.filter((g) => !now.includes(g));
    const added = now.filter((g) => !was.includes(g));
    expect(gone.map((g) => g.split('@')[0])).toEqual(['8']);
    expect(added.map((g) => g.split('@')[0])).toEqual(['9']);
    expect(added[0].split('@')[1]).toBe(gone[0].split('@')[1]);
    // Pixels: nothing changes outside the digit's box (the DATE line, "°", Tel and the logo included).
    const line = run.lines[0];
    const digit: Box = [(line.x + line.w - 9) * 2, (line.baseline - 12) * 2, 12 * 2, 16 * 2];
    expect(diffOutside(before, after, digit)).toBe(0);
    expect(changedPixels(before, after, 60, digit)).toBeGreaterThan(0);
  });

  it('A2: two fields of the block in one edit (0198 → 0199, 12 → 13): only those two digits change', async () => {
    const { fixture, out } = await edit((t) => t.replace('0198', '0199').replace('12 Mars', '13 Mars'));
    const [was, now] = [await glyphs(fixture.bytes), await glyphs(out)];
    expect(was.filter((g) => !now.includes(g)).map((g) => g.split('@')[0])).toEqual(['8', '2']);
    expect(now.filter((g) => !was.includes(g)).map((g) => g.split('@')[0])).toEqual(['9', '3']);
  });

  it('B: editing the DATE line three times never duplicates or leaves a glyph', async () => {
    let { fixture } = await invoice();
    let bytes = fixture.bytes;
    for (const [from, to] of [
      ['12', '13'],
      ['13', '14'],
      ['Mars', 'Avril'],
    ]) {
      const { run, runs, width } = await invoice(bytes);
      expect(run.text).toContain(`DATE : ${from === 'Mars' ? '14 Mars' : from}`);
      const { cover, text } = lift(run, runs, width, 0);
      expect(text.source).toBeDefined();
      bytes = await applyEdits(bytes, [
        cover,
        normalizeObject({ ...text, text: text.text.replace(from, to) }),
      ]);
    }
    // The page read top to bottom, left to right.
    const items = (await inspectPdf(bytes, 1)).sort(
      (a, b) => b.origin[1] - a.origin[1] || a.origin[0] - b.origin[0],
    );
    const date = items
      .filter((i) => Math.abs(i.origin[1] - 738.5) < 1)
      .map((i) => i.str)
      .join('');
    expect(date.replace(/\s+/g, '')).toBe('DATE:14Avril2026');
    expect(
      items
        .map((i) => i.str)
        .join('')
        .match(/D/g),
    ).toHaveLength(1);
    expect(items.some((i) => i.str.includes('°'))).toBe(true);
    fixture = fixtures.find((f) => f.name === 'invoice-local')!;
    // The Tel line and the first header line never moved through the three saves.
    const [was, now] = [await glyphs(fixture.bytes), await glyphs(bytes)];
    expect(now).toEqual(expect.arrayContaining(was.filter((g) => y(g) > 745 || y(g) < 700)));
  });

  it('C + D: the Tel line, the "°" and the logo stay identical when the date changes', async () => {
    const { fixture, out, before, after, run } = await edit((t) => t.replace('Mars', 'Avril'));
    const [was, now] = [await glyphs(fixture.bytes), await glyphs(out)];
    expect(now).toEqual(expect.arrayContaining(was.filter((g) => y(g) > 745 || y(g) < 700)));
    const line = run.lines[1];
    // "Mars 2026" moves right by the extra width of "Avril": only the DATE line from "Mars" on changes.
    const tail: Box = [(line.x + 50) * 2, (line.baseline - 12) * 2, 120 * 2, 16 * 2];
    expect(diffOutside(before, after, tail)).toBe(0);
  });

  it('F: opening and leaving the text as it was writes nothing: the page renders identically', async () => {
    const { before, after } = await edit((t) => t);
    expect(diffOutside(before, after, [0, 0, 0, 0])).toBe(0);
  });

  it('K: a longer number grows right on its own line at the same size; nothing else moves', async () => {
    const { run, before, after, out } = await edit((t) => t.replace('0198', '0198-2026-A'));
    const line = run.lines[0];
    const grown: Box = [(line.x + line.w - 9) * 2, (line.baseline - 12) * 2, 120 * 2, 16 * 2];
    expect(diffOutside(before, after, grown)).toBe(0);
    const header = (await inspectPdf(out, 1)).filter((i) => Math.abs(i.origin[1] - 760) < 1);
    expect(
      header
        .map((i) => i.str)
        .join('')
        .replace(/\s+/g, ''),
    ).toBe('NFacture:0198-2026-A');
    for (const i of header) expect(i.size).toBeCloseTo(12, 2);
  });
});

describe('the owner’s CV: a bold 12 pt label and a regular 11.04 pt value on one line', () => {
  const LINES = {
    Location: { y: 700, text: 'Location: Tunisia', label: 'Location:' },
    Availability: { y: 684, text: 'Availability: Yes, I am available', label: 'Availability' },
  } as const;
  /** The saved page's items on a baseline, left to right, with their font names. */
  const line = (items: InspectedItem[], y: number) =>
    items.filter((i) => Math.abs(i.origin[1] - y) < 1 && i.str).sort((a, b) => a.origin[0] - b.origin[0]);
  /** The line as read: a space where pdf.js left a gap between items (the space after the colon). */
  const read = (items: InspectedItem[]) =>
    items
      .map(
        (i, k) => (k && i.origin[0] - (items[k - 1].origin[0] + items[k - 1].width) > 1 ? ' ' : '') + i.str,
      )
      .join('')
      .replace(/\s+/g, ' ')
      .trim();
  /** Each item with whether it is part of the label: the line's first `n` visible characters. */
  const parts = (items: InspectedItem[], n: number) => {
    let at = 0;
    return items.map((i) => {
      const label = at < n;
      at += i.str.replace(/\s/g, '').length;
      return { i, label };
    });
  };

  for (const [title, which, from, to] of [
    ['replaced value', 'Location', 'Tunisia', 'France'],
    ['longer value', 'Location', 'Tunisia', 'Tunisia, Sfax'],
    ['value letters the regular font may lack', 'Location', 'Tunisia', 'Tunisie (Q)'],
    ['edited label', 'Location', 'Location', 'Locations'],
    // The owner's own edits (2026-11-03): an "o" added to the label, an "A" and a "B" (not in the bold subset).
    ['label letter added', 'Location', 'Location', 'Locatioon'],
    ['label letters added, one the bold subset lacks', 'Availability', 'Availability', 'AAvailabBility'],
  ] as const)
    it(`${title}: the label stays bold 12 pt, the value regular 11.04 pt, no letter is repeated`, async () => {
      const fixture = fixtures.find((f) => f.name === 'cv-mixed-weight')!;
      const { runs, width } = await detect(fixture.bytes, 0);
      const run = runs.find((r) => r.text.startsWith(which))!;
      const spec = LINES[which];
      const other = LINES[which === 'Location' ? 'Availability' : 'Location'];
      // The space after the colon is an item of its own, narrower than 0.2 em: still a space.
      expect(run.text).toBe(spec.text);
      const { cover, text } = lift(run, runs, width, 0);
      const edited = normalizeObject({ ...text, text: text.text.replace(from, to) }) as TextObject;
      const out = await applyEdits(fixture.bytes, [cover, edited]);
      const items = await inspectPdf(out, 1);
      // The line reads as edited; the value starts where it did unless the label grew.
      const now = line(items, spec.y);
      expect(read(now)).toBe(spec.text.replace(from, to));
      const label = spec.label.replace(from, to).length;
      const was = parts(line(await inspectPdf(fixture.bytes, 1), spec.y), spec.label.length);
      if (!spec.label.includes(from))
        expect(parts(now, label).find((p) => !p.label)!.i.origin[0]).toBeCloseTo(
          was.find((p) => !p.label)!.i.origin[0],
          1,
        );
      // Every character of the label bold at 12 pt, every character of the value regular at 11.04 pt.
      for (const { i, label: isLabel } of parts(now, label)) {
        expect(/Bold/.test(i.rawFontName), `${i.str} in ${i.rawFontName}`).toBe(isLabel);
        expect(i.size, `${i.str} size`).toBeCloseTo(isLabel ? 12 : 11.04, 2);
      }
      // The other line is untouched.
      expect(read(line(items, other.y))).toBe(other.text);
    });
});

describe('a report whose columns touch (Microsoft Print to PDF)', () => {
  /** Made-up amounts, placed as in the owner's report: cells of one row up to 1.4 pt off each other's baseline. */
  const CELLS: [string, number, number][] = [
    ['ACME INT BANK', 32, 341.64],
    ['410 000', 79.56, 326.64],
    ['7,250', 138.72, 325.08],
    ['5 017 300,000', 161.64, 326.52],
    ['4 128,935', 225.6, 326.52],
    ['1 306,410', 273.7, 326.52],
    ['9 351,870', 332.87, 326.52],
    // The totals, under them: 0.35 em, then half an em apart (pdf.js reads the last two as one item).
    ['8 640 215,730', 161.64, 246.72],
    ['12 473,508', 223.05, 246.72],
    ['3 291,046', 273.7, 246.72],
  ];
  const SIZE = 9.96;
  let bytes: Uint8Array;
  beforeAll(async () => {
    const doc = await PDFDocument.create();
    doc.registerFontkit(fontkit);
    const font = await doc.embedFont(readFileSync('public/fonts/library/tinos/tinos-700-normal.woff'));
    const page = doc.addPage([595.32, 841.92]);
    for (const [text, x, y] of CELLS) page.drawText(text, { x, y, size: SIZE, font });
    bytes = await doc.save();
  });

  /** Every glyph drawn on the page: its character, start and end. */
  const glyphs = async (pdf: Uint8Array) =>
    scanPage(await PDFDocument.load(pdf), 0).shows.flatMap((s) =>
      [...(s.chars ?? [])].map((ch, k) => ({
        ch,
        x: s.points[2 * k],
        y: s.points[2 * k + 1],
        end: s.ends![k],
      })),
    );
  const without = <T extends { x: number; y: number }>(all: T[], x: number, y: number, end: number) =>
    all.filter((g) => !(Math.abs(g.y - y) < 0.01 && g.x > x - 0.01 && g.x < end - 0.01));

  it('offers each cell on its own', async () => {
    const { runs } = await detect(bytes, 0);
    expect(runs.map((r) => r.text).sort()).toEqual(CELLS.map(([text]) => text).sort());
    expect(runs.every((r) => r.glyphLines)).toBe(true);
  });

  it('a digit typed at the end of any amount moves and covers no other cell', async () => {
    const { runs, width } = await detect(bytes, 0);
    const before = await glyphs(bytes);
    for (const [cell, x, y] of CELLS.slice(1)) {
      const run = runs.find((r) => r.text === cell)!;
      const { cover, text } = lift(run, runs, width, 0);
      const out = await applyEdits(bytes, [cover, normalizeObject({ ...text, text: `${cell}5` })]);
      const after = await glyphs(out);
      const others = without(before, x, y, run.x + run.w);
      const isOther = (g: (typeof after)[number]) =>
        others.some((o) => o.ch === g.ch && Math.abs(o.x - g.x) < 0.01 && Math.abs(o.y - g.y) < 0.01);
      expect(after.filter(isOther), cell).toHaveLength(others.length);
      const own = after.filter((g) => !isOther(g)).sort((a, b) => a.x - b.x);
      expect(own.map((g) => g.ch).join(''), cell).toBe(`${cell}5`);
      const [from, to] = [own[0].x, own.at(-1)!.end];
      const hit = others.filter((o) => Math.abs(o.y - y) < SIZE && o.x < to - 0.01 && o.end > from + 0.01);
      expect(hit.map((o) => o.ch).join(''), `${cell} over its neighbour`).toBe('');
    }
  });

  it('a longer amount shares the room its row has on both sides', async () => {
    const { runs, width } = await detect(bytes, 0);
    const before = await glyphs(bytes);
    const [cell, x, y] = CELLS[8];
    const run = runs.find((r) => r.text === cell)!;
    const { cover, text } = lift(run, runs, width, 0);
    const out = await applyEdits(bytes, [cover, normalizeObject({ ...text, text: `${cell}5` })]);
    const others = without(before, x, y, run.x + run.w).filter((g) => Math.abs(g.y - y) < 0.01);
    const own = (await glyphs(out))
      .filter(
        (g) => Math.abs(g.y - y) < 0.01 && !others.some((o) => o.ch === g.ch && Math.abs(o.x - g.x) < 0.01),
      )
      .sort((a, b) => a.x - b.x);
    expect(own.map((g) => g.ch).join('')).toBe(`${cell}5`);
    const left = own[0].x - Math.max(...others.filter((o) => o.x < own[0].x).map((o) => o.end));
    const right = Math.min(...others.filter((o) => o.x > own[0].x).map((o) => o.x)) - own.at(-1)!.end;
    // 3.5 pt and 5.3 pt of room for a digit 5 pt wide: what is left is shared, the cell touches neither side.
    expect(left).toBeGreaterThan(1.5);
    expect(right).toBeGreaterThan(1.5);
    expect(Math.abs(left - right)).toBeLessThan(0.5);
  });

  it('moving a cell away leaves every digit of the cell touching it', async () => {
    const { runs, width } = await detect(bytes, 0);
    const before = await glyphs(bytes);
    for (const [cell, x, y] of CELLS.slice(2, 4)) {
      const run = runs.find((r) => r.text === cell)!;
      const { cover, text } = lift(run, runs, width, 0);
      const neighbours = runs.filter((r) => r !== run && Math.abs(r.baseline - run.baseline) < 3);
      expect(neighbours.some((r) => r.x < cover.x + cover.w - 0.01 && r.x + r.w > cover.x + 0.01)).toBe(
        false,
      );
      const out = await applyEdits(bytes, [cover, { ...text, y: text.y + 200 }]);
      const after = await glyphs(out);
      for (const o of without(before, x, y, run.x + run.w))
        expect(
          after.some((g) => g.ch === o.ch && Math.abs(g.x - o.x) < 0.01 && Math.abs(g.y - o.y) < 0.01),
          `${o.ch} at ${o.x} beside ${cell}`,
        ).toBe(true);
    }
  });
});
