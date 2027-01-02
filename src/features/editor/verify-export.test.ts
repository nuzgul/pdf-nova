/**
 * verifyTextExport on REAL exports: edits are lifted from the fixtures the way the editor does it, written
 * with applyEdits, and the output is reopened with the real pdf.js text extraction. Failing cases are made
 * by checking the same output against an object that disagrees with it (wrong size, moved, other font).
 */
import { readFileSync } from 'node:fs';
import fontkit from '@pdf-lib/fontkit';
import { PDFDict, PDFDocument, PDFName } from 'pdf-lib';
import { beforeAll, describe, expect, it } from 'vitest';
import { applyEdits } from '@/lib/pdf/edit';
import type { EmbeddedFont, TextObject } from '@/lib/pdf/editor-model';
import { scanPage } from '@/lib/pdf/scan-page';
import { loadFixtures, type LoadedFixture } from '../../../tests/fixtures/edit-text/make-fixtures';
import { FONT_REGISTRY, libraryFontUrl } from './font-library';
import { resolveFont, type FontChoice } from './font-resolver';
import { liftRun, normalizeObject } from './lift';
import { textRunsFromPage, type TextRun } from './text-runs';
import { verifyTextExportBytes, type TextExportReport } from './verify-export';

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

const verify = (
  out: Uint8Array,
  original: Uint8Array | undefined,
  objects: TextObject[],
  options?: { positionTolerance?: number; sizeTolerance?: number },
): Promise<TextExportReport> =>
  verifyTextExportBytes(pdfjs, { output: out, original }, objects, options, documentOptions());

/** The page's paragraphs as the editor detects them; `rendered`: pdf.js has already loaded the page's fonts. */
async function detect(bytes: Uint8Array, pageIndex: number, rendered = false) {
  const doc = await pdfjs.getDocument({ data: new Uint8Array(bytes), ...documentOptions() }).promise;
  try {
    const page = await doc.getPage(pageIndex + 1);
    if (rendered) await page.getOperatorList();
    const scan = scanPage(await PDFDocument.load(bytes), pageIndex);
    const runs = await textRunsFromPage(page, scan, async () => pdfjs.OPS);
    return { runs, width: page.getViewport({ scale: 1 }).width };
  } finally {
    await doc.loadingTask.destroy();
  }
}

/** A library face read from public/ (the editor fetches the same file). */
function libraryFace(family: string, weight = 400, italic = false): EmbeddedFont {
  const f = FONT_REGISTRY.find((entry) => entry.name === family)!;
  const file = `public/fonts/library/${libraryFontUrl(f, weight, italic).split('/fonts/library/')[1]}`;
  return {
    id: `${family}-${weight}-${italic}`,
    name: family,
    bytes: new Uint8Array(readFileSync(file)),
    subset: true,
    bold: weight >= 600,
    italic,
    library: true,
    weight,
  };
}
const face = (choice: FontChoice) =>
  choice.source === 'library' ? libraryFace(choice.family!, choice.weight, choice.italic) : undefined;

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
  });
}

/** Swap two neighbouring different letters near the start: same characters, different text. */
function swapped(text: string): string {
  const chars = [...text];
  for (let i = 0; i < chars.length - 1; i++)
    if (/\S/.test(chars[i]) && /\S/.test(chars[i + 1]) && chars[i] !== chars[i + 1]) {
      [chars[i], chars[i + 1]] = [chars[i + 1], chars[i]];
      return chars.join('');
    }
  throw new Error(`Nothing to swap in ${text}`);
}

interface Case {
  fixture: LoadedFixture;
  pageIndex: number;
  run: TextRun;
  runs: TextRun[];
  width: number;
}

/** Every upright left-to-right paragraph offered for editing that the fixture describes. */
async function cases(filter: (c: Case) => boolean = () => true): Promise<Case[]> {
  const out: Case[] = [];
  // invoice-local (a raised "°" alone, "Tel" apart from ": +216…") has its own tests in exact-export.test.ts.
  for (const fixture of fixtures.filter((f) => f.name !== 'invoice-local' && f.name !== 'cv-mixed-weight'))
    for (const [pageIndex, pageSpec] of fixture.pages.entries()) {
      const { runs, width } = await detect(fixture.bytes, pageIndex);
      for (const run of runs) {
        if (RTL.test(run.text) || run.rotation) continue;
        const described = fixture.runs.some(
          (r) =>
            r.page === pageIndex + 1 &&
            run.text.startsWith(r.str.trim()) &&
            (pageSpec.rotate !== 0 ||
              (Math.abs(r.origin[0] - run.x) < 0.5 &&
                Math.abs(pageSpec.height - r.origin[1] - run.baseline) < 0.5)),
        );
        const c = { fixture, pageIndex, run, runs, width };
        if (described && filter(c)) out.push(c);
      }
    }
  return out;
}

