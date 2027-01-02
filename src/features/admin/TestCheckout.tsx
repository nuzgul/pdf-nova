'use client';

import { useState } from 'react';
import { withBasePath } from '@/config/base-path';
import { fmt } from '@/i18n/format';
import { useI18n } from '@/i18n/client';
import { useWorkspaceMessages } from '@/i18n/workspace';
import en from '@/i18n/messages/en/workspaces/admin-billing';

/**
 * Sandbox checkout for admins (Stripe TEST mode only): opens the real Stripe-hosted Checkout for the admin's own
 * account, so the whole flow — payment, webhook, plan activation, refund — can be verified on the live site with
 * Stripe test cards (4242 4242 4242 4242). The server refuses this for non-admins and in live mode it is the
 * normal public checkout.
 */
export function TestCheckout({ products }: { products: { key: string; label: string }[] }) {
  const t = useWorkspaceMessages('admin-billing', en).sandbox;
  const { locale } = useI18n();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  async function start(product: string) {
    setBusy(product);
    setError(null);
    try {
      const res = await fetch(withBasePath('/api/billing/checkout'), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ product, locale }),
      });
      const data = (await res.json()) as { url?: string; error?: { message?: string } };
      if (res.ok && data.url) {
        window.location.assign(data.url);
        return;
      }
      setError(data.error?.message ?? fmt(t.failed, { status: res.status }));
    } catch {
      setError(t.network);
    }
    setBusy(null);
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      {products.map((p) => (
        <button
          key={p.key}
          type="button"
          disabled={busy !== null}
          onClick={() => void start(p.key)}
          className="rounded-lg border border-outline-variant px-3 py-1.5 text-label-md hover:bg-surface-container disabled:opacity-50"
        >
          {busy === p.key ? t.opening : p.label}
        </button>
      ))}
      {error && (
        <span role="alert" className="text-body-sm text-error">
          {error}
        </span>
      )}
    </div>
  );
}
