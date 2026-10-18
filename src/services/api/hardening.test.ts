import { describe, expect, it, vi } from 'vitest';

vi.mock('@/services/security/events', () => ({ recordSecurityEvent: vi.fn() }));

import { readLimitedJson } from './body';
import { withCapacity } from './capacity';
import { ApiError } from './errors';
import { assertAccountRateLimit } from './rate-limit';
import { readUpload } from './upload';

/** A request whose body is streamed without Content-Length (chunked), like a client hiding the size. */
function chunked(parts: Uint8Array[], headers: Record<string, string> = {}): Request {
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      for (const part of parts) controller.enqueue(part);
      controller.close();
    },
  });
  return new Request('http://localhost/api/x', {
    method: 'POST',
    body,
    headers,
    duplex: 'half',
  } as RequestInit);
}

const codeOf = async (run: () => Promise<unknown>) => {
  try {
    await run();
  } catch (error) {
    return (error as ApiError).code;
  }
  return 'ok';
};

describe('bounded bodies', () => {
  it('refuses a chunked JSON body over the cap even without Content-Length', async () => {
    const big = chunked([new Uint8Array(600), new Uint8Array(600)]);
    expect(await codeOf(() => readLimitedJson(big, 1000, 'api.aiTooLong'))).toBe('PAYLOAD_TOO_LARGE');
    const ok = chunked([new TextEncoder().encode('{"a":1}')]);
    expect(await readLimitedJson(ok, 1000, 'api.aiTooLong')).toEqual({ a: 1 });
    expect(
      await codeOf(() => readLimitedJson(chunked([new TextEncoder().encode('{')]), 9, 'api.aiTooLong')),
    ).toBe('BAD_REQUEST');
  });

  it('readUpload caps chunked uploads and still parses a valid PDF', async () => {
    const form = new FormData();
    form.append('file', new File([new TextEncoder().encode('%PDF-1.7\n%%EOF')], 'a.pdf'));
    const encoded = new Request('http://localhost', { method: 'POST', body: form });
    const type = encoded.headers.get('content-type')!;
    const bytes = new Uint8Array(await encoded.arrayBuffer());
    const { upload } = await readUpload(chunked([bytes], { 'content-type': type }), {
      kinds: ['pdf'],
      maxBytes: 1024,
    });
    expect(upload.kind).toBe('pdf');

    const huge = chunked([bytes, new Uint8Array(200 * 1024)], { 'content-type': type });
    expect(await codeOf(() => readUpload(huge, { kinds: ['pdf'], maxBytes: 1024 }))).toBe(
      'PAYLOAD_TOO_LARGE',
    );
  });
});

describe('withCapacity', () => {
  it('refuses with SERVER_BUSY + Retry-After once the pool is full, and frees slots afterwards', async () => {
    let release!: () => void;
    const gate = new Promise<void>((resolve) => (release = resolve));
    const running = [1, 2, 3].map(() => withCapacity('convert', () => gate));
    const error = await withCapacity('convert', async () => 'x').catch((e: ApiError) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).code).toBe('SERVER_BUSY');
    release();
    await Promise.all(running);
    expect(await withCapacity('convert', async () => 'x')).toBe('x');
  });

  it('frees the slot when the work throws', async () => {
    for (let i = 0; i < 5; i++)
      await withCapacity('process', () => Promise.reject(new Error('boom'))).catch(() => {});
    expect(await withCapacity('process', async () => 'ok')).toBe('ok');
  });
});

describe('assertAccountRateLimit', () => {
  it('limits one account across addresses', () => {
    const now = 1_000_000;
    for (let i = 0; i < 30; i++) assertAccountRateLimit('user-1', 'ai', now);
    expect(() => assertAccountRateLimit('user-1', 'ai', now)).toThrow(ApiError);
    expect(() => assertAccountRateLimit('user-2', 'ai', now)).not.toThrow();
  });
});
