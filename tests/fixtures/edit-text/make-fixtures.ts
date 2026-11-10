/**
 * Edit Text fixtures: real-world style PDFs built in code, each with the style table a reader should detect.
 *
 * - `loadFixtures()` builds every fixture (cached in ./out, which is gitignored) for tests.
 * - `node tests/fixtures/edit-text/make-fixtures.ts` writes out/<name>.pdf and out/<name>.expected.json.
 *
 * Fonts come from tests/fixtures/fonts (OFL, licences alongside). The BaseFont names deliberately carry
 * proprietary-style subset names ("ABCDEE+Arial-BoldMT") over metric-compatible OFL glyphs (Arimo), so name
 * normalisation and font resolution are tested the way real Word/InDesign exports look.
 * Content streams are written operator by operator so Tc, Tw, Tz, Tr, CMYK/gray fills, scaled Tm and CTM,
 * rotation, form XObjects and invisible OCR text are all exercised.
 */
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { inflateSync } from 'node:zlib';
import fontkit from '@pdf-lib/fontkit';
import {
  PDFDocument,
  PDFHexString,
  PDFName,
  PDFString,
  StandardFonts,
  beginText,
  concatTransformationMatrix,
  degrees,
  drawObject,
  endText,
  nextLine,
  popGraphicsState,
  pushGraphicsState,
  setCharacterSpacing,
  setCharacterSqueeze,
  setFillingCmykColor,
  setFillingGrayscaleColor,
  setFillingRgbColor,
  setFontAndSize,
  setLineHeight,
  setTextMatrix,
  setTextRenderingMode,
  setWordSpacing,
  showText,
  type PDFFont,
  type PDFOperator,
  type PDFRef,
} from 'pdf-lib';

const DIR = path.resolve('tests/fixtures/edit-text');
const FONT_DIR = path.resolve('tests/fixtures/fonts');
const OUT = path.join(DIR, 'out');

type Color =
  | { space: 'rgb'; values: [number, number, number] }
  | { space: 'cmyk'; values: [number, number, number, number] }
  | { space: 'gray'; values: [number] };

interface FontDef {
  /**
   * standard = non-embedded standard 14; truetype / type1c = simple WinAnsi font with FontFile2 / FontFile3 Type1C
   * (how Word / InDesign export); type0 = Identity-H CIDFontType2 subset written by pdf-lib.
   */
  kind: 'standard' | 'truetype' | 'type1c' | 'type0';
  baseFont: string;
  file?: string;
  /** What a careful reader should call this font. Weight/italic come from the NAME (Calibri-Light = 300). */
  family: string;
  weight: number;
  italic: boolean;
  /** OpenType features for fontkit layout (pdf-lib encodeText and our measuring). */
  features?: Record<string, boolean>;
  /** Descriptor Serif flag set on a sans font, as some generators write it. */
  serifFlag?: boolean;
  /** A real subset: ToUnicode lists only these characters (truetype only). */
  onlyChars?: string;
}

