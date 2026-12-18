'use client';

import type { ProductKey } from '@/services/billing/catalog';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { landingSource, reportFunnel } from '@/features/analytics/beacon';
import { useI18n, useLocalePath } from '@/i18n/client';
import { billingErrorText, billingPost, isUnauthorized, type BillingErrorTexts } from './billing-client';

/**
 * Buy button: asks the server for a Stripe-hosted Checkout page and goes there. Nothing is granted here — the
 * plan changes only after Stripe confirms the payment. Signed out → create an account, then back to the same plan.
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

  async function buy(tool: string | null = null) {
    setBusy(true);
    setError('');
    reportFunnel('buy', { product, tool });
    try {
      const { url } = await billingPost<{ url: string }>('/api/billing/checkout', {
        product,
        locale,
        ...(tool ? { tool } : {}),
        ...(landingSource() ? { src: landingSource() } : {}),
      });
      window.location.assign(url);
    } catch (failure) {
      if (isUnauthorized(failure)) {
        // Signed out: create an account, then come back to this same plan (`?buy=` starts it again below).
        const back = `/pricing?buy=${product}${tool ? `&tool=${tool}` : ''}`;
        router.push(localePath(`/sign-up?next=${encodeURIComponent(localePath(back))}`));
        return;
      }
      setError(billingErrorText(failure, errors, locale));
      setBusy(false);
    }
  }

  // `/pricing?buy=<product>`: someone already chose this plan (in the editor's limit dialog, or before signing up).
  // Start its checkout at once. The parameter is removed first, so Back from Stripe does not start it again.
  const resumed = useRef(false);
  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    if (resumed.current || query.get('buy') !== product) return;
    resumed.current = true;
    const tool = /^[a-z0-9-]{1,40}$/.test(query.get('tool') ?? '') ? query.get('tool') : null;
    query.delete('buy');
    query.delete('tool');
    const rest = query.toString();
    window.history.replaceState(null, '', window.location.pathname + (rest ? `?${rest}` : ''));
    void buy(tool);
    // Runs once, on arrival.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <button
        type="button"
        disabled={busy}
        aria-busy={busy}
        onClick={() => void buy()}
        className={className}
        data-product={product}
      >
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
