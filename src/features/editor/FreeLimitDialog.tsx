'use client';
import { useEffect, useRef } from 'react';
import { ic_close, ic_workspace_premium } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { reportFunnel } from '@/features/analytics/beacon';
import { useI18n } from '@/i18n/client';
import { fmt } from '@/i18n/format';
import { formatNumber } from '@/i18n/intl';
import Link from '@/i18n/Link';
import en from '@/i18n/messages/en/workspaces/editor';
import { useWorkspaceMessages } from '@/i18n/workspace';
import { PRODUCTS } from '@/services/billing/catalog';

/**
 * Shown when a Free visitor asks for a download after today's free Edit PDF downloads are used. The edit itself is
 * already saved on this device, so nothing is lost; the plans open in a new tab so this page (and its work) stays.
 * Each button opens that plan's checkout directly (`/pricing?buy=`, see CheckoutButton); `rel="opener"` lets the new
 * tab keep this visit's traffic source for the funnel counters.
 */
export function FreeLimitDialog({ limit, onClose }: { limit: number | null; onClose: () => void }) {
  const t = useWorkspaceMessages('editor', en).freeLimit;
  const { locale } = useI18n();
  const ref = useRef<HTMLDialogElement>(null);
  const open = limit !== null;
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      reportFunnel('paywall', { tool: 'edit-pdf' });
    } else if (!open && d.open) d.close();
  }, [open]);
  const price = (cents: number) =>
    formatNumber(locale, cents / 100, { style: 'currency', currency: 'USD', minimumFractionDigits: 2 });
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="free-limit-title"
      className="motion-pop m-auto w-[min(480px,calc(100vw-24px))] rounded-2xl bg-surface-container-lowest p-0 shadow-2xl backdrop:bg-inverse-surface/50"
    >
      <div className="flex flex-col gap-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <h2 id="free-limit-title" className="flex items-start gap-2 text-headline-sm text-on-surface">
            <SvgIcon d={ic_workspace_premium} size={24} className="mt-0.5 shrink-0 text-primary" />
            {fmt(t.title, { limit: String(limit ?? 0) })}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="rounded-lg p-1.5 hover:bg-surface-container-high"
          >
            <SvgIcon d={ic_close} size={20} />
          </button>
        </div>
        <p className="text-body-md text-on-surface-variant">{t.body}</p>
        <div className="flex flex-col gap-2">
          <Link
            href="/pricing?buy=pass-7day&tool=edit-pdf"
            target="_blank"
            rel="opener"
            className="flex items-center justify-between gap-2 rounded-xl bg-primary-container px-4 py-3 text-title-sm text-on-primary shadow-md hover:bg-primary"
          >
            <span>{t.pass}</span>
            <span>{fmt(t.once, { price: price(PRODUCTS['pass-7day'].amount) })}</span>
          </Link>
          <Link
            href="/pricing?buy=pro-monthly&tool=edit-pdf"
            target="_blank"
            rel="opener"
            className="flex items-center justify-between gap-2 rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-title-sm text-on-surface hover:bg-surface-container-high"
          >
            <span>{t.pro}</span>
            <span>{fmt(t.perMonth, { price: price(PRODUCTS['pro-monthly'].amount) })}</span>
          </Link>
        </div>
        <p className="text-body-sm text-on-surface-variant">{t.after}</p>
        <button
          type="button"
          onClick={onClose}
          className="self-end rounded-lg px-3 py-1.5 text-label-md text-on-surface-variant hover:bg-surface-container-high"
        >
          {t.later}
        </button>
      </div>
    </dialog>
  );
}
