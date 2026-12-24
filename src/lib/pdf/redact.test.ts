import { PDFArray, PDFDict, PDFDocument, PDFName, StandardFonts } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import { fileContains } from '../../../tests/support/pdf-leaks';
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

  it('does not carry a redacted page along through a link on a kept page', async () => {
    const doc = await PDFDocument.create();
    const font = await doc.embedFont(StandardFonts.Helvetica);
    const p1 = doc.addPage([595, 842]);
    p1.drawText('Table of contents', { x: 50, y: 700, size: 12, font });
    const p2 = doc.addPage([595, 842]);
    p2.drawText('TOPSECRET-SSN-078051120', { x: 50, y: 700, size: 12, font });
    const ctx = doc.context;
    const link = (extra: Record<string, unknown>) =>
      ctx.register(ctx.obj({ Type: 'Annot', Subtype: 'Link', Rect: [50, 690, 200, 715], ...extra }));
    p1.node.set(
      PDFName.of('Annots'),
      ctx.obj([link({ Dest: [p2.ref, 'Fit'] }), link({ A: { S: 'GoTo', D: [p2.ref, 'Fit'] }, P: p1.ref })]),
    );
    const out = await redactPdf(await doc.save(), [{ index: 1, jpg: JPG, width: 595, height: 842 }], {
      removeMetadata: true,
    });
    expect(await fileContains(out, 'TOPSECRET')).toBe(false);
    // The link still works: it now leads to the redacted page's image.
    const result = await PDFDocument.load(out, { updateMetadata: false });
    const annots = result.getPage(0).node.lookup(PDFName.of('Annots'), PDFArray);
    const dest = annots.lookup(0, PDFDict).lookup(PDFName.of('Dest'), PDFArray).get(0);
    expect(dest).toBe(result.getPage(1).ref);
    expect(result.getPage(1).node.Annots()?.size() ?? 0).toBe(0);
  });

  it('gives each kept page only the resources it draws when pages share one resources dictionary', async () => {
    const doc = await PDFDocument.create();
    const ctx = doc.context;
    const font = await doc.embedFont(StandardFonts.Helvetica);
    const [p1, p2] = [doc.addPage([300, 300]), doc.addPage([300, 300])];
    const secretForm = ctx.register(
      ctx.stream('BT /F 12 Tf 20 150 Td (TOPSECRET-PASSPORT-X123) Tj ET', {
        Type: 'XObject',
        Subtype: 'Form',
        BBox: [0, 0, 300, 300],
        Resources: ctx.obj({ Font: ctx.obj({ F: font.ref }) }),
      }),
    );
    const secretImage = ctx.register(
      ctx.stream('SECRETPIXELS'.repeat(4), {
        Type: 'XObject',
        Subtype: 'Image',
        Width: 4,
        Height: 4,
        ColorSpace: 'DeviceRGB',
        BitsPerComponent: 8,
      }),
    );
    const shared = ctx.register(
      ctx.obj({
        Font: ctx.obj({ F: font.ref }),
        XObject: ctx.obj({ Secret: secretForm, Photo: secretImage }),
      }),
    );
    for (const p of [p1, p2]) p.node.set(PDFName.of('Resources'), shared);
    p1.node.set(
      PDFName.of('Contents'),
      ctx.register(ctx.stream('BT /F 12 Tf 20 150 Td (Public page) Tj ET')),
    );
    p2.node.set(
      PDFName.of('Contents'),
      ctx.register(ctx.stream('/Secret Do q 100 0 0 100 0 0 cm /Photo Do Q')),
    );
    const out = await redactPdf(await doc.save(), [{ index: 1, jpg: JPG, width: 300, height: 300 }], {
      removeMetadata: true,
    });
    expect(await fileContains(out, 'TOPSECRET')).toBe(false);
    expect(await fileContains(out, 'SECRETPIXELS')).toBe(false);
    expect((await texts(out))[0]).toBe('Public page');
  });

  it('refuses to return a file that still holds something only a redacted page drew', async () => {
    // Page 1 draws a form whose resources are the dictionary both pages share, so copying the form as it is
    // would bring the secret form of page 2 along: the check must catch it.
    const doc = await PDFDocument.create();
    const ctx = doc.context;
    const [p1, p2] = [doc.addPage([300, 300]), doc.addPage([300, 300])];
    const shared = ctx.register(ctx.obj({}));
    const form = (content: string) =>
      ctx.register(
        ctx.stream(content, { Type: 'XObject', Subtype: 'Form', BBox: [0, 0, 300, 300], Resources: shared }),
      );
    const sharedDict = ctx.lookup(shared, PDFDict);
    sharedDict.set(
      PDFName.of('XObject'),
      ctx.obj({ Logo: form('0 0 10 10 re f'), Secret: form('% TOPSECRET-DRAWING\n0 0 50 50 re f') }),
    );
    for (const p of [p1, p2]) p.node.set(PDFName.of('Resources'), shared);
    p1.node.set(PDFName.of('Contents'), ctx.register(ctx.stream('/Logo Do')));
    p2.node.set(PDFName.of('Contents'), ctx.register(ctx.stream('/Secret Do')));
    await expect(
      redactPdf(await doc.save(), [{ index: 1, jpg: JPG, width: 300, height: 300 }], {
        removeMetadata: true,
      }),
    ).rejects.toMatchObject({ code: 'OUTPUT_INVALID' });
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
