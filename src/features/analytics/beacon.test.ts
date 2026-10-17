import { afterEach, describe, expect, it, vi } from 'vitest';
import { reportLimit } from './beacon';

describe('reportLimit', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('reports plan refusals only, and says so', () => {
    const fetch = vi.fn<(url: string, init: RequestInit) => Promise<Response>>(() =>
      Promise.resolve(new Response(null, { status: 204 })),
    );
    vi.stubGlobal('fetch', fetch);
    const sent = () => fetch.mock.calls.map(([, init]) => JSON.parse(String(init.body)));
    expect(reportLimit('ask-pdf', { code: 'UPGRADE_REQUIRED', key: 'api.upgradeRequired' })).toBe(true);
    expect(reportLimit('word-to-pdf', { code: 'PAYLOAD_TOO_LARGE', key: 'api.fileTooLarge' })).toBe(true);
    expect(reportLimit('ask-pdf', { code: 'RATE_LIMITED' })).toBe(true); // daily AI cap (no message key)
    // Not plan refusals: per-IP rate limit, text too long, ordinary failures.
    expect(reportLimit('ask-pdf', { code: 'RATE_LIMITED', key: 'api.rateLimited' })).toBe(false);
    expect(reportLimit('ask-pdf', { code: 'PAYLOAD_TOO_LARGE', key: 'api.textTooLong' })).toBe(false);
    expect(reportLimit('merge-pdf', new Error('broken'))).toBe(false);
    expect(reportLimit('merge-pdf', undefined)).toBe(false);
    expect(sent()).toEqual([
      { kind: 'limit', limit: 'upgrade', tool: 'ask-pdf' },
      { kind: 'limit', limit: 'file-size', tool: 'word-to-pdf' },
      { kind: 'limit', limit: 'ai-daily', tool: 'ask-pdf' },
    ]);
  });
});