export const FONTS = {
  helvetica: {
    kind: 'standard',
    baseFont: StandardFonts.Helvetica,
    family: 'Helvetica',
    weight: 400,
    italic: false,
  },
  helveticaBold: {
    kind: 'standard',
    baseFont: StandardFonts.HelveticaBold,
    family: 'Helvetica',
    weight: 700,
    italic: false,
  },
  courier: {
    kind: 'standard',
    baseFont: StandardFonts.Courier,
    family: 'Courier',
    weight: 400,
    italic: false,
  },
  helveticaOblique: {
    kind: 'standard',
    baseFont: StandardFonts.HelveticaOblique,
    family: 'Helvetica',
    weight: 400,
    italic: true,
  },
  times: {
    kind: 'standard',
    baseFont: StandardFonts.TimesRoman,
    family: 'Times',
    weight: 400,
    italic: false,
  },
  timesBold: {
    kind: 'standard',
    baseFont: StandardFonts.TimesRomanBold,
    family: 'Times',
    weight: 700,
    italic: false,
  },
  timesItalic: {
    kind: 'standard',
    baseFont: StandardFonts.TimesRomanItalic,
    family: 'Times',
    weight: 400,
    italic: true,
  },
  arialTT: {
    kind: 'truetype',
    baseFont: 'ABCDEF+ArialMT',
    file: 'arimo/arimo-latin-400-normal.woff',
    family: 'Arial',
    weight: 400,
    italic: false,
  },
  arialBold0: {
    kind: 'type0',
    baseFont: 'ABCDEE+Arial-BoldMT',
    file: 'arimo/arimo-latin-700-normal.woff',
    family: 'Arial',
    weight: 700,
    italic: false,
  },
  arialBoldTT: {
    kind: 'truetype',
    baseFont: 'ABCDEF+Arial-BoldMT',
    file: 'arimo/arimo-latin-700-normal.woff',
    family: 'Arial',
    weight: 700,
    italic: false,
  },
  arialItalicTT: {
    kind: 'truetype',
    baseFont: 'CDEFGH+Arial-ItalicMT',
    file: 'arimo/arimo-latin-400-italic.woff',
    family: 'Arial',
    weight: 400,
    italic: true,
  },
  arialBoldItalic0: {
    kind: 'type0',
    baseFont: 'DEFGHI+Arial-BoldItalicMT',
    file: 'arimo/arimo-latin-700-italic.woff',
    family: 'Arial',
    weight: 700,
    italic: true,
  },
  timesTT: {
    kind: 'truetype',
    baseFont: 'EFGHIJ+TimesNewRomanPSMT',
    file: 'tinos/tinos-latin-400-normal.woff',
    family: 'Times New Roman',
    weight: 400,
    italic: false,
  },
  calibriTT: {
    kind: 'truetype',
    baseFont: 'FGHIJK+Calibri',
    file: 'carlito/carlito-latin-400-normal.woff',
    family: 'Calibri',
    weight: 400,
    italic: false,
  },
  calibriLight0: {
    kind: 'type0',
    baseFont: 'BCDFEE+Calibri-Light',
    file: 'carlito/carlito-latin-400-normal.woff',
    family: 'Calibri Light',
    weight: 300,
    italic: false,
  },
  calibriBold0: {
    kind: 'type0',
    baseFont: 'GHIJKL+Calibri-Bold',
    file: 'carlito/carlito-latin-700-normal.woff',
    family: 'Calibri',
    weight: 700,
    italic: false,
  },
  montserratBold0: {
    kind: 'type0',
    baseFont: 'HIJKLM+Montserrat-Bold',
    file: 'montserrat/montserrat-latin-700-normal.woff',
    family: 'Montserrat',
    weight: 700,
    italic: false,
  },
  /** CFF outlines (FontFile3 /Type1C), as InDesign exports. Glyphs are Arimo; the name mimics an Adobe font. */
  myriadType1C: {
    kind: 'type1c',
    baseFont: 'IJKLMN+MyriadPro-Regular',
    file: 'arimo/arimo-cff-400-normal.otf',
    family: 'Myriad Pro',
    weight: 400,
    italic: false,
  },
  arabic0: {
    kind: 'type0',
    baseFont: 'JKLMNO+NotoNaskhArabic-Regular',
    file: 'noto-naskh-arabic/NotoNaskhArabic-Regular.subset.ttf',
    family: 'Noto Naskh Arabic',
    weight: 400,
    italic: false,
    // ccmp splits beh/teh into dotless base + a dot mark with no Unicode. pdf-lib drops the GPOS mark offset and
    // writes an empty ToUnicode entry for the mark (pdf.js then extracts U+0005), so use precomposed glyphs.
    features: { ccmp: false },
  },
  /** The owner's "Facture" heading: a bold sans subset of the title's letters, wrongly flagged Serif. */
  helveticaBoldFacture: {
    kind: 'truetype',
    baseFont: 'KLMNOP+Helvetica-Bold',
    file: 'arimo/arimo-latin-700-normal.woff',
    family: 'Helvetica',
    weight: 700,
    italic: false,
    serifFlag: true,
    onlyChars: 'Facture',
  },
  gilroyBoldFacture: {
    kind: 'truetype',
    baseFont: 'LMNOPQ+Gilroy-Bold',
    file: 'arimo/arimo-latin-700-normal.woff',
    family: 'Gilroy',
    weight: 700,
    italic: false,
    serifFlag: true,
    onlyChars: 'Facture',
  },
  opaqueBoldFacture: {
    kind: 'truetype',
    baseFont: 'MNOPQR+F7',
    file: 'arimo/arimo-latin-700-normal.woff',
    family: '',
    weight: 700,
    italic: false,
    serifFlag: true,
    onlyChars: 'Facture',
  },
  /** The owner's invoice: a heading's first letter in one subset of Arial Bold, the rest in another. */
  arialBoldOnlyM: {
    kind: 'truetype',
    baseFont: 'NOPQRS+Arial-BoldMT',
    file: 'arimo/arimo-latin-700-normal.woff',
    family: 'Arial',
    weight: 700,
    italic: false,
    onlyChars: 'M',
  },
  arialBoldNoM: {
    kind: 'truetype',
    baseFont: 'OPQRST+Arial-BoldMT',
    file: 'arimo/arimo-latin-700-normal.woff',
    family: 'Arial',
    weight: 700,
    italic: false,
    onlyChars: 'aintenance SiteWb',
  },
} satisfies Record<string, FontDef>;
export type FontId = keyof typeof FONTS;

/* ------------------------------------------------------------------------------------------------ fonts */

const fontBytes = new Map<string, Uint8Array>();
function readFont(file: string) {
  let bytes = fontBytes.get(file);
  if (!bytes) fontBytes.set(file, (bytes = new Uint8Array(readFileSync(path.join(FONT_DIR, file)))));
  return bytes;
}

/** WOFF 1.0 -> sfnt, lossless (tables are only inflated). Throws on anything that is not a sane WOFF. */
export function woffToSfnt(woff: Uint8Array): Uint8Array {
  const v = new DataView(woff.buffer, woff.byteOffset, woff.byteLength);
  if (woff.length < 44 || v.getUint32(0) !== 0x774f4646) return woff; // already sfnt (TTF/OTF)
  const flavor = v.getUint32(4);
  const n = v.getUint16(12);
  if (n === 0 || n > 64 || 44 + n * 20 > woff.length) throw new Error('Malformed WOFF table directory');
  const tables = Array.from({ length: n }, (_, i) => {
    const o = 44 + i * 20;
    const [tag, off, comp, orig, sum] = [0, 4, 8, 12, 16].map((d) => v.getUint32(o + d));
    if (off + comp > woff.length || orig > 16 << 20) throw new Error('Malformed WOFF table');
    const raw = woff.subarray(off, off + comp);
    const data = comp < orig ? new Uint8Array(inflateSync(raw, { maxOutputLength: orig })) : raw;
    if (data.length !== orig) throw new Error('Malformed WOFF table length');
    return { tag, sum, data };
  });
  const size = tables.reduce((s, t) => s + ((t.data.length + 3) & ~3), 12 + 16 * n);
  const out = new Uint8Array(size);
  const w = new DataView(out.buffer);
  const pow = 2 ** Math.floor(Math.log2(n));
  w.setUint32(0, flavor);
  w.setUint16(4, n);
  w.setUint16(6, pow * 16);
  w.setUint16(8, Math.log2(pow));
  w.setUint16(10, n * 16 - pow * 16);
  let at = 12 + 16 * n;
  tables.forEach((t, i) => {
    const d = 12 + 16 * i;
    w.setUint32(d, t.tag);
    w.setUint32(d + 4, t.sum);
    w.setUint32(d + 8, at);
    w.setUint32(d + 12, t.data.length);
    out.set(t.data, at);
    at += (t.data.length + 3) & ~3;
  });
  return out;
}

