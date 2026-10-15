/// <reference lib="webworker" />
/**
 * PDF engine Web Worker: runs pdf-lib operations off the main thread so the
 * UI stays responsive (INP) while large documents are processed.
 */
import { exportEdits } from './edit';
import { addHeaderFooter } from './header-footer';
import { PDFDocument } from 'pdf-lib';
import { englishError } from '@/i18n/english-errors';
import { PdfOpError } from './ops';
import {
  PDF_TASKS,
  READ_ONLY_TASKS,
  type PdfTaskName,
  type PdfTaskRequest,
  type PdfTaskResponse,
} from './tasks';

declare const self: DedicatedWorkerGlobalScope;

/** Collect ArrayBuffers in the result so they are transferred, not copied. */
function transferables(value: unknown, out: Transferable[] = []): Transferable[] {
  if (value instanceof Uint8Array) out.push(value.buffer);
  else if (Array.isArray(value)) value.forEach((v) => transferables(v, out));
  else if (value && typeof value === 'object') Object.values(value).forEach((v) => transferables(v, out));
  return out;
}

const isPdf = (b: Uint8Array) =>
  b.length > 5 && b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46;

/**
 * Re-open every PDF the task produced before it reaches the user, so a bug or
 * an unusual input can never hand out a corrupted file.
 */
async function validateOutputs(value: unknown): Promise<void> {
  if (value instanceof Uint8Array) {
    if (!isPdf(value)) return;
    try {
      const doc = await PDFDocument.load(value, { updateMetadata: false, ignoreEncryption: true });
      if (doc.getPageCount() > 0) return;
    } catch {
      // fall through
    }
    throw new PdfOpError('OUTPUT_INVALID', 'pdf.outputInvalid');
  }
  if (Array.isArray(value)) for (const v of value) await validateOutputs(v);
  else if (value && typeof value === 'object') for (const v of Object.values(value)) await validateOutputs(v);
}

self.onmessage = async (event: MessageEvent<PdfTaskRequest>) => {
  const { id, task, args } = event.data;
  try {
    const fn = PDF_TASKS[task as PdfTaskName] as (...a: unknown[]) => Promise<unknown>;
    if (!fn) throw new PdfOpError('UNSUPPORTED', 'pdf.unknownTask', { task: String(task) });
    const progress = (done: number, total: number) => self.postMessage({ id, progress: { done, total } });
    const result =
      task === 'edit'
        ? await exportEdits(...(args as Parameters<typeof PDF_TASKS.edit>), progress)
        : task === 'headerFooter'
          ? await addHeaderFooter(...(args as Parameters<typeof PDF_TASKS.headerFooter>), progress)
          : await fn(...(args as unknown[]));
    const message: PdfTaskResponse = { id, ok: true, result };
    if (READ_ONLY_TASKS.has(task)) {
      self.postMessage(message);
      return;
    }
    await validateOutputs(result);
    self.postMessage(message, [...new Set(transferables(result))]);
  } catch (err) {
    const error =
      err instanceof PdfOpError
        ? { code: err.code, message: err.message, key: err.key, params: err.params }
        : { code: 'INTERNAL', message: englishError('pdf.internal'), key: 'pdf.internal' };
    // Log the error type only — never document contents or file names.
    if (!(err instanceof PdfOpError)) console.error('[pdf-worker] task failed:', task, (err as Error)?.name);
    const message: PdfTaskResponse = { id, ok: false, error };
    self.postMessage(message);
  }
};
