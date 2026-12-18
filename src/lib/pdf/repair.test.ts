import { PDFDocument, StandardFonts } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import { diagnose, repairPdf } from './repair';

const enc = (s: string) => new Uint8Array(Buffer.from(s, 'latin1'));
const str = (b: Uint8Array) => Buffer.from(b).toString('latin1');

async function sample(useObjectStreams: boolean): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 1; i <= 3; i++)
    doc.addPage([400, 300]).drawText(`Recovered page ${i}`, { x: 40, y: 200, size: 18, font });
  return doc.save({ useObjectStreams });
}

async function textOf(bytes: Uint8Array): Promise<string[]> {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await pdfjs.getDocument({ data: bytes.slice(), stopAtErrors: true }).promise;
  const out: string[] = [];
  for (let i = 1; i <= doc.numPages; i++)
    out.push(
      (await (await doc.getPage(i)).getTextContent()).items.map((it) => ('str' in it ? it.str : '')).join(''),
    );
  await doc.loadingTask.destroy();
  return out;
}

const expectAllPages = async (bytes: Uint8Array) =>
  expect(await textOf(bytes)).toEqual(['Recovered page 1', 'Recovered page 2', 'Recovered page 3']);

describe('repairPdf', () => {
  it('reports a healthy file as healthy and rewrites it cleanly', async () => {
    const pdf = await sample(false);
    expect(diagnose(pdf).problems).toEqual([]);
    const { bytes, report } = await repairPdf(pdf);
    expect(report.problems).toEqual([]);
    expect(report.pages).toBe(3);
    await expectAllPages(bytes);
  });

  it('rebuilds a file whose cross-reference offsets are wrong', async () => {
    // Inserting bytes after the header shifts every object away from its recorded offset.
    const shifted = enc(
      str(await sample(false)).replace('%PDF-1.7\n', '%PDF-1.7\n%%%%%%%%%% inserted junk %%%%\n'),
    );
    expect(diagnose(shifted).problems.join(' ')).toMatch(/points? to the wrong place/);
    const { bytes, report } = await repairPdf(shifted);
    expect(report.actions.join(' ')).toMatch(/new cross-reference table/);
    expect(diagnose(bytes).problems).toEqual([]);
    await expectAllPages(bytes);
  });

  it('recovers a download that was cut off (classic and object-stream files)', async () => {
    for (const objectStreams of [false, true]) {
      const pdf = await sample(objectStreams);
      const cut = pdf.subarray(0, pdf.length - 60);
      const { bytes, report } = await repairPdf(cut);
      expect(report.problems.join(' ')).toMatch(/cut off|damaged/);
      await expectAllPages(bytes);
      expect(diagnose(bytes).problems).toEqual([]);
    }
  });

  it('removes junk before the header', async () => {
    const pdf = await sample(false);
    const junk = new Uint8Array([...enc('GARBAGE-PREFIX\r\n'), ...pdf]);
    const { bytes, report } = await repairPdf(junk);
    expect(report.problems[0]).toMatch(/before the PDF header/);
    expect(report.actions).toContain('Removed the data before the header.');
    await expectAllPages(bytes);
  });

  it('puts surviving pages back when the page list is lost', async () => {
    // Break the catalog and page tree (same length, so offsets stay valid).
    const broken = enc(
      str(await sample(false))
        .replace('/Type /Catalog', '/Type /Xxxxxxx')
        .replace('/Type /Pages', '/Type /Xxxxx'),
    );
    const { bytes, report } = await repairPdf(broken);
    expect(report.problems).toContain('The list of pages is missing.');
    expect(report.pagesOnly).toBe(true);
    await expectAllPages(bytes);
  });

  it('says clearly when nothing can be recovered', async () => {
    await expect(repairPdf(enc('%PDF-1.7\nthis is not really a pdf at all'))).rejects.toMatchObject({
      code: 'INVALID_PDF',
    });
  });
});
