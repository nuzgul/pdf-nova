'use client';

import type { PDFPageProxy } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { openPdf } from '@/lib/pdf/render';
import { cellValue, pageRows, type CellValue, type TextBox } from './pdf-tables';
import { writeXlsx, type SheetData } from './xlsx';

export type SheetLayout = 'per-page' | 'single';

export interface XlsxOptions {
  /** 0-based page indices; all pages when omitted. */
  pages?: number[];
  layout: SheetLayout;
  onProgress?: (done: number, total: number) => void;
  signal?: AbortSignal;
}

export interface XlsxResult {
  bytes: Uint8Array;
  pages: number;
  sheets: number;
  rows: number;
  /** Rows split into two or more columns. */
  tableRows: number;
  /** Pages without text (probably scans). */
  emptyPages: number[];
  /** First rows of the first sheet, for an on-screen preview. */
  preview: string[][];
}

/** Thrown for problems the user can act on (message is safe to show). */
export class XlsxConversionError extends Error {
  constructor(
    readonly code: 'NO_TEXT' | 'UNREADABLE' | 'OUTPUT_INVALID',
    message: string,
  ) {
    super(message);
    this.name = 'XlsxConversionError';
  }
}

type Matrix = number[];
const multiply = (m: Matrix, n: Matrix): Matrix => [
  m[0] * n[0] + m[2] * n[1],
  m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3],
  m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4],
  m[1] * n[4] + m[3] * n[5] + m[5],
];

async function pageBoxes(page: PDFPageProxy): Promise<TextBox[]> {
  const viewport = page.getViewport({ scale: 1 });
  const content = await page.getTextContent();
  const boxes: TextBox[] = [];
  for (const it of content.items) {
    if (!('str' in it) || !it.str.trim()) continue;
    const m = multiply(viewport.transform, it.transform);
    boxes.push({ str: it.str, x: m[4], y: m[5], width: it.width, size: Math.hypot(m[2], m[3]) || 10 });
  }
  return boxes;
}

const PREVIEW_ROWS = 40;

/**
 * Convert a PDF to an Excel workbook on this device: each page's text is laid
 * out in rows; table regions are split into columns (see pdf-tables.ts) and
 * numbers become real numbers. Scanned pages have no text and are reported.
 */
export async function pdfToXlsx(file: Blob, options: XlsxOptions): Promise<XlsxResult> {
  const opened = await openPdf(file);
  if (!opened.ok) throw new XlsxConversionError('UNREADABLE', 'This PDF could not be opened.');
  const doc = opened.doc;
  const indices = options.pages?.length ? options.pages : Array.from({ length: doc.numPages }, (_, i) => i);

  const sheets: SheetData[] = [];
  const single: SheetData = { name: 'All pages', rows: [], boldRows: [] };
  const emptyPages: number[] = [];
  let tableRows = 0;
  for (const [n, index] of indices.entries()) {
    if (options.signal?.aborted) throw new DOMException('Cancelled', 'AbortError');
    const page = await doc.getPage(index + 1);
    const rows = pageRows(await pageBoxes(page));
    page.cleanup();
    if (!rows.length) emptyPages.push(index);
    tableRows += rows.filter((r) => r.length > 1).length;
    const values: CellValue[][] = rows.map((row) =>
      row.map((text) => (row.length > 1 ? cellValue(text) : text)),
    );
    if (options.layout === 'per-page') {
      sheets.push({ name: `Page ${index + 1}`, rows: values.length ? values : [['(no text on this page)']] });
    } else if (values.length) {
      if (single.rows.length) single.rows.push([]);
      single.boldRows!.push(single.rows.length);
      single.rows.push([`Page ${index + 1}`], ...values);
    }
    options.onProgress?.(n + 1, indices.length);
  }
  if (emptyPages.length === indices.length) {
    throw new XlsxConversionError(
      'NO_TEXT',
      'No selectable text was found — these pages look like scans. Run OCR PDF first, then convert the result to Excel.',
    );
  }
  if (options.layout === 'single') sheets.push(single);

  const bytes = writeXlsx(sheets);
  await verify(bytes, sheets.length);
  const first = sheets[0].rows
    .slice(0, PREVIEW_ROWS)
    .map((row) =>
      row.map((cell) =>
        typeof cell === 'string'
          ? cell
          : String(cell.format === 'percent' ? `${+(cell.value * 100).toFixed(4)}%` : cell.value),
      ),
    );
  return {
    bytes,
    pages: indices.length,
    sheets: sheets.length,
    rows: sheets.reduce((n, s) => n + s.rows.filter((r) => r.length).length, 0),
    tableRows,
    emptyPages,
    preview: first,
  };
}

/** Re-open the workbook: every sheet part must be present and well-formed enough to parse. */
async function verify(bytes: Uint8Array, sheetCount: number): Promise<void> {
  const { unzipSync, strFromU8 } = await import('fflate');
  try {
    const files = unzipSync(bytes);
    const workbook = strFromU8(files['xl/workbook.xml'] ?? new Uint8Array());
    const ok =
      (workbook.match(/<sheet /g) ?? []).length === sheetCount &&
      Array.from({ length: sheetCount }, (_, i) => files[`xl/worksheets/sheet${i + 1}.xml`]).every(
        (f) => f && strFromU8(f).includes('</worksheet>'),
      );
    if (ok) return;
  } catch {
    // fall through
  }
  throw new XlsxConversionError(
    'OUTPUT_INVALID',
    'The spreadsheet could not be verified, so it was not saved.',
  );
}
