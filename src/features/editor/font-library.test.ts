import { readdirSync, readFileSync } from 'node:fs';
import { createCanvas } from '@napi-rs/canvas';
import { describe, expect, it } from 'vitest';
import fontkit from '@pdf-lib/fontkit';
import { PDFDocument, StandardFontEmbedder, StandardFonts } from 'pdf-lib';
import { applyEdits } from '@/lib/pdf/edit';
import type { TextObject } from '@/lib/pdf/editor-model';
import {
  closestWeight,
  FONT_ALIASES,
  FONT_LIBRARY,
  FONT_REGISTRY,
  libraryFontUrl,
  type LibraryFamily,
} from './font-library';

interface ManifestFamily {
  id: string;
  license: string;
  method: string;
  licenseFiles: string[];
  reservedFontNames: string[];
  coverage: string[];
  faces: {
    file: string;
    weight: number;
    style: 'normal' | 'italic';
    bytes: number;
    postscriptName: string;
  }[];
}
const LIBRARY = 'public/fonts/library';
const manifest = JSON.parse(readFileSync(`${LIBRARY}/manifest.json`, 'utf8')) as ManifestFamily[];
const idOf = (f: LibraryFamily) => f.name.toLowerCase().replaceAll(' ', '-');
const compact = (name: string) => name.replaceAll(' ', '').toLowerCase();
const faces = (f: LibraryFamily) => [
  ...f.weights.map((weight) => ({ weight, italic: false })),
  ...f.italicWeights.map((weight) => ({ weight, italic: true })),
];
const fileOf = (f: LibraryFamily, weight: number, italic: boolean) =>
  `${LIBRARY}/${libraryFontUrl(f, weight, italic).split('/fonts/library/')[1]}`;
const parse = (path: string) => {
  const font = fontkit.create(new Uint8Array(readFileSync(path)));
  if (!('layout' in font)) throw new Error('collection');
  return font;
};

describe('closestWeight (CSS font matching)', () => {
  it.each([
    [[400, 700], 600, 700],
    [[400, 700], 500, 400],
    [[400, 700], 300, 400],
    [[400, 700], 800, 700],
    [[400, 700], 550, 700],
    [[300, 400, 500, 600, 700], 450, 500],
    [[300, 500, 700], 400, 500],
    [[300, 600, 700], 400, 300],
    [[300, 400, 600, 700], 500, 400],
    [[300, 400, 600, 700], 800, 700],
    [[400, 500, 600, 700], 300, 400],
    [[400, 500, 600, 700], 200, 400],
    [[400], 700, 400],
    [[300, 400, 500, 600, 700, 800], 650, 700],
    [[300, 400, 500, 600, 700, 800], 350, 300],
  ])('%j, %i → %i', (available, desired, expected) => {
    expect(closestWeight(available, desired)).toBe(expected);
  });
  it('rejects an empty family', () => {
    expect(() => closestWeight([], 400)).toThrow();
  });
});

