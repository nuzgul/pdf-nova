import { PDFDocument, StandardFonts } from 'pdf-lib';

/** Generate a small PDF with `pages` pages (each page labelled), for upload in tests. */
export async function makePdf(
  pages: number,
  label = 'Page',
  size: [number, number] = [595, 842],
): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 0; i < pages; i++) {
    const page = doc.addPage(size);
    page.drawText(`${label} ${i + 1}`, { x: 72, y: size[1] - 96, size: 32, font });
  }
  return Buffer.from(await doc.save());
}

export async function pageCountOf(bytes: Buffer | Uint8Array): Promise<number> {
  return (await PDFDocument.load(bytes)).getPageCount();
}
