/**
 * Font descriptors read from a PDF with pdf-lib: what font each text show uses, how its
 * codes map to Unicode, its widths and metrics, and whether new text can be written with
 * the PDF's own font resource ("reusable") and which characters that covers.
 *
 * Fonts are hostile input: every map, array and stream read here is bounded, and the
 * readers never throw for malformed dictionaries. Descriptors are plain data (Maps,
 * arrays, numbers) so they can be posted from a worker.
 */
import { Unzlib } from 'fflate';
import {
  decodePDFRawStream,
  PDFArray,
  PDFDict,
  PDFHexString,
  PDFName,
  PDFNumber,
  PDFRawStream,
  PDFRef,
  PDFStream,
  PDFString,
  StandardFontEmbedder,
  type PDFObject,
  type PDFPage,
} from 'pdf-lib';
import {
  interpretContent,
  tokenizeContent,
  type ColorSpaceKind,
  type FontMetrics,
  type InterpretResult,
  type Matrix,
  type Operand,
  type PdfStringToken,
} from './content-stream';
import { parseFontName, type ParsedFontName } from './font-names';
import { type3Program, type Type3Glyph } from './type3-face';

export type FontSubtype = 'Type1' | 'MMType1' | 'TrueType' | 'Type3' | 'Type0' | 'unknown';
type EncodingKind =
  | 'winansi'
  | 'macroman'
  | 'standard'
  | 'macexpert'
  | 'differences'
  | 'builtin'
  | 'identity-h'
  | 'identity-v'
  | 'cmap';

export interface PdfFontDescriptor {
  /** Resource name in the page or form /Font dictionary ("F1"). */
  resourceName: string;
  /** Indirect reference of the font dictionary ("12 0 R"), null when direct. */
  ref: string | null;
  baseFont: ParsedFontName;
  /** /FontFamily from the font descriptor, when present. */
  fontFamily: string | null;
  subtype: FontSubtype;
  cidSubtype: 'CIDFontType0' | 'CIDFontType2' | null;
  encoding: EncodingKind;
  /** Base of a /Differences encoding. */
  baseEncoding: 'winansi' | 'macroman' | 'standard' | 'macexpert' | null;
  bytesPerCode: 1 | 2;
  vertical: boolean;
  /** Simple and Type3 fonts: /Widths starting at /FirstChar (glyph units), and /MissingWidth. */
  firstChar: number;
  widths: number[];
  missingWidth: number;
  /** CID fonts: /DW and the /W array, by CID. */
  defaultWidth: number;
  cidWidths: Map<number, number>;
  /** Glyph space → text space (Type3 /FontMatrix; 1/1000 otherwise). */
  fontMatrix: Matrix;
  /** The /ToUnicode CMap as parsed, or null. */
  toUnicode: Map<number, string> | null;
  /** ToUnicode, completed from the encoding where it is known. */
  codeToUnicode: Map<number, string>;
  /** Unicode → code for codes known to have a glyph in this font (lowest code wins). */
  fromUnicode: Map<string, number>;
  /** Characters new text can use with this font resource, sorted. */
  coverage: string;
  embedded: { kind: 'FontFile' | 'FontFile2' | 'FontFile3'; subtype: string | null } | null;
  isSubset: boolean;
  flags: number;
  fixedPitch: boolean;
  serif: boolean;
  /** Serif style the embedded font program declares (OS/2 panose / family class), when it was read. */
  programSerif?: boolean;
  symbolic: boolean;
  italicAngle: number;
  ascent: number;
  descent: number;
  capHeight: number;
  xHeight: number;
  fontBBox: [number, number, number, number] | null;
  /** Best evidence: name, then /FontWeight, then the embedded OS/2 table, then ForceBold. */
  weight: number;
  italic: boolean;
  /**
   * A Type 3 font whose glyphs are plain outlines: those glyphs as a TrueType program mapped by Unicode
   * (type3-face.ts), which the editor previews the font with. Only such a Type 3 font is reused.
   */
  program?: Uint8Array;
  /** Whether new text may be written with this font resource (see reuseIssue). */
  reusable: boolean;
  reuseIssue: string | null;
}

const MAX_CMAP_ENTRIES = 131_072;
const MAX_WIDTHS = 65_536;
const MAX_FONTS = 512;
const MAX_STREAM = 32 << 20;
const MAX_FONT_PROGRAM = 16 << 20;

// ---------------------------------------------------------------------------
// pdf-lib value helpers (all tolerant of missing or mistyped entries)
// ---------------------------------------------------------------------------

function lookup(dict: PDFDict | undefined, key: string): PDFObject | undefined {
  if (!dict) return undefined;
  try {
    return dict.lookup(PDFName.of(key));
  } catch {
    return undefined;
  }
}
const resolve = (dict: PDFDict, value: PDFObject | undefined) => {
  try {
    return value instanceof PDFRef ? dict.context.lookup(value) : value;
  } catch {
    return undefined;
  }
};
const numberOf = (value: PDFObject | undefined) =>
  value instanceof PDFNumber && Number.isFinite(value.asNumber()) ? value.asNumber() : undefined;