/** WinAnsi code -> Unicode code point (codes 32..255 that WinAnsiEncoding defines). */
const WIN_ANSI = (() => {
  const map = new Map<number, number>();
  const decoder = new TextDecoder('windows-1252');
  for (let code = 32; code < 256; code++) {
    if (code === 127) continue;
    const cp = decoder.decode(Uint8Array.of(code)).codePointAt(0)!;
    if (cp >= 0x80 && cp < 0xa0) continue; // codes WinAnsi leaves undefined
    map.set(code, cp);
  }
  return map;
})();
const WIN_ANSI_CODE = new Map([...WIN_ANSI].map(([code, cp]) => [cp, code]));

interface SimpleMetrics {
  widths: number[]; // FirstChar 32 .. LastChar 255, 1/1000 em
}
const ttMetrics = new Map<string, SimpleMetrics>();
function simpleMetrics(file: string) {
  let m = ttMetrics.get(file);
  if (!m) {
    const font = fontkit.create(readFont(file) as Buffer);
    const widths = Array.from({ length: 224 }, (_, i) => {
      const cp = WIN_ANSI.get(i + 32);
      if (cp === undefined) return 0;
      const { id } = font.glyphForCodePoint(cp);
      // hmtx directly: fontkit throws reading the outline of some empty glyphs (U+00A0 in Arimo).
      const { metrics } = (
        font as unknown as { hmtx: { metrics: { length: number; get(i: number): { advance: number } } } }
      ).hmtx;
      return id
        ? Math.round((metrics.get(Math.min(id, metrics.length - 1)).advance * 1000) / font.unitsPerEm)
        : 0;
    });
    ttMetrics.set(file, (m = { widths }));
  }
  return m;
}

function winAnsiCodes(text: string) {
  return [...text].map((ch) => {
    const code = WIN_ANSI_CODE.get(ch.codePointAt(0)!);
    if (code === undefined) throw new Error(`"${ch}" is not in WinAnsiEncoding`);
    return code;
  });
}

const fontkitFonts = new Map<string, ReturnType<typeof fontkit.create>>();
/** Advance width in points (no Tc/Tw/Tz). */
export function measure(id: FontId, text: string, size: number) {
  const def: FontDef = FONTS[id];
  if (def.kind === 'truetype' || def.kind === 'type1c') {
    const { widths } = simpleMetrics(def.file!);
    return (winAnsiCodes(text).reduce((s, c) => s + widths[c - 32], 0) * size) / 1000;
  }
  if (def.kind === 'standard') throw new Error('measure() supports embedded fonts only');
  let font = fontkitFonts.get(def.file!);
  if (!font) fontkitFonts.set(def.file!, (font = fontkit.create(readFont(def.file!) as Buffer)));
  return (font.layout(text, def.features).advanceWidth * size) / font.unitsPerEm;
}

/** The raw table `tag` of an sfnt (TTF/OTF). */
function sfntTable(sfnt: Uint8Array, tag: string) {
  const v = new DataView(sfnt.buffer, sfnt.byteOffset, sfnt.byteLength);
  for (let i = 0, n = v.getUint16(4); i < n; i++) {
    const at = 12 + i * 16;
    if (String.fromCharCode(...sfnt.subarray(at, at + 4)) === tag)
      return sfnt.subarray(v.getUint32(at + 8), v.getUint32(at + 8) + v.getUint32(at + 12));
  }
  throw new Error(`No ${tag} table`);
}

/** Hand-built simple font: WinAnsiEncoding, Widths 32..255, ToUnicode, and FontFile2 or FontFile3 /Type1C. */
function embedSimpleFont(doc: PDFDocument, def: FontDef): PDFRef {
  const sfnt = woffToSfnt(readFont(def.file!));
  const font = fontkit.create(sfnt as Buffer);
  const k = 1000 / font.unitsPerEm;
  const { widths } = simpleMetrics(def.file!);
  const bfchar = [...WIN_ANSI]
    .filter(([, cp]) => !def.onlyChars || def.onlyChars.includes(String.fromCodePoint(cp)))
    .map(([code, cp]) => `<${hex(code, 2)}> <${hex(cp, 4)}>`);
  const blocks: string[] = [];
  for (let i = 0; i < bfchar.length; i += 100) {
    const chunk = bfchar.slice(i, i + 100);
    blocks.push(`${chunk.length} beginbfchar\n${chunk.join('\n')}\nendbfchar`);
  }
  const cmap = [
    '/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap',
    '/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def',
    '/CMapName /Adobe-Identity-UCS def\n/CMapType 2 def',
    '1 begincodespacerange\n<00> <FF>\nendcodespacerange',
    ...blocks,
    'endcmap\nCMapName currentdict /CMap defineresource pop\nend\nend',
  ].join('\n');
  const ctx = doc.context;
  const { bbox } = font;
  const descriptor = ctx.obj({
    Type: 'FontDescriptor',
    FontName: def.baseFont,
    // 32 = nonsymbolic, 64 = italic, 2 = serif.
    Flags: 32 | (def.italic ? 64 : 0) | (def.family.startsWith('Times') || def.serifFlag ? 2 : 0),
    FontBBox: [bbox.minX, bbox.minY, bbox.maxX, bbox.maxY].map((n) => Math.round(n * k)),
    ItalicAngle: font.italicAngle,
    Ascent: Math.round(font.ascent * k),
    Descent: Math.round(font.descent * k),
    CapHeight: Math.round((font.capHeight || font.ascent) * k),
    StemV: def.weight >= 600 ? 140 : 80,
    FontWeight: def.weight,
    ...(def.kind === 'type1c'
      ? { FontFile3: ctx.register(ctx.flateStream(sfntTable(sfnt, 'CFF '), { Subtype: 'Type1C' })) }
      : { FontFile2: ctx.register(ctx.flateStream(sfnt, { Length1: sfnt.length })) }),
  });
  return ctx.register(
    ctx.obj({
      Type: 'Font',
      Subtype: def.kind === 'type1c' ? 'Type1' : 'TrueType',
      BaseFont: def.baseFont,
      FirstChar: 32,
      LastChar: 255,
      Widths: widths,
      Encoding: 'WinAnsiEncoding',
      FontDescriptor: ctx.register(descriptor),
      ToUnicode: ctx.register(ctx.flateStream(cmap)),
    }),
  );
}

