import { afterEach, describe, expect, it, vi } from 'vitest';
import { excludeThisBrowser, landingSource, reportFunnel, reportLimit, reportToolRun } from './beacon';

describe("excluded browsers (admins' own devices)", () => {
  afterEach(() => vi.unstubAllGlobals());

  it('send nothing once flagged; blocked storage still sends', () => {
    const fetch = vi.fn(() => Promise.resolve(new Response(null, { status: 204 })));
    vi.stubGlobal('fetch', fetch);
    const store = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
    });
    reportToolRun('merge-pdf', 'ok');
    expect(fetch).toHaveBeenCalledTimes(1);
    excludeThisBrowser();
    reportToolRun('merge-pdf', 'ok');
    expect(reportLimit('ask-pdf', { code: 'UPGRADE_REQUIRED' })).toBe(true);
    expect(fetch).toHaveBeenCalledTimes(1);
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
    });
    expect(() => excludeThisBrowser()).not.toThrow();
    reportToolRun('merge-pdf', 'ok');
    expect(fetch).toHaveBeenCalledTimes(2);
  });
});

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

describe('funnel beacon', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('sends the step with the remembered landing source; ignores bad stored values', () => {
    const fetch = vi.fn<(url: string, init: RequestInit) => Promise<Response>>(() =>
      Promise.resolve(new Response(null, { status: 204 })),
    );
    vi.stubGlobal('fetch', fetch);
    vi.stubGlobal('localStorage', { getItem: () => null });
    vi.stubGlobal('sessionStorage', { getItem: () => 'reddit.com' });
    expect(landingSource()).toBe('reddit.com');
    reportFunnel('buy', { tool: 'ask-pdf', product: 'lifetime' });
    expect(JSON.parse(String(fetch.mock.calls[0]![1].body))).toEqual({
      kind: 'funnel',
      step: 'buy',
      tool: 'ask-pdf',
      product: 'lifetime',
      src: 'reddit.com',
    });
    vi.stubGlobal('sessionStorage', { getItem: () => '<script>' });
    expect(landingSource()).toBeNull();
  });
});
