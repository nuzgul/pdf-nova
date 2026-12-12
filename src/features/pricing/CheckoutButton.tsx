'use client';

import type { ProductKey } from '@/services/billing/catalog';
import { useRouter } from 'next/navigation';
import { useState, useSyncExternalStore, type ReactNode } from 'react';
import { useI18n, useLocalePath } from '@/i18n/client';
import { billingErrorText, billingPost, isUnauthorized, type BillingErrorTexts } from './billing-client';

/**
 * Buy button: asks the server for a Stripe-hosted Checkout page and goes there. Nothing is granted here — the
 * plan changes only after Stripe confirms the payment. Signed out → create an account, then back to pricing.
 */
export function CheckoutButton({
  product,
  busyLabel,
  errors,
  className,
  children,
}: {
  product: ProductKey;
  busyLabel: string;
  errors: BillingErrorTexts;
  className: string;
  children: ReactNode;
}) {
  const { locale } = useI18n();
  const localePath = useLocalePath();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function buy() {
    setBusy(true);
    setError('');
    try {
      const { url } = await billingPost<{ url: string }>('/api/billing/checkout', { product, locale });
      window.location.assign(url);
    } catch (failure) {
      if (isUnauthorized(failure)) {
        router.push(localePath(`/sign-up?next=${encodeURIComponent(localePath('/pricing'))}`));
        return;
      }
      setError(billingErrorText(failure, errors, locale));
      setBusy(false);
    }
  }

  return (
    <>
      <button type="button" disabled={busy} aria-busy={busy} onClick={() => void buy()} className={className}>
        {busy ? busyLabel : children}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-center text-body-sm text-error">
          {error}
        </p>
      )}
    </>
  );
}

const noSubscribe = () => () => {};

/** "Checkout cancelled — you were not charged" after Stripe sends the visitor back with `?checkout=cancelled`. */
export function CheckoutCancelledNotice({ text }: { text: string }) {
  // Read in the browser only: the pricing page is static, so the query string is not known on the server.
  const shown = useSyncExternalStore(
    noSubscribe,
    () => new URLSearchParams(window.location.search).get('checkout') === 'cancelled',
    () => false,
  );
  if (!shown) return null;
  return (
    <p
      role="status"
      className="rounded-xl bg-surface-container px-4 py-3 text-center text-body-md text-on-surface"
    >
      {text}
    </p>
  );
}
