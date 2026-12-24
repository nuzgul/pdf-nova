'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { fmt } from '@/i18n/format';
import { plural } from '@/i18n/intl';
import { accountFetch } from './auth-client';
import { FormMessage } from './fields';
import { deviceLabel } from '@/lib/auth/devices';
import { SessionList, type SessionItem } from './SessionList';
import { useAccountForms } from './useAccountForms';

/**
 * Shown on the sign-in page when the plan's session limit (Enterprise: 4) refused a sign-in. The
 * browser holds a 5-minute HttpOnly proof of who just authenticated; with it the person can sign one
 * of their sessions out and then sign in again. See docs/ACCOUNTS.md.
 */
export function SessionLimitPanel({ onFreed }: { onFreed: () => void }) {
  const { t, locale, apiError } = useAccountForms();
  const [sessions, setSessions] = useState<SessionItem[] | null>(null);
  const [limit, setLimit] = useState<number | null>(null);
  const [failure, setFailure] = useState<unknown>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [freed, setFreed] = useState(false);
  const error = failure ? apiError(failure) : '';

  useEffect(() => {
    let cancelled = false;
    accountFetch<{ limit: number | null; sessions: SessionItem[] }>('/api/account/session-limit')
      .then((result) => {
        if (cancelled) return;
        setSessions(result.sessions);
        setLimit(result.limit);
      })
      .catch((e: unknown) => {
        if (!cancelled) setFailure(e);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function revoke(id: string) {
    setBusy(id);
    setFailure(null);
    try {
      await accountFetch('/api/account/session-limit', { method: 'DELETE', body: JSON.stringify({ id }) });
      setFreed(true);
      setSessions((current) => current?.filter((session) => session.id !== id) ?? null);
      onFreed();
    } catch (e) {
      setFailure(e);
    } finally {
      setBusy(null);
    }
  }

  return (
    <section
      aria-labelledby="limit-heading"
      className="flex flex-col gap-3 rounded-xl border border-outline-variant bg-surface-container-low p-4"
    >
      <h2 id="limit-heading" className="text-title-md text-on-surface">
        {limit === null ? t.sessionLimit.titleUnknown : plural(locale, t.sessionLimit.title, limit)}
      </h2>
      <p className="text-body-sm text-on-surface-variant">
        {limit === null ? t.sessionLimit.introUnknown : plural(locale, t.sessionLimit.intro, limit)}
      </p>
      <FormMessage tone="error">{error}</FormMessage>
      {freed ? (
        <FormMessage tone="success">{t.sessionLimit.freed}</FormMessage>
      ) : sessions === null ? (
        !error && <p className="text-body-sm text-on-surface-variant">{t.sessionLimit.loading}</p>
      ) : (
        <SessionList
          sessions={sessions}
          renderAction={(session) => (
            <Button
              size="sm"
              variant="neutral"
              disabled={busy !== null}
              onClick={() => void revoke(session.id)}
              aria-label={fmt(t.sessions.signOutDevice, { device: deviceLabel(session.device, t) })}
            >
              {busy === session.id ? t.common.signingOut : t.common.signOut}
            </Button>
          )}
        />
      )}
    </section>
  );
}
