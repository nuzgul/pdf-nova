import { createLocalStore } from '@/lib/storage/local-store';
import { computeTotals, minorScale, type InvoiceTotals } from '@/lib/invoice/totals';
import type { CountryPreset } from '@/lib/invoice/countries';
import type { CreateDocumentOptions } from '@/lib/pdf/create';

/** What the seller block remembers between visits (this browser only). */
export interface Seller {
  name: string;
  address: string;
  email: string;
  phone: string;
  taxId: string;
  payment: string;
}
export interface Row {
  description: string;
  quantity: string;
  price: string;
  /** Percent, as typed. */
  rate: string;
  /** The rate select is on "Custom…". */
  custom: boolean;
}
/** The rest of the form; kept as a draft in this browser. */
export interface Draft {
  clientName: string;
  clientAddress: string;
  clientTaxId: string;
  number: string;
  issueDate: string;
  dueDate: string;
  rows: Row[];
  discount: string;
  shipping: string;
  notes: string;
  exempt: boolean;
}

export const EMPTY_SELLER: Seller = { name: '', address: '', email: '', phone: '', taxId: '', payment: '' };

const text = (v: unknown) => (typeof v === 'string' ? v.slice(0, 5000) : '');
export const sellerStore = createLocalStore<Seller>(
  'pdfnova:invoice-seller',
  (raw) => {
    const o = (raw ?? {}) as Record<string, unknown>;
    return {
      name: text(o.name),
      address: text(o.address),
      email: text(o.email),
      phone: text(o.phone),
      taxId: text(o.taxId),
      payment: text(o.payment),
    };
  },
  EMPTY_SELLER,
);
export interface SavedDraft {
  draft: Draft;
  designId: string | null;
  accent: string | null;
}
const str = (v: unknown, d = '') => (typeof v === 'string' ? v.slice(0, 5000) : d);
/** The whole form except the signature and stamp pictures; survives a reload (this browser only). */
export const draftStore = createLocalStore<SavedDraft | null>(
  'pdfnova:invoice-draft',
  (raw) => {
    const o = raw as { draft?: Record<string, unknown>; designId?: unknown; accent?: unknown } | null;
    const d = o?.draft;
    if (!d || !Array.isArray(d.rows)) return null;
    const base = newDraft();
    const rows = d.rows.slice(0, 200).map((r: Record<string, unknown>) => ({
      description: str(r?.description),
      quantity: str(r?.quantity, '1'),
      price: str(r?.price),
      rate: str(r?.rate),
      custom: r?.custom === true,
    }));
    return {
      draft: {
        clientName: str(d.clientName),
        clientAddress: str(d.clientAddress),
        clientTaxId: str(d.clientTaxId),
        number: base.number,
        issueDate: str(d.issueDate, base.issueDate),
        dueDate: str(d.dueDate, base.dueDate),
        rows: rows.length ? rows : base.rows,
        discount: str(d.discount, '0'),
        shipping: str(d.shipping, '0'),
        notes: str(d.notes),
        exempt: d.exempt === true,
      },
      designId: typeof o?.designId === 'string' ? o.designId : null,
      accent: typeof o?.accent === 'string' && /^#[0-9a-f]{6}$/i.test(o.accent) ? o.accent : null,
    };
  },
  null,
);

/** The visitor's own country choice (it wins over the detected one). */
export const countryStore = createLocalStore<string | null>(
  'pdfnova:invoice-country',
  (raw) => (typeof raw === 'string' && /^[A-Z]{2}$/.test(raw) ? raw : null),
  null,
);
/** The invoice number to use next. */
export const numberStore = createLocalStore<string | null>(
  'pdfnova:invoice-number',
  (raw) => (typeof raw === 'string' ? raw.slice(0, 40) : null),
  null,
);

const iso = (d: Date) => d.toISOString().slice(0, 10);
export function newDraft(number = '001', today = new Date()): Draft {
  return {
    clientName: '',
    clientAddress: '',
    clientTaxId: '',
    number,
    issueDate: iso(today),
    dueDate: iso(new Date(today.getTime() + 30 * 86_400_000)),
    rows: [newRow()],
    discount: '0',
    shipping: '0',
    notes: '',
    exempt: false,
  };
}
/** An empty `rate` means "the country's standard rate", so a new country needs no row edits. */
export const newRow = (): Row => ({ description: '', quantity: '1', price: '', rate: '', custom: false });