const first = <T>(list: T[]) => {
  expect(list.length).toBeGreaterThan(0);
  return list[0];
};

describe('verifyTextExport on exported fixture edits', () => {
  it('passes every edit written in the PDF’s own font, at its place and size', async () => {
    const all = await cases();
    expect(all.length).toBeGreaterThanOrEqual(30);
    for (const { fixture, pageIndex, run, runs, width } of all) {
      const label = `${fixture.name} p${pageIndex + 1}: ${run.text}`;
      const { cover, text } = lift(run, runs, width, pageIndex);
      const edited = normalizeObject({ ...text, text: swapped(text.text) }) as TextObject;
      expect(edited.fontStatus, label).toBe('exact');
      const out = await applyEdits(fixture.bytes, [cover, edited]);
      const report = await verify(out, fixture.bytes, [edited]);
      expect(report.problems, label).toEqual([]);
      expect(report.results[0], label).toMatchObject({ status: 'ok', ok: true });
      expect(report.checked, label).toBe(1);
    }
  }, 240_000);

  it('passes the matched and closest fonts chosen for characters the original lacks', async () => {
    const seen = new Set<string>();
    for (const { fixture, pageIndex, run, runs, width } of await cases((c) => c.pageIndex === 0)) {
      const { cover, text } = lift(run, runs, width, pageIndex);
      if (Object.hasOwn(text.pdfFont!.glyphs!, 'Z') || seen.has(text.sourceFont!)) continue;
      seen.add(text.sourceFont!);
      const edited = normalizeObject({ ...text, text: `Z${text.text}` }) as TextObject;
      // Another subset of the same typeface on the page has the letter: the PDF's own font, tested in exact-export.
      if (edited.fontStatus === 'exact') continue;
      const out = await applyEdits(fixture.bytes, [cover, edited]);
      const report = await verify(out, fixture.bytes, [edited]);
      expect(report.problems, text.sourceFont).toEqual([]);
      expect(report.results[0].status, text.sourceFont).toBe('ok');
    }
    expect(seen.size).toBeGreaterThanOrEqual(4);
  }, 240_000);

  it('reports the edit when the export did not write it, even if the same text was under the cover', async () => {
    const { fixture, pageIndex, run, runs, width } = first(
      await cases((c) => c.fixture.name === 'arial-regular'),
    );
    const { cover, text } = lift(run, runs, width, pageIndex);
    // Unchanged text: nothing is written, the original glyphs stay, and that is what the check finds.
    const out = await applyEdits(fixture.bytes, [cover, text]);
    expect((await verify(out, fixture.bytes, [text])).problems).toEqual([]);
    expect(text.removal?.method).toBe('content');
    // An edit the export did not write, the original only covered: the original text must not count as the edit.
    const changed = normalizeObject({ ...text, text: `${text.text}!` }) as TextObject;
    const covered = { ...changed, removal: { method: 'cover' as const } };
    const untouched = await verify(fixture.bytes, fixture.bytes, [covered]);
    expect(untouched.ok).toBe(false);
    expect(untouched.results[0].status).toBe('problem');
    expect(untouched.problems[0]).toMatch(/^Page 1, “.+”: this text is not in the exported PDF\.$/);
  });
});