const hex = (n: number, digits: number) => n.toString(16).toUpperCase().padStart(digits, '0');

/** Embeds each font once per document; encode() returns the hex string a Tj shows. */
export function fontSet(doc: PDFDocument) {
  const refs = new Map<FontId, { ref: PDFRef; font?: PDFFont }>();
  const get = async (id: FontId) => {
    let entry = refs.get(id);
    if (!entry) {
      const def: FontDef = FONTS[id];
      if (def.kind === 'truetype' || def.kind === 'type1c') entry = { ref: embedSimpleFont(doc, def) };
      else {
        const font =
          def.kind === 'standard'
            ? await doc.embedFont(def.baseFont)
            : await doc.embedFont(readFont(def.file!), {
                subset: true,
                customName: def.baseFont,
                features: def.features,
              });
        entry = { ref: font.ref, font };
      }
      refs.set(id, entry);
    }
    return entry;
  };
  const encode = async (id: FontId, text: string) => {
    const { font } = await get(id);
    return font
      ? font.encodeText(text)
      : PDFHexString.of(
          winAnsiCodes(text)
            .map((c) => hex(c, 2))
            .join(''),
        );
  };
  return { get, encode };
}

/** One text show. `size` is the EFFECTIVE size; Tf is derived from `tm` (Tm scale) and `ctm` (cm scale). */
interface Run {
  text: string;
  font: FontId;
  size: number;
  x: number;
  y: number;
  angle?: number;
  tm?: number;
  ctm?: number;
  color?: Color;
  tc?: number;
  tw?: number;
  tz?: number;
  tr?: number;
  /** Several lines shown with TL + T* inside one BT. */
  lines?: string[];
  leading?: number;
  /** Visual left-to-right pieces of one line (mixed-direction text). fontkit shapes and reverses Arabic pieces. */
  pieces?: { text: string; font: FontId; size?: number }[];
  /** Right edge for right-aligned (RTL) lines; x is then computed. */
  right?: number;
  /** Drawn inside a form XObject instead of the page content. */
  inForm?: boolean;
}

export interface ExpectedRun {
  page: number;
  str: string;
  baseFont: string;
  /** Subset tag removed, nothing else normalised. */
  fontName: string;
  family: string;
  weight: number;
  italic: boolean;
  embedded: boolean;
  fontType: (typeof FONT_TYPES)[FontDef['kind']];
  size: number;
  angle: number;
  origin: [number, number];
  color: Color;
  /** Fill as pdf.js reports it (sRGB hex; CMYK converted by pdf.js's own DeviceCMYK conversion). */
  fillHex: string;
  charSpacing: number;
  wordSpacing: number;
  hScale: number;
  renderMode: number;
  inForm: boolean;
}

interface FixturePage {
  width: number;
  height: number;
  rotate: number;
}

interface ExpectedAnnotation {
  page: number;
  subtype: string;
  contents: string;
  rect: [number, number, number, number];
}

export interface FixtureSpec {
  name: string;
  /** Which owner test type (1-10) or plan extra this covers. */
  covers: string;
  pages: (FixturePage & {
    runs: Run[];
    image?: [number, number, number, number];
    freeText?: ExpectedAnnotation;
  })[];
}

interface Fixture {
  name: string;
  covers: string;
  pages: FixturePage[];
  runs: ExpectedRun[];
  annotations: ExpectedAnnotation[];
}

const A4 = { width: 595, height: 842, rotate: 0 };
const BLACK: Color = { space: 'gray', values: [0] };
const rgb = (r: number, g: number, b: number): Color => ({ space: 'rgb', values: [r, g, b] });

/** Justified column lines: word spacing stretches each line to `width` (last line stays natural). */
function justified(
  lines: string[],
  font: FontId,
  size: number,
  x: number,
  y: number,
  width: number,
  leading: number,
) {
  return lines.map((text, i): Run => {
    const spaces = text.split(' ').length - 1;
    const last = i === lines.length - 1;
    const tw = last || !spaces ? 0 : (width - measure(font, text, size)) / spaces;
    return { text, font, size, x, y: y - i * leading, tw: Math.round(tw * 1000) / 1000 };
  });
}

