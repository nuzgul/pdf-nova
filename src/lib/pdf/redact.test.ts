import { PDFDocument, PDFName, StandardFonts } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import { redactPdf } from './redact';

/** 8×8 black JPEG (stands in for a rendered page). */
const JPG = Uint8Array.from(
  Buffer.from(
    '/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAIAAgDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD5UooooA//2Q==',
    'base64',
  ),
);

async function source(): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  doc.addPage([595, 842]).drawText('Patient: Jane Roe, SSN 078-05-1120', { x: 50, y: 700, size: 12, font });
  doc.addPage([595, 842]).drawText('Page two stays searchable', { x: 50, y: 700, size: 12, font });
  doc.setTitle('Jane Roe medical file');
  doc.setAuthor('Dr. Example');
  await doc.attach(new TextEncoder().encode('secret notes'), 'notes.txt', { mimeType: 'text/plain' });
  return doc.save();
}

async function texts(bytes: Uint8Array): Promise<string[]> {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await pdfjs.getDocument({ data: bytes.slice() }).promise;
  const out: string[] = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const content = await (await doc.getPage(i)).getTextContent();
    out.push(content.items.map((it) => ('str' in it ? it.str : '')).join(''));
  }
  await doc.loadingTask.destroy();
  return out;
}

describe('redactPdf', () => {
  it('replaces redacted pages, keeps the others and drops hidden document data', async () => {
    const input = await source();
    const out = await redactPdf(input, [{ index: 0, jpg: JPG, width: 595, height: 842 }], {
      removeMetadata: true,
    });
    const [p1, p2] = await texts(out);
    expect(p1).toBe('');
    expect(p2).toBe('Page two stays searchable');
    // The original text is not anywhere in the file (not merely covered).
    const raw = Buffer.from(out).toString('latin1');
    expect(raw).not.toContain('078-05-1120');
    expect(raw).not.toContain('Jane Roe');
    const doc = await PDFDocument.load(out, { updateMetadata: false });
    expect(doc.getPageCount()).toBe(2);
    expect(doc.getPage(0).getSize()).toEqual({ width: 595, height: 842 });
    expect(doc.getTitle()).toBeUndefined();
    expect(doc.getAuthor()).toBeUndefined();
    expect(doc.catalog.get(PDFName.of('Names'))).toBeUndefined(); // no attachments
    expect(doc.getProducer()).toBe('PDF NOVA');
  });

  it('can keep the title and author when asked', async () => {
    const out = await redactPdf(await source(), [{ index: 1, jpg: JPG, width: 595, height: 842 }], {
      removeMetadata: false,
    });
    const doc = await PDFDocument.load(out, { updateMetadata: false });
    expect(doc.getTitle()).toBe('Jane Roe medical file');
    expect(doc.getAuthor()).toBe('Dr. Example');
  });

  it('rejects an empty or out-of-range request', async () => {
    await expect(redactPdf(await source(), [], { removeMetadata: true })).rejects.toMatchObject({
      code: 'INVALID_INPUT',
    });
    await expect(
      redactPdf(await source(), [{ index: 5, jpg: JPG, width: 1, height: 1 }], { removeMetadata: true }),
    ).rejects.toMatchObject({ code: 'INVALID_INPUT' });
  });
});
