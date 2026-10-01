'use client';

import type { PDFDocumentProxy, PDFPageProxy } from 'pdfjs-dist';
import { loadPdfJs, openPdf } from '@/lib/pdf/render';
import {
  bodySize,
  buildBlocks,
  buildLines,
  cleanFontName,
  type Block,
  type TextPiece,
} from './pdf-structure';

export interface DocxOptions {
  /** 0-based page indices; all pages when omitted. */
  pages?: number[];
  includeImages: boolean;
  onProgress?: (done: number, total: number) => void;
  signal?: AbortSignal;
}

export interface DocxResult {
  blob: Blob;
  pages: number;
  paragraphs: number;
  images: number;
  /** Pages with no extractable text (probably scans). */
  imageOnlyPages: number[];
  /** First blocks as rebuilt, for an on-screen preview of the structure. */
  outline: { kind: Block['kind'] | 'image'; text: string }[];
}

/** Thrown for problems the user can act on (message is safe to show). */
export class DocxConversionError extends Error {
  constructor(
    readonly code: 'NO_TEXT' | 'UNREADABLE' | 'OUTPUT_INVALID',
    message: string,
  ) {
    super(message);
    this.name = 'DocxConversionError';
  }
}

const OUTLINE_LIMIT = 80;

interface PlacedImage {
  top: number;
  x: number;
  width: number;
  height: number;
  data: Uint8Array;
  type: 'png' | 'jpg';
}

type Matrix = [number, number, number, number, number, number];
const multiply = (m: Matrix, n: Matrix): Matrix => [
  m[0] * n[0] + m[2] * n[1],
  m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3],
  m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4],
  m[1] * n[4] + m[3] * n[5] + m[5],
];

function fontClass(family: string | undefined, name: string): 'serif' | 'sans' | 'mono' {
  const s = `${family ?? ''} ${name}`.toLowerCase();
  if (/mono|courier/.test(s)) return 'mono';
  if (/serif|times|georgia|garamond|roman|cambria/.test(s) && !/sans/.test(s)) return 'serif';
  return 'sans';
}

async function textPieces(page: PDFPageProxy): Promise<TextPiece[]> {
  const viewport = page.getViewport({ scale: 1 });
  const content = await page.getTextContent();
  // Real font names (for bold/italic and family) come from the loaded fonts.
  const pieces: TextPiece[] = [];
  for (const it of content.items) {
    if (!('str' in it) || !it.str) continue;
    const m = multiply(viewport.transform as Matrix, it.transform as Matrix);
    // Only horizontal text is flowed; rotated text is kept in reading order as a paragraph.
    const size = Math.hypot(m[2], m[3]);
    const style = content.styles[it.fontName];
    let realName = it.fontName;
    try {
      const font = page.commonObjs.has(it.fontName) ? page.commonObjs.get(it.fontName) : null;
      if (font?.name) realName = font.name;
    } catch {
      // font object not resolved — fall back to the style name
    }
    const cls = fontClass(style?.fontFamily, realName);
    pieces.push({
      str: it.str,
      x: m[4],
      y: m[5],
      width: it.width * viewport.scale,
      size: Math.round(size * 10) / 10,
      bold: /bold|black|heavy|semibold|demi/i.test(realName),
      italic: /italic|oblique/i.test(realName),
      font: cleanFontName(realName, cls),
    });
  }
  return pieces;
}

async function objAsync(page: PDFPageProxy, id: string): Promise<unknown> {
  const store = id.startsWith('g_') ? page.commonObjs : page.objs;
  return new Promise((resolve) => store.get(id, resolve));
}

/** Encode pdf.js image data (bitmap or raw pixels) as PNG/JPEG. */
async function encodeImage(img: {
  bitmap?: ImageBitmap;
  data?: Uint8ClampedArray | Uint8Array;
  width: number;
  height: number;
  kind?: number;
}): Promise<{ data: Uint8Array; type: 'png' | 'jpg' } | null> {
  const canvas = document.createElement('canvas');
  canvas.width = img.width;
  canvas.height = img.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  let opaque = true;
  if (img.bitmap) {
    ctx.drawImage(img.bitmap, 0, 0);
    opaque = false;
  } else if (img.data) {
    const rgba = new Uint8ClampedArray(img.width * img.height * 4);
    const src = img.data;
    if (img.kind === 3) {
      rgba.set(src.subarray(0, rgba.length));
      opaque = false;
    } else if (img.kind === 2) {
      for (let i = 0, j = 0; j < rgba.length; i += 3, j += 4) {
        rgba[j] = src[i];
        rgba[j + 1] = src[i + 1];
        rgba[j + 2] = src[i + 2];
        rgba[j + 3] = 255;
      }
    } else if (img.kind === 1) {
      // 1 bit per pixel, rows padded to bytes.
      const rowBytes = Math.ceil(img.width / 8);
      for (let y = 0; y < img.height; y++) {
        for (let x = 0; x < img.width; x++) {
          const bit = (src[y * rowBytes + (x >> 3)] >> (7 - (x & 7))) & 1;
          const v = bit ? 255 : 0;
          const j = (y * img.width + x) * 4;
          rgba[j] = rgba[j + 1] = rgba[j + 2] = v;
          rgba[j + 3] = 255;
        }
      }
    } else return null;
    ctx.putImageData(new ImageData(rgba, img.width, img.height), 0, 0);
  } else return null;
  // Photos → JPEG (small); graphics with transparency → PNG.
  const type = opaque && img.width * img.height > 250_000 ? 'jpg' : 'png';
  const blob = await new Promise<Blob | null>((r) =>
    canvas.toBlob(r, type === 'jpg' ? 'image/jpeg' : 'image/png', 0.9),
  );
  canvas.width = canvas.height = 0;
  return blob ? { data: new Uint8Array(await blob.arrayBuffer()), type } : null;
}

