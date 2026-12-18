import { afterEach, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { BUILT_IN, buildTable, inTable, isDataCenterIp, pickRanges } from './datacenter';

describe('data-center ranges', () => {
  const table = buildTable([
    ...BUILT_IN,
    '3.5.140.0/22',
    '2600:1f00::/24',
    '20.38.98.128/26',
    'junk',
    '1.2.3.4/40',
  ]);

  it('matches the Google addresses seen in the live log and the Google crawler/cloud ranges', () => {
    expect(inTable(table, '2607:f8b0:400d:c05::11')).toBe(true); // mail link scanner
    expect(inTable(table, '34.123.170.104')).toBe(true); // Google Cloud
    expect(inTable(table, '66.249.66.1')).toBe(true); // Googlebot
    expect(inTable(table, '35.191.255.255')).toBe(true); // last address of 35.184.0.0/13
    expect(inTable(table, '2001:4860:4860::8888')).toBe(true);
    expect(inTable(table, '2607:F8B0::1')).toBe(true);
  });
  it('matches extra provider ranges at their edges', () => {
    expect(inTable(table, '3.5.140.0')).toBe(true);
    expect(inTable(table, '3.5.143.255')).toBe(true);
    expect(inTable(table, '3.5.144.0')).toBe(false);
    expect(inTable(table, '20.38.98.191')).toBe(true);
    expect(inTable(table, '20.38.98.192')).toBe(false);
    expect(inTable(table, '2600:1fff:ffff::1')).toBe(true);
  });
  it('leaves home, mobile and reserved addresses alone (and junk)', () => {
    expect(inTable(table, '82.64.1.2')).toBe(false); // Free (FR)
    expect(inTable(table, '2a01:e0a:1:2::3')).toBe(false);
    expect(inTable(table, '34.63.255.255')).toBe(false);
    expect(inTable(table, '34.128.0.0')).toBe(false);
    expect(inTable(table, '127.0.0.1')).toBe(false);
    expect(inTable(table, '::1')).toBe(false);
    expect(inTable(table, null)).toBe(false);
    expect(inTable(table, 'not an ip')).toBe(false);
  });
  it('merges overlapping ranges', () => {
    const t = buildTable(['10.0.0.0/8', '10.1.0.0/16', '11.0.0.0/8']);
    expect([...t.v4Start]).toEqual([167772160, 184549376]);
    expect(inTable(t, '10.200.0.1')).toBe(true);
  });
  it('reads each provider format', () => {
    expect(
      pickRanges('google', { prefixes: [{ ipv4Prefix: '8.8.8.0/24' }, { ipv6Prefix: '2001:4860::/32' }] }),
    ).toEqual(['8.8.8.0/24', '2001:4860::/32']);
    expect(
      pickRanges('aws', {
        prefixes: [{ ip_prefix: '3.5.140.0/22' }],
        ipv6_prefixes: [{ ipv6_prefix: '2600:1f00::/24' }],
      }),
    ).toEqual(['3.5.140.0/22', '2600:1f00::/24']);
    expect(
      pickRanges('azure', {
        values: [
          { name: 'AzureCloud.westeurope', properties: { addressPrefixes: ['1.1.1.0/24'] } },
          { name: 'AzureCloud', properties: { addressPrefixes: ['20.38.98.128/26', 'bad'] } },
        ],
      }),
    ).toEqual(['20.38.98.128/26']);
    expect(pickRanges('aws', null)).toEqual([]);
    expect(pickRanges('unknown', { prefixes: [] })).toEqual([]);
  });
});

describe('provider files', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('downloads the providers once, caches them and falls back to the built-in list', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'dc-'));
    writeFileSync(join(dir, 'ipranges-aws.txt'), '3.5.140.0/22'); // fresh cached file: not downloaded again
    const fetchMock = vi.fn(async (url: string) => {
      if (url.includes('gstatic'))
        return new Response(
          JSON.stringify({
            prefixes: Array.from({ length: 60 }, (_, i) => ({ ipv4Prefix: `8.8.${i}.0/24` })),
          }),
        );
      throw new Error('offline');
    });
    vi.stubGlobal('fetch', fetchMock);
    expect(await isDataCenterIp('8.8.30.1', dir)).toBe(true); // downloaded (Google)
    expect(await isDataCenterIp('3.5.141.1', dir)).toBe(true); // cached file (AWS)
    expect(await isDataCenterIp('34.123.170.104', dir)).toBe(true); // built-in
    expect(await isDataCenterIp('82.64.1.2', dir)).toBe(false);
    expect(readFileSync(join(dir, 'ipranges-google.txt'), 'utf8').split('\n')).toHaveLength(60);
    // Google, Bing and the Azure page were tried; AWS was not (fresh file); failures retry in an hour, not per hit.
    expect(fetchMock.mock.calls.map(([u]) => new URL(u).hostname).sort()).toEqual([
      'www.bing.com',
      'www.gstatic.com',
      'www.microsoft.com',
    ]);
  });
});
