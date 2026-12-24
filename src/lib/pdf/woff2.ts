/**
 * WOFF2 → plain SFNT (TTF/OTF font program), so an uploaded WOFF2 font can be embedded in a PDF.
 *
 * Why: pdf-lib's subsetter copies glyph outlines straight out of the font's `glyf` table using the `loca`
 * offsets. A WOFF2 file normally stores both tables TRANSFORMED (W3C WOFF2 §5), so the subset it writes has
 * empty glyphs. Brotli and the table directory come from fontkit (already installed); the glyf and loca
 * reconstruction below follows the specification and is checked against fontkit's own glyph decoder in
 * woff2.test.ts. Instructions, composite records and bounding boxes are kept as stored.
 *
 * Untrusted input: every read is bounds checked, the decoded size is checked from the table directory before
 * anything is decompressed, and the rebuilt tables are capped at MAX_FONT_BYTES.
 */
import fontkit from '@pdf-lib/fontkit';
import { unzlibSync } from 'fflate';
import { MAX_FONT_BYTES } from './font-validation';

const WOFF2 = 0x774f4632; // 'wOF2'
const TTC = 0x74746366; // 'ttcf'
const TOO_BIG = 'This font is larger than 5 MB once decoded. Use a smaller font file.';

/** The slice of fontkit's WOFF2Font this file reads (the type definitions do not cover it). */
interface Woff2Font {
  directory: { flavor: number; tables: Record<string, Entry> };
  stream: { buffer: Uint8Array };
  _decompress(): void;
}
interface Entry {
  tag: string;
  /** Offset in the decompressed data, set by _decompress(). */
  offset: number;
  /** Length of the table once decoded. */
  length: number;
  transformed?: boolean;
  transformLength?: number;
}

/** An error whose message is meant for the person who uploaded the font. */
class Woff2Error extends Error {}
const invalid = () => new Woff2Error('This WOFF2 font is damaged and could not be decoded.');

/** Big-endian reads that throw instead of running past the end. */
class Reader {
  pos = 0;
  private view: DataView;
  constructor(readonly data: Uint8Array) {
    this.view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  }
  get left() {
    return this.data.length - this.pos;
  }
  u8() {
    if (this.left < 1) throw invalid();
    return this.data[this.pos++];
  }
  u16() {
    if (this.left < 2) throw invalid();
    this.pos += 2;
    return this.view.getUint16(this.pos - 2);
  }
  i16() {
    if (this.left < 2) throw invalid();
    this.pos += 2;
    return this.view.getInt16(this.pos - 2);
  }
  u32() {
    if (this.left < 4) throw invalid();
    this.pos += 4;
    return this.view.getUint32(this.pos - 4);
  }
  bytes(n: number) {
    if (n < 0 || this.left < n) throw invalid();
    this.pos += n;
    return this.data.subarray(this.pos - n, this.pos);
  }
  /** WOFF2 "255UInt16". */
  u255() {
    const code = this.u8();
    if (code === 253) return this.u16();
    if (code === 255) return this.u8() + 253;
    if (code === 254) return this.u8() + 506;
    return code;
  }
}

/** Collects the pieces of a rebuilt table, refusing to grow past MAX_FONT_BYTES. */
class Writer {
  private chunks: Uint8Array[] = [];
  length = 0;
  push(bytes: Uint8Array) {
    this.length += bytes.length;
    if (this.length > MAX_FONT_BYTES) throw new Woff2Error(TOO_BIG);
    this.chunks.push(bytes);
  }
  finish() {
    const out = new Uint8Array(this.length);
    let at = 0;
    for (const chunk of this.chunks) {
      out.set(chunk, at);
      at += chunk.length;
    }
    return out;
  }
}

const sign = (flag: number, value: number) => (flag & 1 ? value : -value);