describe('font registry', () => {
  it('keeps the legacy exports and every family of the previous library', () => {
    for (const name of [
      'Arimo',
      'Tinos',
      'Cousine',
      'Carlito',
      'Caladea',
      'Lato',
      'Open Sans',
      'Noto Sans',
      'Noto Serif',
      'Nunito',
      'Merriweather',
      'Libre Baskerville',
      'Montserrat',
      'Source Code Pro',
      'Roboto Mono',
      'Caveat',
      'Dancing Script',
      'Pacifico',
    ])
      expect(FONT_LIBRARY).toContain(name);
    expect(FONT_ALIASES).toMatchObject({
      Arimo: 'Arial-compatible',
      Tinos: 'Times New Roman-compatible',
      Cousine: 'Courier New-compatible',
      Carlito: 'Calibri-compatible',
      Caladea: 'Cambria-compatible',
      Gelasio: 'Georgia-compatible',
    });
    expect(new Set(FONT_LIBRARY).size).toBe(FONT_LIBRARY.length);
  });

  it('lists a longer family before any family whose name is its prefix', () => {
    FONT_LIBRARY.forEach((name, i) =>
      FONT_LIBRARY.slice(i + 1).forEach((later) =>
        expect(compact(later).startsWith(compact(name))).toBe(false),
      ),
    );
  });

  it('maps the metric-compatible and the fallback-only proprietary families', () => {
    const owner = (name: string, key: 'compatibleWith' | 'similarTo') =>
      FONT_REGISTRY.filter((f) => f[key].includes(name)).map((f) => f.name);
    expect(owner('Arial', 'compatibleWith')).toEqual(['Arimo']);
    expect(owner('Helvetica', 'compatibleWith')).toEqual(['Arimo']);
    expect(owner('Times New Roman', 'compatibleWith')).toEqual(['Tinos']);
    expect(owner('Courier New', 'compatibleWith')).toEqual(['Cousine']);
    expect(owner('Calibri', 'compatibleWith')).toEqual(['Carlito']);
    expect(owner('Cambria', 'compatibleWith')).toEqual(['Caladea']);
    expect(owner('Georgia', 'compatibleWith')).toEqual(['Gelasio']);
    // No OFL metric clone exists: these can only ever be a disclosed fallback.
    for (const name of ['Verdana', 'Tahoma', 'Trebuchet MS'])
      expect(owner(name, 'compatibleWith')).toEqual([]);
    expect(owner('Verdana', 'similarTo')).toEqual(['Noto Sans']);
    expect(owner('Trebuchet MS', 'similarTo')).toEqual(['Source Sans 3']);
    expect(owner('Tahoma', 'similarTo')).toEqual(['Noto Sans Arabic', 'Noto Sans']);
  });

  it('matches the build manifest and the files on disk exactly', () => {
    expect(manifest.map((m) => m.id).sort()).toEqual(FONT_REGISTRY.map(idOf).sort());
    for (const f of FONT_REGISTRY) {
      const m = manifest.find((entry) => entry.id === idOf(f))!;
      expect(m.license, f.name).toBe(f.license);
      expect(m.coverage, f.name).toEqual(f.scripts);
      const expected = faces(f).map(({ weight, italic }) => fileOf(f, weight, italic).split('/').at(-1));
      expect(m.faces.map((face) => face.file).sort(), f.name).toEqual(expected.sort());
      for (const face of m.faces)
        expect(readFileSync(`${LIBRARY}/${m.id}/${face.file}`).length, face.file).toBe(face.bytes);
      const onDisk = readdirSync(`${LIBRARY}/${m.id}`);
      expect(onDisk.sort(), f.name).toEqual([...m.licenseFiles, ...m.faces.map((face) => face.file)].sort());
      for (const licence of m.licenseFiles)
        expect(readFileSync(`${LIBRARY}/${m.id}/${licence}`, 'utf8'), f.name).toMatch(
          /SIL Open Font License,\s+Version 1\.1/,
        );
      // A Reserved Font Name family is never shipped modified (instanced/subset) under that name.
      if (m.reservedFontNames.length)
        expect(['upstream', 'wrap', 'fontsource-5.3.0-latin']).toContain(m.method);
    }
    // Server budget for the whole library (docs/FONTS.md); the editor itself fetches single faces on demand.
    expect(manifest.flatMap((m) => m.faces).reduce((sum, face) => sum + face.bytes, 0)).toBeLessThan(
      12_000_000,
    );
  }, 30_000); // reads every font file in the library (12 MB): over 5 s under a parallel run

  it('has real glyph coverage for the scripts it claims', () => {
    for (const f of FONT_REGISTRY)
      for (const { weight, italic } of faces(f)) {
        const font = parse(fileOf(f, weight, italic));
        const has = (cp: number) => font.hasGlyphForCodePoint(cp);
        const label = `${f.name} ${weight}${italic ? 'i' : ''}`;
        expect(has(0x41) && has(0x7a) && has(0x30), label).toBe(true);
        expect(has(0x0141), `${label} Ł`).toBe(f.scripts.includes('latin-ext'));
        expect(has(0x0627), `${label} ا`).toBe(f.scripts.includes('arabic'));
        expect((font['OS/2'] as unknown as { usWeightClass: number }).usWeightClass, label).toBe(weight);
        expect(font.italicAngle !== 0 || /italic|oblique/i.test(font.postscriptName ?? ''), label).toBe(
          italic,
        );
      }
  });

  it('gives Arimo, Tinos and Cousine the advance widths of Arial/Helvetica, Times and Courier', () => {
    const pairs: [string, StandardFonts, number, boolean][] = [
      ['Arimo', StandardFonts.Helvetica, 400, false],
      ['Arimo', StandardFonts.HelveticaBold, 700, false],
      ['Arimo', StandardFonts.HelveticaOblique, 400, true],
      ['Arimo', StandardFonts.HelveticaBoldOblique, 700, true],
      ['Tinos', StandardFonts.TimesRoman, 400, false],
      ['Tinos', StandardFonts.TimesRomanBold, 700, false],
      ['Tinos', StandardFonts.TimesRomanItalic, 400, true],
      ['Tinos', StandardFonts.TimesRomanBoldItalic, 700, true],
      ['Cousine', StandardFonts.Courier, 400, false],
      ['Cousine', StandardFonts.CourierBold, 700, false],
    ];
    const ascii = [...Array(95)].map((_, i) => String.fromCharCode(32 + i));
    for (const [name, standard, weight, italic] of pairs) {
      const afm = StandardFontEmbedder.for(
        standard as unknown as Parameters<typeof StandardFontEmbedder.for>[0],
      );
      const font = parse(
        fileOf(
          FONT_REGISTRY.find((f) => f.name === name)!,
          weight,
          italic,
        ),
      );
      for (const ch of ascii) {
        const ours = (font.glyphForCodePoint(ch.charCodeAt(0)).advanceWidth * 1000) / font.unitsPerEm;
        expect(
          Math.abs(ours - afm.widthOfTextAtSize(ch, 1000)),
          `${name} ${weight} ${italic} "${ch}"`,
        ).toBeLessThan(1);
      }
    }
  });
});

