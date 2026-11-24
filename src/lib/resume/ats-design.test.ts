import { describe, expect, it } from 'vitest';
import samples from '@/features/create/samples/en';
import { applySample } from '@/features/create/templates';
import { createDocument } from '@/lib/pdf/create';
import { designOf } from '@/lib/pdf/create-designs';
import { scoreResume } from './ats-score';
import { fromCreateBody, resumeToText, toCreateFields } from './model';

describe('resume-ats design', () => {
  it('is a Pro single-column design with no image, decoration or side column', () => {
    const d = designOf('resume-ats')!;
    expect(d).toMatchObject({ tier: 'pro', kind: 'resume', fonts: 'helvetica' });
    for (const key of ['side', 'image', 'decor', 'monogram', 'timeline', 'meter', 'stat', 'table'] as const)
      expect(d[key], key).toBeUndefined();
  });

  it('renders the sample as a PDF whose text scores well in the ATS check', async () => {
    const d = designOf('resume-ats')!;
    const base = {
      template: 'resume' as const,
      title: '',
      subtitle: '',
      body: '',
      pageSize: 'A4' as const,
      accent: d.accent,
      invoice: { number: '', currency: 'USD', items: [] },
    };
    const options = applySample(base, d, samples['resume-ats']);
    const bytes = await createDocument(options);
    expect(bytes.length).toBeGreaterThan(1000);
    const resume = fromCreateBody(options.title, options.subtitle, options.body);
    const result = scoreResume({
      text: resumeToText(resume),
      pages: 1,
      hasTextLayer: true,
      jobAd: undefined,
    });
    expect(result.checks.find((c) => c.id === 'contact')?.status).toBe('pass');
    expect(toCreateFields(resume).title).toBe('Daniel Price');
  });
});