/** Point deltas of the glyph stream ("triplet encoding", WOFF2 §5.2) as absolute coordinates. */
function points(flags: Reader, glyphs: Reader, count: number) {
  const out: { x: number; y: number; on: boolean }[] = [];
  let x = 0;
  let y = 0;
  for (let i = 0; i < count; i++) {
    let flag = flags.u8();
    const on = !(flag & 0x80);
    flag &= 0x7f;
    let dx: number;
    let dy: number;
    if (flag < 10) {
      dx = 0;
      dy = sign(flag, ((flag & 14) << 7) + glyphs.u8());
    } else if (flag < 20) {
      dx = sign(flag, (((flag - 10) & 14) << 7) + glyphs.u8());
      dy = 0;
    } else if (flag < 84) {
      const b0 = flag - 20;
      const b1 = glyphs.u8();
      dx = sign(flag, 1 + (b0 & 0x30) + (b1 >> 4));
      dy = sign(flag >> 1, 1 + ((b0 & 0x0c) << 2) + (b1 & 0x0f));
    } else if (flag < 120) {
      const b0 = flag - 84;
      dx = sign(flag, 1 + (Math.floor(b0 / 12) << 8) + glyphs.u8());
      dy = sign(flag >> 1, 1 + (((b0 % 12) >> 2) << 8) + glyphs.u8());
    } else if (flag < 124) {
      const b1 = glyphs.u8();
      const b2 = glyphs.u8();
      dx = sign(flag, (b1 << 4) + (b2 >> 4));
      dy = sign(flag >> 1, ((b2 & 0x0f) << 8) + glyphs.u8());
    } else {
      dx = sign(flag, glyphs.u16());
      dy = sign(flag >> 1, glyphs.u16());
    }
    x += dx;
    y += dy;
    out.push({ x, y, on });
  }
  return out;
}

const ARG_WORDS = 0x0001;
const HAVE_SCALE = 0x0008;
const MORE_COMPONENTS = 0x0020;
const HAVE_XY_SCALE = 0x0040;
const HAVE_2X2 = 0x0080;
const HAVE_INSTRUCTIONS = 0x0100;

/** One composite glyph's component records, exactly as stored, and whether instructions follow them. */
function composite(r: Reader) {
  const start = r.pos;
  let flags: number;
  let instructions = false;
  do {
    flags = r.u16();
    r.bytes(2); // glyph index
    r.bytes(flags & ARG_WORDS ? 4 : 2);
    if (flags & HAVE_SCALE) r.bytes(2);
    else if (flags & HAVE_XY_SCALE) r.bytes(4);
    else if (flags & HAVE_2X2) r.bytes(8);
    if (flags & HAVE_INSTRUCTIONS) instructions = true;
  } while (flags & MORE_COMPONENTS);
  return { records: r.data.subarray(start, r.pos), instructions };
}

/** A simple glyph in `glyf` form: header, contour ends, instructions, flags and coordinates. */
function simpleGlyph(
  contours: number[],
  pts: { x: number; y: number; on: boolean }[],
  instructions: Uint8Array,
  box: [number, number, number, number],
  overlap: boolean,
) {
  const flags: number[] = [];
  const xs: number[] = [];
  const ys: number[] = [];
  let px = 0;
  let py = 0;
  pts.forEach((p, i) => {
    let flag = (p.on ? 0x01 : 0) | (overlap && i === 0 ? 0x40 : 0);
    const dx = p.x - px;
    const dy = p.y - py;
    if (Math.abs(dx) > 0x7fff || Math.abs(dy) > 0x7fff) throw invalid();
    if (dx === 0) flag |= 0x10;
    else if (Math.abs(dx) < 256) {
      flag |= 0x02 | (dx > 0 ? 0x10 : 0);
      xs.push(Math.abs(dx));
    } else xs.push((dx >> 8) & 0xff, dx & 0xff);
    if (dy === 0) flag |= 0x20;
    else if (Math.abs(dy) < 256) {
      flag |= 0x04 | (dy > 0 ? 0x20 : 0);
      ys.push(Math.abs(dy));
    } else ys.push((dy >> 8) & 0xff, dy & 0xff);
    flags.push(flag);
    px = p.x;
    py = p.y;
  });
  const out = new Uint8Array(
    10 + contours.length * 2 + 2 + instructions.length + flags.length + xs.length + ys.length,
  );
  const view = new DataView(out.buffer);
  view.setInt16(0, contours.length);
  box.forEach((v, i) => view.setInt16(2 + i * 2, v));
  contours.forEach((end, i) => view.setUint16(10 + i * 2, end));
  let at = 10 + contours.length * 2;
  view.setUint16(at, instructions.length);
  out.set(instructions, at + 2);
  at += 2 + instructions.length;
  out.set(flags, at);
  at += flags.length;
  out.set(xs, at);
  at += xs.length;
  out.set(ys, at);
  return out;
}

