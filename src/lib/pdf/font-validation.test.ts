import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { decodePDFRawStream, PDFDocument, PDFRawStream } from 'pdf-lib';
import { applyEdits } from './edit';
import type { EmbeddedFont, TextObject } from './editor-model';
import { checkEmbeddingFlags, MAX_FONT_BYTES, validateUploadedFont } from './font-validation';
import { woff2ToSfnt } from './woff2';

const read = (path: string) => new Uint8Array(readFileSync(path));
const TTF = read('node_modules/pdfjs-dist/standard_fonts/LiberationSans-Regular.ttf');
/** A real WOFF2 file (OFL Caveat) and a real WOFF 1 file (OFL Arimo). */
const WOFF2 = read('public/fonts/signature/caveat.woff2');
const WOFF1 = read('public/fonts/library/arimo/arimo-400-normal.woff');

/** Rewrap an SFNT as WOFF 1 with stored (uncompressed) tables, optionally replacing the OS/2 fsType. */
function toWoff(sfnt: Uint8Array, fsType?: number, extra: { origLength?: number } = {}): Uint8Array {
  const view = new DataView(sfnt.buffer, sfnt.byteOffset, sfnt.byteLength);
  const count = view.getUint16(4);
  const tables = Array.from({ length: count }, (_, i) => {
    const at = 12 + i * 16;
    return {
      tag: view.getUint32(at),
      checksum: view.getUint32(at + 4),
      data: sfnt.slice(view.getUint32(at + 8), view.getUint32(at + 8) + view.getUint32(at + 12)),
    };
  });
  const os2 = tables.find((t) => t.tag === 0x4f532f32);
  if (fsType !== undefined && os2) new DataView(os2.data.buffer).setUint16(8, fsType);
  const padded = (n: number) => (n + 3) & ~3;
  const dataStart = 44 + count * 20;
  const total = dataStart + tables.reduce((sum, t) => sum + padded(t.data.length), 0);
  const out = new Uint8Array(total);
  const dv = new DataView(out.buffer);
  dv.setUint32(0, 0x774f4646);
  dv.setUint32(4, view.getUint32(0));
  dv.setUint32(8, total);
  dv.setUint16(12, count);
  dv.setUint32(16, 12 + count * 16 + tables.reduce((sum, t) => sum + padded(t.data.length), 0));
  let offset = dataStart;
  tables.forEach((t, i) => {
    const at = 44 + i * 20;
    dv.setUint32(at, t.tag);
    dv.setUint32(at + 4, offset);
    dv.setUint32(at + 8, t.data.length);
    dv.setUint32(at + 12, i === 0 && extra.origLength ? extra.origLength : t.data.length);
    dv.setUint32(at + 16, t.checksum);
    out.set(t.data, offset);
    offset += padded(t.data.length);
  });
  return out;
}

describe('checkEmbeddingFlags (OS/2 fsType)', () => {
  it('allows installable and editable embedding, and reports whether subsetting is allowed', () => {
    expect(checkEmbeddingFlags(0)).toEqual({ subset: true });
    expect(checkEmbeddingFlags(0x0008)).toEqual({ subset: true });
    expect(checkEmbeddingFlags(0x0108)).toEqual({ subset: false });
  });
  it('refuses restricted, bitmap-only and preview/print-only fonts', () => {
    expect(() => checkEmbeddingFlags(0x0002)).toThrow(/prohibits/);
    expect(() => checkEmbeddingFlags(0x0200)).toThrow(/prohibits/);
    expect(() => checkEmbeddingFlags(0x0004)).toThrow(/preview\/print/);
  });
});

