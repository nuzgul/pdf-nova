import { PDFDocument } from 'pdf-lib';
import { loadPdf, PdfOpError } from './ops';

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
 * Other pages are copied unchanged. The document is rebuilt from scratch, so
 * document-level data of the source (bookmarks, attachments, JavaScript,
 * form fields, XMP metadata, earlier revisions) is not carried over.
 */
export async function redactPdf(
  bytes: Uint8Array,
  pages: FlattenedPage[],
  options: RedactOptions,
): Promise<Uint8Array> {
  if (!pages.length) throw new PdfOpError('INVALID_INPUT', 'Mark at least one area to redact.');
  const source = await loadPdf(bytes);
  const count = source.getPageCount();
  const flattened = new Map(pages.map((p) => [p.index, p]));
  if ([...flattened.keys()].some((i) => i < 0 || i >= count))
    throw new PdfOpError('INVALID_INPUT', 'A redacted page is outside the document.');

  const out = await PDFDocument.create({ updateMetadata: false });
  const keep = source.getPageIndices().filter((i) => !flattened.has(i));
  const copied = new Map((await out.copyPages(source, keep)).map((page, k) => [keep[k], page]));
  for (let i = 0; i < count; i++) {
    const flat = flattened.get(i);
    if (!flat) {
      out.addPage(copied.get(i)!);
      continue;
    }
    const image = await out.embedJpg(flat.jpg);
    out
      .addPage([flat.width, flat.height])
      .drawImage(image, { x: 0, y: 0, width: flat.width, height: flat.height });
  }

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
  return out.save();
}
