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
    const batch = cell(rows, en.pricing.matrix.processing.batch);
    expect([batch.pro, batch.enterprise]).toEqual([
      '100 files per job planned',
      '1,000 files per job planned',
    ]);
    const cloud = cell(rows, en.pricing.matrix.processing.cloudFile);
    expect([cloud.free, cloud.pro, cloud.enterprise]).toEqual([
      '50 MB per file',
      '2 GB per file planned',
      '10 GB per file planned',
    ]);
    expect(cell(rows, en.pricing.matrix.storage.cloudStorage).enterprise).toBe('1 TB planned');

    const frRows = pricingMatrix(frPricing, 'fr');
    const frBatch = cell(frRows, frPricing.matrix.processing.batch);
    // Thousands separator is a (narrow) no-break space in French.
    expect(String(frBatch.enterprise).replace(/\s/g, ' ')).toBe('1 000 fichiers par lot (prévu)');
    expect(cell(frRows, frPricing.matrix.processing.cloudFile).free).toBe('50 Mo par fichier');
  });
});
