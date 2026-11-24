import { describe, expect, it } from 'vitest';
import { computeTotals, type InvoiceLine } from './totals';

const line = (quantity: number, price: number, taxRate: number): InvoiceLine => ({
  description: 'x',
  quantity,
  price,
  taxRate,
});
const none = { discountPct: 0, shipping: 0, shippingRate: 20 };

describe('computeTotals', () => {
  const lines = [line(2, 1000, 20), line(1, 550, 5.5)];
  it('mixed rates', () => {
    const t = computeTotals(lines, none);
    expect(t.subtotal).toBe(2550);
    expect(t.taxes).toEqual([
      { rate: 20, base: 2000, tax: 400 },
      { rate: 5.5, base: 550, tax: 30 },
    ]);
    expect(t.total).toBe(2980);
  });
  it('spreads a discount pro rata before tax', () => {
    const t = computeTotals(lines, { ...none, discountPct: 10 });
    expect(t.discount).toBe(255);
    expect(t.taxes).toEqual([
      { rate: 20, base: 1800, tax: 360 },
      { rate: 5.5, base: 495, tax: 27 },
    ]);
    expect(t.total).toBe(2550 - 255 + 387);
  });
  it('taxes shipping at its own rate', () => {
    const t = computeTotals(lines, { ...none, shipping: 500 });
    expect(t.taxes[0]).toEqual({ rate: 20, base: 2500, tax: 500 });
    expect(t.total).toBe(2550 + 500 + 530);
  });
  it('rounds half up (line tax per line, breakdown per rate) and keeps zero-rate lines out of the breakdown', () => {
    const t = computeTotals([line(1, 10, 5), line(1, 10, 5), line(3, 100, 0)], none);
    expect(t.lines.map((l) => l.tax)).toEqual([1, 1, 0]);
    expect(t.taxes).toEqual([{ rate: 5, base: 20, tax: 1 }]);
  });
  it('handles an empty invoice', () => {
    expect(computeTotals([], none).total).toBe(0);
  });
});