describe('validateUploadedFont', () => {
  it('rejects files that are not fonts, and files over the size limit', () => {
    expect(() => validateUploadedFont(new Uint8Array(20))).toThrow(/WOFF2 font/);
    expect(() => validateUploadedFont(new Uint8Array(MAX_FONT_BYTES + 1))).toThrow(/5 MB/);
  });

  it('still accepts a TTF and applies the fsType rules to its OS/2 table', () => {
    expect(validateUploadedFont(TTF)).toEqual({ subset: true });
  });

  describe('WOFF', () => {
    it('accepts a WOFF file whose licence allows embedding', () => {
      expect(validateUploadedFont(WOFF1)).toEqual({ subset: true });
      expect(validateUploadedFont(toWoff(TTF))).toEqual({ subset: true });
      expect(validateUploadedFont(toWoff(TTF, 0x0008))).toEqual({ subset: true });
    });
    it('applies the OS/2 fsType rules to the decoded table', () => {
      expect(() => validateUploadedFont(toWoff(TTF, 0x0002))).toThrow(/prohibits/);
      expect(() => validateUploadedFont(toWoff(TTF, 0x0200))).toThrow(/prohibits/);
      expect(() => validateUploadedFont(toWoff(TTF, 0x0004))).toThrow(/preview\/print/);
    });
    it('refuses a font that forbids subsetting: a WOFF file cannot be embedded whole', () => {
      expect(() => validateUploadedFont(toWoff(TTF, 0x0100))).toThrow(/cannot be subset/);
    });
    it('applies the size limit to the decoded font before decompressing it', () => {
      expect(() => validateUploadedFont(toWoff(TTF, undefined, { origLength: MAX_FONT_BYTES }))).toThrow(
        /5 MB once decoded/,
      );
    });
    it('reports a damaged file instead of throwing a decoder error', () => {
      expect(() => validateUploadedFont(WOFF1.slice(0, 30))).toThrow(/table directory/);
      const damaged = WOFF1.slice();
      damaged.fill(0xff, 44, 44 + 20 * 4);
      expect(() => validateUploadedFont(damaged)).toThrow(/decoded|invalid|embedding/);
    });
  });

  describe('WOFF2', () => {
    it('accepts the plain font a WOFF2 file converts to, under the same licence rules', () => {
      expect(validateUploadedFont(woff2ToSfnt(WOFF2))).toEqual({ subset: true });
    });
    it('refuses the WOFF2 bytes themselves: embedded as they are they export empty glyphs', () => {
      expect(() => validateUploadedFont(WOFF2)).toThrow(/WOFF2 font was not converted/);
    });
    it('reports a truncated WOFF2 file honestly', () => {
      expect(() => woff2ToSfnt(WOFF2.slice(0, 200))).toThrow(/decoded/);
    });
  });
});

/** The first four bytes of every stream in a PDF: an embedded TrueType program starts with "true" or 0x00010000. */
async function streamMagics(bytes: Uint8Array) {
  const pdf = await PDFDocument.load(bytes);
  return pdf.context
    .enumerateIndirectObjects()
    .map(([, object]) => object)
    .filter((object): object is PDFRawStream => object instanceof PDFRawStream)
    .map((stream) => Buffer.from(decodePDFRawStream(stream).decode().slice(0, 4)).toString('latin1'));
}

describe('an uploaded WOFF or WOFF2 font is exported as a font program, never as WOFF', () => {
  it.each([
    ['WOFF', WOFF1],
    ['WOFF2 (converted when uploaded)', woff2ToSfnt(WOFF2)],
  ])('%s', async (_, bytes) => {
    const font: EmbeddedFont = {
      id: 'upload',
      name: 'Uploaded',
      bytes,
      bold: false,
      italic: false,
      ...validateUploadedFont(bytes),
    };
    const text: TextObject = {
      id: 't',
      type: 'text',
      page: 0,
      text: 'Hello',
      x: 20,
      y: 20,
      w: 200,
      h: 30,
      font: 'Helvetica',
      size: 18,
      bold: false,
      italic: false,
      underline: false,
      color: '#000000',
      align: 'left',
      embeddedFont: font,
    };
    const blank = await PDFDocument.create();
    blank.addPage([300, 200]);
    const magics = await streamMagics(await applyEdits(await blank.save(), [text]));
    expect(magics).toContain('true');
    expect(magics).not.toContain('wOFF');
    expect(magics).not.toContain('wOF2');
  });
});
