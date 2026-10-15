import { UserFacingError } from '@/features/workspace/useTask';
import { withBasePath } from '@/config/base-path';
import { englishError } from '@/i18n/english-errors';
import type { ErrorKey, ErrorParams } from '@/i18n/errors';

/**
 * Browser client for the PDF NOVA API (/api/*). Errors follow the JSON contract
 * in services/api/errors.ts; `message` is written for end users.
 */
/**
 * Shown to users by useTask: `key`/`params` (the API's error contract) translated with errorText(), else the
 * English `message`.
 */
export class CloudApiError extends UserFacingError {
  constructor(
    readonly code: string,
    message: string,
    readonly requiredPlan?: string,
    readonly key?: string,
    readonly params?: ErrorParams,
  ) {
    super(message);
    this.name = 'CloudApiError';
  }
}

const keyed = (code: string, key: ErrorKey, params?: ErrorParams) =>
  new CloudApiError(code, englishError(key, params), undefined, key, params);

async function toError(res: Response): Promise<CloudApiError> {
  const body = (await res.json().catch(() => null)) as {
    error?: { code?: string; message?: string; requiredPlan?: string; key?: string; params?: ErrorParams };
  } | null;
  if (!body?.error?.message)
    return keyed(body?.error?.code ?? 'INTERNAL', 'api.httpFailed', { status: res.status });
  return new CloudApiError(
    body.error.code ?? 'INTERNAL',
    body.error.message,
    body.error.requiredPlan,
    body.error.key,
    body.error.params,
  );
}

function fileNameFrom(disposition: string | null, fallback: string): string {
  const star = disposition?.match(/filename\*=UTF-8''([^;]+)/i)?.[1];
  if (star) {
    try {
      return decodeURIComponent(star);
    } catch {
      // fall through
    }
  }
  return disposition?.match(/filename="([^"]+)"/i)?.[1] ?? fallback;
}

async function send(input: string, init: RequestInit): Promise<Response> {
  let res: Response;
  try {
    res = await fetch(input.startsWith('/') ? withBasePath(input) : input, init);
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    throw keyed('NETWORK', 'api.network');
  }
  if (!res.ok) throw await toError(res);
  return res;
}

/** POST multipart form data; resolves with the returned file. */
export async function postForFile(
  url: string,
  form: FormData,
  fallbackName: string,
  signal?: AbortSignal,
): Promise<{ blob: Blob; name: string }> {
  const res = await send(url, { method: 'POST', body: form, signal });
  return { blob: await res.blob(), name: fileNameFrom(res.headers.get('content-disposition'), fallbackName) };
}

/** POST JSON; resolves with the parsed JSON response. */
export async function postJson<T>(url: string, body: unknown, signal?: AbortSignal): Promise<T> {
  const res = await send(url, {
    method: 'POST',
    body: JSON.stringify(body),
    headers: { 'Content-Type': 'application/json' },
    signal,
  });
  return (await res.json()) as T;
}
