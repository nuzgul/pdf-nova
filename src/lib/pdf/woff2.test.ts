/**
 * woff2ToSfnt on the WOFF2 files in the repository: every glyph of the plain font it writes must draw exactly what
 * fontkit's own WOFF2 glyph decoder draws, and the font must survive the trip through the PDF export.
 */
import { readFileSync } from 'node:fs';
import fontkit from '@pdf-lib/fontkit';
import { decodePDFRawStream, PDFDocument, PDFRawStream } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import { renderPage } from '../../../tests/support/pdf-inspect';
import { applyEdits } from './edit';
import type { EmbeddedFont, TextObject } from './editor-model';
import { MAX_FONT_BYTES, validateUploadedFont } from './font-validation';
import { isWoff2, reconstructGlyf, woff2ToSfnt } from './woff2';

const read = (path: string) => new Uint8Array(readFileSync(path));
/** Real WOFF2 files: three OFL signature fonts and the two display fonts of the home page. */
const FILES = [
  'public/fonts/signature/caveat.woff2',
  'public/fonts/signature/dancing-script.woff2',
  'public/fonts/signature/great-vibes.woff2',
  'src/styles/fonts/home/hanken-grotesk-latin.woff2',
  'src/styles/fonts/home/space-grotesk-latin.woff2',
];

interface DecodedGlyph {
  numberOfContours?: number;
}
/** The slice of a fontkit font the tests read (its type definitions leave out the directory and _decode). */
interface Woff2Font {
  numGlyphs: number;
  glyphForCodePoint(codePoint: number): { path: { toSVG(): string } };
  unitsPerEm: number;
  getGlyph(id: number): { path: { toSVG(): string }; advanceWidth: number; _decode(): DecodedGlyph | null };
  directory: { tables: Record<string, { transformed?: boolean; length: number }> };
  head: { indexToLocFormat: number };
}
const open = (bytes: Uint8Array) => fontkit.create(bytes) as unknown as Woff2Font;

describe('woff2ToSfnt', () => {
  it.each(FILES)('writes a plain font that draws every glyph of %s as the WOFF2 decoder does', (file) => {
    const source = read(file);
    expect(isWoff2(source)).toBe(true);
    const original = open(source);
    // These files store glyf and loca transformed: pdf-lib's subsetter cannot read them as they are.
    expect(original.directory.tables.glyf.transformed).toBe(true);

    const plain = woff2ToSfnt(source);
    expect(isWoff2(plain)).toBe(false);
    const converted = open(plain);
    expect(converted.directory.tables.glyf.transformed).toBeUndefined();
    expect(converted.numGlyphs).toBe(original.numGlyphs);
    expect(converted.unitsPerEm).toBe(original.unitsPerEm);
    // head says which loca format was written.
    const loca = converted.directory.tables.loca.length;
    expect(loca).toBe((converted.numGlyphs + 1) * (converted.head.indexToLocFormat ? 4 : 2));

    let composites = 0;
    let drawn = 0;
    for (let id = 0; id < original.numGlyphs; id++) {
      const was = original.getGlyph(id);
      const now = converted.getGlyph(id);
      if ((was._decode()?.numberOfContours ?? 0) < 0) composites++;
      expect(now.path.toSVG(), `glyph ${id}`).toBe(was.path.toSVG());
      expect(now.advanceWidth, `glyph ${id}`).toBe(was.advanceWidth);
      if (was.path.toSVG()) drawn++;
    }
    // The fonts have glyphs worth drawing, and the home page fonts have composite (accented) glyphs.
    expect(drawn).toBeGreaterThan(20);
    if (file.includes('grotesk')) expect(composites).toBeGreaterThan(0);
  });

  it('writes a valid SFNT: whole-file checksum, embedding permissions and table order', () => {
    const plain = woff2ToSfnt(read(FILES[0]));
    const view = new DataView(plain.buffer, plain.byteOffset, plain.byteLength);
    let sum = 0;
    for (let i = 0; i < plain.length; i += 4) sum = (sum + view.getUint32(i)) >>> 0;
    expect(sum).toBe(0xb1b0afba);
    expect(validateUploadedFont(plain)).toEqual({ subset: true });
    const tags = Array.from({ length: view.getUint16(4) }, (_, i) =>
      String.fromCharCode(...plain.subarray(12 + i * 16, 16 + i * 16)),
    );
    expect(tags).toEqual([...tags].sort());
    expect(tags).toEqual(expect.arrayContaining(['cmap', 'glyf', 'head', 'loca', 'maxp']));
  });

  it('refuses damaged, truncated and over-large files with a message', () => {
    const source = read(FILES[0]);
    expect(() => woff2ToSfnt(source.slice(0, 200))).toThrow(/could not be decoded|damaged/);
    const damaged = source.slice();
    damaged.fill(0xa5, 400, 600);
    expect(() => woff2ToSfnt(damaged)).toThrow(/could not be decoded|damaged/);
    expect(() => woff2ToSfnt(new Uint8Array(40))).toThrow(/could not be decoded/);

    // A header and a directory that claim a 6 MB table: refused before anything is decompressed.
    const big = new Uint8Array(48 + 5 + 8);
    const view = new DataView(big.buffer);
    view.setUint32(0, 0x774f4632);
    view.setUint32(4, 0x00010000);
    view.setUint32(8, big.length);
    view.setUint16(12, 1);
    view.setUint32(16, 6_000_000);
    view.setUint32(20, 8);
    big.set([0x00, 0x83, 0x8d, 0xaf, 0x00], 48); // 'cmap', length 6_000_000 as a base-128 number
    expect(() => woff2ToSfnt(big)).toThrow(/larger than 5 MB once decoded/);
    expect(MAX_FONT_BYTES).toBe(5 * 1024 * 1024);
  });
});

