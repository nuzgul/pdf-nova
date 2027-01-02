'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { buttonClasses } from '@/components/ui/Button';
import { useI18n } from '@/i18n/client';
import { fmt } from '@/i18n/format';
import type { PlanId } from '@/lib/entitlements/plans';
import { billingErrorText, billingPost, type BillingErrorTexts } from '@/features/pricing/billing-client';
import { FormMessage } from './fields';

/** Opens the Stripe customer portal (card, cancel/resume, invoices) for the signed-in account. */
export function ManageBillingButton({
  label,
  busyLabel,
  errors,
}: {
  label: string;
  busyLabel: string;
  errors: BillingErrorTexts;
}) {
  const { locale } = useI18n();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function open() {
    setBusy(true);
    setError('');
    try {
      const { url } = await billingPost<{ url: string }>('/api/billing/portal', { locale });
      window.location.assign(url);
    } catch (failure) {
      setError(billingErrorText(failure, errors, locale));
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <div>
        <button
          type="button"
          disabled={busy}
          aria-busy={busy}
          onClick={() => void open()}
          className={buttonClasses({ size: 'sm' })}
        >
          {busy ? busyLabel : label}
        </button>
      </div>
      {error && <FormMessage tone="error">{error}</FormMessage>}
    </div>
  );
}

const ATTEMPTS = 6;
const WAIT_MS = 5000;

/**
 * After Stripe sends the buyer back (`?checkout=success&session_id=cs_…`): asks the server to check that Checkout
 * Session with Stripe (the redirect itself proves nothing), then shows the result. It never changes the plan
 * itself — the server does, from Stripe's answer. Polls for ~30 s while the payment is still processing.
 */
export function CheckoutReturn({
  text,
  planNames,
  errors,
}: {
  text: { confirming: string; active: string; processing: string; notConfirmed: string };
  planNames: Record<PlanId, string>;
  errors: BillingErrorTexts;
}) {
  const { locale } = useI18n();
  const router = useRouter();
  const [result, setResult] = useState<{ tone: 'info' | 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    const url = new URL(window.location.href);
    const sessionId = url.searchParams.get('session_id');
    if (url.searchParams.get('checkout') !== 'success' || !sessionId) return;
    // Keep the session id out of the address bar, history and bookmarks.
    url.searchParams.delete('checkout');
    url.searchParams.delete('session_id');
    window.history.replaceState(window.history.state, '', url);
    // No cleanup: the check runs to the end even if React re-runs this effect (the address bar is clean by then).
    const show = (tone: 'info' | 'success' | 'error', message: string) => setResult({ tone, message });
    void (async () => {
      show('info', text.confirming);
      for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
        if (attempt) await new Promise((resolve) => setTimeout(resolve, WAIT_MS));
        try {
          const { paid, plan } = await billingPost<{ paid: boolean; plan: PlanId }>(
            '/api/billing/reconcile',
            {
              sessionId,
            },
          );
          if (paid) {
            show('success', fmt(text.active, { name: planNames[plan] ?? plan }));
            router.refresh();
            return;
          }
          show('info', text.processing);
        } catch (failure) {
          show('error', billingErrorText(failure, errors, locale));
          return;
        }
      }
      show('info', text.notConfirmed);
    })();
    // Runs once per page load: the session id is read from (and then removed from) the address bar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!result) return null;
  return (
    <div className="mb-4" data-testid="checkout-result">
      <FormMessage tone={result.tone}>{result.message}</FormMessage>
    </div>
  );
}
