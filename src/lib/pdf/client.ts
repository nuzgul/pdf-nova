'use client';

import { englishError } from '@/i18n/english-errors';
import type { ErrorKey } from '@/i18n/errors';
import type { PdfTaskArgs, PdfTaskName, PdfTaskRequest, PdfTaskResponse, PdfTaskResult } from './tasks';

/** Error surfaced to the UI. `message` is safe to show to users. */
/** A failed engine task. `key`/`params` name its text in the errors namespace (show it with `errorText()`). */
export class PdfTaskError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly key?: string,
    readonly params?: Record<string, string | number>,
  ) {
    super(message);
    this.name = 'PdfTaskError';
  }

  /** An error raised here, in the page, from a key of the errors namespace. */
  static of(code: string, key: ErrorKey): PdfTaskError {
    return new PdfTaskError(code, englishError(key), key);
  }
}

let worker: Worker | null = null;
let nextId = 1;
const pending = new Map<
  number,
  {
    resolve: (v: unknown) => void;
    reject: (e: Error) => void;
    progress?: (done: number, total: number) => void;
  }
>();

/** Creates the worker ahead of the first task (warm.ts), so its code is loaded before a file arrives. */
export function startPdfWorker(): void {
  getWorker();
}

function getWorker(): Worker {
  if (worker) return worker;
  worker = new Worker(new URL('./pdf.worker.ts', import.meta.url), {
    type: 'module',
    name: 'pdf-now-engine',
  });
  worker.onmessage = (event: MessageEvent<PdfTaskResponse>) => {
    const msg = event.data;
    const entry = pending.get(msg.id);
    if (!entry) return;
    if ('progress' in msg) {
      entry.progress?.(msg.progress.done, msg.progress.total);
      return;
    }
    pending.delete(msg.id);
    if (msg.ok) entry.resolve(msg.result);
    else entry.reject(new PdfTaskError(msg.error.code, msg.error.message, msg.error.key, msg.error.params));
  };
  worker.onerror = () => {
    // Worker crashed (e.g. out of memory): fail everything in flight and start fresh next time.
    for (const entry of pending.values()) {
      entry.reject(PdfTaskError.of('WORKER_CRASHED', 'pdf.workerCrashed'));
    }
    pending.clear();
    worker?.terminate();
    worker = null;
  };
  return worker;
}

function collectTransfers(value: unknown, out: Transferable[] = []): Transferable[] {
  if (value instanceof Uint8Array) out.push(value.buffer);
  else if (Array.isArray(value)) value.forEach((v) => collectTransfers(v, out));
  else if (value && typeof value === 'object') Object.values(value).forEach((v) => collectTransfers(v, out));
  return out;
}

/**
 * Run a PDF operation in the engine worker. Input Uint8Arrays are transferred
 * (zero-copy) and must not be reused by the caller afterwards.
 */
export function runPdfTask<K extends PdfTaskName>(
  task: K,
  ...args: PdfTaskArgs<K>
): Promise<PdfTaskResult<K>> {
  return runPdfTaskWithProgress(task, args);
}

export function runPdfTaskWithProgress<K extends PdfTaskName>(
  task: K,
  args: PdfTaskArgs<K>,
  progress?: (done: number, total: number) => void,
): Promise<PdfTaskResult<K>> {
  const id = nextId++;
  const request: PdfTaskRequest<K> = { id, task, args };
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve: resolve as (v: unknown) => void, reject, progress });
    try {
      getWorker().postMessage(request, [...new Set(collectTransfers(args))]);
    } catch (err) {
      pending.delete(id);
      reject(err instanceof Error ? err : new Error(String(err)));
    }
  });
}

/**
 * Cancel everything running in the engine: the worker is terminated (the only
 * way to stop pdf-lib mid-operation) and a fresh one starts with the next task.
 */
export function cancelPdfTasks(): void {
  if (!worker) return;
  worker.terminate();
  worker = null;
  for (const entry of pending.values()) entry.reject(PdfTaskError.of('CANCELLED', 'pdf.cancelled'));
  pending.clear();
}

/** Read a File into bytes for a worker task. */
export async function fileBytes(file: Blob): Promise<Uint8Array> {
  return new Uint8Array(await file.arrayBuffer());
}

/**
 * Whether the file carries a digital signature (a signature dictionary's /ByteRange). Any saved change rewrites
 * the file, so such a signature no longer verifies afterwards: the editor says so before saving.
 */
export function isSignedPdf(bytes: Uint8Array): boolean {
  const key = [...'/ByteRange'].map((c) => c.charCodeAt(0));
  for (let i = bytes.indexOf(key[0]); i >= 0; i = bytes.indexOf(key[0], i + 1)) {
    if (!key.every((b, k) => bytes[i + k] === b)) continue;
    let j = i + key.length;
    while (j < bytes.length && (bytes[j] === 0x20 || bytes[j] === 0x0a || bytes[j] === 0x0d)) j++;
    if (bytes[j] === 0x5b) return true;
  }
  return false;
}