export const SPECS: FixtureSpec[] = [
  {
    name: 'arial-regular',
    covers: '1 Arial-like regular (simple TrueType WinAnsi subset, Widths + FontFile2 + ToUnicode)',
    pages: [
      {
        ...A4,
        runs: [
          { text: 'Invoice total: 1,250.00 EUR', font: 'arialTT', size: 11, x: 72, y: 760 },
          { text: 'Prix : 12,50 € – café crème', font: 'arialTT', size: 11, x: 72, y: 740 },
        ],
      },
    ],
  },
  {
    name: 'arial-bold',
    covers: '2 Arial bold (Type0 Identity-H subset and simple TrueType)',
    pages: [
      {
        ...A4,
        runs: [
          { text: 'Quarterly Report 2026', font: 'arialBold0', size: 14, x: 72, y: 760 },
          { text: 'Bold TrueType label', font: 'arialBoldTT', size: 12, x: 72, y: 730 },
        ],
      },
    ],
  },
  {
    name: 'times-serif',
    covers: '3 Times/serif (standard 14, not embedded, and embedded Times New Roman subset)',
    pages: [
      {
        ...A4,
        runs: [
          { text: 'Times standard font', font: 'times', size: 12, x: 72, y: 760 },
          { text: 'Times bold heading', font: 'timesBold', size: 12, x: 72, y: 740 },
          { text: 'Embedded Times New Roman', font: 'timesTT', size: 12, x: 72, y: 720 },
        ],
      },
    ],
  },
  {
    name: 'calibri',
    covers: '4 Calibri-like (Calibri, Calibri-Light, Calibri-Bold)',
    pages: [
      {
        ...A4,
        runs: [
          { text: 'Calibri body text', font: 'calibriTT', size: 11, x: 72, y: 760 },
          { text: 'Calibri Light heading', font: 'calibriLight0', size: 11, x: 72, y: 740 },
          { text: 'Calibri Bold label', font: 'calibriBold0', size: 11, x: 72, y: 720 },
        ],
      },
    ],
  },
  {
    name: 'custom-subset',
    covers:
      '5 custom embedded subsets: prefixed names, WinAnsi TrueType, Identity-H, CFF Type1C, a non-metric font',
    pages: [
      {
        ...A4,
        runs: [
          { text: 'Arial Bold WinAnsi subset', font: 'arialBoldTT', size: 12, x: 72, y: 760 },
          { text: 'Calibri Light Identity-H', font: 'calibriLight0', size: 12, x: 72, y: 740 },
          { text: 'Montserrat custom face', font: 'montserratBold0', size: 16, x: 72, y: 714 },
          { text: 'CFF outlines in FontFile3', font: 'myriadType1C', size: 12, x: 72, y: 690 },
        ],
      },
    ],
  },
  {
    name: 'arabic',
    covers: '6 Arabic / RTL with embedded Noto Naskh Arabic, mixed digits and Latin',
    pages: [
      {
        ...A4,
        runs: [
          { text: 'مرحبا بالعالم', font: 'arabic0', size: 18, x: 0, right: 523, y: 760 },
          {
            text: 'رقم الفاتورة 2024',
            font: 'arabic0',
            size: 14,
            x: 0,
            right: 523,
            y: 730,
            pieces: [
              { text: '2024 ', font: 'arabic0' },
              { text: 'رقم الفاتورة', font: 'arabic0' },
            ],
          },
          {
            text: 'المجموع: Total',
            font: 'arabic0',
            size: 14,
            x: 0,
            right: 523,
            y: 700,
            pieces: [
              { text: 'Total ', font: 'arialBold0' },
              { text: 'المجموع:', font: 'arabic0' },
            ],
          },
        ],
      },
    ],
  },
  {
    name: 'colors',
    covers: '7 coloured text in RGB (rg), CMYK (k) and gray (g)',
    pages: [
      {
        ...A4,
        runs: [
          { text: 'RGB blue 3366CC', font: 'arialTT', size: 12, x: 72, y: 760, color: rgb(0.2, 0.4, 0.8) },
          {
            text: 'RGB near black 1A1A1A',
            font: 'arialTT',
            size: 12,
            x: 72,
            y: 740,
            color: rgb(0.102, 0.102, 0.102),
          },
          {
            text: 'CMYK red',
            font: 'arialTT',
            size: 12,
            x: 72,
            y: 720,
            color: { space: 'cmyk', values: [0, 1, 1, 0] },
          },
          {
            text: 'CMYK cyan',
            font: 'arialTT',
            size: 12,
            x: 72,
            y: 700,
            color: { space: 'cmyk', values: [1, 0, 0, 0] },
          },
          {
            text: 'CMYK black',
            font: 'arialTT',
            size: 12,
            x: 72,
            y: 680,
            color: { space: 'cmyk', values: [0, 0, 0, 1] },
          },
          {
            text: 'Gray fifty',
            font: 'arialTT',
            size: 12,
            x: 72,
            y: 660,
            color: { space: 'gray', values: [0.5] },
          },
        ],
      },
    ],
  },
  {
    name: 'sizes',
    covers: '8 sizes 9, 10.5, 11, 14, 24, plus 1 Tf with a scaled Tm and a scaled CTM',
    pages: [
      {
        ...A4,
        runs: [
          { text: 'Size nine', font: 'arialTT', size: 9, x: 72, y: 780 },
          { text: 'Size ten and a half', font: 'arialTT', size: 10.5, x: 72, y: 760 },
          { text: 'Size eleven', font: 'arialTT', size: 11, x: 72, y: 740 },
          { text: 'Size fourteen', font: 'arialTT', size: 14, x: 72, y: 716 },
          { text: 'Size twenty four', font: 'arialTT', size: 24, x: 72, y: 680 },
          { text: 'One Tf scaled Tm', font: 'arialTT', size: 10.5, tm: 10.5, x: 72, y: 640 },
          { text: 'Scaled CTM text', font: 'arialTT', size: 10.5, ctm: 2, x: 72, y: 620 },
        ],
      },
    ],
  },
  {
    name: 'italic',
    covers: '9 italic (standard oblique/italic and embedded Arial italic subsets)',
    pages: [
      {
        ...A4,
        runs: [
          { text: 'Times italic', font: 'timesItalic', size: 12, x: 72, y: 760 },
          { text: 'Helvetica oblique', font: 'helveticaOblique', size: 12, x: 72, y: 740 },
          { text: 'Arial italic embedded', font: 'arialItalicTT', size: 12, x: 72, y: 720 },
          { text: 'Arial bold italic embedded', font: 'arialBoldItalic0', size: 12, x: 72, y: 700 },
        ],
      },
    ],
  },
  {
    name: 'rotated',
    covers: '10 rotated text (Tm 90 and 30 degrees) and a /Rotate 90 page',
    pages: [
      {
        ...A4,
        runs: [
          { text: 'Rotated ninety degrees', font: 'arialTT', size: 12, x: 300, y: 300, angle: 90 },
          { text: 'Rotated thirty degrees', font: 'arialTT', size: 12, x: 72, y: 600, angle: 30 },
          { text: 'Upright reference', font: 'arialTT', size: 12, x: 72, y: 760 },
        ],
      },
      {
        ...A4,
        rotate: 90,
        runs: [{ text: 'Text on a page rotated 90', font: 'arialTT', size: 12, x: 72, y: 760 }],
      },
    ],
  },
  {
    name: 'spacing',
    covers: 'extra: character spacing (Tc), word spacing (Tw), horizontal scaling (Tz)',
    pages: [
      {
        ...A4,
        runs: [
          { text: 'Character spacing', font: 'arialTT', size: 12, x: 72, y: 760, tc: 0.5 },
          { text: 'Word spacing wide here', font: 'arialTT', size: 12, x: 72, y: 740, tw: 4 },
          { text: 'Horizontal scaling', font: 'arialTT', size: 12, x: 72, y: 720, tz: 80 },
          { text: 'All three combined', font: 'arialTT', size: 12, x: 72, y: 700, tc: 0.3, tw: 2, tz: 110 },
          { text: 'Condensed tracking', font: 'helvetica', size: 12, x: 72, y: 680, tc: -0.3 },
        ],
      },
    ],
  },
  {
    name: 'paragraph',
    covers: 'extra: multi-line paragraph (TL + T*) and justified two-column text',
    pages: [
      {
        ...A4,
        runs: [
          {
            text: '',
            lines: [
              'The quarterly report covers revenue,',
              'operating costs and the outlook for',
              'the next two quarters of the year.',
            ],
            leading: 14,
            font: 'arialTT',
            size: 11,
            x: 72,
            y: 760,
          },
          ...justified(
            [
              'Left column text is set justified with',
              'word spacing so that both of its edges',
              'line up neatly.',
            ],
            'arialTT',
            10,
            72,
            680,
            175,
            13,
          ),
          ...justified(
            ['The right column continues the same', 'story in a second column on the page,', 'ending here.'],
            'arialTT',
            10,
            300,
            680,
            175,
            13,
          ),
        ],
      },
    ],
  },
  {
    name: 'facture-serif-flag',
    covers:
      'extra: the owner’s "Facture" bug — bold sans subsets (only the title’s glyphs) flagged Serif, named Helvetica-Bold, an unknown sans, and opaque',
    pages: (['helveticaBoldFacture', 'gilroyBoldFacture', 'opaqueBoldFacture'] as const).map((font) => ({
      ...A4,
      runs: [{ text: 'Facture', font, size: 28, x: 72, y: 760 }],
    })),
  },
  {
    name: 'cv-mixed-weight',
    covers:
      'extra: the owner’s CV — a bold 12 pt label and a regular 11.04 pt value on one line ("Location: Tunisia"), two such lines',
    pages: [
      {
        ...A4,
        runs: [
          {
            text: 'Location: Tunisia',
            font: 'calibriBold0',
            size: 12,
            x: 72,
            y: 700,
            pieces: [
              { text: 'Location:', font: 'calibriBold0' },
              { text: ' Tunisia', font: 'calibriTT', size: 11.04 },
            ],
          },
          {
            text: 'Availability: Yes, I am available',
            font: 'calibriBold0',
            size: 12,
            x: 72,
            y: 684,
            pieces: [
              { text: 'Availability', font: 'calibriBold0' },
              { text: ': Yes, I am available', font: 'calibriTT', size: 11.04 },
            ],
          },
        ],
      },
    ],
  },
  {
    name: 'invoice-local',
    covers:
      'extra: the owner’s invoice — a raised "°", a two-line header block, "Tel" and ": +216…" placed apart with no space glyph, and a logo: editing one field must change nothing else',
    pages: [
      {
        ...A4,
        image: [420, 640, 90, 45],
        runs: [
          { text: 'N', font: 'arialBold0', size: 12, x: 372, y: 760 },
          { text: '°', font: 'arialBold0', size: 8, x: 380.5, y: 765 },
          { text: 'Facture: 0198', font: 'arialBold0', size: 12, x: 389.5, y: 760 },
          { text: 'DATE : 12 Mars 2026', font: 'arialBold0', size: 12, x: 372, y: 738.5 },
          { text: 'Tel', font: 'arialTT', size: 12, x: 76, y: 600 },
          {
            text: ': +21658912279',
            font: 'arialTT',
            size: 12,
            x: 76 + measure('arialTT', 'Tel', 12) + 2,
            y: 600,
          },
        ],
      },
    ],
  },
  {
    name: 'split-first-letter',
    covers:
      'extra: the owner’s invoice — "M" in one Arial Bold subset, "aintenance Site Web" in another, on one line',
    pages: [
      {
        ...A4,
        runs: [
          {
            text: 'Maintenance Site Web',
            font: 'arialBoldNoM',
            size: 12,
            x: 76,
            y: 489,
            pieces: [
              { text: 'M', font: 'arialBoldOnlyM' },
              { text: 'aintenance Site Web', font: 'arialBoldNoM' },
            ],
          },
        ],
      },
    ],
  },
  {
    name: 'structures',
    covers:
      'extra: text inside a form XObject, a FreeText annotation, invisible OCR text (Tr 3) over an image',
    pages: [
      {
        ...A4,
        image: [72, 560, 300, 60],
        freeText: {
          page: 1,
          subtype: 'FreeText',
          contents: 'Reviewed annotation',
          rect: [72, 420, 300, 444],
        },
        runs: [
          { text: 'Visible body text', font: 'helvetica', size: 12, x: 72, y: 760 },
          { text: 'Text inside a form XObject', font: 'helvetica', size: 12, x: 72, y: 700, inForm: true },
          { text: 'Invisible OCR layer', font: 'helvetica', size: 14, x: 80, y: 580, tr: 3 },
        ],
      },
    ],
  },
];