/** Embedded images drawn on the page, with their placement (walks the operator list's transforms). */
async function pageImages(
  pdfjs: Awaited<ReturnType<typeof loadPdfJs>>,
  page: PDFPageProxy,
): Promise<PlacedImage[]> {
  const viewport = page.getViewport({ scale: 1 });
  const { OPS } = pdfjs;
  const list = await page.getOperatorList();
  const stack: Matrix[] = [];
  let ctm: Matrix = [1, 0, 0, 1, 0, 0];
  const found: PlacedImage[] = [];
  for (let i = 0; i < list.fnArray.length; i++) {
    const fn = list.fnArray[i];
    const args = list.argsArray[i] as unknown[];
    if (fn === OPS.save) stack.push(ctm);
    else if (fn === OPS.restore) ctm = stack.pop() ?? [1, 0, 0, 1, 0, 0];
    else if (fn === OPS.transform) ctm = multiply(ctm, args as Matrix);
    else if (fn === OPS.paintImageXObject || fn === OPS.paintInlineImageXObject) {
      const m = multiply(viewport.transform as Matrix, ctm);
      const corners = [
        [m[4], m[5]],
        [m[0] + m[4], m[1] + m[5]],
        [m[2] + m[4], m[3] + m[5]],
        [m[0] + m[2] + m[4], m[1] + m[3] + m[5]],
      ];
      const xs = corners.map((c) => c[0]);
      const ys = corners.map((c) => c[1]);
      const box = {
        x: Math.min(...xs),
        top: Math.min(...ys),
        width: Math.max(...xs) - Math.min(...xs),
        height: Math.max(...ys) - Math.min(...ys),
      };
      if (box.width < 16 || box.height < 16) continue; // skip decorations/rules
      const img = (fn === OPS.paintImageXObject ? await objAsync(page, args[0] as string) : args[0]) as
        Parameters<typeof encodeImage>[0] | null;
      if (!img) continue;
      const encoded = await encodeImage(img).catch(() => null);
      if (encoded) found.push({ ...box, ...encoded });
    }
  }
  return found;
}

/**
 * Convert a PDF to an editable Word document on this device: text is rebuilt
 * into flowing paragraphs, headings, list items and bold/italic runs; embedded
 * images are extracted (not page screenshots) and placed in reading order.
 * Tables, text colour, columns and exact positioning are not reproduced — the
 * cloud provider handles high-fidelity layout.
 */
