import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { strToU8, zipSync } from 'fflate';
import { Document, Packer, Paragraph, TextRun } from 'docx';
import { describe, expect, it } from 'vitest';
import { ApiError } from '@/services/api/errors';
import { libreOfficeProvider } from './libreoffice';
import { resolveSoffice } from './soffice';

/**
 * Integration tests against a real LibreOffice. Skipped unless LIBREOFFICE_PATH
 * points at `soffice` (with the Writer component installed) or is `auto` and
 * finds a standard install.
 */
const binary = resolveSoffice(process.env.LIBREOFFICE_PATH) ?? undefined;

const tempDirs = () => readdirSync(tmpdir()).filter((n) => n.startsWith('pdfnow-lo-'));
const sofficeProcesses = () => {
  try {
    return execFileSync('pgrep', ['-f', 'pdfnow-lo-'], { encoding: 'utf8' })
      .trim()
      .split('\n')
      .filter(Boolean);
  } catch {
    return [];
  }
};

async function sampleDocx(): Promise<Uint8Array> {
  const doc = new Document({
    sections: [
      {
        children: [
          new Paragraph({ children: [new TextRun({ text: 'Invoice 2041', bold: true, size: 36 })] }),
          new Paragraph('Thank you for your business.'),
        ],
      },
    ],
  });
  return new Uint8Array(await (await Packer.toBlob(doc)).arrayBuffer());
}

/** A DOCX whose only picture is a *linked* remote image (fetched at render time by default). */
function linkedImageDocx(url: string): Uint8Array {
  const rel = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  return zipSync({
    '[Content_Types].xml': strToU8(
      '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',
    ),
    '_rels/.rels': strToU8(
      `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${rel}/officeDocument" Target="word/document.xml"/></Relationships>`,
    ),
    'word/_rels/document.xml.rels': strToU8(
      `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId9" Type="${rel}/image" Target="${url}" TargetMode="External"/></Relationships>`,
    ),
    'word/document.xml': strToU8(
      `<?xml version="1.0" encoding="UTF-8"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="${rel}" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><w:body><w:p><w:r><w:t>Linked image</w:t></w:r></w:p><w:p><w:r><w:drawing><wp:inline><wp:extent cx="952500" cy="952500"/><wp:docPr id="1" name="p"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="1" name="p"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:link="rId9"/></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="952500" cy="952500"/></a:xfrm><a:prstGeom prst="rect"/></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p></w:body></w:document>`,
    ),
  });
}

/** Minimal spreadsheet: two rows with inline strings and a number. */
function sampleXlsx(): Uint8Array {
  const ns = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
  const rel = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  return zipSync({
    '[Content_Types].xml': strToU8(
      '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>',
    ),
    '_rels/.rels': strToU8(
      `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${rel}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    ),
    'xl/workbook.xml': strToU8(
      `<?xml version="1.0" encoding="UTF-8"?><workbook xmlns="${ns}" xmlns:r="${rel}"><sheets><sheet name="Budget" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    ),
    'xl/_rels/workbook.xml.rels': strToU8(
      `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${rel}/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`,
    ),
    'xl/worksheets/sheet1.xml': strToU8(
      `<?xml version="1.0" encoding="UTF-8"?><worksheet xmlns="${ns}"><sheetData><row r="1"><c r="A1" t="inlineStr"><is><t>Category</t></is></c><c r="B1" t="inlineStr"><is><t>Amount</t></is></c></row><row r="2"><c r="A2" t="inlineStr"><is><t>Hosting</t></is></c><c r="B2"><v>1250</v></c></row></sheetData></worksheet>`,
    ),
  });
}

