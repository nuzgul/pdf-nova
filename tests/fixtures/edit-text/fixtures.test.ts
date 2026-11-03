import { readFileSync } from 'node:fs';
import fontkit from '@pdf-lib/fontkit';
import { PDFArray, PDFDict, PDFDocument, PDFName, PDFRawStream, PDFStream } from 'pdf-lib';
import { beforeAll, describe, expect, it } from 'vitest';
import {
  changedPixels,
  inspectPdf,
  renderPage,
  snapshotPage,
  type InspectedItem,
} from '../../support/pdf-inspect';
import { SPECS, loadFixtures, woffToSfnt, type ExpectedRun, type LoadedFixture } from './make-fixtures';

let fixtures: LoadedFixture[];
beforeAll(async () => {
  fixtures = await loadFixtures();
}, 120_000);

const norm = (s: string) => s.replace(/\s+/g, ' ').trim();

/** The pdf.js items that make up one expected show: pdf.js splits a line at wide Tw gaps, so join neighbours. */
function itemsFor(items: InspectedItem[], run: ExpectedRun) {
  const want = norm(run.str);
  const start = items.findIndex(
    (i) =>
      Math.abs(i.origin[0] - run.origin[0]) < 0.05 &&
      Math.abs(i.origin[1] - run.origin[1]) < 0.05 &&
      want.startsWith(norm(i.str)),
  );
  if (start < 0) return [];
  const parts = [items[start]];
  let text = norm(items[start].str);
  for (let j = start + 1; j < items.length && text !== want; j++) {
    const next = `${text} ${norm(items[j].str)}`;
    if (items[j].loadedName !== parts[0].loadedName || !want.startsWith(next)) break;
    parts.push(items[j]);
    text = next;
  }
  return text === want ? parts : [];
}

/** Every font dictionary in the file (page, form XObject and annotation resources alike). */
function fontDicts(doc: PDFDocument) {
  return doc.context
    .enumerateIndirectObjects()
    .map(([, obj]) => obj)
    .filter(
      (obj): obj is PDFDict => obj instanceof PDFDict && obj.get(PDFName.of('Type')) === PDFName.of('Font'),
    )
    .filter((dict) => dict.get(PDFName.of('BaseFont')));
}
const name = (dict: PDFDict, key: string) => dict.lookupMaybe(PDFName.of(key), PDFName)?.decodeText();

