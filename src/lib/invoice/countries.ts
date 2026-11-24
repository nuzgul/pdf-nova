/** Invoice presets by country: currency, tax name, standard and reduced rates (as of 2026), number-format locale. */
export interface CountryPreset {
  country: string;
  currency: string;
  taxName: string;
  standardRate: number;
  /** Selectable rates for a line, standard first, 0 last. */
  rates: number[];
  locale: string;
}

// country: [currency, tax name, standard rate, reduced rates, locale]
const TABLE: Record<string, [string, string, number, number[], string]> = {
  AT: ['EUR', 'MwSt', 20, [13, 10], 'de-AT'],
  BE: ['EUR', 'TVA', 21, [12, 6], 'fr-BE'],
  BG: ['EUR', 'VAT', 20, [9], 'bg-BG'],
  HR: ['EUR', 'VAT', 25, [13, 5], 'hr-HR'],
  CY: ['EUR', 'VAT', 19, [9, 5], 'el-CY'],
  CZ: ['CZK', 'VAT', 21, [12], 'cs-CZ'],
  DK: ['DKK', 'VAT', 25, [], 'da-DK'],
  EE: ['EUR', 'VAT', 24, [9], 'et-EE'],
  FI: ['EUR', 'VAT', 25.5, [14, 10], 'fi-FI'],
  FR: ['EUR', 'TVA', 20, [10, 5.5, 2.1], 'fr-FR'],
  DE: ['EUR', 'MwSt', 19, [7], 'de-DE'],
  GR: ['EUR', 'VAT', 24, [13, 6], 'el-GR'],
  HU: ['HUF', 'VAT', 27, [18, 5], 'hu-HU'],
  IE: ['EUR', 'VAT', 23, [13.5, 9], 'en-IE'],
  IT: ['EUR', 'IVA', 22, [10, 5, 4], 'it-IT'],
  LV: ['EUR', 'VAT', 21, [12, 5], 'lv-LV'],
  LT: ['EUR', 'VAT', 21, [9, 5], 'lt-LT'],
  LU: ['EUR', 'TVA', 17, [14, 8, 3], 'fr-LU'],
  MT: ['EUR', 'VAT', 18, [7, 5], 'mt-MT'],
  NL: ['EUR', 'BTW', 21, [9], 'nl-NL'],
  PL: ['PLN', 'VAT', 23, [8, 5], 'pl-PL'],
  PT: ['EUR', 'IVA', 23, [13, 6], 'pt-PT'],
  RO: ['RON', 'VAT', 21, [11, 9], 'ro-RO'],
  SK: ['EUR', 'VAT', 23, [19, 5], 'sk-SK'],
  SI: ['EUR', 'VAT', 22, [9.5, 5], 'sl-SI'],
  ES: ['EUR', 'IVA', 21, [10, 4], 'es-ES'],
  SE: ['SEK', 'VAT', 25, [12, 6], 'sv-SE'],
  GB: ['GBP', 'VAT', 20, [5], 'en-GB'],
  CH: ['CHF', 'VAT', 8.1, [3.8, 2.6], 'de-CH'],
  NO: ['NOK', 'VAT', 25, [15, 12], 'nb-NO'],
  US: ['USD', 'Sales tax', 0, [], 'en-US'],
  CA: ['CAD', 'GST', 5, [], 'en-CA'],
  AU: ['AUD', 'GST', 10, [], 'en-AU'],
  NZ: ['NZD', 'GST', 15, [], 'en-NZ'],
  MA: ['MAD', 'TVA', 20, [14, 10, 7], 'fr-MA'],
  DZ: ['DZD', 'TVA', 19, [9], 'fr-DZ'],
  TN: ['TND', 'TVA', 19, [13, 7], 'fr-TN'],
  AE: ['AED', 'VAT', 5, [], 'en-AE'],
  SA: ['SAR', 'VAT', 15, [], 'ar-SA'],
  TR: ['TRY', 'KDV', 20, [10, 1], 'tr-TR'],
  IN: ['INR', 'GST', 18, [12, 5], 'en-IN'],
  JP: ['JPY', 'Consumption tax', 10, [8], 'ja-JP'],
  BR: ['BRL', 'Tax', 0, [], 'pt-BR'],
  MX: ['MXN', 'IVA', 16, [8], 'es-MX'],
};

export const DEFAULT_PRESET: CountryPreset = {
  country: '',
  currency: 'EUR',
  taxName: 'VAT',
  standardRate: 20,
  rates: [20, 10, 5, 0],
  locale: 'en',
};

export const COUNTRY_CODES = Object.keys(TABLE);

function build(country: string): CountryPreset | null {
  const row = TABLE[country];
  if (!row) return null;
  const [currency, taxName, standardRate, reduced, locale] = row;
  return {
    country,
    currency,
    taxName,
    standardRate,
    rates: [...new Set([standardRate, ...reduced, 0])],
    locale,
  };
}

/** Preset of an ISO-2 country; without one, the region of the browser locale (fr-CA → CA); then EUR / VAT / 20. */
export function presetFor(country: string | null, browserLocale?: string): CountryPreset {
  const code = country?.toUpperCase();
  const region = browserLocale?.split(/[-_]/)[1]?.toUpperCase();
  return (code && build(code)) || (region && build(region)) || DEFAULT_PRESET;
}
