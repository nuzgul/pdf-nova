'use client';

import type { PDFDocumentProxy } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { openPdf } from '@/lib/pdf/render';
import { pageBoxes } from './pdf-page-boxes';
import { pageBlocks } from './pdf-tables';

/** A vertical gap this many times the font size ends a table, so stacked tables come out separately. */
const TABLE_GAP = 2.6;

export interface DetectedTable {
  /** Stable id: "p3t2" = page 3, second table. */
  id: string;
  /** 1-based page number. */
  page: number;
  /** 1-based position among the tables of that page. */
  index: number;
  rows: string[][];
  columns: number;
}

export interface PageContent {
  id: string;
  page: number;
  /** Every line of the page: table rows spread over columns, other text in the first column. */
  rows: string[][];
}

export interface CsvAnalysis {
  pageCount: number;
  tables: DetectedTable[];
  /** Pages that have text. */
  pages: PageContent[];
  /** Pages without selectable text (probably scans). */
  emptyPages: number[];
}

export class CsvAnalysisError extends Error {
  constructor(readonly reason: 'unreadable') {
    super('This PDF could not be opened.');
    this.name = 'CsvAnalysisError';
  }
}

/** Find the tables of every page. Pure text work on the device: nothing leaves the browser. */
export async function analyzeDocument(
  doc: PDFDocumentProxy,
  options: { onProgress?: (done: number, total: number) => void; signal?: AbortSignal } = {},
): Promise<CsvAnalysis> {
  const tables: DetectedTable[] = [];
  const pages: PageContent[] = [];
  const emptyPages: number[] = [];
  for (let n = 1; n <= doc.numPages; n++) {
    options.signal?.throwIfAborted();
    const page = await doc.getPage(n);
    const blocks = pageBlocks(await pageBoxes(page), TABLE_GAP);
    page.cleanup();
    if (!blocks.length) emptyPages.push(n);
    else pages.push({ id: `p${n}`, page: n, rows: blocks.flatMap((b) => b.rows) });
    let index = 0;
    for (const block of blocks) {
      // A single row of cells ("Total   12.50") is a line of text, not a table.
      if (!block.table || block.rows.length < 2) continue;
      index++;
      tables.push({ id: `p${n}t${index}`, page: n, index, rows: block.rows, columns: block.rows[0].length });
    }
    options.onProgress?.(n, doc.numPages);
    // Let the page paint between pages.
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
  return { pageCount: doc.numPages, tables, pages, emptyPages };
}

/** Open the file with pdf.js and analyze it. */
export async function analyzePdfForCsv(
  file: Blob,
  options: { onProgress?: (done: number, total: number) => void; signal?: AbortSignal } = {},
): Promise<CsvAnalysis> {
  const opened = await openPdf(file);
  if (!opened.ok) throw new CsvAnalysisError('unreadable');
  return analyzeDocument(opened.doc, options);
}
