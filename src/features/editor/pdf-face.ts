import fontkit from '@pdf-lib/fontkit';
import { cmapTable } from '@/lib/pdf/type3-face';

/** A font as pdf.js's page.commonObjs holds it once the document is opened with fontExtraProperties. */
export interface PdfJsFont {
  loadedName?: string;
  data?: Uint8Array | null;
  toFontChar?: ArrayLike<number>;
  /** A font the file does not embed, drawn by pdf.js with a font of this device (its own face, loaded by name). */
  systemFontInfo?: { loadedName?: string } | null;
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

/**
 * CSS family of a browser face for a font program that is already mapped by Unicode: a Type 3 font's outlines as
 * TrueType (lib/pdf/type3-face.ts), for which pdf.js has no program. The same program gives the same face however
 * often its document is opened. Undefined outside a browser.
 */
export function programFace(program: Uint8Array | undefined): string | undefined {
  if (!program?.length || typeof FontFace === 'undefined') return undefined;
  // FNV-1a over the program: its identity.
  let hash = 0x811c9dc5;
  for (const byte of program) hash = Math.imul(hash ^ byte, 0x01000193) >>> 0;
  const key = `t3-${program.length}-${hash.toString(36)}`;
  if (faces.has(key)) return faces.get(key);
  const family = `nova-${key}`;
  const face = new FontFace(family, program as Uint8Array<ArrayBuffer>);
  document.fonts.add(face);
  face.load().catch(() => document.fonts.delete(face));
  faces.set(key, family);
  return family;
}

/**
 * CSS family of the face pdf.js itself draws a font with when the file does not embed it: a font of this device,
 * which pdf.js loads under its own name (document.fonts). The preview of an edited line must use it too: any other
 * face has other shapes and widths than the page shows around it, while the saved file keeps the page's font.
 */
export function systemFace(font: PdfJsFont | null | undefined): string | undefined {
  if (font?.data?.length) return undefined;
  return font?.systemFontInfo?.loadedName || undefined;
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
