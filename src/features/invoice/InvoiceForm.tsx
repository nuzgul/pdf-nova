'use client';
import { minorDigits } from '@/lib/invoice/totals';
import { useId, useMemo, useState, type ReactNode } from 'react';
import { ic_add, ic_delete } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { fmt } from '@/i18n/format';
import en from '@/i18n/messages/en/workspaces/invoice';
import { useWorkspaceMessages } from '@/i18n/workspace';
import { SelectSetting, TextSetting, CheckboxSetting } from '@/features/workspace/Settings';
import { COUNTRY_CODES, presetFor, type CountryPreset } from '@/lib/invoice/countries';
import type { InvoiceTotals } from '@/lib/invoice/totals';
import { cn } from '@/lib/utils/cn';
import { newRow, num, rateOf, type Draft, type Row, type Seller } from './model';

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';
const CURRENCIES = [
  ...new Set(['EUR', 'USD', 'GBP', ...COUNTRY_CODES.map((c) => presetFor(c).currency)]),
].sort();

function Area({
  label,
  value,
  onChange,
  rows = 3,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-label-md font-medium text-on-surface">
        {label}
      </label>
      <textarea
        id={id}
        rows={rows}
        maxLength={2000}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg bg-surface-container-low p-2 text-body-md text-on-surface focus:bg-surface-container focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
      />
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="flex min-w-0 flex-col gap-3 rounded-xl border border-outline-variant/60 p-3">
      <legend className="px-1 text-label-md font-semibold text-on-surface">{title}</legend>
      {children}
    </fieldset>
  );
}

/** The date field: the native picker, in the visitor's own language. */
function DateField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-label-md font-medium text-on-surface">
        {label}
      </label>
      <input
        id={id}
        type="date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 w-full rounded-lg bg-surface-container-low px-3 text-label-md text-on-surface focus:bg-surface-container-lowest"
      />
    </div>
  );
}

