import fontkit from '@pdf-lib/fontkit';
import { validateUploadedFont } from '@/lib/pdf/font-validation';
self.onmessage = (event: MessageEvent<Uint8Array>) => {
  try {
    const permission = validateUploadedFont(event.data);
    const font = fontkit.create(event.data);
    if (!('layout' in font) || !font.unitsPerEm || !font.numGlyphs || font.numGlyphs > 65535)
      throw new Error('Unsupported font structure.');
    font.layout('PDF NOVA');
    self.postMessage({
      name: font.familyName || 'Uploaded font',
      bold: /bold|black|heavy/i.test(font.subfamilyName ?? ''),
      italic: Boolean(font.italicAngle) || /italic|oblique/i.test(font.subfamilyName ?? ''),
      ...permission,
    });
  } catch (error) {
    self.postMessage({ error: error instanceof Error ? error.message : 'The font could not be read.' });
  }
};
