import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getTool } from '@/features/tools/registry';

beforeEach(() => {
  vi.resetModules();
  vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://pdf.example.org');
  for (const name of [
    'NEXT_PUBLIC_ALLOW_INDEXING',
    'ANONYMOUS_PLAN',
    'GOTENBERG_URL',
    'LIBREOFFICE_PATH',
    'CLOUDCONVERT_API_KEY',
    'ANTHROPIC_API_KEY',
    'SIGNING_SERVICE_URL',
    'AUTH_SECRET',
  ])
    vi.stubEnv(name, undefined);
});
afterEach(() => vi.unstubAllEnvs());

describe('deployment tool availability', () => {
  it('keeps local tools working without any provider or paid plan', async () => {
    const { isToolAvailable, isToolIndexable, isConversionAvailable } = await import('./indexing');
    expect(isConversionAvailable(getTool('pdf-to-word')!)).toBe(false);
    for (const slug of [
      'merge-pdf',
      'pdf-to-word',
      'pdf-to-excel',
      'pdf-to-powerpoint',
      'ocr-pdf',
      'protect-pdf',
      'redact-pdf',
    ]) {
      expect(isToolAvailable(getTool(slug)!)).toBe(true);
      expect(isToolIndexable(getTool(slug)!)).toBe(true);
    }
  });

  it('does not expose Pro cloud tools to a deployment where every visitor is Free', async () => {
    vi.stubEnv('ANTHROPIC_API_KEY', 'test-only');
    vi.stubEnv('CLOUDCONVERT_API_KEY', 'test-only');
    const { isToolAvailable, isToolIndexable } = await import('./indexing');
    for (const slug of ['ask-pdf', 'summarize-pdf', 'ask-multiple-pdfs']) {
      expect(isToolAvailable(getTool(slug)!)).toBe(false);
      expect(isToolIndexable(getTool(slug)!)).toBe(false);
    }
    expect(isToolAvailable(getTool('translate-pdf')!)).toBe(false);
    // Word → PDF is a Free tool, but CloudConvert bills per conversion: Free visitors are not sent to it.
    expect(isToolAvailable(getTool('word-to-pdf')!)).toBe(false);
    // Local converters stay available; their Pro "high fidelity" cloud engine does not.
    const { isConversionAvailable } = await import('./indexing');
    for (const slug of ['pdf-to-word', 'pdf-to-excel', 'pdf-to-powerpoint']) {
      expect(isToolAvailable(getTool(slug)!)).toBe(true);
      expect(isConversionAvailable(getTool(slug)!)).toBe(false);
    }
  });

  it('shows AI tools to a Free deployment with accounts, so Pro accounts can use them', async () => {
    vi.stubEnv('AUTH_SECRET', 'x'.repeat(64));
    const { isToolAvailable } = await import('./indexing');
    // No AI key: still unavailable.
    expect(isToolAvailable(getTool('ask-pdf')!)).toBe(false);
    vi.stubEnv('ANTHROPIC_API_KEY', 'test-only');
    vi.stubEnv('CLOUDCONVERT_API_KEY', 'test-only');
    for (const slug of ['ask-pdf', 'ask-multiple-pdfs', 'summarize-pdf', 'pdf-study-guide', 'translate-pdf'])
      expect(isToolAvailable(getTool(slug)!)).toBe(true);
    // Other Pro cloud engines keep following the visitor plan.
    const { isConversionAvailable } = await import('./indexing');
    expect(isConversionAvailable(getTool('pdf-to-word')!)).toBe(false);
  });

  it.each(['pro', 'enterprise'])(
    'exposes configured cloud tools for an eligible %s visitor plan',
    async (plan) => {
      vi.stubEnv('ANONYMOUS_PLAN', plan);
      vi.stubEnv('ANTHROPIC_API_KEY', 'test-only');
      vi.stubEnv('CLOUDCONVERT_API_KEY', 'test-only');
      const { isToolAvailable, isConversionAvailable } = await import('./indexing');
      expect(isConversionAvailable(getTool('pdf-to-word')!)).toBe(true);
      expect(isConversionAvailable(getTool('pdf-to-excel')!)).toBe(true);
      expect(isToolAvailable(getTool('ask-pdf')!)).toBe(true);
      expect(isConversionAvailable(getTool('pdf-to-powerpoint')!)).toBe(true);
      expect(isToolAvailable(getTool('pdf-to-pdfa')!)).toBe(false);
      expect(isToolAvailable(getTool('translate-pdf')!)).toBe(true);
    },
  );

  it.each(['GOTENBERG_URL', 'LIBREOFFICE_PATH'])(
    'keeps provider-specific conversion support with %s',
    async (provider) => {
      vi.stubEnv('ANONYMOUS_PLAN', 'pro');
      vi.stubEnv(provider, provider === 'GOTENBERG_URL' ? 'http://converter:3000' : '/test-only/soffice');
      const { isToolAvailable, isConversionAvailable } = await import('./indexing');
      for (const slug of ['word-to-pdf', 'excel-to-pdf', 'powerpoint-to-pdf']) {
        expect(isToolAvailable(getTool(slug)!)).toBe(true);
      }
      // Gotenberg/LibreOffice cannot produce Office files from PDFs: no cloud engine for PDF → Excel.
      expect(isConversionAvailable(getTool('pdf-to-excel')!)).toBe(false);
      expect(isConversionAvailable(getTool('pdf-to-powerpoint')!)).toBe(false);
      expect(isToolAvailable(getTool('pdf-to-pdfa')!)).toBe(provider === 'GOTENBERG_URL');
      expect(isToolAvailable(getTool('ask-pdf')!)).toBe(false);
    },
  );

  it('uses the same anonymous plan for static availability and request authorization', async () => {
    vi.stubEnv('ANONYMOUS_PLAN', 'pro');
    const { getAnonymousSubject, resolveSubject } = await import('@/services/api/subject');
    expect(await resolveSubject(new Request('https://pdf.example.org/api/ai'))).toEqual(
      getAnonymousSubject(),
    );
    expect(getAnonymousSubject().planId).toBe('pro');
    vi.stubEnv('ANONYMOUS_PLAN', 'not-a-plan');
    expect(getAnonymousSubject().planId).toBe('free');
  });

  it('separates tool availability from the preview indexing policy', async () => {
    vi.stubEnv('NEXT_PUBLIC_ALLOW_INDEXING', 'false');
    const { isToolAvailable, isToolIndexable } = await import('./indexing');
    expect(isToolAvailable(getTool('merge-pdf')!)).toBe(true);
    expect(isToolIndexable(getTool('merge-pdf')!)).toBe(false);
  });
});
