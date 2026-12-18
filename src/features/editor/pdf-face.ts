import fontkit from '@pdf-lib/fontkit';

/** A font as pdf.js's page.commonObjs holds it once the document is opened with fontExtraProperties. */
export interface PdfJsFont {
  loadedName?: string;
  data?: Uint8Array | null;
  toFontChar?: ArrayLike<number>;
}

type Glyphs = Record<string, readonly [number, number]>;

/**
 * The font program pdf.js made for a PDF font, with a cmap that maps each character of `glyphs` (character →
 * [PDF code, advance]) to the glyph pdf.js draws for that code. pdf.js keys its own face by private-use codes
 * (toFontChar); the Unicode entries it also carries can point at another glyph ("Maintenan?e"), so text typed in
 * Unicode must never be drawn with that face directly. Null when the program cannot be read.
 */
export function unicodeFontBytes(font: PdfJsFont, glyphs: Glyphs): Uint8Array | null {
  const { data, toFontChar } = font;
  if (!data?.length || !toFontChar) return null;
  let parsed;
  try {
    parsed = fontkit.create(data);
  } catch {
    return null;
  }
  if (!('glyphForCodePoint' in parsed)) return null;
  const map: [number, number][] = [];
  for (const [ch, [code]] of Object.entries(glyphs)) {
    const fontChar = toFontChar[code];
    if (fontChar === undefined) continue;
    const gid = parsed.glyphForCodePoint(fontChar).id;
    if (gid > 0) map.push([ch.codePointAt(0)!, gid]);
  }
  if (!map.length) return null;
  return replaceTable(data, 'cmap', cmapTable(map.sort((a, b) => a[0] - b[0])));
}

const faces = new Map<string, string | undefined>();

/**
 * CSS family of a browser face drawing a PDF font's own glyphs for Unicode text (see unicodeFontBytes), for the
 * preview and the typing box. Undefined outside a browser or when the font program cannot be read.
 */
export function unicodeFace(
  font: PdfJsFont | null | undefined,
  glyphs: Glyphs | undefined,
): string | undefined {
  if (!font?.loadedName || !glyphs || typeof FontFace === 'undefined') return undefined;
  if (faces.has(font.loadedName)) return faces.get(font.loadedName);
  const bytes = unicodeFontBytes(font, glyphs);
  let family: string | undefined;
  if (bytes) {
    family = `nova-${font.loadedName}`;
    const face = new FontFace(family, bytes as Uint8Array<ArrayBuffer>);
    document.fonts.add(face);
    face.load().catch(() => document.fonts.delete(face));
  }
  faces.set(font.loadedName, family);
  return family;
}

/** A cmap with a (3,1) format 4 subtable for the Basic Multilingual Plane and a (3,10) format 12 for all. */
function cmapTable(map: [number, number][]): Uint8Array {
  const bmp = map.filter(([cp]) => cp < 0xffff);
  const segs = bmp.length + 1;
  const f4Len = 16 + segs * 8;
  const f12Len = 16 + map.length * 12;
  const out = new DataView(new ArrayBuffer(20 + f4Len + f12Len));
  out.setUint16(2, 2); // version 0, two subtables
  out.setUint16(4, 3);
  out.setUint16(6, 1);
  out.setUint32(8, 20);
  out.setUint16(12, 3);
  out.setUint16(14, 10);
  out.setUint32(16, 20 + f4Len);
  // Format 4: one segment per character, then the closing 0xFFFF segment.
  let at = 20;
  const pow = 2 ** Math.floor(Math.log2(segs));
  for (const v of [4, f4Len, 0, segs * 2, pow * 2, Math.log2(pow), segs * 2 - pow * 2]) {
    out.setUint16(at, v);
    at += 2;
  }
  const ends = at;
  const starts = ends + segs * 2 + 2;
  const deltas = starts + segs * 2;
  [...bmp, [0xffff, 0] as const].forEach(([cp, gid], i) => {
    out.setUint16(ends + i * 2, cp);
    out.setUint16(starts + i * 2, cp);
    out.setUint16(deltas + i * 2, cp === 0xffff ? 1 : (gid - cp) & 0xffff);
  });
  // idRangeOffset stays 0.
  at = 20 + f4Len;
  out.setUint16(at, 12);
  out.setUint32(at + 4, f12Len);
  out.setUint32(at + 12, map.length);
  map.forEach(([cp, gid], i) => {
    out.setUint32(at + 16 + i * 12, cp);
    out.setUint32(at + 20 + i * 12, cp);
    out.setUint32(at + 24 + i * 12, gid);
  });
  return new Uint8Array(out.buffer);
}

const checksum = (b: Uint8Array) => {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  let sum = 0;
  for (let i = 0; i + 4 <= b.length; i += 4) sum = (sum + v.getUint32(i)) >>> 0;
  return sum;
};
const pad4 = (n: number) => (n + 3) & ~3;

/** An sfnt (TrueType/OpenType) with one table replaced; null when the font has no such table. */
function replaceTable(font: Uint8Array, tag: string, table: Uint8Array): Uint8Array | null {
  const v = new DataView(font.buffer, font.byteOffset, font.byteLength);
  const count = v.getUint16(4);
  const tables: { tag: string; sum: number; bytes: Uint8Array }[] = [];
  for (let i = 0; i < count; i++) {
    const rec = 12 + i * 16;
    const t = String.fromCharCode(...font.subarray(rec, rec + 4));
    const offset = v.getUint32(rec + 8);
    const length = v.getUint32(rec + 12);
    if (offset + length > font.length) return null;
    tables.push(
      t === tag
        ? { tag: t, sum: checksum(table), bytes: table }
        : { tag: t, sum: v.getUint32(rec + 4), bytes: font.subarray(offset, offset + length) },
    );
  }
  if (!tables.some((t) => t.tag === tag)) return null;
  const head = 12 + count * 16;
  const out = new Uint8Array(head + tables.reduce((n, t) => n + pad4(t.bytes.length), 0));
  const w = new DataView(out.buffer);
  out.set(font.subarray(0, 12));
  let at = head;
  tables.forEach((t, i) => {
    const rec = 12 + i * 16;
    for (let j = 0; j < 4; j++) out[rec + j] = t.tag.charCodeAt(j);
    w.setUint32(rec + 4, t.sum);
    w.setUint32(rec + 8, at);
    w.setUint32(rec + 12, t.bytes.length);
    out.set(t.bytes, at);
    at += pad4(t.bytes.length);
  });
  return out;
}
