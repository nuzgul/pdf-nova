/** Validate SFNT structure and OS/2 embedding permissions before decoding a user font. */
export function validateUploadedFont(bytes: Uint8Array): { subset: boolean } {
  if (bytes.length < 12 || bytes.length > 5 * 1024 * 1024)
    throw new Error('Use a TTF or OTF font smaller than 5 MB.');
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const magic = view.getUint32(0);
  if (magic !== 0x00010000 && magic !== 0x4f54544f)
    throw new Error('This is not a supported TTF or OTF font.');
  const count = view.getUint16(4);
  if (!count || count > 256 || 12 + count * 16 > bytes.length)
    throw new Error('The font table directory is invalid.');
  let found = false;
  let subset = true;
  for (let i = 0; i < count; i++) {
    const at = 12 + i * 16;
    const offset = view.getUint32(at + 8),
      length = view.getUint32(at + 12);
    if (offset > bytes.length || length > bytes.length - offset)
      throw new Error('The font contains an invalid table.');
    if (view.getUint32(at) === 0x4f532f32) {
      if (length < 10) throw new Error('The font permissions table is invalid.');
      found = true;
      const flags = view.getUint16(offset + 8);
      if (flags & 0x0202)
        throw new Error('This font prohibits outline embedding. Choose a font licensed for PDF embedding.');
      // Preview/print-only embedding is insufficient for an editable document.
      if (flags & 0x0004 && !(flags & 0x0008))
        throw new Error('This font permits preview/print embedding only, not editable PDF embedding.');
      subset = !(flags & 0x0100);
    }
  }
  if (!found) throw new Error('This font has no readable embedding permissions.');
  return { subset };
}