/** Rebuild `glyf` and `loca` from the transformed `glyf` table (WOFF2 §5.1). Exported for the tests. */
export function reconstructGlyf(data: Uint8Array) {
  const r = new Reader(data);
  r.u16(); // reserved
  const optionFlags = r.u16();
  const numGlyphs = r.u16();
  const indexFormat = r.u16();
  if (indexFormat > 1) throw invalid();
  const sizes = Array.from({ length: 7 }, () => r.u32());
  const [nContour, nPoints, flagStream, glyphStream, compositeStream, bboxStream, instructionStream] =
    sizes.map((size) => new Reader(r.bytes(size)));
  const overlapBitmap = optionFlags & 1 ? r.bytes((numGlyphs + 7) >> 3) : null;
  const bitmap = bboxStream.bytes(4 * ((numGlyphs + 31) >> 5));
  const has = (map: Uint8Array, i: number) => !!(map[i >> 3] & (0x80 >> (i & 7)));

  const glyf = new Writer();
  const offsets: number[] = [];
  for (let i = 0; i < numGlyphs; i++) {
    offsets.push(glyf.length);
    const count = nContour.i16();
    if (count === 0) continue;
    let glyph: Uint8Array;
    if (count > 0) {
      const ends: number[] = [];
      let total = 0;
      for (let c = 0; c < count; c++) {
        const n = nPoints.u255();
        total += n;
        if (!n || total > 0xffff) throw invalid();
        ends.push(total - 1);
      }
      const pts = points(flagStream, glyphStream, total);
      const instructions = instructionStream.bytes(glyphStream.u255());
      const box: [number, number, number, number] = has(bitmap, i)
        ? [bboxStream.i16(), bboxStream.i16(), bboxStream.i16(), bboxStream.i16()]
        : [Infinity, Infinity, -Infinity, -Infinity];
      if (!has(bitmap, i))
        for (const p of pts) {
          box[0] = Math.min(box[0], p.x);
          box[1] = Math.min(box[1], p.y);
          box[2] = Math.max(box[2], p.x);
          box[3] = Math.max(box[3], p.y);
        }
      glyph = simpleGlyph(ends, pts, instructions, box, !!overlapBitmap && has(overlapBitmap, i));
    } else {
      if (count !== -1 || !has(bitmap, i)) throw invalid();
      const box = [bboxStream.i16(), bboxStream.i16(), bboxStream.i16(), bboxStream.i16()];
      const { records, instructions } = composite(compositeStream);
      const code = instructions ? instructionStream.bytes(glyphStream.u255()) : new Uint8Array(0);
      glyph = new Uint8Array(10 + records.length + (instructions ? 2 + code.length : 0));
      const view = new DataView(glyph.buffer);
      view.setInt16(0, -1);
      box.forEach((v, k) => view.setInt16(2 + k * 2, v));
      glyph.set(records, 10);
      if (instructions) {
        view.setUint16(10 + records.length, code.length);
        glyph.set(code, 12 + records.length);
      }
    }
    glyf.push(glyph);
    glyf.push(new Uint8Array((4 - (glyph.length % 4)) % 4));
  }
  offsets.push(glyf.length);

  // indexFormat 0 stores offsets / 2 in 16 bits: only valid while the glyph data stays under 128 KB.
  if (indexFormat === 0 && glyf.length > 0x1fffe) throw invalid();
  const loca = new Uint8Array(offsets.length * (indexFormat ? 4 : 2));
  const view = new DataView(loca.buffer);
  offsets.forEach((offset, i) =>
    indexFormat ? view.setUint32(i * 4, offset) : view.setUint16(i * 2, offset / 2),
  );
  return { glyf: glyf.finish(), loca, indexFormat };
}