/* ------------------------------------------------------------------------------------------------ build */

function colorOp(c: Color) {
  if (c.space === 'rgb') return setFillingRgbColor(...c.values);
  if (c.space === 'cmyk') return setFillingCmykColor(...c.values);
  return setFillingGrayscaleColor(c.values[0]);
}

/**
 * pdf.js's sRGB for our colours. CMYK uses pdf.js's DeviceCMYK polynomial (recorded from pdf.js 6.3.289): its ICC
 * path needs worker fetch plus `iccUrl`, which neither Node nor the app's openPdf() provide.
 */
const PDFJS_CMYK: Record<string, string> = {
  '0,1,1,0': '#ff2e17',
  '1,0,0,0': '#00b9f2',
  '0,0,0,1': '#2c2e35',
};
function fillHex(c: Color) {
  if (c.space === 'cmyk') {
    const known = PDFJS_CMYK[c.values.join(',')];
    if (!known) throw new Error(`Record pdf.js's hex for CMYK ${c.values}`);
    return known;
  }
  const [r, g, b] = c.space === 'gray' ? [c.values[0], c.values[0], c.values[0]] : c.values;
  return `#${[r, g, b].map((v) => hex(Math.round(v * 255), 2).toLowerCase()).join('')}`;
}

const FONT_TYPES = {
  standard: 'Type1 (standard 14)',
  truetype: 'TrueType/WinAnsiEncoding',
  type1c: 'Type1C/WinAnsiEncoding',
  type0: 'Type0/Identity-H',
} as const;

