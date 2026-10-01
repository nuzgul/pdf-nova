import { describe, expect, it } from 'vitest';
import { resolveSiteUrl } from './site-url';

describe('canonical origin', () => {
  it('normalizes a configured public origin', () => {
    expect(resolveSiteUrl('  HTTPS://PDF.Example.org:443/  ')).toEqual({
      url: 'https://pdf.example.org',
      allowIndexing: true,
    });
    expect(resolveSiteUrl('http://pdf.example.org:8080').url).toBe('http://pdf.example.org:8080');
    expect(resolveSiteUrl('https://fc.example.org').allowIndexing).toBe(true);
  });

  it.each([
    'pdf.example.org',
    '//pdf.example.org',
    'ftp://pdf.example.org',
    'https:pdf.example.org',
    'https://pdf.example.org/tools',
    'https://pdf.example.org//',
    'https://pdf.example.org/.',
    'https://pdf.example.org?preview',
    'https://pdf.example.org?',
    'https://pdf.example.org#',
    'https://user:secret@pdf.example.org',
    'https://@pdf.example.org',
    'https://pdf.example.org\\tools',
  ])('rejects a URL that is not a canonical origin: %s', (origin) => {
    expect(() => resolveSiteUrl(origin)).toThrow(/NEXT_PUBLIC_SITE_URL/);
  });

  it.each([undefined, '', '   '])('keeps an unconfigured build usable without indexing: %s', (origin) => {
    expect(resolveSiteUrl(origin)).toEqual({ url: 'http://localhost:3000', allowIndexing: false });
  });

  it.each([
    'http://localhost:3000',
    'http://studio.localhost',
    'http://127.1',
    'http://127.0.0.1:3100',
    'http://0.0.0.0',
    'http://192.168.1.20',
    'http://10.0.1.1',
    'http://172.16.4.3',
    'http://169.254.1.1',
    'http://100.64.1.1',
    'http://[::1]:3000',
    'http://[::]',
    'http://[fc00::1]',
    'http://[fe80::1]',
    'http://[::ffff:127.0.0.1]',
    'http://pdfbox',
    'http://pdfbox.local',
    'https://studio.test',
  ])('never indexes a local origin, even with an explicit true override: %s', (origin) => {
    expect(resolveSiteUrl(origin, 'true').allowIndexing).toBe(false);
  });

  it('allows public previews to opt out of indexing at build time', () => {
    expect(resolveSiteUrl('https://preview.example.org', ' false ').allowIndexing).toBe(false);
    expect(resolveSiteUrl('https://pdf.example.org', 'true').allowIndexing).toBe(true);
    expect(() => resolveSiteUrl('https://pdf.example.org', 'flase')).toThrow(/NEXT_PUBLIC_ALLOW_INDEXING/);
  });
});