const checksum = (data: Uint8Array) => {
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  let sum = 0;
  for (let i = 0; i < data.length; i += 4) {
    const word =
      i + 4 <= data.length
        ? view.getUint32(i)
        : (((data[i] ?? 0) << 24) |
            ((data[i + 1] ?? 0) << 16) |
            ((data[i + 2] ?? 0) << 8) |
            (data[i + 3] ?? 0)) >>>
          0;
    sum = (sum + word) >>> 0;
  }
  return sum;
};

/** An SFNT file from its tables: sorted directory, 4-byte aligned data, checksums and head.checkSumAdjustment. */
function sfnt(flavor: number, tables: Map<string, Uint8Array>) {
  const tags = [...tables.keys()].sort();
  const header = 12 + tags.length * 16;
  const size = tags.reduce((sum, tag) => sum + ((tables.get(tag)!.length + 3) & ~3), header);
  if (size > MAX_FONT_BYTES) throw new Woff2Error(TOO_BIG);
  const out = new Uint8Array(size);
  const view = new DataView(out.buffer);
  const entrySelector = Math.floor(Math.log2(tags.length));
  const searchRange = 16 * 2 ** entrySelector;
  view.setUint32(0, flavor);
  view.setUint16(4, tags.length);
  view.setUint16(6, searchRange);
  view.setUint16(8, entrySelector);
  view.setUint16(10, tags.length * 16 - searchRange);
  let at = header;
  let head = -1;
  tags.forEach((tag, i) => {
    let data = tables.get(tag)!;
    if (tag === 'head') {
      // checkSumAdjustment is zero while the checksums are computed. (A copy: fontkit hands out Node Buffers,
      // whose slice() shares memory and whose .buffer is the whole pool.)
      data = new Uint8Array(data);
      new DataView(data.buffer).setUint32(8, 0);
    }
    const record = 12 + i * 16;
    for (let k = 0; k < 4; k++) out[record + k] = tag.charCodeAt(k);
    view.setUint32(record + 4, checksum(data));
    view.setUint32(record + 8, at);
    view.setUint32(record + 12, data.length);
    out.set(data, at);
    if (tag === 'head') head = at;
    at += (data.length + 3) & ~3;
  });
  if (head >= 0) view.setUint32(head + 8, (0xb1b0afba - checksum(out)) >>> 0);
  return out;
}

export const isWoff2 = (bytes: Uint8Array) =>
  bytes.length >= 4 && new DataView(bytes.buffer, bytes.byteOffset, 4).getUint32(0) === WOFF2;

/**
 * The font program inside a WOFF2 file, as an ordinary TTF or OTF. Throws an Error with a message for the user
 * when the file is damaged, too large once decoded, or stores tables this converter does not handle.
 */
