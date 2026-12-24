import { decodePDFRawStream, PDFDocument, PDFRawStream } from 'pdf-lib';

/**
 * Whether `needle` is anywhere in a saved PDF: in its bytes, in any object (also those packed in object streams)
 * or in any stream once decoded, as text or as hex.
 */
export async function fileContains(bytes: Uint8Array, needle: string): Promise<boolean> {
  const doc = await PDFDocument.load(bytes, { updateMetadata: false });
  let all = Buffer.from(bytes).toString('latin1');
  for (const [, obj] of doc.context.enumerateIndirectObjects()) {
    if (!(obj instanceof PDFRawStream)) all += `\n${obj.toString()}`;
    else
      try {
        all += `\n${Buffer.from(decodePDFRawStream(obj).decode()).toString('latin1')}`;
      } catch {
        // not decodable (an image): its raw bytes are in `bytes` already
      }
  }
  all = all.toUpperCase();
  return (
    all.includes(needle.toUpperCase()) ||
    all.includes(Buffer.from(needle, 'latin1').toString('hex').toUpperCase())
  );
}
