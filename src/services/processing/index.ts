import 'server-only';
import { getServerEnv } from '@/lib/env';
import { ApiError, providerFetch } from '@/services/api/errors';

/**
 * Client for the PDF processing worker — a separate, self-hosted service that
 * wraps OCRmyPDF (OCR) and qpdf (encrypt/decrypt/repair). Contract, documented
 * in docs/BACKEND_REQUIRED.md:
 *
 *   POST {PROCESSING_SERVICE_URL}/v1/{operation}
 *   Authorization: Bearer {PROCESSING_SERVICE_TOKEN}
 *   multipart: file=<pdf>, options=<JSON>
 *   → 200 application/pdf | 4xx JSON { error: { code, message } }
 *
 * The worker must process in a per-request temp dir and delete it before responding.
 */
export const PROCESSING_OPERATIONS = ['ocr', 'protect', 'unlock', 'repair'] as const;
export type ProcessingOperation = (typeof PROCESSING_OPERATIONS)[number];

export interface ProcessingOptions {
  ocr: { languages: string[]; skipText?: boolean };
  protect: { userPassword: string; ownerPassword?: string; allowPrinting: boolean; allowCopying: boolean };
  unlock: { password: string };
  repair: Record<string, never>;
}

export function isProcessingConfigured(): boolean {
  return Boolean(getServerEnv().PROCESSING_SERVICE_URL);
}

export async function runProcessing<Op extends ProcessingOperation>(
  operation: Op,
  pdf: Uint8Array,
  options: ProcessingOptions[Op],
  signal?: AbortSignal,
): Promise<Uint8Array> {
  const env = getServerEnv();
  if (!env.PROCESSING_SERVICE_URL) {
    throw new ApiError('NOT_CONFIGURED', 'This tool needs the processing service, which is not set up.');
  }
  const form = new FormData();
  form.append('file', new Blob([pdf as BlobPart], { type: 'application/pdf' }), 'document.pdf');
  form.append('options', JSON.stringify(options));
  const res = await providerFetch(
    'processing',
    `${env.PROCESSING_SERVICE_URL.replace(/\/+$/, '')}/v1/${operation}`,
    {
      method: 'POST',
      body: form,
      signal,
      headers: env.PROCESSING_SERVICE_TOKEN
        ? { Authorization: `Bearer ${env.PROCESSING_SERVICE_TOKEN}` }
        : undefined,
    },
  );
  if (res.ok) return new Uint8Array(await res.arrayBuffer());

  // Pass through the worker's user-facing error for expected failures (wrong password, etc.).
  const body = (await res.json().catch(() => null)) as { error?: { code?: string; message?: string } } | null;
  if (res.status === 400 || res.status === 422) {
    throw new ApiError('BAD_REQUEST', body?.error?.message ?? 'The file could not be processed.');
  }
  if (res.status === 429)
    throw new ApiError('RATE_LIMITED', 'The processing service is busy. Try again shortly.');
  console.error(`[processing] ${operation} failed with HTTP ${res.status}`);
  throw new ApiError('PROVIDER_ERROR', 'The processing service could not handle this file.');
}
