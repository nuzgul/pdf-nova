import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('./events', () => ({ recordSecurityEvent: vi.fn() }));

import { captchaSiteKey, verifyCaptcha } from './turnstile';

const reply = (body: unknown, status = 200) =>
  vi.fn(async () => new Response(JSON.stringify(body), { status })) as unknown as typeof fetch;

describe('verifyCaptcha', () => {
  beforeEach(() => {
    process.env.TURNSTILE_SITE_KEY = 'site';
    process.env.TURNSTILE_SECRET_KEY = 'secret';
  });
  afterEach(() => {
    delete process.env.TURNSTILE_SITE_KEY;
    delete process.env.TURNSTILE_SECRET_KEY;
  });

  it('is off (always ok, no network) unless both keys are set', async () => {
    delete process.env.TURNSTILE_SECRET_KEY;
    const fetchImpl = reply({ success: false });
    expect(captchaSiteKey()).toBeNull();
    expect(await verifyCaptcha('', { action: 'signup', fetchImpl })).toBe('ok');
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('refuses a missing or oversized token without asking Cloudflare', async () => {
    const fetchImpl = reply({ success: true });
    expect(await verifyCaptcha(undefined, { action: 'signup', fetchImpl })).toBe('missing');
    expect(await verifyCaptcha('x'.repeat(3000), { action: 'signup', fetchImpl })).toBe('invalid');
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('accepts a valid token for this host and action, and sends secret + remote ip', async () => {
    const fetchImpl = reply({ success: true, hostname: 'localhost', action: 'signup' });
    expect(await verifyCaptcha('tok', { action: 'signup', ip: '203.0.113.9', fetchImpl })).toBe('ok');
    const body = (fetchImpl as unknown as ReturnType<typeof vi.fn>).mock.calls[0][1].body as URLSearchParams;
    expect(body.get('secret')).toBe('secret');
    expect(body.get('response')).toBe('tok');
    expect(body.get('remoteip')).toBe('203.0.113.9');
  });

  it('refuses a rejected token, another hostname or another action', async () => {
    expect(await verifyCaptcha('t', { action: 'signup', fetchImpl: reply({ success: false }) })).toBe(
      'invalid',
    );
    expect(
      await verifyCaptcha('t', {
        action: 'signup',
        fetchImpl: reply({ success: true, hostname: 'evil.test' }),
      }),
    ).toBe('invalid');
    expect(
      await verifyCaptcha('t', {
        action: 'signup',
        fetchImpl: reply({ success: true, hostname: 'localhost', action: 'ticket' }),
      }),
    ).toBe('invalid');
    // Our widget always sends an action: a token without one is not for this form.
    expect(
      await verifyCaptcha('t', {
        action: 'signup',
        fetchImpl: reply({ success: true, hostname: 'localhost' }),
      }),
    ).toBe('invalid');
  });

  it("accepts Cloudflare's test keys, which report example.com and no action", async () => {
    const fetchImpl = reply({ success: true, hostname: 'example.com' });
    expect(await verifyCaptcha('t', { action: 'signup', fetchImpl })).toBe('ok');
  });

  it('reports an outage as unavailable (callers let the request through)', async () => {
    const down = vi.fn(async () => {
      throw new TypeError('fetch failed');
    }) as unknown as typeof fetch;
    expect(await verifyCaptcha('t', { action: 'signup', fetchImpl: down })).toBe('unavailable');
    expect(await verifyCaptcha('t', { action: 'signup', fetchImpl: reply({}, 503) })).toBe('unavailable');
    expect(
      await verifyCaptcha('t', {
        action: 'signup',
        fetchImpl: reply({ success: false, 'error-codes': ['internal-error'] }),
      }),
    ).toBe('unavailable');
  });
});
