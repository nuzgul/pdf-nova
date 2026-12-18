import fontkit from '@pdf-lib/fontkit';

export const MAX_FONT_BYTES = 5 * 1024 * 1024;
const SFNT = new Set([0x00010000, 0x4f54544f]); // 0x00010000 (TrueType) and 'OTTO' (CFF)
const WOFF = 0x774f4646; // 'wOFF'
const WOFF2 = 0x774f4632; // 'wOF2'

/** OS/2 fsType rules: what the font's licence allows in an editable PDF. Throws when it allows too little. */
export function checkEmbeddingFlags(flags: number): { subset: boolean } {
  if (flags & 0x0202)
    throw new Error('This font prohibits outline embedding. Choose a font licensed for PDF embedding.');
  // Preview/print-only embedding is insufficient for an editable document.
  if (flags & 0x0004 && !(flags & 0x0008))
    throw new Error('This font permits preview/print embedding only, not editable PDF embedding.');
  return { subset: !(flags & 0x0100) };
}

/** The slice of a fontkit font this file reads (the type definitions do not cover tables or the directory). */
interface DecodedFont {
  directory?: { tables?: Record<string, { length?: number; transformLength?: number }> };
  'OS/2'?: { fsType?: Record<string, boolean> };
}

/**
 * WOFF wraps an SFNT in compressed tables, so the OS/2 table is read from the decoded font.
 * The decoded size is checked from the table directory before anything is decompressed.
 */
function woffFlags(bytes: Uint8Array): number {
  if (bytes.length < 48) throw new Error('The font table directory is invalid.');
  let font: DecodedFont;
  let fsType: Record<string, boolean> | undefined;
  try {
    font = fontkit.create(bytes) as unknown as DecodedFont;
    let decoded = 0;
    for (const table of Object.values(font.directory?.tables ?? {}))
      decoded += table.transformLength ?? table.length ?? 0;
    if (decoded > MAX_FONT_BYTES)
      throw new RangeError('This font is larger than 5 MB once decoded. Use a smaller font file.');
    fsType = font['OS/2']?.fsType;
  } catch (error) {
    if (error instanceof RangeError) throw error;
    throw new Error('This WOFF or WOFF2 font could not be decoded.');
  }
  if (!fsType) throw new Error('This font has no readable embedding permissions.');
  return (
    (fsType.noEmbedding ? 0x0002 : 0) |
    (fsType.viewOnly ? 0x0004 : 0) |
    (fsType.editable ? 0x0008 : 0) |
    (fsType.noSubsetting ? 0x0100 : 0) |
    (fsType.bitmapOnly ? 0x0200 : 0)
  );
}

/**
 * Validate the structure and OS/2 embedding permissions of an uploaded TTF, OTF or WOFF font before decoding it
 * further. Size limits apply to the file and, for WOFF, to the decoded font. A WOFF2 file is converted to a plain
 * font first (woff2.ts) and that font is validated: embedding the WOFF2 bytes would export empty glyphs, because
 * pdf-lib's subsetter cannot read the transformed glyph tables of a WOFF2 file.
 */
export function validateUploadedFont(bytes: Uint8Array): { subset: boolean } {
  if (bytes.length < 12 || bytes.length > MAX_FONT_BYTES)
    throw new Error('Use a TTF, OTF, WOFF or WOFF2 font smaller than 5 MB.');
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const magic = view.getUint32(0);
  if (magic === WOFF2)
    throw new Error(
      'This WOFF2 font was not converted to a font program, so it cannot be embedded. Upload a TTF, OTF or WOFF file instead.',
    );
  if (magic === WOFF) {
    const permission = checkEmbeddingFlags(woffFlags(bytes));
    // pdf-lib embeds an unsubsetted font as it was uploaded, and a WOFF file is not a font program.
    if (!permission.subset)
      throw new Error(
        'This WOFF font cannot be subset, so it cannot be embedded. Upload its TTF or OTF file instead.',
      );
    return permission;
  }
  if (!SFNT.has(magic)) throw new Error('This is not a supported TTF, OTF, WOFF or WOFF2 font.');
  const count = view.getUint16(4);
  if (!count || count > 256 || 12 + count * 16 > bytes.length)
    throw new Error('The font table directory is invalid.');
  let flags: number | null = null;
  for (let i = 0; i < count; i++) {
    const at = 12 + i * 16;
    const offset = view.getUint32(at + 8),
      length = view.getUint32(at + 12);
    if (offset > bytes.length || length > bytes.length - offset)
      throw new Error('The font contains an invalid table.');
    if (view.getUint32(at) === 0x4f532f32) {
      if (length < 10) throw new Error('The font permissions table is invalid.');
      flags = view.getUint16(offset + 8);
    }
  }
  if (flags === null) throw new Error('This font has no readable embedding permissions.');
  return checkEmbeddingFlags(flags);
}