export function woff2ToSfnt(bytes: Uint8Array): Uint8Array {
  let font: Woff2Font;
  try {
    font = fontkit.create(bytes) as unknown as Woff2Font;
    if (font.directory.flavor === TTC) throw new Woff2Error('Font collections are not supported.');
    // The size is checked from the table directory, before anything is decompressed.
    let decoded = 0;
    for (const t of Object.values(font.directory.tables))
      decoded += Math.max(t.length, t.transformLength ?? 0);
    if (decoded > MAX_FONT_BYTES) throw new Woff2Error(TOO_BIG);
    font._decompress();
  } catch (error) {
    if (error instanceof Woff2Error) throw error;
    throw new Error('This WOFF or WOFF2 font could not be decoded.');
  }
  try {
    const { tables: directory, flavor } = font.directory;
    const entries = Object.values(directory);
    const slice = (t: Entry, length: number) => font.stream.buffer.subarray(t.offset, t.offset + length);
    for (const t of entries)
      if (t.transformed && t.tag !== 'glyf' && t.tag !== 'loca')
        throw new Woff2Error(
          `This WOFF2 font stores its ${t.tag.trim()} table in a compressed form that cannot be converted. Upload its TTF, OTF or WOFF file instead.`,
        );
    const tables = new Map<string, Uint8Array>();
    for (const t of entries) if (!t.transformed) tables.set(t.tag, slice(t, t.length));
    if (directory.glyf?.transformed) {
      const { glyf, loca, indexFormat } = reconstructGlyf(
        slice(directory.glyf, directory.glyf.transformLength!),
      );
      const source = tables.get('head');
      if (!source || source.length < 54) throw invalid();
      const head = new Uint8Array(source);
      new DataView(head.buffer).setInt16(50, indexFormat);
      tables.set('head', head);
      tables.set('glyf', glyf);
      tables.set('loca', loca);
    } else if (directory.loca?.transformed) throw invalid();
    return sfnt(flavor, tables);
  } catch (error) {
    throw error instanceof Woff2Error ? error : invalid();
  }
}

/**
 * The font program inside a WOFF (1) file, or the bytes unchanged for any other font. pdf-lib can embed WOFF, but
 * fontkit inflates its tables in slow JavaScript on every access: decoding once with fflate made Create PDF's
 * library faces about ten times faster to embed. Bounds are checked; a damaged file throws.
 */
export function woffToSfnt(bytes: Uint8Array): Uint8Array {
  if (bytes.length < 44) return bytes;
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (v.getUint32(0) !== 0x774f4646) return bytes;
  const n = v.getUint16(12);
  if (44 + n * 20 > bytes.length) throw new Error('The font table directory is invalid.');
  let decoded = 0;
  const tables = Array.from({ length: n }, (_, i) => {
    const o = 44 + i * 20;
    const [tag, offset, length, original, sum] = [0, 4, 8, 12, 16].map((k) => v.getUint32(o + k));
    if (offset + length > bytes.length || (decoded += original) > MAX_FONT_BYTES)
      throw new Error('The font table directory is invalid.');
    const raw = bytes.subarray(offset, offset + length);
    // The output buffer is sized from the directory, so a deflate bomb in an uploaded font cannot grow memory.
    const data = length < original ? unzlibSync(raw, { out: new Uint8Array(original) }) : raw;
    if (data.length !== original) throw new Error('The font table directory is invalid.');
    return { tag, sum, data };
  });
  let size = 12 + 16 * n;
  const offsets = tables.map((t) => {
    const at = size;
    size += (t.data.length + 3) & ~3;
    return at;
  });
  const out = new Uint8Array(size);
  const w = new DataView(out.buffer);
  let range = 1,
    selector = 0;
  while (range * 2 <= n) {
    range *= 2;
    selector++;
  }
  w.setUint32(0, v.getUint32(4));
  w.setUint16(4, n);
  w.setUint16(6, range * 16);
  w.setUint16(8, selector);
  w.setUint16(10, n * 16 - range * 16);
  tables.forEach((t, i) => {
    const o = 12 + i * 16;
    w.setUint32(o, t.tag);
    w.setUint32(o + 4, t.sum);
    w.setUint32(o + 8, offsets[i]);
    w.setUint32(o + 12, t.data.length);
    out.set(t.data, offsets[i]);
  });
  return out;
}