describe('reconstructGlyf on a hand-built transformed glyf table', () => {
  /**
   * Three glyphs: a triangle with two instruction bytes and the overlap flag; a composite that places glyph 0 at
   * (50, 60) with an explicit bounding box; an empty glyph. Streams as WOFF2 §5.1 lays them out.
   */
  function transformed(indexFormat: number) {
    const u16 = (...v: number[]) => v.flatMap((n) => [(n >> 8) & 0xff, n & 0xff]);
    const u32 = (n: number) => [...u16(n >>> 16), ...u16(n & 0xffff)];
    const streams = [
      u16(1, 0xffff, 0), // nContour: one contour, composite, empty
      [3], // nPoints: three points in the contour
      [11, 1, 10], // flags: (+100, 0), (0, +200), (-100, 0), all on-curve
      [100, 200, 100, 2], // coordinate bytes, then the instruction length (255UInt16)
      u16(0x0003, 0, 50, 60), // composite: ARG_WORDS | ARGS_ARE_XY_VALUES, glyph 0, dx 50, dy 60
      [0x40, 0, 0, 0, ...u16(50, 60, 150, 260)], // bbox: bitmap (glyph 1 has one), then its four values
      [0xb0, 0x00], // instructions of glyph 0
    ];
    return new Uint8Array([
      ...u16(0, 1, 3, indexFormat), // reserved, optionFlags (overlap bitmap), numGlyphs, indexFormat
      ...streams.flatMap((s) => u32(s.length)),
      ...streams.flat(),
      0x80, // overlap bitmap: glyph 0
    ]);
  }

  const triangle = [
    ...[0, 1, 0, 0, 0, 0, 0, 100, 0, 200], // 1 contour, bbox (0, 0, 100, 200)
    ...[0, 2], // contour ends at point 2
    ...[0, 2, 0xb0, 0x00], // instructions
    ...[0x73, 0x35, 0x23], // flags: first point has OVERLAP_SIMPLE
    ...[100, 100], // x deltas: +100 and -100 (the second point has the same x, nothing stored)
    ...[200], // y deltas
  ];

  it.each([0, 1])('writes the glyph data and the loca format %i the table asks for', (indexFormat) => {
    const { glyf, loca, indexFormat: format } = reconstructGlyf(transformed(indexFormat));
    expect(format).toBe(indexFormat);
    const glyph0 = Array.from(glyf.subarray(0, 24));
    // Triangle: x deltas are 100 and -100 (stored as 100, 100 with the sign in the flags), y delta 200.
    expect(glyph0.slice(0, triangle.length)).toEqual(triangle);
    expect(glyph0.slice(triangle.length)).toEqual([0, 0]); // padded to 4 bytes
    const glyph1 = Array.from(glyf.subarray(24, 44));
    expect(glyph1).toEqual([
      ...[0xff, 0xff, 0, 50, 0, 60, 0, 150, 1, 4], // composite header with the stored bbox
      ...[0, 3, 0, 0, 0, 50, 0, 60], // component record, as stored
      ...[0, 0], // padding
    ]);
    expect(glyf.length).toBe(44); // the empty glyph has no data
    const offsets = [0, 24, 44, 44];
    const view = new DataView(loca.buffer);
    expect(
      Array.from(offsets, (_, i) => (indexFormat ? view.getUint32(i * 4) : view.getUint16(i * 2) * 2)),
    ).toEqual(offsets);
    expect(loca.length).toBe(offsets.length * (indexFormat ? 4 : 2));
  });

  it('refuses a table that runs out of data or claims an impossible loca format', () => {
    const table = transformed(0);
    expect(() => reconstructGlyf(table.slice(0, table.length - 40))).toThrow(/damaged/);
    const bad = table.slice();
    bad[7] = 2; // indexFormat 2
    expect(() => reconstructGlyf(bad)).toThrow(/damaged/);
  });
});

