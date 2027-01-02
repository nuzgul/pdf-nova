import { PDFDocument, PDFPage, PDFRef } from 'pdf-lib';
import { loadPdf, PdfOpError } from './ops';
import { copyPagesSafely, keepsRemovedContent, saveReachable } from './safe-copy';

/** A page that was rendered with its redactions burned in (see features/redact). */
export interface FlattenedPage {
  /** 0-based page index in the source. */
  index: number;
  /** JPEG of the whole page as seen, with marked areas painted solid. */
  jpg: Uint8Array;
  /** Page size in points (visual orientation). */
  width: number;
  height: number;
}

export interface RedactOptions {
  /** Drop title/author/subject/keywords (the output never carries the source's XMP or catalog data). */
  removeMetadata: boolean;
}

/**
 * Build the redacted document. Pages with redactions are replaced by their
 * flattened image, so the text, vector graphics, images and annotations that
 * were under (or anywhere on) those pages are gone from the file, not hidden.
 * Other pages are copied with only what they draw (safe-copy.ts): a link or a
 * shared resources dictionary does not bring a redacted page's content along,
 * and links to a redacted page lead to its image. The document is rebuilt from
 * scratch, so document-level data of the source (bookmarks, attachments,
 * JavaScript, form fields, XMP metadata, earlier revisions) is not carried
 * over. The saved file is checked before it is returned: if anything only a
 * redacted page had is still in it, the redaction fails instead.
 */
export async function redactPdf(
  bytes: Uint8Array,
  pages: FlattenedPage[],
  options: RedactOptions,
): Promise<Uint8Array> {
  if (!pages.length) throw new PdfOpError('INVALID_INPUT', 'pdf.redactNone');
  const source = await loadPdf(bytes);
  const count = source.getPageCount();
  const flattened = new Map(pages.map((p) => [p.index, p]));
  if ([...flattened.keys()].some((i) => i < 0 || i >= count))
    throw new PdfOpError('INVALID_INPUT', 'pdf.redactOutside');

  const out = await PDFDocument.create({ updateMetadata: false });
  // The images first (not yet in the page list), so the kept pages' links to a redacted page can point at them.
  const images = new Map<number, PDFPage>();
  for (const flat of flattened.values()) {
    const page = PDFPage.create(out);
    page.setSize(flat.width, flat.height);
    page.drawImage(await out.embedJpg(flat.jpg), { x: 0, y: 0, width: flat.width, height: flat.height });
    images.set(flat.index, page);
  }
  const keep = source.getPageIndices().filter((i) => !flattened.has(i));
  const known = new Map<PDFRef, PDFRef>([...images].map(([i, page]) => [source.getPage(i).ref, page.ref]));
  const copied = copyPagesSafely(out, source, keep, known);
  const byIndex = new Map(keep.map((i, k) => [i, copied[k]]));
  for (let i = 0; i < count; i++) out.addPage(byIndex.get(i) ?? images.get(i)!);

  if (!options.removeMetadata) {
    const title = source.getTitle();
    const author = source.getAuthor();
    const subject = source.getSubject();
    const keywords = source.getKeywords();
    if (title) out.setTitle(title);
    if (author) out.setAuthor(author);
    if (subject) out.setSubject(subject);
    if (keywords) out.setKeywords([keywords]);
  }
  const now = new Date();
  out.setProducer('PDF NOVA');
  out.setCreator('PDF NOVA');
  out.setCreationDate(now);
  out.setModificationDate(now);
  const result = await saveReachable(out);
  // Fail closed: never return a file that still carries content of a redacted page.
  if (await keepsRemovedContent(source, keep, result, known))
    throw new PdfOpError('OUTPUT_INVALID', 'pdf.redactionLeak');
  return result;
}
