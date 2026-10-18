import { describe, expect, it } from 'vitest';
import { ADMIN_RECENT_SIGN_IN_MINUTES, readJson, requireRecentSignIn } from './guard';

describe('high-impact admin actions need a recent sign-in', () => {
  const now = Date.UTC(2026, 9, 18, 12);
  it('accepts a sign-in from the last hour and refuses an older one with the re-sign-in message', () => {
    expect(() => requireRecentSignIn({ signedInAt: now - 59 * 60_000 }, now)).not.toThrow();
    const stale = (() => {
      try {
        requireRecentSignIn({ signedInAt: now - (ADMIN_RECENT_SIGN_IN_MINUTES + 1) * 60_000 }, now);
      } catch (error) {
        return error as { code?: string; key?: string };
      }
    })();
    expect(stale).toMatchObject({ code: 'FORBIDDEN', key: 'admin.signInAgain' });
  });
});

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
