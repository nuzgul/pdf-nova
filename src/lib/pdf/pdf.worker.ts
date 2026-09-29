/// <reference lib="webworker" />
/**
 * PDF engine Web Worker: runs pdf-lib operations off the main thread so the
 * UI stays responsive (INP) while large documents are processed.
 */
import { PdfOpError } from './ops';
import { PDF_TASKS, type PdfTaskName, type PdfTaskRequest, type PdfTaskResponse } from './tasks';

declare const self: DedicatedWorkerGlobalScope;

/** Collect ArrayBuffers in the result so they are transferred, not copied. */
function transferables(value: unknown, out: Transferable[] = []): Transferable[] {
  if (value instanceof Uint8Array) out.push(value.buffer);
  else if (Array.isArray(value)) value.forEach((v) => transferables(v, out));
  else if (value && typeof value === 'object') Object.values(value).forEach((v) => transferables(v, out));
  return out;
}

self.onmessage = async (event: MessageEvent<PdfTaskRequest>) => {
  const { id, task, args } = event.data;
  try {
    const fn = PDF_TASKS[task as PdfTaskName] as (...a: unknown[]) => Promise<unknown>;
    if (!fn) throw new PdfOpError('UNSUPPORTED', `Unknown task: ${String(task)}`);
    const result = await fn(...(args as unknown[]));
    const message: PdfTaskResponse = { id, ok: true, result };
    self.postMessage(message, [...new Set(transferables(result))]);
  } catch (err) {
    const error =
      err instanceof PdfOpError
        ? { code: err.code, message: err.message }
        : { code: 'INTERNAL', message: 'Something went wrong while processing the PDF. Please try again.' };
    // Log the error type only — never document contents or file names.
    if (!(err instanceof PdfOpError)) console.error('[pdf-worker] task failed:', task, (err as Error)?.name);
    const message: PdfTaskResponse = { id, ok: false, error };
    self.postMessage(message);
  }
};