/** The glyph outlines of every font program embedded in a PDF, as SVG paths of its glyph ids. */
async function embeddedOutlines(pdf: Uint8Array) {
  const doc = await PDFDocument.load(pdf);
  const programs: string[][] = [];
  for (const [, object] of doc.context.enumerateIndirectObjects()) {
    if (!(object instanceof PDFRawStream)) continue;
    const data = Buffer.from(decodePDFRawStream(object).decode());
    if (data.length < 12 || (data.readUInt32BE(0) !== 0x00010000 && data.toString('latin1', 0, 4) !== 'true'))
      continue;
    const font = open(data);
    programs.push(Array.from({ length: font.numGlyphs }, (_, id) => font.getGlyph(id).path.toSVG()));
  }
  return programs;
}

describe('an uploaded WOFF or WOFF2 font in the exported PDF', () => {
  const text = (embeddedFont: EmbeddedFont, over: Partial<TextObject> = {}): TextObject => ({
    id: 't',
    type: 'text',
    page: 0,
    text: 'Hello',
    x: 20,
    y: 30,
    w: 260,
    h: 70,
    font: 'Helvetica',
    size: 40,
    bold: false,
    italic: false,
    underline: false,
    color: '#000000',
    align: 'left',
    embeddedFont,
    ...over,
  });
  const upload = (bytes: Uint8Array): EmbeddedFont => ({
    id: 'upload',
    name: 'Uploaded',
    bytes,
    bold: false,
    italic: false,
    ...validateUploadedFont(bytes),
  });
  const blank = async () => {
    const doc = await PDFDocument.create();
    doc.addPage([300, 140]);
    return doc.save();
  };
  /** Ink on the white page: pixels clearly darker than the paper. */
  const ink = async (pdf: Uint8Array) => {
    const { data } = await renderPage(pdf);
    let pixels = 0;
    for (let i = 0; i < data.length; i += 4) if (data[i] < 128) pixels++;
    return pixels;
  };

  it.each([
    ['WOFF2 (converted when uploaded)', FILES[0], true],
    ['WOFF 1', 'public/fonts/library/arimo/arimo-400-normal.woff', false],
  ])('keeps the outlines of the characters written: %s', async (_, file, convert) => {
    const source = read(file);
    const original = open(source);
    const out = await applyEdits(await blank(), [text(upload(convert ? woff2ToSfnt(source) : source))]);

    const [subset] = await embeddedOutlines(out);
    expect(subset).toBeDefined();
    for (const ch of 'Helo') {
      const path = original.glyphForCodePoint(ch.codePointAt(0)!).path.toSVG();
      expect(path.length).toBeGreaterThan(20);
      expect(subset).toContain(path);
    }
    expect(await ink(out)).toBeGreaterThan(300);
  });

  it('is needed: the WOFF2 bytes embedded as they are export glyphs with no outline', async () => {
    // Bypasses validateUploadedFont (a library face is trusted) to show what the raw file does to the export.
    const raw = { ...upload(woff2ToSfnt(read(FILES[0]))), bytes: read(FILES[0]), library: true };
    const out = await applyEdits(await blank(), [text(raw)]);
    const [subset] = await embeddedOutlines(out);
    const original = open(read(FILES[0]));
    for (const ch of 'Helo')
      expect(subset).not.toContain(original.glyphForCodePoint(ch.codePointAt(0)!).path.toSVG());
    expect(await ink(out)).toBe(0);
  });

  it('is what the validator expects: the raw WOFF2 file is not accepted as a font program', () => {
    expect(() => validateUploadedFont(read(FILES[0]))).toThrow(/WOFF2/);
  });
});