const round = (n: number) => Math.round(n * 1000) / 1000;

async function buildPdf(spec: FixtureSpec): Promise<{ bytes: Uint8Array; fixture: Fixture }> {
  const doc = await PDFDocument.create({ updateMetadata: false });
  doc.registerFontkit(fontkit);
  const fonts = fontSet(doc);
  const expected: ExpectedRun[] = [];
  const annotations: ExpectedAnnotation[] = [];
  for (const [pageIndex, pageSpec] of spec.pages.entries()) {
    const page = doc.addPage([pageSpec.width, pageSpec.height]);
    if (pageSpec.rotate) page.setRotation(degrees(pageSpec.rotate));
    const pageOps: PDFOperator[] = [];
    const formOps: PDFOperator[] = [];
    const formFonts = new Map<PDFRef, PDFName>();
    const pageFonts = new Map<PDFRef, PDFName>();
    const key = async (id: FontId, inForm: boolean) => {
      const { ref } = await fonts.get(id);
      const names = inForm ? formFonts : pageFonts;
      if (!names.has(ref))
        names.set(ref, inForm ? PDFName.of(`F${names.size + 1}`) : page.node.newFontDictionary('F', ref));
      return names.get(ref)!;
    };

    if (pageSpec.image) {
      const [x, y, w, h] = pageSpec.image;
      const pixels = Uint8Array.from({ length: 64 * 16 }, (_, i) => 120 + (i % 64) * 2);
      const image = doc.context.register(
        doc.context.flateStream(pixels, {
          Type: 'XObject',
          Subtype: 'Image',
          Width: 64,
          Height: 16,
          ColorSpace: 'DeviceGray',
          BitsPerComponent: 8,
        }),
      );
      const name = page.node.newXObject('Im', image);
      pageOps.push(
        pushGraphicsState(),
        concatTransformationMatrix(w, 0, 0, h, x, y),
        drawObject(name),
        popGraphicsState(),
      );
    }

    for (const run of pageSpec.runs) {
      const ops = run.inForm ? formOps : pageOps;
      const color = run.color ?? BLACK;
      const ctm = run.ctm ?? 1;
      const s = run.tm ?? 1;
      const rad = ((run.angle ?? 0) * Math.PI) / 180;
      const [cos, sin] = [Math.cos(rad), Math.sin(rad)].map(round);
      const pieces: { text: string; font: FontId; size?: number }[] = run.pieces ?? [
        { text: run.text, font: run.font },
      ];
      const width = () => pieces.reduce((w, p) => w + measure(p.font, p.text, p.size ?? run.size), 0);
      const x = run.right !== undefined ? run.right - width() : run.x;
      ops.push(pushGraphicsState());
      if (ctm !== 1) ops.push(concatTransformationMatrix(ctm, 0, 0, ctm, 0, 0));
      ops.push(colorOp(color), beginText());
      if (run.tc) ops.push(setCharacterSpacing(run.tc));
      if (run.tw) ops.push(setWordSpacing(run.tw));
      if (run.tz) ops.push(setCharacterSqueeze(run.tz));
      if (run.tr) ops.push(setTextRenderingMode(run.tr));
      const tf = run.size / s / ctm;
      const lines = run.lines ?? [run.text];
      if (run.lines) ops.push(setLineHeight(run.leading! / s / ctm));
      // What pdf.js should report: one item per line, or per piece when pieces switch font.
      const shows: { str: string; font: FontId; x: number; y: number; size: number }[] = [];
      const split = new Set(pieces.map((p) => p.font)).size > 1;
      let pieceX = x;
      for (const piece of pieces) {
        // A piece may have its own size (a bold 12 pt label next to an 11.04 pt value).
        const size = piece.size ?? run.size;
        ops.push(setFontAndSize(await key(piece.font, !!run.inForm), (tf * size) / run.size));
        ops.push(setTextMatrix(s * cos, s * sin, -s * sin, s * cos, pieceX / ctm, run.y / ctm));
        // pdf.js reports a piece from its first visible character: a leading space only moves it.
        const space = piece.text.slice(0, piece.text.length - piece.text.trimStart().length);
        if (split)
          shows.push({
            str: piece.text.trim(),
            font: piece.font,
            x: pieceX + measure(piece.font, space, size),
            y: run.y,
            size,
          });
        for (const [i, line] of lines.entries()) {
          if (i) ops.push(nextLine());
          ops.push(showText(await fonts.encode(piece.font, run.lines ? line : piece.text)));
          // T* moves (0, -TL) in text space: rotate it into user space.
          const lead = i * (run.leading ?? 0);
          if (!split)
            shows.push({
              str: line,
              font: run.font,
              x: x + lead * sin,
              y: run.y - lead * cos,
              size: run.size,
            });
        }
        if (run.pieces) pieceX += measure(piece.font, piece.text, size);
      }
      ops.push(endText(), popGraphicsState());

      for (const show of shows) {
        const def: FontDef = FONTS[show.font];
        expected.push({
          page: pageIndex + 1,
          str: show.str,
          baseFont: def.baseFont,
          fontName: def.baseFont.replace(/^[A-Z]{6}\+/, ''),
          family: def.family,
          weight: def.weight,
          italic: def.italic,
          embedded: def.kind !== 'standard',
          fontType: FONT_TYPES[def.kind],
          size: show.size,
          angle: run.angle ?? 0,
          origin: [round(show.x), round(show.y)],
          color,
          fillHex: fillHex(color),
          charSpacing: run.tc ?? 0,
          wordSpacing: run.tw ?? 0,
          hScale: run.tz ?? 100,
          renderMode: run.tr ?? 0,
          inForm: !!run.inForm,
        });
      }
    }

    if (formOps.length) {
      const form = doc.context.formXObject(formOps, {
        BBox: [0, 0, pageSpec.width, pageSpec.height],
        Resources: {
          Font: Object.fromEntries([...formFonts].map(([ref, name]) => [name.decodeText(), ref])),
        },
      });
      pageOps.push(drawObject(page.node.newXObject('Fm', doc.context.register(form))));
    }
    if (pageSpec.freeText) {
      const a = pageSpec.freeText;
      const helv = (await fonts.get('helvetica')).ref;
      const [x1, y1, x2, y2] = a.rect;
      const appearance = doc.context.formXObject(
        [
          beginText(),
          setFillingRgbColor(0, 0, 1),
          setFontAndSize('Helv', 12),
          setTextMatrix(1, 0, 0, 1, 2, 7),
          showText(await fonts.encode('helvetica', a.contents)),
          endText(),
        ],
        { BBox: [0, 0, x2 - x1, y2 - y1], Resources: { Font: { Helv: helv } } },
      );
      const annot = doc.context.obj({
        Type: 'Annot',
        Subtype: 'FreeText',
        Rect: a.rect,
        Contents: PDFString.of(a.contents),
        DA: PDFString.of('/Helv 12 Tf 0 0 1 rg'),
        F: 4,
        AP: { N: doc.context.register(appearance) },
      });
      page.node.addAnnot(doc.context.register(annot));
      annotations.push(a);
    }
    page.pushOperators(...pageOps);
  }
  doc.setProducer('PDF NOVA edit-text fixtures');
  const bytes = await doc.save();
  return {
    bytes,
    fixture: {
      name: spec.name,
      covers: spec.covers,
      pages: spec.pages.map(({ width, height, rotate }) => ({ width, height, rotate })),
      runs: expected,
      annotations,
    },
  };
}

