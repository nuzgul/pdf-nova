import { DatabaseSync } from 'node:sqlite';
import { describe, expect, it } from 'vitest';
import { adsensePublisherId } from '@/config/ads';
import { DEFAULT_SETTINGS, validateSetting, type AdsSettings } from '@/services/admin/settings';
import { adCounts, adsConfigFor, ensureAdsSchema, recordAdEvent } from './ads';

const PUB = 'ca-pub-0000000000000000';
const on = (): AdsSettings => {
  const ads = structuredClone(DEFAULT_SETTINGS.ads);
  ads.enabled = true;
  ads.placements['tool-below'] = { enabled: true, slot: '1234567890' };
  ads.placements['home-mid'] = { enabled: false, slot: '2222222222' };
  return ads;
};

describe('ads settings', () => {
  it('validates the ads setting', () => {
    expect(DEFAULT_SETTINGS.ads.enabled).toBe(false);
    expect(validateSetting('ads', on()).placements['tool-below']).toEqual({
      enabled: true,
      slot: '1234567890',
    });
    expect(() => validateSetting('ads', { enabled: 'yes' })).toThrow();
    expect(() => validateSetting('ads', { enabled: true, placements: { sidebar: {} } })).toThrow(/unknown/);
    expect(() =>
      validateSetting('ads', { enabled: true, placements: { 'tool-below': { enabled: true, slot: 'abc' } } }),
    ).toThrow(/digits/);
    // A placement can't be switched on without its ad unit id.
    expect(() =>
      validateSetting('ads', { enabled: true, placements: { 'tool-below': { enabled: true, slot: '' } } }),
    ).toThrow(/ad unit id/);
    // Missing placements fall back to off.
    expect(validateSetting('ads', { enabled: true }).placements.article).toEqual({
      enabled: false,
      slot: null,
    });
  });

  it('accepts only well-formed publisher ids', () => {
    expect(adsensePublisherId(` ${PUB} `)).toBe(PUB);
    expect(adsensePublisherId('pub-0000000000000000')).toBeNull();
    expect(adsensePublisherId('ca-pub-123')).toBeNull();
    expect(adsensePublisherId(undefined)).toBeNull();
  });
});

describe('ads config decision', () => {
  it('serves enabled placements to Free visitors only', () => {
    expect(adsConfigFor(PUB, on(), { planId: 'free' })).toEqual({
      client: PUB,
      placements: { 'tool-below': '1234567890' },
    });
    expect(adsConfigFor(PUB, on(), { planId: 'pro' })).toEqual({ client: null });
    expect(adsConfigFor(PUB, on(), { planId: 'enterprise' })).toEqual({ client: null });
  });
  it('serves nothing when disabled, unconfigured or without placements', () => {
    expect(adsConfigFor(PUB, { ...on(), enabled: false }, { planId: 'free' })).toEqual({ client: null });
    expect(adsConfigFor(null, on(), { planId: 'free' })).toEqual({ client: null });
    expect(adsConfigFor(PUB, { ...DEFAULT_SETTINGS.ads, enabled: true }, { planId: 'free' })).toEqual({
      client: null,
    });
  });
});

describe('ad counters', () => {
  it('aggregates per day, placement and status', () => {
    const db = new DatabaseSync(':memory:');
    ensureAdsSchema(db);
    ensureAdsSchema(db);
    const t = Date.parse('2026-10-17T10:00:00Z');
    recordAdEvent(db, 'tool-below', 'requested', t);
    recordAdEvent(db, 'tool-below', 'requested', t);
    recordAdEvent(db, 'tool-below', 'filled', t);
    recordAdEvent(db, 'home-mid', 'requested', t - 86_400_000);
    expect(adCounts(db, '2026-10-17')).toEqual([
      { day: '2026-10-17', placement: 'tool-below', status: 'filled', count: 1 },
      { day: '2026-10-17', placement: 'tool-below', status: 'requested', count: 2 },
    ]);
    expect(adCounts(db, '2026-10-01')).toHaveLength(3);
  });
});
