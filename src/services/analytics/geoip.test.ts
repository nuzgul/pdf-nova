import { afterEach, describe, expect, it, vi } from 'vitest';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { countryOf, lookupCountry, parseGeoCsv } from './geoip';

// DB-IP CSV format: start,end,country (IPv4 first, then IPv6).
const CSV = [
  '0.0.0.0,0.255.255.255,ZZ',
  '1.0.0.0,1.0.0.255,AU',
  '2.0.0.0,2.15.255.255,FR',
  '10.0.0.0,10.255.255.255,ZZ',
  '203.0.113.0,203.0.113.255,DE',
  'broken line',
  '::,1fff:ffff:ffff:ffff:ffff:ffff:ffff:ffff,ZZ',
  '2001:db8::,2001:db8:ffff:ffff:ffff:ffff:ffff:ffff,NL',
  '2a01:e00::,2a01:e3f:ffff:ffff:ffff:ffff:ffff:ffff,FR',
].join('\n');

describe('IP to country', () => {
  const table = parseGeoCsv(CSV);
  it('finds IPv4 and IPv6 ranges, including their edges', () => {
    expect(lookupCountry(table, '1.0.0.0')).toBe('AU');
    expect(lookupCountry(table, '1.0.0.255')).toBe('AU');
    expect(lookupCountry(table, '2.10.3.4')).toBe('FR');
    expect(lookupCountry(table, '203.0.113.77')).toBe('DE');
    expect(lookupCountry(table, '2001:db8::1')).toBe('NL');
    expect(lookupCountry(table, '2A01:E34:1234::7')).toBe('FR');
  });
  it('returns null (Unknown) for gaps, reserved ranges and junk', () => {
    expect(lookupCountry(table, '1.0.1.0')).toBeNull(); // gap
    expect(lookupCountry(table, '10.1.2.3')).toBeNull(); // ZZ = reserved
    expect(lookupCountry(table, '255.255.255.255')).toBeNull();
    expect(lookupCountry(table, '2600::1')).toBeNull();
    expect(lookupCountry(table, 'not-an-ip')).toBeNull();
    expect(lookupCountry(table, null)).toBeNull();
    expect(lookupCountry(parseGeoCsv(''), '1.0.0.1')).toBeNull();
  });
});

describe('local database file', () => {
  afterEach(() => vi.unstubAllGlobals());
  it('answers null (never throws) when the database cannot be downloaded', async () => {
    const fetch = vi.fn().mockRejectedValue(new Error('offline'));
    vi.stubGlobal('fetch', fetch);
    const dir = mkdtempSync(join(tmpdir(), 'geo-'));
    await expect(countryOf('203.0.113.7', dir)).resolves.toBeNull();
    // This month's file, then last month's; a failed download is not retried on every request.
    expect(fetch).toHaveBeenCalledTimes(2);
    await expect(countryOf('203.0.113.8', dir)).resolves.toBeNull();
    expect(fetch).toHaveBeenCalledTimes(2);
  });
});