/* ------------------------------------------------------------------------------------------------ cache */

export interface LoadedFixture extends Fixture {
  bytes: Uint8Array;
}

/** Hash of the generator and its fonts: the out/ cache is rebuilt when either changes. */
function stamp() {
  const h = createHash('sha256').update(readFileSync(path.join(DIR, 'make-fixtures.ts')));
  for (const def of Object.values(FONTS) as FontDef[]) if (def.file) h.update(readFont(def.file));
  return h.digest('hex');
}

/** Atomic write: parallel test workers may rebuild the cache while another one reads it. */
function put(file: string, data: string | Uint8Array) {
  const tmp = `${file}.${process.pid}.tmp`;
  writeFileSync(tmp, data);
  renameSync(tmp, file);
}

let loaded: Promise<LoadedFixture[]> | undefined;
/** All fixtures with their expected style tables, from out/ when fresh, else rebuilt and written there. */
export function loadFixtures(): Promise<LoadedFixture[]> {
  loaded ??= (async () => {
    const want = stamp();
    const stampFile = path.join(OUT, 'stamp');
    try {
      if (readFileSync(stampFile, 'utf8') === want)
        return SPECS.map((s) => ({
          ...(JSON.parse(readFileSync(path.join(OUT, `${s.name}.expected.json`), 'utf8')) as Fixture),
          bytes: new Uint8Array(readFileSync(path.join(OUT, `${s.name}.pdf`))),
        }));
    } catch {
      // Missing or half-written cache: rebuild below.
    }
    mkdirSync(OUT, { recursive: true });
    const all: LoadedFixture[] = [];
    for (const spec of SPECS) {
      const { bytes, fixture } = await buildPdf(spec);
      put(path.join(OUT, `${spec.name}.pdf`), bytes);
      put(path.join(OUT, `${spec.name}.expected.json`), `${JSON.stringify(fixture, null, 2)}\n`);
      all.push({ ...fixture, bytes });
    }
    put(stampFile, want);
    return all;
  })();
  return loaded;
}

export async function loadFixture(name: string) {
  const found = (await loadFixtures()).find((f) => f.name === name);
  if (!found) throw new Error(`No edit-text fixture named ${name}`);
  return found;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.join(DIR, 'make-fixtures.ts')) {
  loadFixtures().then((all) => console.log(`Wrote ${all.length} fixtures to ${OUT}`));
}
