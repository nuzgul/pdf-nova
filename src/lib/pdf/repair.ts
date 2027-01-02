import { PDFDict, PDFDocument, PDFName, PDFObjectCopier, PDFPageLeaf, PDFParser, PDFRef } from 'pdf-lib';
import { PdfOpError } from './ops';

/** What was found and done, in plain words (shown to the user). */
export interface RepairReport {
  /** Problems found before repairing. */
  problems: string[];
  /** Steps taken. */
  actions: string[];
  pages: number;
  /** Bookmarks/forms could not be kept because only the pages were recoverable. */
  pagesOnly: boolean;
}

const latin1 = (bytes: Uint8Array, from = 0, to = bytes.length) =>
  new TextDecoder('latin1').decode(bytes.subarray(from, to));

/** Structural checks: header, end-of-file marker, and whether the cross-reference offsets point at objects. */
export function diagnose(bytes: Uint8Array): { problems: string[]; headerAt: number } {
  const problems: string[] = [];
  const head = latin1(bytes, 0, Math.min(bytes.length, 1024));
  const headerAt = head.indexOf('%PDF-');
  if (headerAt < 0) problems.push('The PDF header is missing.');
  else if (headerAt > 0)
    problems.push(`There are ${headerAt} bytes of unexpected data before the PDF header.`);

  const tail = latin1(bytes, Math.max(0, bytes.length - 2048));
  if (!tail.includes('%%EOF')) problems.push('The end of the file is missing (it may have been cut off).');
  const startxref = tail.match(/startxref\s+(\d+)\s*(?:%%EOF)?\s*$/);
  if (!startxref) {
    problems.push('The cross-reference pointer is missing.');
  } else {
    const at = Number(startxref[1]) + Math.max(0, headerAt);
    const there = latin1(bytes, at, Math.min(bytes.length, at + 32));
    if (!/^\s*(xref|\d+\s+\d+\s+obj)/.test(there)) {
      problems.push(
        'The cross-reference table points to the wrong place, so readers cannot find the objects.',
      );
    } else if (/^\s*xref/.test(there)) {
      // Check a sample of classic xref entries.
      const table = latin1(bytes, at, Math.min(bytes.length, at + 20 * 20 + 64));
      const entries = [...table.matchAll(/(\d{10}) (\d{5}) n/g)].slice(0, 20);
      const wrong = entries.filter((e) => {
        const offset = Number(e[1]) + Math.max(0, headerAt);
        return !/^\d+\s+\d+\s+obj/.test(latin1(bytes, offset, Math.min(bytes.length, offset + 24)));
      }).length;
      if (wrong) problems.push('Some cross-reference entries point to the wrong place.');
    }
  }
  return { problems, headerAt };
}

const ENDOBJ = new TextEncoder().encode('endobj');

/** Last position of `needle` in `bytes`, searched from the end (no copy of the file as text). */
function lastIndexOf(bytes: Uint8Array, needle: Uint8Array): number {
  outer: for (let i = bytes.length - needle.length; i >= 0; i--) {
    for (let k = 0; k < needle.length; k++) if (bytes[i + k] !== needle[k]) continue outer;
    return i;
  }
  return -1;
}

async function tryLoad(bytes: Uint8Array): Promise<PDFDocument | null> {
  try {
    const doc = await PDFDocument.load(bytes, { updateMetadata: false, throwOnInvalidObject: false });
    return doc.getPageCount() > 0 ? doc : null;
  } catch (error) {
    if ((error as Error)?.message?.includes('is encrypted'))
      throw new PdfOpError('ENCRYPTED', 'pdf.encryptedRepair');
    return null;
  }
}

/**
 * Last resort when the page list itself is lost (e.g. a cut-off file whose
 * catalog was at the end): find the page objects that survived and put them
 * into a new document in file order. Resources a page inherited from the lost
 * page tree can't be recovered.
 */