export function InvoiceForm({
  locale,
  preset,
  country,
  onCountry,
  currency,
  onCurrency,
  seller,
  onSeller,
  draft,
  onDraft,
  totals,
  children,
}: {
  locale: string;
  preset: CountryPreset;
  /** ISO-2 shown in the chip, or null while the country is unknown (browser-locale fallback). */
  country: string | null;
  onCountry: (country: string) => void;
  currency: string;
  onCurrency: (currency: string) => void;
  seller: Seller;
  onSeller: (patch: Partial<Seller>) => void;
  draft: Draft;
  onDraft: (patch: Partial<Draft>) => void;
  totals: InvoiceTotals;
  /** Signature, stamp, style: below the totals. */
  children?: ReactNode;
}) {
  const t = useWorkspaceMessages('invoice', en);
  const [changing, setChanging] = useState(false);
  const names = useMemo(() => {
    let display: Intl.DisplayNames | null = null;
    try {
      display = new Intl.DisplayNames(locale, { type: 'region' });
    } catch {
      // Unknown locale: country codes stand in for names.
    }
    return (code: string) => display?.of(code) ?? code;
  }, [locale]);
  const countries = useMemo(
    () =>
      COUNTRY_CODES.map((c) => ({ value: c, label: names(c) })).sort((a, b) =>
        a.label.localeCompare(b.label, locale),
      ),
    [names, locale],
  );
  const money = useMemo(() => {
    const options = { style: 'currency', currency } as const;
    const digits = minorDigits(currency);
    try {
      const nf = new Intl.NumberFormat(preset.locale || locale, options);
      return (minor: number) => nf.format(minor / 10 ** digits);
    } catch {
      return (minor: number) => `${(minor / 10 ** digits).toFixed(digits)} ${currency}`;
    }
  }, [preset.locale, locale, currency]);
  const rateOptions = [
    ...preset.rates.map((r) => ({ value: String(r), label: `${r}%` })),
    { value: 'custom', label: t.items.custom },
  ];
  const editRow = (i: number, patch: Partial<Row>) =>
    onDraft({ rows: draft.rows.map((r, n) => (n === i ? { ...r, ...patch } : r)) });
  const visibleTotals = draft.rows.length > 0;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <p className="flex flex-wrap items-center gap-x-1.5 text-body-sm text-on-surface-variant">
          {country ? (
            <>
              <span className="font-semibold text-on-surface">
                {fmt(t.country.setFor, { country: names(country) })}
              </span>
              <span aria-hidden>·</span>
            </>
          ) : (
            <span>{t.country.unknown}</span>
          )}
          <button
            type="button"
            aria-expanded={changing}
            onClick={() => setChanging((v) => !v)}
            className={cn('min-h-8 rounded px-1 font-semibold text-primary underline', focusRing)}
          >
            {t.country.change}
          </button>
        </p>
        {changing && (
          <SelectSetting
            label={t.country.label}
            value={country ?? ''}
            onChange={(c) => {
              onCountry(c);
              setChanging(false);
            }}
            options={[...(country ? [] : [{ value: '', label: '—' }]), ...countries]}
          />
        )}
      </div>

      <Section title={t.seller.title}>
        <TextSetting label={t.seller.name} value={seller.name} onChange={(name) => onSeller({ name })} />
        <Area label={t.seller.address} value={seller.address} onChange={(address) => onSeller({ address })} />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <TextSetting
            label={t.seller.email}
            value={seller.email}
            onChange={(email) => onSeller({ email })}
          />
          <TextSetting
            label={t.seller.phone}
            value={seller.phone}
            onChange={(phone) => onSeller({ phone })}
          />
        </div>
        <TextSetting label={t.seller.taxId} value={seller.taxId} onChange={(taxId) => onSeller({ taxId })} />
        <Area label={t.extras.payment} value={seller.payment} onChange={(payment) => onSeller({ payment })} />
        <p className="text-body-sm text-on-surface-variant">{t.seller.remembered}</p>
      </Section>

      <Section title={t.client.title}>
        <TextSetting
          label={t.client.name}
          value={draft.clientName}
          onChange={(clientName) => onDraft({ clientName })}
        />
        <Area
          label={t.client.address}
          value={draft.clientAddress}
          onChange={(clientAddress) => onDraft({ clientAddress })}
        />
        <TextSetting
          label={t.client.taxId}
          value={draft.clientTaxId}
          onChange={(clientTaxId) => onDraft({ clientTaxId })}
        />
      </Section>

      <Section title={t.details.title}>
        <TextSetting
          label={t.details.number}
          value={draft.number}
          onChange={(number) => onDraft({ number })}
        />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <DateField
            label={t.details.issueDate}
            value={draft.issueDate}
            onChange={(issueDate) => onDraft({ issueDate })}
          />
          <DateField
            label={t.details.dueDate}
            value={draft.dueDate}
            onChange={(dueDate) => onDraft({ dueDate })}
          />
        </div>
        <SelectSetting
          label={t.details.currency}
          value={currency}
          onChange={onCurrency}
          options={(CURRENCIES.includes(currency) ? CURRENCIES : [...CURRENCIES, currency]).map((c) => ({
            value: c,
            label: c,
          }))}
        />
      </Section>

      <Section title={t.items.title}>
        {draft.rows.map((row, i) => {
          const rate = rateOf(row, preset);
          const choice = row.custom || !preset.rates.includes(rate) ? 'custom' : String(rate);
          return (
            <fieldset key={i} className="flex min-w-0 flex-col gap-3 rounded-lg bg-surface-container-low p-2">
              <legend className="px-1 text-label-sm font-semibold text-on-surface-variant">
                {fmt(t.items.item, { n: i + 1 })}
              </legend>
              <TextSetting
                label={t.items.description}
                value={row.description}
                onChange={(description) => editRow(i, { description })}
              />
              <div className="grid grid-cols-2 gap-3">
                <TextSetting
                  label={t.items.quantity}
                  type="number"
                  min={0}
                  step={0.01}
                  value={row.quantity}
                  onChange={(quantity) => editRow(i, { quantity })}
                />
                <TextSetting
                  label={t.items.price}
                  type="number"
                  min={0}
                  step={0.01}
                  value={row.price}
                  onChange={(price) => editRow(i, { price })}
                />
                <SelectSetting
                  label={fmt(t.items.rate, { tax: preset.taxName })}
                  value={draft.exempt ? '0' : choice}
                  disabled={draft.exempt}
                  options={rateOptions}
                  onChange={(v) =>
                    v === 'custom'
                      ? editRow(i, { custom: true, rate: String(rate) })
                      : editRow(i, { rate: v, custom: false })
                  }
                />
                {choice === 'custom' && !draft.exempt && (
                  <TextSetting
                    label={t.items.customRate}
                    type="number"
                    min={0}
                    max={100}
                    step={0.01}
                    value={row.rate}
                    onChange={(rate) => editRow(i, { rate, custom: true })}
                  />
                )}
              </div>
              {draft.rows.length > 1 && (
                <button
                  type="button"
                  onClick={() => onDraft({ rows: draft.rows.filter((_, n) => n !== i) })}
                  className={cn(
                    'inline-flex min-h-11 items-center gap-1.5 self-start rounded-lg px-3 text-label-md font-semibold text-error hover:bg-error-container/40',
                    focusRing,
                  )}
                >
                  <SvgIcon d={ic_delete} size={18} />
                  {fmt(t.items.remove, { n: i + 1 })}
                </button>
              )}
            </fieldset>
          );
        })}
        <button
          type="button"
          disabled={draft.rows.length >= 200}
          onClick={() => onDraft({ rows: [...draft.rows, newRow()] })}
          className={cn(
            'inline-flex min-h-11 items-center justify-center gap-1.5 self-start rounded-lg bg-surface-container-high px-3 text-label-md font-semibold text-on-surface hover:bg-surface-container-highest disabled:opacity-60',
            focusRing,
          )}
        >
          <SvgIcon d={ic_add} size={18} />
          {t.items.add}
        </button>
      </Section>

      <Section title={t.extras.title}>
        <div className="grid grid-cols-2 gap-3">
          <TextSetting
            label={t.extras.discount}
            type="number"
            min={0}
            max={100}
            step={0.01}
            value={draft.discount}
            onChange={(discount) => onDraft({ discount })}
          />
          <TextSetting
            label={t.extras.shipping}
            type="number"
            min={0}
            step={0.01}
            value={draft.shipping}
            onChange={(shipping) => onDraft({ shipping })}
          />
        </div>
        <CheckboxSetting
          checked={draft.exempt}
          onChange={(exempt) => onDraft({ exempt })}
          title={t.extras.exempt}
          description={draft.exempt ? t.extras.exemptText : undefined}
        />
        <Area label={t.extras.notes} value={draft.notes} onChange={(notes) => onDraft({ notes })} />
      </Section>

      {visibleTotals && (
        <section aria-label={t.totals.title} className="rounded-xl bg-surface-container-low p-3">
          <h3 className="mb-2 text-label-md font-semibold text-on-surface">{t.totals.title}</h3>
          <dl data-testid="invoice-totals" className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 text-body-md">
            <dt className="text-on-surface-variant">{t.totals.subtotal}</dt>
            <dd className="text-end tabular-nums">{money(totals.subtotal)}</dd>
            {totals.discount > 0 && (
              <>
                <dt className="text-on-surface-variant">
                  {fmt(t.totals.discount, { rate: num(draft.discount) })}
                </dt>
                <dd className="text-end tabular-nums">-{money(totals.discount)}</dd>
              </>
            )}
            {totals.shipping > 0 && (
              <>
                <dt className="text-on-surface-variant">{t.totals.shipping}</dt>
                <dd className="text-end tabular-nums">{money(totals.shipping)}</dd>
              </>
            )}
            {totals.taxes.map((tax) => (
              <div key={tax.rate} className="contents">
                <dt className="text-on-surface-variant">
                  {fmt(t.totals.taxRow, { tax: preset.taxName, rate: tax.rate })}
                  <span className="text-body-sm"> ({money(tax.base)})</span>
                </dt>
                <dd className="text-end tabular-nums">{money(tax.tax)}</dd>
              </div>
            ))}
            <dt className="border-t border-outline-variant pt-1 font-semibold text-on-surface">
              {t.totals.total}
            </dt>
            <dd className="border-t border-outline-variant pt-1 text-end font-semibold text-on-surface tabular-nums">
              {money(totals.total)}
            </dd>
          </dl>
        </section>
      )}
      {children}
    </div>
  );
}