const nameOf = (value: PDFObject | undefined) => (value instanceof PDFName ? value.decodeText() : undefined);
const dictOf = (value: PDFObject | undefined) => (value instanceof PDFDict ? value : undefined);
function numberArray(dict: PDFDict, value: PDFObject | undefined, max = MAX_WIDTHS): number[] | null {
  if (!(value instanceof PDFArray)) return null;
  const out: number[] = [];
  for (let i = 0; i < Math.min(value.size(), max); i++) out.push(numberOf(resolve(dict, value.get(i))) ?? 0);
  return out;
}

function concat(chunks: Uint8Array[]): Uint8Array {
  const out = new Uint8Array(chunks.reduce((sum, c) => sum + c.length, 0));
  let at = 0;
  for (const c of chunks) {
    out.set(c, at);
    at += c.length;
  }
  return out;
}

/** Inflate with an output cap, so a small "zip bomb" stream cannot exhaust memory. */
function inflateBounded(data: Uint8Array, maxBytes: number): Uint8Array | null {
  const chunks: Uint8Array[] = [];
  let total = 0;
  let over = false;
  const inflater = new Unzlib((chunk) => {
    total += chunk.length;
    if (total > maxBytes) over = true;
    else chunks.push(chunk);
  });
  try {
    for (let i = 0; i < data.length && !over; i += 16_384)
      inflater.push(data.subarray(i, i + 16_384), i + 16_384 >= data.length);
  } catch {
    // Truncated or corrupt data: keep what decoded, as viewers do. Nothing decoded (a bad header): unreadable.
    if (!chunks.length) return null;
  }
  return over ? null : concat(chunks);
}

