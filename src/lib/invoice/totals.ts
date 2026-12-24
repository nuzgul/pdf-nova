/** Invoice maths in integer minor units (cents; millimes for TND; yen for JPY, see minorScale); every rounding is half up (line amounts per line, tax once per rate). */
export interface InvoiceLine {
  description: string;
  quantity: number;
  /** Unit price in cents. */
  price: number;
  /** Percentage, 0 to 100. */
  taxRate: number;
}
export interface InvoiceTotals {
  /** `net` is the line amount before the discount; `tax` is computed on the discounted amount. */
  lines: { net: number; tax: number }[];
  subtotal: number;
  discount: number;
  shipping: number;
  /** One row per non-zero rate, highest rate first; shipping is included in its rate's row. */
  taxes: { rate: number; base: number; tax: number }[];
  taxTotal: number;
  total: number;
}

const round = (n: number) => Math.floor(n + 0.5 + 1e-9);

export function computeTotals(
  lines: InvoiceLine[],
  opts: { discountPct: number; shipping: number; shippingRate: number },
): InvoiceTotals {
  const nets = lines.map((l) => round(l.quantity * l.price));
  const subtotal = nets.reduce((a, b) => a + b, 0);
  const discount = Math.min(subtotal, round((subtotal * opts.discountPct) / 100));
  // Pro rata shares, floored; the leftover cents go to the largest remainders so the shares sum to the discount.
  const exact = nets.map((n) => (subtotal ? (n * discount) / subtotal : 0));
  const shares = exact.map(Math.floor);
  let left = discount - shares.reduce((a, b) => a + b, 0);
  exact
    .map((e, i) => [e - Math.floor(e), i] as const)
    .sort((a, b) => b[0] - a[0] || a[1] - b[1])
    .forEach(([, i]) => {
      if (left-- > 0) shares[i]++;
    });
  // Tax is rounded once per rate on the summed base (the usual invoice rule); each line also shows its own tax.
  const bases = new Map<number, number>();
  const add = (rate: number, base: number) => bases.set(rate, (bases.get(rate) ?? 0) + base);
  const out = nets.map((net, i) => {
    add(lines[i].taxRate, net - shares[i]);
    return { net, tax: round(((net - shares[i]) * lines[i].taxRate) / 100) };
  });
  if (opts.shipping > 0) add(opts.shippingRate, opts.shipping);
  const taxes = [...bases]
    .filter(([rate]) => rate > 0)
    .map(([rate, base]) => ({ rate, base, tax: round((base * rate) / 100) }))
    .sort((a, b) => b.rate - a.rate);
  const taxTotal = taxes.reduce((a, t) => a + t.tax, 0);
  return {
    lines: out,
    subtotal,
    discount,
    shipping: opts.shipping,
    taxes,
    taxTotal,
    total: subtotal - discount + opts.shipping + taxTotal,
  };
}

/** Decimals of a currency's minor unit (EUR 2, TND 3, JPY 0); 2 for an unknown code. */
export function minorDigits(currency: string): number {
  try {
    return new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions().maximumFractionDigits ?? 2;
  } catch {
    return 2;
  }
}

/** Minor units in one unit of the currency: 100 for EUR, 1000 for TND, 1 for JPY. */
export const minorScale = (currency: string) => 10 ** minorDigits(currency);
