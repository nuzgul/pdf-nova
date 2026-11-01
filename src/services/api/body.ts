import 'server-only';
import type { ErrorKey } from '@/i18n/errors';
import { ApiError } from './errors';

/**
 * A minimum upload speed, like Apache's `RequestReadTimeout body=20,MinRate=50000`: the body must arrive within
 * `graceMs`, plus one second per `bytesPerSecond` received, and never take longer than `maxMs`. Otherwise
 * `tooSlow()` is thrown, so a client trickling bytes cannot hold a server slot for long.
 */
export interface MinReadRate {
  graceMs: number;
  bytesPerSecond: number;
  maxMs: number;
  tooSlow: () => Error;
}

/**
 * A request (or response) body, refused (`tooLarge()` is thrown) once it exceeds `maxBytes` — also when the
 * size is not announced (chunked), so a missing Content-Length can't slip a huge body past the check.
 */
export async function readLimitedBytes(
  request: Pick<Request, 'headers' | 'body'>,
  maxBytes: number,
  tooLarge: () => Error,
  minRate?: MinReadRate,
): Promise<Buffer> {
  if (Number(request.headers.get('content-length') ?? 0) > maxBytes) throw tooLarge();
  if (!request.body) return Buffer.alloc(0);
  const chunks: Uint8Array[] = [];
  let size = 0;
  const reader = request.body.getReader();
  const started = Date.now();
  const read = async () => {
    if (!minRate) return reader.read();
    const { graceMs, bytesPerSecond, maxMs, tooSlow } = minRate;
    const deadline = started + Math.min(maxMs, graceMs + (size / bytesPerSecond) * 1000);
    let timer: ReturnType<typeof setTimeout> | undefined;
    const late = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(tooSlow()), Math.max(0, deadline - Date.now()));
    });
    try {
      return await Promise.race([reader.read(), late]);
    } catch (error) {
      await reader.cancel().catch(() => {});
      throw error;
    } finally {
      clearTimeout(timer);
    }
  };
  for (;;) {
    const { done, value } = await read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      throw tooLarge();
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks);
}

/** Like readLimitedJson for small optional bodies: too large → 413 api.requestTooLarge, missing or not JSON → null. */
export async function readOptionalJson(request: Request, maxBytes = 16 * 1024): Promise<unknown> {
  const bytes = await readLimitedBytes(
    request,
    maxBytes,
    () => new ApiError('PAYLOAD_TOO_LARGE', 'api.requestTooLarge'),
  );
  try {
    return JSON.parse(new TextDecoder().decode(bytes)) as unknown;
  } catch {
    return null;
  }
}

/** A JSON body of at most `maxBytes`; too large → 413 with `tooLarge` as message, not JSON → 400 api.expectedJson. */
export async function readLimitedJson(
  request: Request,
  maxBytes: number,
  tooLarge: ErrorKey,
): Promise<unknown> {
  const bytes = await readLimitedBytes(request, maxBytes, () => new ApiError('PAYLOAD_TOO_LARGE', tooLarge));
  try {
    return JSON.parse(new TextDecoder().decode(bytes)) as unknown;
  } catch {
    throw new ApiError('BAD_REQUEST', 'api.expectedJson');
  }
}
