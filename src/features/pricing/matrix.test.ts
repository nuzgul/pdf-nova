import { describe, expect, it } from 'vitest';
import { mergeMessages } from '@/i18n/format';
import en from '@/i18n/messages/en';
import fr from '@/i18n/messages/fr';
import { PLAN_ORDER, PLANS } from '@/lib/entitlements/plans';
import { pricingMatrix } from './matrix';

const frPricing = mergeMessages(en, fr).pricing;
const cell = (rows: ReturnType<typeof pricingMatrix>, feature: string) =>
  rows.flatMap((s) => s.rows).find((r) => r.feature === feature)!;

describe('pricing messages', () => {
  it('English plan text equals the plan config (which EntitlementService errors still read)', () => {
    for (const id of PLAN_ORDER) {
      const { name, eyebrow, tagline, highlights } = PLANS[id];
      const text = en.pricing.plans[id];
      expect([text.name, text.eyebrow, text.tagline]).toEqual([name, eyebrow, tagline]);
      expect(text.highlights).toEqual([...highlights]);
    }
  });

  it('matrix limits come from the plan config, in the page language', () => {
    const rows = pricingMatrix(en.pricing, 'en');
    const cloud = cell(rows, en.pricing.matrix.processing.cloudFile);
    expect([cloud.free, cloud.pro, cloud.enterprise]).toEqual([
      '50 MB per file',
      '100 MB per file',
      '100 MB per file',
    ]);
    const ai = cell(rows, en.pricing.matrix.ai.allowance);
    expect([ai.free, ai.pro, ai.enterprise]).toEqual([
      false,
      '2 million tokens (about 1,500 pages)',
      '10 million tokens (about 7,500 pages)',
    ]);

    const frRows = pricingMatrix(frPricing, 'fr');
    // Thousands separator is a (narrow) no-break space in French.
    expect(String(cell(frRows, frPricing.matrix.ai.allowance).enterprise).replace(/\s/g, ' ')).toBe(
      '10 millions de jetons (environ 7 500 pages)',
    );
    expect(cell(frRows, frPricing.matrix.processing.cloudFile).free).toBe('50 Mo par fichier');
  });

  it('never advertises planned features', () => {
    for (const id of PLAN_ORDER) expect(JSON.stringify(PLANS[id])).not.toMatch(/planned/i);
    expect(JSON.stringify(pricingMatrix(en.pricing, 'en'))).not.toMatch(/planned/i);
  });
});
