'use client';

import type { EncryptionInfo, ProtectOptions, SecurityErrorCode } from './security';

export type SecurityRequest =
  | { id: number; op: 'inspect'; bytes: Uint8Array; password?: string }
  | { id: number; op: 'protect'; bytes: Uint8Array; options: ProtectOptions }
  | { id: number; op: 'unlock'; bytes: Uint8Array; password: string };

export type SecurityResponse =
  | { id: number; ok: true; info: EncryptionInfo }
  | { id: number; ok: true; bytes: Uint8Array }
  | { id: number; ok: false; code: SecurityErrorCode | 'ENGINE'; message: string };

type Payload<R> = R extends { id: number } ? Omit<R, 'id'> : never;

/** Error with a message that is safe to show as-is. */
export class SecurityTaskError extends Error {
  constructor(
    readonly code: SecurityErrorCode | 'ENGINE' | 'CANCELLED',
    message: string,
  ) {
    super(message);
    this.name = 'SecurityTaskError';
  }
}

let worker: Worker | null = null;
let nextId = 1;
const pending = new Map<number, { resolve: (r: SecurityResponse) => void; reject: (e: Error) => void }>();

function getWorker(): Worker {
  if (!worker) {
    worker = new Worker(new URL('./qpdf.worker.ts', import.meta.url), { type: 'module', name: 'qpdf' });
    worker.onmessage = (event: MessageEvent<SecurityResponse>) => {
      pending.get(event.data.id)?.resolve(event.data);
      pending.delete(event.data.id);
    };
    worker.onerror = () =>
      stop(new SecurityTaskError('ENGINE', 'The encryption engine stopped unexpectedly.'));
  }
  return worker;
}

function stop(reason: SecurityTaskError) {
  worker?.terminate();
  worker = null;
  for (const entry of pending.values()) entry.reject(reason);
  pending.clear();
}

/**
 * Safety net: qpdf handles even large files in seconds, so a command that has not answered by
 * then has stalled. The worker is restarted so the next attempt starts clean.
 */
const STALL_MS = 120_000;

async function call(request: Payload<SecurityRequest>, signal?: AbortSignal): Promise<SecurityResponse> {
  if (signal?.aborted) throw new SecurityTaskError('CANCELLED', 'Cancelled.');
  const id = nextId++;
  const onAbort = () => stop(new SecurityTaskError('CANCELLED', 'Cancelled.'));
  signal?.addEventListener('abort', onAbort, { once: true });
  const stalled = setTimeout(
    () =>
      stop(new SecurityTaskError('ENGINE', 'The encryption engine stopped responding. Please try again.')),
    STALL_MS,
  );
  try {
    const response = await new Promise<SecurityResponse>((resolve, reject) => {
      pending.set(id, { resolve, reject });
      // The input is copied (not transferred) so the caller keeps its file.
      getWorker().postMessage({ ...request, id });
    });
    if (!response.ok) throw new SecurityTaskError(response.code, response.message);
    return response;
  } finally {
    clearTimeout(stalled);
    signal?.removeEventListener('abort', onAbort);
  }
}

export async function inspectPdf(bytes: Uint8Array, password?: string, signal?: AbortSignal) {
  const r = await call({ op: 'inspect', bytes, password }, signal);
  return (r as { info: EncryptionInfo }).info;
}

export async function protectPdf(bytes: Uint8Array, options: ProtectOptions, signal?: AbortSignal) {
  const r = await call({ op: 'protect', bytes, options }, signal);
  return (r as { bytes: Uint8Array }).bytes;
}

export async function unlockPdf(bytes: Uint8Array, password: string, signal?: AbortSignal) {
  const r = await call({ op: 'unlock', bytes, password }, signal);
  return (r as { bytes: Uint8Array }).bytes;
}