describe('verifyTextExport on text boxes set in different fonts, alignments and rotations', () => {
  const base: TextObject = {
    id: 'box',
    type: 'text',
    page: 0,
    x: 60,
    y: 480,
    w: 220,
    h: 120,
    text: 'Quarterly verification of Lorem ipsum dolor sit amet, consectetur adipiscing elit sed',
    font: 'Helvetica',
    size: 13,
    color: '#112233',
    bold: false,
    italic: false,
    underline: false,
    align: 'left',
  };
  const host = () => fixtures.find((f) => f.name === 'arial-regular')!;
  const sized = (o: TextObject) => normalizeObject(o) as TextObject;

  /** One object per export: objects at the same place would stand in for each other. */
  async function exportAndVerify(fixture: LoadedFixture, o: TextObject) {
    return verify(await applyEdits(fixture.bytes, [o]), fixture.bytes, [o]);
  }

  it('passes standard and embedded fonts, every alignment, and wrapped lines', async () => {
    const lora = libraryFace('Lora');
    for (const align of ['left', 'center', 'right', 'justify'] as const)
      for (const [font, embeddedFont] of [
        ['Helvetica', undefined],
        ['Times', undefined],
        ['Courier', undefined],
        ['Helvetica', lora],
      ] as const) {
        const label = `${align} ${embeddedFont?.name ?? font}`;
        const report = await exportAndVerify(host(), sized({ ...base, align, font, embeddedFont }));
        expect(report.problems, label).toEqual([]);
        expect(report.checked, label).toBe(1);
      }
  }, 60_000);

  it('follows an object rotated about its centre and a page with /Rotate', async () => {
    for (const rotation of [30, 90, 180, 270]) {
      const report = await exportAndVerify(host(), sized({ ...base, rotation }));
      expect(report.problems, `rotation ${rotation}`).toEqual([]);
    }
    const rotated = fixtures.find((f) => f.name === 'rotated')!;
    const pageIndex = rotated.pages.findIndex((p) => p.rotate === 90);
    expect(pageIndex).toBeGreaterThanOrEqual(0);
    for (const rotation of [0, 90]) {
      const report = await exportAndVerify(
        rotated,
        sized({ ...base, page: pageIndex, x: 80, y: 120, rotation }),
      );
      expect(report.problems, `rotated page, object rotation ${rotation}`).toEqual([]);
      expect(report.checked).toBe(1);
    }
  }, 60_000);

  it('expects a line to start at its first visible glyph: leading spaces are not counted as a shift', async () => {
    const indented = ['    Indented line', 'First line\n   second indented', '\u00a0\u00a0Non-breaking'];
    for (const align of ['left', 'center', 'right'] as const)
      for (const text of indented) {
        const report = await exportAndVerify(host(), sized({ ...base, text, align, w: 300 }));
        expect(report.problems, `${align} ${JSON.stringify(text)}`).toEqual([]);
        expect(report.checked).toBe(1);
      }
    // A justified line spreads its gap over the leading spaces as well.
    const justified = await exportAndVerify(
      host(),
      sized({ ...base, text: `   ${base.text}`, align: 'justify' }),
    );
    expect(justified.problems).toEqual([]);
    // The indent is only forgiven where it really is: a wrong x is still reported.
    const o = sized({ ...base, text: '    Indented line', w: 300 });
    const out = await applyEdits(host().bytes, [o]);
    const moved = await verify(out, host().bytes, [{ ...o, x: o.x + 8 }]);
    expect(moved.problems[0]).toMatch(/from where it was placed/);
  }, 60_000);

  describe('when the output disagrees with the object', () => {
    let out: Uint8Array;
    const o = () => sized({ ...base, text: 'Totals reconciled', align: 'left' });
    beforeAll(async () => {
      out = await applyEdits(host().bytes, [o()]);
    });

    it('is quiet for the object that was exported', async () => {
      expect((await verify(out, host().bytes, [o()])).problems).toEqual([]);
    });

    it('reports a wrong size', async () => {
      const report = await verify(out, host().bytes, [{ ...o(), size: 15 }], { positionTolerance: 50 });
      expect(report.ok).toBe(false);
      expect(report.problems).toEqual([
        expect.stringMatching(/^Page 1, “.+”: the size is 13 pt instead of 15 pt\.$/),
      ]);
    });

    it('reports a moved baseline, with how far', async () => {
      const report = await verify(out, host().bytes, [{ ...o(), y: o().y + 5 }]);
      expect(report.problems).toHaveLength(1);
      expect(report.problems[0]).toMatch(/starts 5 pt from where it was placed \(0 pt across, -5 pt down\)/);
      const sideways = await verify(out, host().bytes, [{ ...o(), x: o().x + 3 }]);
      expect(sideways.problems[0]).toMatch(/3 pt from where it was placed/);
    });

    it('accepts a small shift only within the tolerance', async () => {
      expect((await verify(out, host().bytes, [{ ...o(), y: o().y + 0.8 }])).ok).toBe(true);
      expect((await verify(out, host().bytes, [{ ...o(), y: o().y + 1.5 }])).ok).toBe(false);
      expect(
        (await verify(out, host().bytes, [{ ...o(), y: o().y + 1.5 }], { positionTolerance: 2 })).ok,
      ).toBe(true);
    });

    it('reports a different font family', async () => {
      const other = await verify(out, host().bytes, [{ ...o(), font: 'Courier' }]);
      expect(other.problems).toEqual([expect.stringMatching(/the font is Helvetica instead of Courier\.$/)]);
      const embedded = await verify(out, host().bytes, [{ ...o(), embeddedFont: libraryFace('Lora') }]);
      expect(embedded.problems).toEqual([expect.stringMatching(/the font is Helvetica instead of Lora\.$/)]);
      const exact = await verify(out, host().bytes, [
        {
          ...o(),
          fontStatus: 'exact',
          sourceFont: 'ABCDEE+Arial-BoldMT',
          pdfFont: { descriptorId: 'x', resourceName: 'F1', objectRef: '1 0 R', path: [] },
        },
      ]);
      expect(exact.problems).toEqual([
        expect.stringMatching(/the font is Helvetica instead of Arial-BoldMT\.$/),
      ]);
    });

    it('reports text that is not in the file, and says which line of a longer text', async () => {
      const missing = await verify(out, host().bytes, [{ ...o(), text: 'Some other words entirely' }]);
      expect(missing.problems).toEqual([expect.stringContaining('this text is not in the exported PDF')]);
      const wrapped = sized({ ...base, text: `${base.text}\nand a last line that was never written` });
      const line = await verify(await applyEdits(host().bytes, [sized(base)]), host().bytes, [wrapped]);
      expect(line.problems[0]).toMatch(/, line \d+: this text is not in the exported PDF/);
    });

    it('reports a page the output does not have', async () => {
      const report = await verify(out, host().bytes, [{ ...o(), page: 7 }]);
      expect(report.ok).toBe(false);
      expect(report.problems[0]).toMatch(/^Page 8, .*could not be read back/);
    });

    it('does not claim right-to-left text, empty text or other objects were checked', async () => {
      const arabic = { ...o(), text: 'مرحبا بالعالم' };
      const report = await verify(out, host().bytes, [arabic, { ...o(), id: 'blank', text: '  ' }]);
      expect(report.results).toHaveLength(1);
      expect(report.results[0]).toMatchObject({ status: 'not-checked', ok: false, problems: [] });
      expect(report.results[0].notes[0]).toMatch(/Right-to-left/);
      expect(report).toMatchObject({ ok: true, checked: 0, notChecked: 1 });
    });
  });
});