describe('edit-text fixtures', () => {
  it('cover the owner test types 1-10 and the plan extras', () => {
    const covers = SPECS.map((s) => s.covers).join('\n');
    for (let n = 1; n <= 10; n++) expect(covers).toMatch(new RegExp(`^${n} `, 'm'));
    expect(SPECS.length).toBeGreaterThanOrEqual(13);
    for (const f of fixtures) expect(f.bytes.length).toBeLessThan(60_000);
  });

  for (const spec of SPECS) {
    describe(spec.name, () => {
      // invoice-local's "Tel" and ": +216…" are one pdf.js item on purpose (exact-export.test.ts covers it).
      it.skipIf(spec.name === 'invoice-local')(
        'opens in pdf.js and every run reports its expected style',
        async () => {
          const fixture = fixtures.find((f) => f.name === spec.name)!;
          expect(fixture.runs.length).toBeGreaterThan(0);
          for (const [index, page] of fixture.pages.entries()) {
            const items = await inspectPdf(fixture.bytes, index + 1);
            const runs = fixture.runs.filter((r) => r.page === index + 1);
            const claimed = new Set<InspectedItem>();
            for (const run of runs) {
              const parts = itemsFor(items, run);
              expect(parts, `"${run.str}" on page ${run.page}`).not.toHaveLength(0);
              for (const item of parts) {
                claimed.add(item);
                expect(item.rawFontName).toBe(run.baseFont);
                expect(item.fontName).toBe(run.fontName);
                expect(item.size).toBeCloseTo(run.size, 2);
                expect(item.angle).toBeCloseTo(run.angle, 1);
                expect(item.fillHex).toBe(run.fillHex);
                // An opaque name ("F7") tells pdf.js nothing about the weight (the editor reads it from OS/2).
                if (!/^F\d+$/.test(item.fontName)) expect(item.bold).toBe(run.weight >= 600);
                expect(item.italic).toBe(run.italic);
                expect(item.charSpacing).toBeCloseTo(run.charSpacing, 3);
                expect(item.wordSpacing).toBeCloseTo(run.wordSpacing, 3);
                expect(item.hScale).toBe(run.hScale);
                expect(item.renderMode).toBe(run.renderMode);
              }
            }
            // Nothing on the page that the table does not describe.
            expect(items.filter((i) => !claimed.has(i)).map((i) => i.str)).toEqual([]);
            expect(page.rotate % 360).toBe(
              (await PDFDocument.load(fixture.bytes)).getPage(index).getRotation().angle % 360,
            );
          }
        },
      );

      it('is built from the font programs it claims', async () => {
        const fixture = fixtures.find((f) => f.name === spec.name)!;
        const fonts = fontDicts(await PDFDocument.load(fixture.bytes));
        for (const run of fixture.runs) {
          const dict = fonts.find((d) => name(d, 'BaseFont') === run.baseFont);
          expect(dict, run.baseFont).toBeDefined();
          const subtype = name(dict!, 'Subtype');
          const descendant = dict!.lookupMaybe(PDFName.of('DescendantFonts'), PDFArray)?.lookup(0, PDFDict);
          const descriptor = (descendant ?? dict!).lookupMaybe(PDFName.of('FontDescriptor'), PDFDict);
          if (run.fontType === 'Type1 (standard 14)') {
            expect(subtype).toBe('Type1');
            expect(descriptor).toBeUndefined();
            continue;
          }
          expect(descriptor && name(descriptor, 'FontName')).toBe(run.baseFont);
          expect(dict!.lookup(PDFName.of('ToUnicode'))).toBeInstanceOf(PDFStream);
          if (run.fontType === 'Type0/Identity-H') {
            expect([subtype, name(dict!, 'Encoding'), name(descendant!, 'Subtype')]).toEqual([
              'Type0',
              'Identity-H',
              'CIDFontType2',
            ]);
            expect(descriptor!.lookup(PDFName.of('FontFile2'))).toBeInstanceOf(PDFStream);
          } else {
            expect(name(dict!, 'Encoding')).toBe('WinAnsiEncoding');
            expect(dict!.lookup(PDFName.of('Widths'), PDFArray).size()).toBe(224);
            if (run.fontType === 'TrueType/WinAnsiEncoding') {
              expect(subtype).toBe('TrueType');
              expect(descriptor!.lookup(PDFName.of('FontFile2'))).toBeInstanceOf(PDFStream);
            } else {
              expect(subtype).toBe('Type1');
              const file = descriptor!.lookup(PDFName.of('FontFile3'));
              expect(file).toBeInstanceOf(PDFRawStream);
              expect(name((file as PDFRawStream).dict, 'Subtype')).toBe('Type1C');
            }
          }
        }
      });
    });
  }

  it('renders the visible runs (upright pages) with ink where the text is', async () => {
    for (const fixture of fixtures) {
      for (const [index, page] of fixture.pages.entries()) {
        if (page.rotate) continue;
        const pixels = await renderPage(fixture.bytes, index + 1);
        const white = { ...pixels, data: new Uint8ClampedArray(pixels.data.length).fill(255) };
        for (const run of fixture.runs.filter(
          (r) => r.page === index + 1 && r.angle === 0 && r.renderMode !== 3,
        )) {
          const box: [number, number, number, number] = [
            run.origin[0],
            page.height - run.origin[1] - run.size * 0.7,
            Math.min(40, run.size * 3),
            run.size * 0.7,
          ];
          expect(changedPixels(white, pixels, 60, box), `${fixture.name}: ${run.str}`).toBeGreaterThan(5);
        }
      }
    }
  }, 120_000);

  it('keeps the annotation, the OCR image and the form XObject text', async () => {
    const fixture = fixtures.find((f) => f.name === 'structures')!;
    const { annotations, ops, OPS } = await snapshotPage(fixture.bytes);
    const freeText = annotations.find((a) => a.subtype === 'FreeText');
    expect(freeText?.contentsObj?.str).toBe(fixture.annotations[0].contents);
    expect(freeText?.rect).toEqual(fixture.annotations[0].rect);
    expect(ops.fnArray).toContain(OPS.paintImageXObject);
    expect(ops.fnArray).toContain(OPS.paintFormXObjectBegin);
    expect(fixture.runs.find((r) => r.renderMode === 3)?.str).toBe('Invisible OCR layer');
    expect(fixture.runs.find((r) => r.inForm)?.str).toBe('Text inside a form XObject');
  });

  it('writes the expected style table next to each cached PDF', () => {
    for (const spec of SPECS) {
      const json = JSON.parse(
        readFileSync(`tests/fixtures/edit-text/out/${spec.name}.expected.json`, 'utf8'),
      );
      expect(json.runs).toEqual(fixtures.find((f) => f.name === spec.name)!.runs);
    }
  });
});

describe('woffToSfnt', () => {
  const woff = new Uint8Array(readFileSync('tests/fixtures/fonts/arimo/arimo-latin-400-normal.woff'));

  it('unwraps WOFF 1.0 losslessly', () => {
    const sfnt = woffToSfnt(woff);
    expect(new DataView(sfnt.buffer).getUint32(0)).toBe(0x00010000);
    const [a, b] = [fontkit.create(woff as Buffer), fontkit.create(sfnt as Buffer)];
    expect(b.numGlyphs).toBe(a.numGlyphs);
    expect(b.postscriptName).toBe(a.postscriptName);
    expect(b.layout('Edit text').advanceWidth).toBe(a.layout('Edit text').advanceWidth);
  });

  it('passes sfnt through and rejects malformed WOFF', () => {
    const ttf = readFileSync('tests/fixtures/fonts/noto-naskh-arabic/NotoNaskhArabic-Regular.subset.ttf');
    expect(woffToSfnt(new Uint8Array(ttf))).toHaveLength(ttf.length);
    expect(() => woffToSfnt(woff.slice(0, 60))).toThrow(/Malformed/);
    const lying = woff.slice();
    new DataView(lying.buffer).setUint32(44 + 12, 1 << 30); // table claims 1 GB decompressed
    expect(() => woffToSfnt(lying)).toThrow(/Malformed/);
  });
});