export async function pdfToDocx(file: Blob, options: DocxOptions): Promise<DocxResult> {
  const opened = await openPdf(file);
  if (!opened.ok) throw new DocxConversionError('UNREADABLE', opened.reason);
  const doc: PDFDocumentProxy = opened.doc;
  const pdfjs = await loadPdfJs();
  const docx = await import('docx');
  const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, ImageRun, LevelFormat } = docx;

  const indices = options.pages?.length ? options.pages : Array.from({ length: doc.numPages }, (_, i) => i);
  const first = await doc.getPage(indices[0] + 1);
  const firstViewport = first.getViewport({ scale: 1 });
  const children: InstanceType<typeof Paragraph>[] = [];
  let paragraphs = 0;
  let images = 0;
  const imageOnlyPages: number[] = [];
  const outline: DocxResult['outline'] = [];
  const twip = (pt: number) => Math.round(pt * 20);

  for (const [n, index] of indices.entries()) {
    if (options.signal?.aborted) throw new DOMException('Cancelled', 'AbortError');
    const page = await doc.getPage(index + 1);
    const viewport = page.getViewport({ scale: 1 });
    const lines = buildLines(await textPieces(page));
    const body = bodySize(lines);
    const blocks: (Block | (PlacedImage & { kind: 'image' }))[] = buildBlocks(lines, viewport.width, body);
    const hasText = blocks.length > 0;
    if (!hasText) imageOnlyPages.push(index);
    if (options.includeImages) {
      const pageArea = viewport.width * viewport.height;
      for (const img of await pageImages(pdfjs, page)) {
        // A page-sized picture under recognised text is a scan background (e.g. after OCR):
        // the text is already in the document, so the scan itself is left out.
        if (hasText && img.width * img.height > pageArea * 0.8) continue;
        blocks.push({ ...img, kind: 'image' });
      }
    }
    blocks.sort((a, b) => a.top - b.top);
    page.cleanup();

    blocks.forEach((b, i) => {
      const pageBreakBefore = n > 0 && i === 0;
      if (b.kind === 'image') {
        const maxW = viewport.width - 144;
        const scale = Math.min(1, maxW / b.width);
        children.push(
          new Paragraph({
            pageBreakBefore,
            children: [
              new ImageRun({
                type: b.type,
                data: b.data,
                transformation: {
                  width: Math.round(b.width * scale * (96 / 72)),
                  height: Math.round(b.height * scale * (96 / 72)),
                },
              }),
            ],
          }),
        );
        images++;
        if (outline.length < OUTLINE_LIMIT) outline.push({ kind: 'image', text: '' });
        return;
      }
      const runs = b.runs
        .filter((r) => r.text)
        .map(
          (r) =>
            new TextRun({
              text: r.text,
              bold: r.bold || undefined,
              italics: r.italic || undefined,
              size: Math.max(2, Math.round(r.size * 2)),
              font: r.font,
            }),
        );
      if (!runs.length) return;
      children.push(
        new Paragraph({
          pageBreakBefore,
          children: runs,
          heading:
            b.kind === 'heading1'
              ? HeadingLevel.HEADING_1
              : b.kind === 'heading2'
                ? HeadingLevel.HEADING_2
                : undefined,
          numbering: b.kind === 'bullet' ? { reference: 'pdfnow-bullets', level: 0 } : undefined,
          alignment:
            b.align === 'center'
              ? AlignmentType.CENTER
              : b.align === 'right'
                ? AlignmentType.RIGHT
                : AlignmentType.LEFT,
          spacing: { before: twip(Math.min(24, Math.max(0, b.spaceBefore))), after: 0 },
        }),
      );
      paragraphs++;
      if (outline.length < OUTLINE_LIMIT)
        outline.push({
          kind: b.kind,
          text: b.runs
            .map((r) => r.text)
            .join('')
            .slice(0, 160),
        });
    });
    options.onProgress?.(n + 1, indices.length);
  }

  const document = new Document({
    creator: 'PDF NOVA',
    title: 'Converted document',
    styles: {
      paragraphStyles: [
        {
          id: 'Heading1',
          name: 'Heading 1',
          basedOn: 'Normal',
          next: 'Normal',
          run: { bold: true, color: '000000' },
        },
        {
          id: 'Heading2',
          name: 'Heading 2',
          basedOn: 'Normal',
          next: 'Normal',
          run: { bold: true, color: '000000' },
        },
      ],
    },
    numbering: {
      config: [
        {
          reference: 'pdfnow-bullets',
          levels: [
            {
              level: 0,
              format: LevelFormat.BULLET,
              text: '•',
              alignment: AlignmentType.LEFT,
              style: { paragraph: { indent: { left: 360, hanging: 260 } } },
            },
          ],
        },
      ],
    },
    sections: [
      {
        properties: {
          page: {
            size: { width: twip(firstViewport.width), height: twip(firstViewport.height) },
            margin: { top: twip(54), bottom: twip(54), left: twip(60), right: twip(60) },
          },
        },
        children: children.length ? children : [new Paragraph({ children: [] })],
      },
    ],
  });
  if (!paragraphs)
    throw new DocxConversionError(
      'NO_TEXT',
      'No selectable text was found — these pages look like scans. Run OCR PDF first, then convert the result to Word.',
    );
  const blob = await Packer.toBlob(document);
  await verifyDocx(blob);
  return { blob, pages: indices.length, paragraphs, images, imageOnlyPages, outline };
}

/** Re-open the produced file: a valid DOCX is a ZIP holding a non-empty word/document.xml. */
async function verifyDocx(blob: Blob): Promise<void> {
  const { unzipSync } = await import('fflate');
  try {
    const entries = unzipSync(new Uint8Array(await blob.arrayBuffer()), {
      filter: (f) => f.name === 'word/document.xml' || f.name === '[Content_Types].xml',
    });
    const xml = entries['word/document.xml'];
    if (xml?.length && entries['[Content_Types].xml']?.length) return;
  } catch {
    // fall through
  }
  throw new DocxConversionError(
    'OUTPUT_INVALID',
    'The Word file could not be verified, so it was not saved. Please try again.',
  );
}
