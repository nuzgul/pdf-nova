import { describe, expect, it, vi } from 'vitest';

vi.mock('@/services/security/events', () => ({ recordSecurityEvent: vi.fn() }));

import { readLimitedBytes, readLimitedJson } from './body';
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
      await withCapacity('ai', () => Promise.reject(new Error('boom'))).catch(() => {});
    expect(await withCapacity('ai', async () => 'ok')).toBe('ok');
  });
});

describe('slow uploads (conversion slots)', () => {
  it('lets one client hold one slot of a pool, and frees it afterwards', async () => {
    let release!: () => void;
    const gate = new Promise<void>((resolve) => (release = resolve));
    const first = withCapacity('convert', () => gate, '203.0.113.1');
    expect(await codeOf(() => withCapacity('convert', async () => 'x', '203.0.113.1'))).toBe('SERVER_BUSY');
    expect(await withCapacity('convert', async () => 'other', '203.0.113.2')).toBe('other');
    release();
    await first;
    expect(await withCapacity('convert', async () => 'again', '203.0.113.1')).toBe('again');
  });

  it('lets an account hold up to perClient AI slots, never the whole pool', async () => {
    let release!: () => void;
    const gate = new Promise<void>((resolve) => (release = resolve));
    const held = [1, 2].map(() => withCapacity('ai', () => gate, 'user:a', 2));
    expect(await codeOf(() => withCapacity('ai', async () => 'x', 'user:a', 2))).toBe('SERVER_BUSY');
    expect(await withCapacity('ai', async () => 'b', 'user:b', 2)).toBe('b');
    release();
    await Promise.all(held);
    expect(await withCapacity('ai', async () => 'again', 'user:a', 2)).toBe('again');
  });

  it('stops a body that trickles in below the minimum rate', async () => {
    vi.useFakeTimers();
    try {
      let push!: (chunk: Uint8Array) => void;
      const body = new ReadableStream<Uint8Array>({
        start: (c) => void (push = (chunk) => c.enqueue(chunk)),
      });
      const request = { headers: new Headers(), body } as Pick<Request, 'headers' | 'body'>;
      const tooSlow = () => new ApiError('BAD_REQUEST', 'api.uploadTooSlow');
      const reading = readLimitedBytes(request, 10_000_000, () => new Error('big'), {
        graceMs: 20_000,
        bytesPerSecond: 50_000,
        maxMs: 300_000,
        tooSlow,
      }).catch((e: ApiError) => e.key);
      push(new Uint8Array(100_000)); // earns 2 more seconds: deadline 22 s
      await vi.advanceTimersByTimeAsync(21_000);
      push(new Uint8Array(10));
      await vi.advanceTimersByTimeAsync(1_500);
      expect(await reading).toBe('api.uploadTooSlow');
    } finally {
      vi.useRealTimers();
    }
  });

  it('accepts a body that keeps up with the minimum rate', async () => {
    const parts = [new Uint8Array(1000), new Uint8Array(1000)];
    const bytes = await readLimitedBytes(chunked(parts), 5000, () => new Error('big'), {
      graceMs: 1000,
      bytesPerSecond: 1,
      maxMs: 1000,
      tooSlow: () => new Error('slow'),
    });
    expect(bytes.byteLength).toBe(2000);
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
