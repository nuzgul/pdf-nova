import { describe, expect, it } from 'vitest';
import { readJson } from './guard';

describe('admin JSON bodies', () => {
  it('counts the bytes actually sent, also without a Content-Length', async () => {
    const chunk = new TextEncoder().encode(' '.repeat(4096));
    let sent = 0;
    const stream = new ReadableStream<Uint8Array>({
      pull(controller) {
        sent++;
        controller.enqueue(chunk);
      },
    });
    const request = new Request('https://a.test/api/admin/x', {
      method: 'POST',
      body: stream,
      duplex: 'half',
    } as RequestInit);
    await expect(readJson(request, 64 * 1024)).rejects.toMatchObject({ code: 'PAYLOAD_TOO_LARGE' });
    expect(sent).toBeLessThan(40);
    const small = new Request('https://a.test/api/admin/x', { method: 'POST', body: '{"action":"x"}' });
    expect(await readJson(small)).toEqual({ action: 'x' });
  });
});