/** Text, font name, size and rendered ink of each page, read back with pdf.js. */
async function reopen(bytes: Uint8Array) {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await pdfjs.getDocument({ data: bytes.slice() }).promise;
  const pages = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    await page.getOperatorList();
    const items = content.items.filter(
      (it): it is typeof it & { str: string; transform: number[]; fontName: string } =>
        'str' in it && !!it.str,
    );
    const canvas = createCanvas(595, 842);
    await page.render({
      canvas: canvas as unknown as HTMLCanvasElement,
      viewport: page.getViewport({ scale: 1 }),
    }).promise;
    const pixels = canvas.getContext('2d').getImageData(0, 0, 595, 842).data;
    let ink = 0;
    for (let p = 0; p < pixels.length; p += 4)
      ink += (pixels[p + 3] / 255) * (765 - pixels[p] - pixels[p + 1] - pixels[p + 2]);
    pages.push({
      ink,
      text: items.map((it) => it.str).join(''),
      fonts: [...new Set(items.map((it) => page.commonObjs.get(it.fontName).name as string))],
      size: Math.hypot(items[0].transform[0], items[0].transform[1]),
    });
  }
  await doc.loadingTask.destroy();
  return pages;
}

const ARABIC_SAMPLE = 'مرحبا بالعالم';
const sampleFor = (f: LibraryFamily) =>
  f.scripts.includes('arabic')
    ? ARABIC_SAMPLE
    : f.scripts.includes('latin-ext')
      ? 'Faktura Łódź 123'
      : 'Invoice Reference 123';

/** One page per face of `f`, written by the editor's export (applyEdits) and read back with pdf.js. */
async function exportFamily(f: LibraryFamily, sample: string) {
  const doc = await PDFDocument.create();
  const objects: TextObject[] = faces(f).map(({ weight, italic }, page) => {
    doc.addPage([595, 842]);
    return {
      id: `${weight}-${italic}`,
      page,
      type: 'text',
      text: sample,
      x: 50,
      y: 50,
      w: 480,
      h: 40,
      font: 'Helvetica',
      size: 20,
      bold: weight >= 600,
      italic,
      underline: false,
      color: '#123456',
      align: 'left',
      embeddedFont: {
        id: `${idOf(f)}-${weight}-${italic}`,
        name: f.name,
        bytes: new Uint8Array(readFileSync(fileOf(f, weight, italic))),
        bold: weight >= 600,
        italic,
        subset: true,
        library: true,
      },
    };
  });
  const pages = await reopen(await applyEdits(await doc.save(), objects));
  expect(pages).toHaveLength(objects.length);
  return pages;
}

describe('every library face embeds, exports and reopens', () => {
  it.each(FONT_REGISTRY.map((f) => [f.name, f] as const))(
    '%s',
    async (_, f) => {
      const m = manifest.find((entry) => entry.id === idOf(f))!;
      const sample = sampleFor(f);
      const pages = await exportFamily(f, sample);
      faces(f).forEach(({ weight, italic }, i) => {
        const face = m.faces.find((x) => x.weight === weight && (x.style === 'italic') === italic)!;
        const label = `${f.name} ${weight}${italic ? 'i' : ''}`;
        // Arabic: the fonts draw beh's dot as a separate glyph (no code point), which pdf-lib leaves out of
        // ToUnicode, so pdf.js reads it as a control character. Tracked by the 'fails' test below.
        expect(pages[i].text.replace(/[\u0000-\u001f]/g, '').normalize('NFKC'), label).toBe(sample);
        expect(pages[i].fonts, label).toHaveLength(1);
        // pdf-lib names the subset <PostScript name>-<digits>: the real weight/style face, not a synthesised one.
        expect(pages[i].fonts[0], label).toMatch(new RegExp(`^${face.postscriptName}-\\d+$`));
        expect(pages[i].fonts[0].toLowerCase(), label).toContain(compact(f.name));
        expect(pages[i].size, label).toBeCloseTo(20, 3);
        expect(pages[i].ink, `${label} renders`).toBeGreaterThan(0);
      });
      // Real weights: each heavier face of a style draws more ink than the lighter one before it.
      for (const italic of [false, true]) {
        const ink = faces(f).flatMap((face, i) => (face.italic === italic ? [pages[i].ink] : []));
        ink
          .slice(1)
          .forEach((value, i) =>
            expect(value, `${f.name} italic=${italic} #${i + 1}`).toBeGreaterThan(ink[i]),
          );
      }
    },
    60000,
  );

  it('Arabic export has a ToUnicode entry for every glyph (ccmp off: precomposed dots, S23)', async () => {
    const [page] = await exportFamily(
      FONT_REGISTRY.find((f) => f.name === 'Noto Sans Arabic')!,
      ARABIC_SAMPLE,
    );
    expect(page.text).toBe(ARABIC_SAMPLE);
  });
});