/** A real PPTX, made by LibreOffice Impress from a one-slide PDF. */
async function samplePptx(): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  doc.addPage([720, 405]).drawText('Roadmap 2027', { x: 60, y: 300, size: 36, font });
  const dir = mkdtempSync(path.join(tmpdir(), 'pptx-fixture-'));
  try {
    writeFileSync(path.join(dir, 'slides.pdf'), await doc.save());
    execFileSync(
      binary!,
      [
        '--headless',
        `-env:UserInstallation=file://${dir}/profile`,
        '--infilter=impress_pdf_import',
        '--convert-to',
        'pptx',
        '--outdir',
        dir,
        path.join(dir, 'slides.pdf'),
      ],
      { stdio: 'ignore', timeout: 60_000 },
    );
    return new Uint8Array(readFileSync(path.join(dir, 'slides.pptx')));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

async function pdfText(bytes: Uint8Array): Promise<string> {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await pdfjs.getDocument({ data: bytes.slice() }).promise;
  const content = await (await doc.getPage(1)).getTextContent();
  await doc.loadingTask.destroy();
  return content.items.map((it) => ('str' in it ? it.str : '')).join(' ');
}

describe.skipIf(!binary)('LibreOffice provider (integration)', { timeout: 120_000 }, () => {
  const provider = libreOfficeProvider(binary!);

  it('converts a Word document to a real PDF and cleans up', async () => {
    const before = tempDirs().length;
    const result = await provider.convert({
      bytes: await sampleDocx(),
      name: '../../etc/passwd invoice.docx',
      kind: 'word',
      target: 'pdf',
    });
    expect(result.contentType).toBe('application/pdf');
    expect(new TextDecoder().decode(result.bytes.subarray(0, 5))).toBe('%PDF-');
    expect(await pdfText(result.bytes)).toContain('Invoice 2041');
    expect(tempDirs().length).toBe(before);
  });

  it('converts Excel and PowerPoint files too', async () => {
    const sheet = await provider.convert({
      bytes: sampleXlsx(),
      name: 'budget.xlsx',
      kind: 'excel',
      target: 'pdf',
    });
    const sheetText = await pdfText(sheet.bytes);
    expect(sheetText).toContain('Hosting');
    expect(sheetText).toContain('1250');

    const slides = await provider.convert({
      bytes: await samplePptx(),
      name: 'deck.pptx',
      kind: 'powerpoint',
      target: 'pdf',
    });
    expect(await pdfText(slides.bytes)).toContain('Roadmap 2027');
  });

  it('does not fetch remote images linked from the document (SSRF)', async () => {
    const hits: string[] = [];
    const server = createServer((req, res) => {
      hits.push(req.url ?? '');
      res.writeHead(404).end();
    });
    await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
    const { port } = server.address() as AddressInfo;
    try {
      const result = await provider.convert({
        bytes: linkedImageDocx(`http://127.0.0.1:${port}/probe.png`),
        name: 'linked.docx',
        kind: 'word',
        target: 'pdf',
      });
      expect(await pdfText(result.bytes)).toContain('Linked image');
      expect(hits).toEqual([]);
    } finally {
      server.close();
    }
  });

  it('rejects a damaged file with a clear error and leaves nothing behind', async () => {
    const before = tempDirs().length;
    const junk = new Uint8Array([0x50, 0x4b, 0x03, 0x04, ...new Array(2000).fill(7)]);
    await expect(
      provider.convert({ bytes: junk, name: 'broken.docx', kind: 'word', target: 'pdf' }),
    ).rejects.toBeInstanceOf(ApiError);
    expect(tempDirs().length).toBe(before);
  });

  it('kills LibreOffice (including soffice.bin) when a conversion times out', async () => {
    const before = tempDirs().length;
    const slow = libreOfficeProvider(binary!, { timeoutMs: 150 });
    const error = await slow
      .convert({ bytes: await sampleDocx(), name: 'slow.docx', kind: 'word', target: 'pdf' })
      .catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).message).toMatch(/too long/);
    await new Promise((r) => setTimeout(r, 500));
    expect(sofficeProcesses()).toEqual([]);
    expect(tempDirs().length).toBe(before);
  });

  it('refuses HTML and PDF inputs (it only does Office → PDF)', () => {
    expect(provider.supports('html', 'pdf')).toBe(false);
    expect(provider.supports('pdf', 'pdfa')).toBe(false);
    expect(provider.supports('pdf', 'docx')).toBe(false);
    expect(provider.supports('excel', 'pdf')).toBe(true);
  });
});
