import { describe, expect, it } from 'vitest';
import { COUNTRY_CODES, presetFor } from './countries';

describe('presetFor', () => {
  it('maps countries', () => {
    expect(presetFor('FR')).toMatchObject({
      currency: 'EUR',
      taxName: 'TVA',
      standardRate: 20,
      locale: 'fr-FR',
    });
    expect(presetFor('DE')).toMatchObject({ currency: 'EUR', taxName: 'MwSt', standardRate: 19 });
    expect(presetFor('GB')).toMatchObject({ currency: 'GBP', taxName: 'VAT', standardRate: 20 });
    expect(presetFor('US')).toMatchObject({ currency: 'USD', taxName: 'Sales tax', standardRate: 0 });
    expect(presetFor('MA')).toMatchObject({ currency: 'MAD', taxName: 'TVA', standardRate: 20 });
  });
  it('falls back to the browser region, then EUR / VAT / 20', () => {
    expect(presetFor(null, 'fr-CA').currency).toBe('CAD');
    expect(presetFor(null, 'xx-ZZ')).toMatchObject({ currency: 'EUR', taxName: 'VAT', standardRate: 20 });
    expect(presetFor(null)).toMatchObject({ currency: 'EUR', taxName: 'VAT', standardRate: 20 });
  });
  it('covers 27 EU members plus the others, each with a standard rate in its rates', () => {
    expect(COUNTRY_CODES.length).toBeGreaterThanOrEqual(27 + 17);
    for (const c of COUNTRY_CODES) expect(presetFor(c).rates).toContain(presetFor(c).standardRate);
  });
});