async function recoverOrphanPages(bytes: Uint8Array): Promise<PDFDocument | null> {
  let context;
  try {
    context = await PDFParser.forBytesWithOptions(bytes, Infinity, false).parseDocument();
  } catch {
    return null;
  }
  const pages = context
    .enumerateIndirectObjects()
    .filter(([, obj]) => obj instanceof PDFDict && obj.lookup(PDFName.of('Type')) === PDFName.of('Page'))
    .sort(([a], [b]) => (a as PDFRef).objectNumber - (b as PDFRef).objectNumber);
  if (!pages.length) return null;
  const out = await PDFDocument.create({ updateMetadata: false });
  const copier = PDFObjectCopier.for(context, out.context);
  const tree = out.catalog.Pages();
  const treeRef = out.catalog.get(PDFName.of('Pages')) as PDFRef;
  for (const [, dict] of pages) {
    const leaf = (dict as PDFDict).clone(context);
    leaf.delete(PDFName.of('Parent'));
    const copy = copier.copy(leaf);
    const page = PDFPageLeaf.fromMapWithContext(new Map(copy.entries()), out.context);
    page.set(PDFName.of('Parent'), treeRef);
    if (!page.lookup(PDFName.of('MediaBox')))
      page.set(PDFName.of('MediaBox'), out.context.obj([0, 0, 612, 792]));
    tree.pushLeafNode(out.context.register(page));
  }
  return out;
}

/** Is a saved file readable again, page by page? */
async function reopens(bytes: Uint8Array): Promise<boolean> {
  try {
    const doc = await PDFDocument.load(bytes, { updateMetadata: false });
    const pages = doc.getPages();
    return pages.length > 0 && pages.every((p) => p.getWidth() > 0 && p.getHeight() > 0);
  } catch {
    return false;
  }
}

/**
 * Rebuild a damaged PDF. pdf-lib reads objects in file order instead of
 * trusting the cross-reference table, which recovers files with wrong
 * offsets, a missing trailer or junk before the header. A torn end is cut
 * back to the last complete object. The document is then written out with a
 * fresh cross-reference table; if the full document can't be written back,
 * the pages alone are copied into a new file.
 */
export async function repairPdf(input: Uint8Array): Promise<{ bytes: Uint8Array; report: RepairReport }> {
  const { problems, headerAt } = diagnose(input);
  const actions: string[] = [];
  let bytes = input;
  if (headerAt > 0) {
    bytes = bytes.subarray(headerAt);
    actions.push('Removed the data before the header.');
  }

  let doc = await tryLoad(bytes);
  // The file up to its last complete object (a torn end stops every parser); only looked for when needed.
  const end = doc ? -1 : lastIndexOf(bytes, ENDOBJ);
  const cut = end > 0 ? bytes.subarray(0, end + ENDOBJ.length) : bytes;
  if (!doc) {
    if (cut.length < bytes.length) {
      doc = await tryLoad(cut);
      if (doc) {
        actions.push(
          `Removed ${(bytes.length - cut.length).toLocaleString('en-US')} bytes of damaged data at the end.`,
        );
        if (!problems.some((p) => p.includes('cut off'))) problems.push('The end of the file is damaged.');
      }
    }
  }
  let orphaned = false;
  if (!doc) {
    doc = await recoverOrphanPages(cut);
    if (doc) {
      orphaned = true;
      if (cut.length < bytes.length) {
        if (!problems.some((p) => p.includes('cut off'))) problems.push('The end of the file is damaged.');
        actions.push(
          `Removed ${(bytes.length - cut.length).toLocaleString('en-US')} bytes of damaged data at the end.`,
        );
      }
      problems.push('The list of pages is missing.');
      actions.push(
        `Found ${doc.getPageCount()} page${doc.getPageCount() === 1 ? '' : 's'} and put them back in file order (check the order).`,
      );
    }
  }
  if (!doc) {
    throw new PdfOpError('INVALID_PDF', 'pdf.nothingRecovered');
  }

  let out = await doc.save({ useObjectStreams: false }).catch(() => null);
  let pagesOnly = false;
  if (!out || !(await reopens(out))) {
    const fresh = await PDFDocument.create({ updateMetadata: false });
    const pages = await fresh.copyPages(doc, doc.getPageIndices());
    pages.forEach((p) => fresh.addPage(p));
    out = await fresh.save({ useObjectStreams: false });
    pagesOnly = true;
    actions.push('Copied the pages into a new file (bookmarks and form fields could not be kept).');
  }
  actions.push('Wrote a new cross-reference table and file trailer.');
  return {
    bytes: out,
    report: { problems, actions, pages: doc.getPageCount(), pagesOnly: pagesOnly || orphaned },
  };
}
