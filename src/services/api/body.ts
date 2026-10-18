import 'server-only';
import type { ErrorKey } from '@/i18n/errors';
import { ApiError } from './errors';

/**
 * A request (or response) body, refused (`tooLarge()` is thrown) once it exceeds `maxBytes` — also when the
 * size is not announced (chunked), so a missing Content-Length can't slip a huge body past the check.
 */
export async function readLimitedBytes(
  request: Pick<Request, 'headers' | 'body'>,
  maxBytes: number,
  tooLarge: () => Error,
): Promise<Buffer> {
  if (Number(request.headers.get('content-length') ?? 0) > maxBytes) throw tooLarge();
  if (!request.body) return Buffer.alloc(0);
  const chunks: Uint8Array[] = [];
  let size = 0;
  const reader = request.body.getReader();
  for (;;) {
    const { done, value } = await reader.read();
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
