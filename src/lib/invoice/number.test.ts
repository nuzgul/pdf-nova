import { expect, it } from 'vitest';
import { nextInvoiceNumber } from './number';

it('adds one to the trailing digits and keeps the width', () => {
  expect(nextInvoiceNumber('001')).toBe('002');
  expect(nextInvoiceNumber('INV-2026-009')).toBe('INV-2026-010');
  expect(nextInvoiceNumber('99')).toBe('100');
  expect(nextInvoiceNumber('ABC')).toBe('ABC-2');
  expect(nextInvoiceNumber('')).toBe('001');
});