describe('verifyTextExport on a Type0 font whose pdf.js name is not its /BaseFont', () => {
  // pdf.js reports a Type0 font under its descendant's name, so "ArialMT-Identity-H" comes back as "ArialMT".
  async function type0Pdf(suffix: string) {
    const doc = await PDFDocument.create();
    doc.registerFontkit(fontkit);
    const page = doc.addPage([595, 842]);
    const font = await doc.embedFont(
      new Uint8Array(readFileSync('node_modules/pdfjs-dist/standard_fonts/LiberationSans-Regular.ttf')),
      { subset: true, customName: 'ABCDEF+ArialMT' },
    );
    page.drawText('Hello World', { font, size: 12, x: 72, y: 700 });
    const reopened = await PDFDocument.load(await doc.save());
    for (const [, object] of reopened.context.enumerateIndirectObjects())
      if (object instanceof PDFDict && object.get(PDFName.of('Subtype'))?.toString() === '/Type0') {
        const baseFont = object.get(PDFName.of('BaseFont'))!.toString().slice(1);
        object.set(PDFName.of('BaseFont'), PDFName.of(baseFont + suffix));
      }
    return reopened.save();
  }

  it.each(['', '-Identity-H'])(
    'passes an exact save of the original font (BaseFont suffix %j)',
    async (suffix) => {
      const bytes = await type0Pdf(suffix);
      const { runs, width } = await detect(bytes, 0, true);
      const { cover, text } = lift(runs[0], runs, width, 0);
      expect(text.fontStatus).toBe('exact');
      expect(text.pdfFont?.pdfjsName).toMatch(/ArialMT$/); // what pdf.js calls it, whatever the /BaseFont says
      expect(text.sourceFont).toBe(`ABCDEF+ArialMT${suffix}`);
      const out = await applyEdits(bytes, [cover, text]);
      const report = await verify(out, bytes, [text]);
      expect(report.problems).toEqual([]);
      expect(report.results[0]).toMatchObject({ status: 'ok', ok: true });
      expect(report.results[0].notes).toEqual([]);
    },
  );
});
