import fontkit from '@pdf-lib/fontkit';
import { validateUploadedFont } from '@/lib/pdf/font-validation';
import { isWoff2, woff2ToSfnt } from '@/lib/pdf/woff2';
self.onmessage = (event: MessageEvent<Uint8Array>) => {
  try {
    // A WOFF2 file becomes the plain font program it holds, and that is what is validated, shown and embedded:
    // the PDF writer cannot subset the compressed glyph tables of a WOFF2 file.
    const converted = isWoff2(event.data);
    const bytes = converted ? woff2ToSfnt(event.data) : event.data;
    const permission = validateUploadedFont(bytes);
    const font = fontkit.create(bytes);
    if (!('layout' in font) || !font.unitsPerEm || !font.numGlyphs || font.numGlyphs > 65535)
      throw new Error('Unsupported font structure.');
    font.layout('PDF NOVA');
    // The face's own weight (OS/2 usWeightClass), when it is a usable CSS weight.
    const declared = (font as unknown as { 'OS/2'?: { usWeightClass?: number } })['OS/2']?.usWeightClass;
    const weight = declared && declared >= 100 && declared <= 900 ? declared : undefined;
    self.postMessage({
      name: font.familyName || 'Uploaded font',
      bold: /bold|black|heavy/i.test(font.subfamilyName ?? '') || (weight ?? 400) >= 600,
      italic: Boolean(font.italicAngle) || /italic|oblique/i.test(font.subfamilyName ?? ''),
      weight,
      ...permission,
      ...(converted ? { bytes } : {}),
    });
  } catch (error) {
    self.postMessage({ error: error instanceof Error ? error.message : 'The font could not be read.' });
  }
};