export function rateOf(row: Row, preset: CountryPreset, exempt = false): number {
  if (exempt) return 0;
  return Math.min(100, row.rate.trim() === '' && !row.custom ? preset.standardRate : num(row.rate));
}

/** A typed amount: "12,5" and "12.5" both work; anything else is 0. */
export function num(value: string): number {
  const n = Number(value.trim().replace(',', '.'));
  return Number.isFinite(n) && n >= 0 ? n : 0;
}
const minor = (value: string, scale: number) => Math.round(num(value) * scale);

/** Totals in minor units of `currency` (cents; millimes for TND). */
export function totalsOf(draft: Draft, preset: CountryPreset, currency = preset.currency): InvoiceTotals {
  const scale = minorScale(currency);
  const lines = draft.rows.map((r) => ({
    description: r.description,
    quantity: num(r.quantity),
    price: minor(r.price, scale),
    taxRate: rateOf(r, preset, draft.exempt),
  }));
  // Shipping is taxed at the rate of the largest line (same rule as the PDF).
  const largest = lines.reduce<(typeof lines)[number] | undefined>(
    (a, l) => (!a || l.quantity * l.price > a.quantity * a.price ? l : a),
    undefined,
  );
  return computeTotals(lines, {
    discountPct: Math.min(100, num(draft.discount)),
    shipping: minor(draft.shipping, scale),
    shippingRate: largest?.taxRate ?? (draft.exempt ? 0 : preset.standardRate),
  });
}

/** "2026-11-24" in the page language ("24 November 2026"); anything else is printed as typed. */
export function longDate(value: string, locale: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  try {
    return new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(
      new Date(`${value}T00:00:00Z`),
    );
  } catch {
    return value;
  }
}

export interface InvoiceInput {
  seller: Seller;
  draft: Draft;
  preset: CountryPreset;
  currency: string;
  locale: string;
  exemptText: string;
  signature?: { png: Uint8Array; width: number; height: number };
  stamp?: { bytes: Uint8Array; size: number };
}

/** The Create PDF options of the invoice (blank body: the invoice renderer draws everything from `invoice`). */
export function invoiceOptions(i: InvoiceInput): CreateDocumentOptions['invoice'] {
  const { draft, seller } = i;
  const rows = draft.rows.filter((r) => r.description.trim() || num(r.price) > 0);
  const rates = rows.map((r) => rateOf(r, i.preset, draft.exempt));
  const mixed = new Set(rates).size > 1;
  const filled = (v: string) => v.trim() || undefined;
  return {
    number: draft.number.trim() || '001',
    currency: i.currency,
    issueDate: longDate(draft.issueDate, i.locale) || undefined,
    dueDate: longDate(draft.dueDate, i.locale) || undefined,
    billTo: [draft.clientName.trim(), draft.clientAddress.trim()].filter(Boolean).join('\n') || undefined,
    clientTaxId: filled(draft.clientTaxId),
    notes: filled(draft.notes),
    payment: filled(seller.payment),
    discount: Math.min(100, num(draft.discount)),
    shipping: num(draft.shipping),
    taxName: i.preset.taxName,
    exemptNote: draft.exempt ? i.exemptText : undefined,
    seller: {
      address: filled(seller.address),
      email: filled(seller.email),
      phone: filled(seller.phone),
      taxId: filled(seller.taxId),
    },
    // One rate for every line: the plain tax rows. Several: a rate column per line and one row per rate.
    ...(mixed ? {} : { taxRate: rates[0] ?? (draft.exempt ? 0 : i.preset.standardRate) }),
    items: rows.map((r, n) => ({
      description: r.description,
      quantity: num(r.quantity),
      price: num(r.price),
      ...(mixed ? { taxRate: rates[n] } : {}),
    })),
    signature: i.signature,
    stamp: i.stamp,
  };
}

/** Next number after a download. */
export function persistNumber(next: string) {
  numberStore.set(next);
}
