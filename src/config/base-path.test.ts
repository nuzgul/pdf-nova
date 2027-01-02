import { afterEach, describe, expect, it, vi } from 'vitest';
import { normalizeBasePath } from './base-path';

describe('normalizeBasePath', () => {
  it('accepts a folder path and drops a trailing slash', () => {
    expect(normalizeBasePath(undefined)).toBe('');
    expect(normalizeBasePath('')).toBe('');
    expect(normalizeBasePath('/pdf-nova')).toBe('/pdf-nova');
    expect(normalizeBasePath(' /pdf-nova/ ')).toBe('/pdf-nova');
    expect(normalizeBasePath('/apps/pdf.nova_2~x')).toBe('/apps/pdf.nova_2~x');
  });

  it.each([
    'pdf-nova',
    '/pdf nova',
    '/pdf-nova?x',
    '//pdf-nova',
    '/a//b',
    'https://x.org/pdf-nova',
    '/pdf-nova#',
  ])('rejects %s', (value) => expect(() => normalizeBasePath(value)).toThrow(/NEXT_PUBLIC_BASE_PATH/));
});

describe('URLs under a base path', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  async function load(basePath: string) {
    vi.stubEnv('NEXT_PUBLIC_BASE_PATH', basePath);
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://mwt-services.fr');
    vi.resetModules();
    return { ...(await import('./base-path')), ...(await import('./site')) };
  }

  it('prefixes paths and builds canonical URLs without a trailing slash on the home page', async () => {
    const { withBasePath, vendorPath, stripBasePath, absoluteUrl, siteConfig } = await load('/pdf-nova');
    expect(withBasePath('/vendor/qpdf/qpdf.wasm')).toBe('/pdf-nova/vendor/qpdf/qpdf.wasm');
    // next.config rewrites /vendor/<dir>/v/<version>/… to /vendor/<dir>/… and caches it as immutable.
    expect(vendorPath('qpdf')).toBe('/pdf-nova/vendor/qpdf/v/dev');
    expect(stripBasePath('/pdf-nova/merge-pdf')).toBe('/merge-pdf');
    expect(stripBasePath('/pdf-nova')).toBe('/');
    expect(stripBasePath('/pdf-novax')).toBe('/pdf-novax');
    expect(siteConfig.url).toBe('https://mwt-services.fr/pdf-nova');
    expect(absoluteUrl('/')).toBe('https://mwt-services.fr/pdf-nova');
    expect(absoluteUrl('/merge-pdf')).toBe('https://mwt-services.fr/pdf-nova/merge-pdf');
    expect(absoluteUrl('sitemap.xml')).toBe('https://mwt-services.fr/pdf-nova/sitemap.xml');
  });

  it('keeps today’s behaviour at the domain root', async () => {
    const { withBasePath, stripBasePath, absoluteUrl, siteConfig } = await load('');
    expect(withBasePath('/api/ai')).toBe('/api/ai');
    expect(stripBasePath('/merge-pdf')).toBe('/merge-pdf');
    expect(siteConfig.url).toBe('https://mwt-services.fr');
    expect(absoluteUrl('/')).toBe('https://mwt-services.fr/');
  });

  it('extends HSTS to subdomains only when the site owns the whole domain', async () => {
    const hsts = async (basePath: string) => {
      vi.stubEnv('NODE_ENV', 'production');
      vi.stubEnv('NEXT_PUBLIC_BASE_PATH', basePath);
      vi.resetModules();
      const { default: config } = await import('../../next.config');
      const [{ headers }] = await config.headers!();
      return headers.find((h) => h.key === 'Strict-Transport-Security')?.value;
    };
    expect(await hsts('/pdf-nova')).toBe('max-age=63072000');
    expect(await hsts('')).toBe('max-age=63072000; includeSubDomains');
  });
});