/** Decoded bytes of a stream, or null when it cannot be decoded within maxBytes. */
export function streamBytes(stream: PDFObject | undefined, maxBytes = MAX_STREAM): Uint8Array | null {
  if (!(stream instanceof PDFStream)) return null;
  try {
    if (!(stream instanceof PDFRawStream)) {
      // Streams built by pdf-lib in this session (not yet saved).
      const built = stream as unknown as { getUnencodedContents?: () => Uint8Array };
      const bytes = built.getUnencodedContents?.() ?? stream.getContents();
      return bytes.length <= maxBytes ? bytes : null;
    }
    const filter = stream.dict.lookup(PDFName.of('Filter'));
    const filters = filter instanceof PDFArray ? filter.asArray() : filter ? [filter] : [];
    if (!filters.length) return stream.contents.length <= maxBytes ? stream.contents : null;
    if (
      filters.length === 1 &&
      nameOf(stream.dict.context.lookup(filters[0])) === 'FlateDecode' &&
      !stream.dict.has(PDFName.of('DecodeParms'))
    )
      return inflateBounded(stream.contents, maxBytes);
    // ponytail: other filters decode unbounded through pdf-lib; content and fonts are
    // almost always FlateDecode. Bound them too if a real file needs it.
    const bytes = decodePDFRawStream(stream).decode();
    return bytes.length <= maxBytes ? bytes : null;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Encodings
// ---------------------------------------------------------------------------

/** PDF MacRomanEncoding, codes 0x80–0xFF (0xDB is "currency" in PDF, not the euro). */
const MAC_ROMAN_HIGH =
  'ÄÅÇÉÑÖÜáàâäãåçéèêëíìîïñóòôöõúùûü†°¢£§•¶ß®©™´¨≠ÆØ∞±≤≥¥µ∂∑∏π∫ªºΩæø¿¡¬√ƒ≈∆«»… ÀÃÕŒœ–—“”‘’÷◊ÿŸ⁄¤‹›ﬁﬂ‡·‚„‰ÂÊÁËÈÍÎÏÌÓÔÒÚÛÙıˆ˜¯˘˙˚¸˝˛ˇ';

type StandardName = Parameters<typeof StandardFontEmbedder.for>[0];

interface Tables {
  /** Code → Unicode for WinAnsi and the Symbol/ZapfDingbats built-in encodings. */
  winAnsi: (string | undefined)[];
  symbol: (string | undefined)[];
  dingbats: (string | undefined)[];
  /** Glyph names of WinAnsi and Symbol (Dingbats names "a1"… are too ambiguous to include). */
  nameToUnicode: Map<string, string>;
  unicodeToName: Map<string, string>;
}
let tables: Tables | null = null;

/** Encodings and glyph names from pdf-lib's AFM data. */
function encodingTables(): Tables {
  if (tables) return tables;
  const t: Tables = {
    winAnsi: [],
    symbol: [],
    dingbats: [],
    nameToUnicode: new Map(),
    unicodeToName: new Map(),
  };
  for (const [font, codes] of [
    ['Helvetica', t.winAnsi],
    ['Symbol', t.symbol],
    ['ZapfDingbats', t.dingbats],
  ] as const) {
    const encoding = StandardFontEmbedder.for(font as StandardName).encoding;
    for (const cp of encoding.supportedCodePoints) {
      const { code, name } = encoding.encodeUnicodeCodePoint(cp);
      const text = String.fromCodePoint(cp);
      codes[code] ??= text;
      if (font === 'ZapfDingbats') continue;
      if (!t.nameToUnicode.has(name)) t.nameToUnicode.set(name, text);
      if (!t.unicodeToName.has(text)) t.unicodeToName.set(text, name);
    }
  }
  return (tables = t);
}

/** Unicode for a glyph name: AGL names in pdf-lib's tables, uniXXXX, uXXXX, "a.sc", "f_i". */
export function glyphNameToUnicode(name: string, depth = 0): string | undefined {
  const known = encodingTables().nameToUnicode.get(name);
  if (known) return known;
  const uni = /^uni((?:[0-9A-F]{4})+)$/.exec(name);
  if (uni) return String.fromCharCode(...uni[1].match(/.{4}/g)!.map((h) => parseInt(h, 16)));
  const u = /^u([0-9A-F]{4,6})$/.exec(name);
  if (u) {
    const cp = parseInt(u[1], 16);
    return cp <= 0x10ffff ? String.fromCodePoint(cp) : undefined;
  }
  if (depth > 0) return undefined;
  const dot = name.indexOf('.');
  if (dot > 0) return glyphNameToUnicode(name.slice(0, dot), 1);
  if (name.includes('_')) {
    const parts = name.split('_').map((p) => glyphNameToUnicode(p, 1));
    return parts.every(Boolean) ? parts.join('') : undefined;
  }
  return undefined;
}

type BaseEncoding = NonNullable<PdfFontDescriptor['baseEncoding']>;
const BASE_ENCODINGS: Record<string, BaseEncoding> = {
  WinAnsiEncoding: 'winansi',
  MacRomanEncoding: 'macroman',
  StandardEncoding: 'standard',
  MacExpertEncoding: 'macexpert',
};

/** Unicode per code for a base encoding (0–255). MacExpert is not mapped. */
function baseUnicode(base: BaseEncoding | 'symbol' | 'dingbats'): (string | undefined)[] {
  const t = encodingTables();
  const out: (string | undefined)[] = [];
  const ascii = (code: number) => (code >= 0x20 && code <= 0x7e ? String.fromCharCode(code) : undefined);
  for (let code = 0; code < 256; code++) {
    if (base === 'winansi' || base === 'symbol' || base === 'dingbats')
      out[code] = t[base === 'winansi' ? 'winAnsi' : base][code];
    else if (base === 'macroman') out[code] = code >= 0x80 ? MAC_ROMAN_HIGH[code - 0x80] : ascii(code);
    else if (base === 'standard')
      // ponytail: StandardEncoding's upper half (ligatures, accents) is not mapped; such
      // fonts need a ToUnicode map to be reused.
      out[code] = code === 0x27 ? '’' : code === 0x60 ? '‘' : ascii(code);
  }
  return out;
}

// ---------------------------------------------------------------------------
// CMaps (ToUnicode and embedded encodings)
// ---------------------------------------------------------------------------

const isStr = (v: Operand | undefined): v is PdfStringToken =>
  !!v && typeof v === 'object' && !Array.isArray(v) && v.type === 'string';
const codeOf = (bytes: Uint8Array) => bytes.slice(0, 4).reduce((n, b) => n * 256 + b, 0);

function utf16(bytes: Uint8Array): string {
  if (bytes.length === 1) return String.fromCharCode(bytes[0]);
  let out = '';
  for (let i = 0; i + 1 < bytes.length; i += 2) out += String.fromCharCode((bytes[i] << 8) | bytes[i + 1]);
  return out;
}

export interface ParsedCMap {
  map: Map<number, string>;
  /** Longest code (bytes) in the codespace ranges or mappings; 0 when none. */
  codeLength: number;
}

/** Parse bfchar/bfrange mappings and codespace ranges of a CMap stream. Bounded. */
export function parseCMap(bytes: Uint8Array): ParsedCMap {
  const map = new Map<number, string>();
  let codeLength = 0;
  const { ops } = tokenizeContent(bytes, { maxOps: 200_000 });
  for (const { op, args } of ops) {
    if (op === 'endcodespacerange') {
      for (const a of args) if (isStr(a)) codeLength = Math.max(codeLength, Math.min(4, a.bytes.length));
    } else if (op === 'endbfchar') {
      for (let i = 0; i + 1 < args.length && map.size < MAX_CMAP_ENTRIES; i += 2) {
        const [src, dst] = [args[i], args[i + 1]];
        if (!isStr(src) || !isStr(dst) || !src.bytes.length) continue;
        codeLength = Math.max(codeLength, Math.min(4, src.bytes.length));
        const text = utf16(dst.bytes);
        if (text) map.set(codeOf(src.bytes), text);
      }
    } else if (op === 'endbfrange') {
      for (let i = 0; i + 2 < args.length && map.size < MAX_CMAP_ENTRIES; i += 3) {
        const [lo, hi, dst] = [args[i], args[i + 1], args[i + 2]];
        if (!isStr(lo) || !isStr(hi) || !lo.bytes.length) continue;
        codeLength = Math.max(codeLength, Math.min(4, lo.bytes.length));
        const first = codeOf(lo.bytes);
        const last = Math.min(codeOf(hi.bytes), first + 0xffff);
        if (Array.isArray(dst)) {
          for (let k = 0; first + k <= last && k < dst.length && map.size < MAX_CMAP_ENTRIES; k++) {
            const item = dst[k];
            const text = isStr(item) ? utf16(item.bytes) : '';
            if (text) map.set(first + k, text);
          }
        } else if (isStr(dst)) {
          const base = utf16(dst.bytes);
          if (!base) continue;
          const head = base.slice(0, -1);
          const tail = base.charCodeAt(base.length - 1);
          for (let code = first; code <= last && map.size < MAX_CMAP_ENTRIES; code++)
            map.set(code, head + String.fromCharCode((tail + code - first) & 0xffff));
        }
      }
    }
  }
  return { map, codeLength };
}

// ---------------------------------------------------------------------------
// Embedded font programs
// ---------------------------------------------------------------------------

/** usWeightClass and the italic bit from an sfnt (TrueType/OpenType) OS/2 table. */
export function sfntStyle(bytes: Uint8Array): { weight?: number; italic: boolean; serif?: boolean } | null {
  if (bytes.length < 12) return null;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const magic = view.getUint32(0);
  if (magic !== 0x00010000 && magic !== 0x74727565 && magic !== 0x4f54544f) return null;
  const count = view.getUint16(4);
  if (12 + count * 16 > bytes.length) return null;
  for (let i = 0; i < count; i++) {
    const at = 12 + i * 16;
    if (view.getUint32(at) !== 0x4f532f32) continue;
    const offset = view.getUint32(at + 8);
    const length = view.getUint32(at + 12);
    if (length < 64 || offset + 64 > bytes.length) return null;
    const weight = view.getUint16(offset + 4);
    // Panose (Latin text: serif styles 2–10 serif, 11–15 sans), else the IBM family class (1–5, 7 serif; 8 sans).
    const familyClass = view.getUint8(offset + 30);
    const [panoseFamily, panoseSerif] = [view.getUint8(offset + 32), view.getUint8(offset + 33)];
    const serif =
      panoseFamily === 2 && panoseSerif >= 2 && panoseSerif <= 15
        ? panoseSerif <= 10
        : familyClass === 8
          ? false
          : [1, 2, 3, 4, 5, 7].includes(familyClass)
            ? true
            : undefined;
    return {
      weight: weight >= 1 && weight <= 1000 ? weight : undefined,
      italic: (view.getUint16(offset + 62) & 1) === 1,
      serif,
    };
  }
  return null;
}

// ---------------------------------------------------------------------------
// Standard 14 metrics for non-embedded fonts without /Widths
// ---------------------------------------------------------------------------

const afms = new Map<string, StandardFontEmbedder['font']>();
const afmFor = (name: string) => {
  if (!afms.has(name)) afms.set(name, StandardFontEmbedder.for(name as StandardName).font);
  return afms.get(name)!;
};

function standardFontName(base: ParsedFontName, flags: number): string {
  const family = base.family.toLowerCase().replace(/\s/g, '');
  if (family.includes('symbol')) return 'Symbol';
  if (family.includes('dingbat')) return 'ZapfDingbats';
  const style = (base.weight >= 600 ? 1 : 0) + (base.italic ? 2 : 0);
  if (/courier|mono/.test(family) || flags & 1)
    return ['Courier', 'Courier-Bold', 'Courier-Oblique', 'Courier-BoldOblique'][style];
  if ((/times|roman|serif|georgia|garamond|cambria/.test(family) && !family.includes('sans')) || flags & 2)
    return ['Times-Roman', 'Times-Bold', 'Times-Italic', 'Times-BoldItalic'][style];
  return ['Helvetica', 'Helvetica-Bold', 'Helvetica-Oblique', 'Helvetica-BoldOblique'][style];
}

// ---------------------------------------------------------------------------
// Font descriptors
// ---------------------------------------------------------------------------

const SUBTYPES: Record<string, FontSubtype> = {
  Type1: 'Type1',
  MMType1: 'MMType1',
  TrueType: 'TrueType',
  Type3: 'Type3',
  Type0: 'Type0',
};

/** Read a font dictionary into a descriptor. Never throws. */
export function readFontDescriptor(
  font: PDFDict,
  resourceName: string,
  ref?: PDFRef | null,
): PdfFontDescriptor {
  const subtype = SUBTYPES[nameOf(lookup(font, 'Subtype')) ?? ''] ?? 'unknown';
  const descendants = lookup(font, 'DescendantFonts');
  const descendant =
    subtype === 'Type0' && descendants instanceof PDFArray && descendants.size()
      ? dictOf(resolve(font, descendants.get(0)))
      : undefined;
  const cid = descendant ?? font;
  const fd = dictOf(lookup(cid, 'FontDescriptor'));
  const baseName =
    nameOf(lookup(font, 'BaseFont')) ??
    nameOf(lookup(cid, 'BaseFont')) ??
    nameOf(lookup(fd, 'FontName')) ??
    '';
  const baseFont = parseFontName(baseName);
  const flags = numberOf(lookup(fd, 'Flags')) ?? 0;

  let embedded: PdfFontDescriptor['embedded'] = null;
  let program: PDFObject | undefined;
  for (const kind of ['FontFile', 'FontFile2', 'FontFile3'] as const) {
    const stream = lookup(fd, kind);
    if (stream instanceof PDFStream) {
      embedded = { kind, subtype: nameOf(stream.dict.lookup(PDFName.of('Subtype'))) ?? null };
      program = stream;
      break;
    }
  }

  const toUnicodeStream = streamBytes(lookup(font, 'ToUnicode'), 4 << 20);
  const parsedToUnicode = toUnicodeStream ? parseCMap(toUnicodeStream) : null;
  const toUnicode = parsedToUnicode?.map.size ? parsedToUnicode.map : null;

  // Encoding, widths and code → Unicode
  let encoding: EncodingKind = 'builtin';
  let baseEncoding: PdfFontDescriptor['baseEncoding'] = null;
  let bytesPerCode: 1 | 2 = 1;
  let vertical = false;
  let firstChar = 0;
  let widths: number[] = [];
  const missingWidth = numberOf(lookup(fd, 'MissingWidth')) ?? 0;
  let defaultWidth = 1000;
  const cidWidths = new Map<number, number>();
  let fontMatrix: Matrix = [0.001, 0, 0, 0.001, 0, 0];
  const encoded: (string | undefined)[] = [];
  const glyphNames: (string | undefined)[] = [];

  if (subtype === 'Type0') {
    const enc = lookup(font, 'Encoding');
    const name = nameOf(enc);
    if (name === 'Identity-H') encoding = 'identity-h';
    else if (name === 'Identity-V') encoding = 'identity-v';
    else encoding = 'cmap';
    vertical = encoding === 'identity-v' || !!name?.endsWith('-V');
    bytesPerCode = 2;
    if (enc instanceof PDFStream) {
      const bytes = streamBytes(enc, 4 << 20);
      if (bytes && parseCMap(bytes).codeLength === 1) bytesPerCode = 1;
    }
    defaultWidth = numberOf(lookup(cid, 'DW')) ?? 1000;
    const w = lookup(cid, 'W');
    if (w instanceof PDFArray) {
      const items = w
        .asArray()
        .slice(0, MAX_WIDTHS)
        .map((item) => resolve(cid, item));
      for (let i = 0; i < items.length && cidWidths.size < MAX_WIDTHS;) {
        const first = numberOf(items[i]);
        const next = items[i + 1];
        if (first === undefined) i++;
        else if (next instanceof PDFArray) {
          const list = numberArray(cid, next) ?? [];
          for (let k = 0; k < list.length && cidWidths.size < MAX_WIDTHS; k++)
            cidWidths.set(first + k, list[k]);
          i += 2;
        } else {
          const last = numberOf(next);
          const width = numberOf(items[i + 2]);
          if (last !== undefined && width !== undefined)
            for (let c = first; c <= last && c - first < MAX_WIDTHS && cidWidths.size < MAX_WIDTHS; c++)
              cidWidths.set(c, width);
          i += 3;
        }
      }
    }
  } else {
    firstChar = Math.max(0, Math.min(255, Math.floor(numberOf(lookup(font, 'FirstChar')) ?? 0)));
    widths = numberArray(font, lookup(font, 'Widths'), 256) ?? [];
    if (subtype === 'Type3') {
      const m = numberArray(font, lookup(font, 'FontMatrix'), 6);
      if (m?.length === 6 && m[0]) fontMatrix = m as Matrix;
    }
    const enc = lookup(font, 'Encoding');
    const differences = dictOf(enc) ? lookup(dictOf(enc), 'Differences') : undefined;
    const baseName2 = nameOf(enc) ?? nameOf(lookup(dictOf(enc), 'BaseEncoding'));
    baseEncoding = baseName2 ? (BASE_ENCODINGS[baseName2] ?? null) : null;
    let base: (string | undefined)[] = [];
    if (baseEncoding) base = baseUnicode(baseEncoding);
    else if (!embedded && subtype !== 'Type3') {
      // Non-embedded fonts without /Encoding use the font's own encoding.
      const std = standardFontName(baseFont, flags);
      base = baseUnicode(std === 'Symbol' ? 'symbol' : std === 'ZapfDingbats' ? 'dingbats' : 'standard');
    }
    encoding = differences instanceof PDFArray ? 'differences' : (baseEncoding ?? 'builtin');
    for (let code = 0; code < 256; code++) encoded[code] = base[code];
    if (differences instanceof PDFArray) {
      let code = 0;
      for (const item of differences.asArray().slice(0, 1024)) {
        const value = resolve(font, item);
        const n = numberOf(value);
        if (n !== undefined) code = Math.floor(n);
        else if (value instanceof PDFName && code >= 0 && code < 256) {
          glyphNames[code] = value.decodeText();
          encoded[code] = glyphNameToUnicode(glyphNames[code]!);
          code++;
        }
      }
    }
    if (!widths.length && !embedded && subtype !== 'Type3') {
      // Standard 14 (and other non-embedded) fonts often omit /Widths: use the AFM metrics, as viewers do.
      const afm = afmFor(standardFontName(baseFont, flags));
      const t = encodingTables();
      for (let code = 0; code < 256; code++) {
        const name = glyphNames[code] ?? (encoded[code] ? t.unicodeToName.get(encoded[code]!) : undefined);
        widths[code] = (name && afm.getWidthOfGlyph(name)) || 0;
      }
      firstChar = 0;
    }
  }

  // Unicode maps
  const codeToUnicode = new Map<number, string>();
  if (subtype !== 'Type0')
    for (let code = 0; code < 256; code++) if (encoded[code]) codeToUnicode.set(code, encoded[code]!);
  if (toUnicode) for (const [code, text] of toUnicode) codeToUnicode.set(code, text);

  const isSubset = !!baseFont.subsetTag;
  const inWidths = (code: number) =>
    !widths.length || (code >= firstChar && code < firstChar + widths.length);
  // A subset only holds the glyphs it was made for; its ToUnicode map lists exactly those.
  const procs = subtype === 'Type3' ? dictOf(lookup(font, 'CharProcs')) : undefined;
  const procOf = (code: number) => (glyphNames[code] ? lookup(procs, glyphNames[code]!) : undefined);
  const eligible = (code: number) =>
    subtype === 'Type3'
      ? inWidths(code) && procOf(code) instanceof PDFStream
      : subtype === 'Type0' || isSubset
        ? !!toUnicode?.has(code)
        : inWidths(code) || !!toUnicode?.has(code);
  const fromUnicode = new Map<string, number>();
  for (const [code, text] of [...codeToUnicode].sort((a, b) => a[0] - b[0]))
    if (eligible(code) && !fromUnicode.has(text)) fromUnicode.set(text, code);
  const coverage = [...fromUnicode.keys()]
    .filter((text) => [...text].length === 1)
    .sort()
    .join('');

  // Weight and slant
  const nameWeight = baseFont.opaque ? undefined : baseFont.weight;
  const fontWeight = numberOf(lookup(fd, 'FontWeight'));
  const italicAngle = numberOf(lookup(fd, 'ItalicAngle')) ?? 0;
  const validFontWeight = fontWeight && fontWeight >= 100 && fontWeight <= 900 ? fontWeight : undefined;
  let os2: ReturnType<typeof sfntStyle> = null;
  // Read when the name says nothing, or to check a Serif flag (often set on sans fonts) against the program.
  if (
    (baseFont.opaque || flags & 2) &&
    program &&
    (embedded?.kind === 'FontFile2' || embedded?.subtype === 'OpenType')
  ) {
    const bytes = streamBytes(program, MAX_FONT_PROGRAM);
    os2 = bytes ? sfntStyle(bytes) : null;
  }
  // A Type 3 font Chromium made from a variable font is named after the family's default instance
  // ("Fraunces-9ptBlack" for a regular heading); its descriptor holds the weight really drawn.
  const rawWeight =
    (subtype === 'Type3' ? (validFontWeight ?? nameWeight) : (nameWeight ?? validFontWeight)) ??
    os2?.weight ??
    (flags & (1 << 18) ? 700 : 400);
  const weight = Math.min(900, Math.max(100, rawWeight));
  const italic = baseFont.italic || Math.abs(italicAngle) > 0.5 || !!(flags & (1 << 6)) || !!os2?.italic;

  const familyValue = lookup(fd, 'FontFamily');
  const fontFamily =
    familyValue instanceof PDFString || familyValue instanceof PDFHexString
      ? familyValue.decodeText().slice(0, 256)
      : null;
  const bbox = numberArray(font, lookup(fd, 'FontBBox'), 4);

  const descriptor: PdfFontDescriptor = {
    resourceName,
    ref: ref ? ref.toString() : null,
    baseFont,
    fontFamily,
    subtype,
    cidSubtype:
      subtype === 'Type0'
        ? ((['CIDFontType0', 'CIDFontType2'] as const).find((s) => s === nameOf(lookup(cid, 'Subtype'))) ??
          null)
        : null,
    encoding,
    baseEncoding,
    bytesPerCode,
    vertical,
    firstChar,
    widths,
    missingWidth,
    defaultWidth,
    cidWidths,
    fontMatrix,
    toUnicode,
    codeToUnicode,
    fromUnicode,
    coverage,
    embedded,
    isSubset,
    flags,
    fixedPitch: !!(flags & 1),
    serif: !!(flags & 2),
    ...(os2?.serif !== undefined ? { programSerif: os2.serif } : {}),
    symbolic: !!(flags & 4),
    italicAngle,
    ascent: numberOf(lookup(fd, 'Ascent')) ?? 0,
    descent: numberOf(lookup(fd, 'Descent')) ?? 0,
    capHeight: numberOf(lookup(fd, 'CapHeight')) ?? 0,
    xHeight: numberOf(lookup(fd, 'XHeight')) ?? 0,
    fontBBox: bbox?.length === 4 ? (bbox as [number, number, number, number]) : null,
    weight,
    italic,
    reusable: false,
    reuseIssue: null,
  };
  if (subtype === 'Type3') {
    if (!type3Programs.has(font)) {
      const glyphs: Type3Glyph[] = [];
      let readable = true;
      for (const [text, code] of fromUnicode) {
        const proc = streamBytes(procOf(code), MAX_TYPE3_PROC);
        if (!proc) readable = false;
        else glyphs.push({ text, width: widths[code - firstChar] ?? missingWidth, proc });
      }
      type3Programs.set(font, readable ? type3Program(glyphs, fontMatrix) : null);
    }
    const built = type3Programs.get(font);
    if (built) descriptor.program = built;
  }
  descriptor.reuseIssue = reuseIssue(descriptor);
  descriptor.reusable = descriptor.reuseIssue === null;
  return descriptor;
}

/** The TrueType program of each Type 3 font read so far (null when its glyphs are not plain outlines). */
const type3Programs = new WeakMap<PDFDict, Uint8Array | null>();
const MAX_TYPE3_PROC = 1 << 20;

function reuseIssue(d: PdfFontDescriptor): string | null {
  if (d.subtype === 'unknown') return 'Unknown font type.';
  // A Type 3 font is reused only when the editor can show its glyphs (plain outlines, type3-face.ts): what is
  // typed then looks in the editor as it will in the file.
  if (d.subtype === 'Type3' && !d.program)
    return 'Type 3 fonts whose glyphs are not plain outlines are not reused.';
  if (d.vertical) return 'Vertical writing is not supported.';
  if (d.subtype === 'Type0') {
    if (d.encoding !== 'identity-h') return 'Only Identity-H CID fonts can be reused.';
    if (!d.toUnicode) return 'The font has no ToUnicode map.';
    return null;
  }
  if (d.isSubset && !d.toUnicode) return 'The subset has no ToUnicode map, so its glyphs are unknown.';
  if (!d.fromUnicode.size) return 'The font encoding has no usable Unicode mapping.';
  return null;
}

// ---------------------------------------------------------------------------
// Codes, widths and text
// ---------------------------------------------------------------------------

/** Split shown bytes into character codes (1 or 2 bytes; a trailing odd byte is its own code). */
function splitCodes(d: PdfFontDescriptor, bytes: Uint8Array): { code: number; length: number }[] {
  const out: { code: number; length: number }[] = [];
  if (d.bytesPerCode === 1) for (const b of bytes) out.push({ code: b, length: 1 });
  else
    for (let i = 0; i < bytes.length; i += 2)
      out.push(
        i + 1 < bytes.length
          ? { code: (bytes[i] << 8) | bytes[i + 1], length: 2 }
          : { code: bytes[i], length: 1 },
      );
  return out;
}

/** Horizontal advance of a code in text space for a font size of 1. */
export function glyphWidth(d: PdfFontDescriptor, code: number): number {
  if (d.subtype === 'Type0') return (d.cidWidths.get(code) ?? d.defaultWidth) / 1000;
  const w = (code >= d.firstChar ? d.widths[code - d.firstChar] : undefined) ?? d.missingWidth;
  return d.subtype === 'Type3' ? w * d.fontMatrix[0] : w / 1000;
}

/** Adapter for interpretContent's font callback. */
function fontMetrics(d: PdfFontDescriptor): FontMetrics {
  return { codes: (bytes) => splitCodes(d, bytes), width: (code) => glyphWidth(d, code) };
}

/** Text of shown bytes; codes without a mapping become U+FFFD. */
export function decodeText(d: PdfFontDescriptor, bytes: Uint8Array): string {
  return splitCodes(d, bytes)
    .map(({ code }) => d.codeToUnicode.get(code) ?? '�')
    .join('');
}

/**
 * Characters new text may be written with in a reusable font → [code, advance at size 1]. On top of
 * `fromUnicode`, a visible character needs a non-zero width: subset producers zero the widths of codes
 * whose glyphs they dropped. Empty when the font cannot be reused.
 */
export function reusableGlyphs(d: PdfFontDescriptor): Map<string, readonly [number, number]> {
  const out = new Map<string, readonly [number, number]>();
  if (!d.reusable) return out;
  for (const [text, code] of d.fromUnicode) {
    if ([...text].length !== 1) continue;
    const width = glyphWidth(d, code);
    if (Number.isFinite(width) && width >= 0 && (width > 0 || /\s/.test(text))) out.set(text, [code, width]);
  }
  return out;
}

/** Encode text with the font's own codes. `missing` lists characters the font cannot show. */
export function encodeText(d: PdfFontDescriptor, text: string): { bytes: Uint8Array; missing: string[] } {
  const out: number[] = [];
  const missing = new Set<string>();
  for (const ch of text) {
    const code = d.fromUnicode.get(ch);
    if (code === undefined) missing.add(ch);
    else if (d.bytesPerCode === 2) out.push((code >> 8) & 0xff, code & 0xff);
    else out.push(code & 0xff);
  }
  return { bytes: Uint8Array.from(out), missing: [...missing] };
}

// ---------------------------------------------------------------------------
// Pages
// ---------------------------------------------------------------------------

/** Font descriptors of a resources dictionary, by resource name. */
export function readResourceFonts(resources: PDFDict | undefined): Map<string, PdfFontDescriptor> {
  const out = new Map<string, PdfFontDescriptor>();
  const fonts = dictOf(lookup(resources, 'Font'));
  if (!fonts) return out;
  for (const [key, value] of fonts.entries()) {
    if (out.size >= MAX_FONTS) break;
    const dict = dictOf(resolve(fonts, value));
    if (dict)
      out.set(
        key.decodeText(),
        readFontDescriptor(dict, key.decodeText(), value instanceof PDFRef ? value : null),
      );
  }
  return out;
}

/**
 * The page's content streams, decoded within one size budget for all of them: null for a part that cannot be decoded
 * (or no longer fits the budget).
 */
export function pageContentParts(page: PDFPage): (Uint8Array | null)[] {
  let contents: PDFObject | undefined;
  try {
    contents = page.node.Contents();
  } catch {
    return [null];
  }
  const parts = contents instanceof PDFArray ? contents.asArray() : contents ? [contents] : [];
  let total = 0;
  return parts.map((part) => {
    const bytes = streamBytes(resolve(page.node, part), MAX_STREAM - total);
    if (bytes) total += bytes.length + 1;
    return bytes;
  });
}

/** The page's content streams, decoded and joined (byte offsets in scans refer to this buffer). */
export function pageContentBytes(page: PDFPage): Uint8Array {
  return concat(pageContentParts(page).flatMap((bytes) => (bytes ? [bytes, Uint8Array.of(0x0a)] : [])));
}

export function colorSpaceKind(owner: PDFDict, value: PDFObject | undefined): ColorSpaceKind | null {
  const name = nameOf(value);
  if (name)
    return name === 'DeviceGray'
      ? 'gray'
      : name === 'DeviceRGB'
        ? 'rgb'
        : name === 'DeviceCMYK'
          ? 'cmyk'
          : 'other';
  if (!(value instanceof PDFArray) || !value.size()) return null;
  const family = nameOf(resolve(owner, value.get(0)));
  if (family === 'CalRGB') return 'rgb';
  if (family === 'CalGray') return 'gray';
  if (family === 'ICCBased') {
    const stream = resolve(owner, value.get(1));
    const n = stream instanceof PDFStream ? numberOf(stream.dict.lookup(PDFName.of('N'))) : undefined;
    return n === 1 ? 'gray' : n === 3 ? 'rgb' : n === 4 ? 'cmyk' : 'other';
  }
  return 'other';
}

/** Key of a form path in PageTextScan.fonts (JSON, so names cannot collide). */
export const pathKey = (path: readonly string[]) => JSON.stringify(path);

export interface PageTextScan extends InterpretResult {
  /** Font descriptors used by the shows, by pathKey(show.path) and resource name. */
  fonts: Map<string, Map<string, PdfFontDescriptor>>;
  /** The decoded page content the page-level byte ranges refer to. */
  content: Uint8Array;
}

/**
 * Every text show on a page with its font descriptor, colour, alpha and glyph positions,
 * following form XObjects. Heavy: run it in a worker.
 */
export function scanPageText(
  page: PDFPage,
  options: {
    maxDepth?: number;
    maxOps?: number;
    /** Metrics for font resources the file does not hold yet (a font embedded when the file is saved). */
    metrics?: (name: string) => FontMetrics | undefined;
  } = {},
): PageTextScan {
  const resources = new Map<string, PDFDict | undefined>();
  try {
    resources.set(pathKey([]), page.node.Resources());
  } catch {
    resources.set(pathKey([]), undefined);
  }
  const fonts = new Map<string, Map<string, PdfFontDescriptor>>();
  const entry = (path: readonly string[], group: string, name: string) => {
    const dict = dictOf(lookup(resources.get(pathKey(path)), group));
    if (!dict) return { dict: undefined, raw: undefined, value: undefined };
    const raw = dict.get(PDFName.of(name));
    return { dict, raw, value: resolve(dict, raw) };
  };
  const content = pageContentBytes(page);
  const result = interpretContent(content, {
    ...options,
    font: (name, path) => {
      const given = options.metrics?.(name);
      if (given) return given;
      const key = pathKey(path);
      let map = fonts.get(key);
      if (!map) fonts.set(key, (map = new Map()));
      if (!map.has(name)) {
        const { raw, value } = entry(path, 'Font', name);
        if (!(value instanceof PDFDict) || map.size >= MAX_FONTS) return null;
        map.set(name, readFontDescriptor(value, name, raw instanceof PDFRef ? raw : null));
      }
      return fontMetrics(map.get(name)!);
    },
    extGState: (name, path) => {
      const state = dictOf(entry(path, 'ExtGState', name).value);
      return state
        ? {
            ca: numberOf(lookup(state, 'ca')),
            CA: numberOf(lookup(state, 'CA')),
            LW: numberOf(lookup(state, 'LW')),
          }
        : null;
    },
    colorSpace: (name, path) => {
      const { dict, value } = entry(path, 'ColorSpace', name);
      return dict ? colorSpaceKind(dict, value) : null;
    },
    xobject: (name, path) => {
      const { value } = entry(path, 'XObject', name);
      if (!(value instanceof PDFStream)) return null;
      const subtype = nameOf(value.dict.lookup(PDFName.of('Subtype')));
      if (subtype === 'Image') return 'image';
      if (subtype !== 'Form') return null;
      const bytes = streamBytes(value);
      if (!bytes) return null;
      const own = dictOf(lookup(value.dict, 'Resources'));
      resources.set(pathKey([...path, name]), own ?? resources.get(pathKey(path)));
      const matrix = numberArray(value.dict, lookup(value.dict, 'Matrix'), 6);
      return { content: bytes, matrix: matrix?.length === 6 ? matrix : undefined };
    },
  });
  return { ...result, fonts, content };
}
