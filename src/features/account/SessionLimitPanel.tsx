'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { accountFetch } from './auth-client';
import { FormMessage } from './fields';
import { SessionList, type SessionItem } from './SessionList';

/**
 * Shown on the sign-in page when the plan's session limit (Enterprise: 4) refused a sign-in. The
 * browser holds a 5-minute HttpOnly proof of who just authenticated; with it the person can sign one
 * of their sessions out and then sign in again. See docs/ACCOUNTS.md.
 */
export function SessionLimitPanel({ onFreed }: { onFreed: () => void }) {
  const [sessions, setSessions] = useState<SessionItem[] | null>(null);
  const [limit, setLimit] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [freed, setFreed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    accountFetch<{ limit: number | null; sessions: SessionItem[] }>('/api/account/session-limit')
      .then((result) => {
        if (cancelled) return;
        setSessions(result.sessions);
        setLimit(result.limit);
      })
      .catch((e: Error) => {
        if (!cancelled) setError(e.message);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function revoke(id: string) {
    setBusy(id);
    setError('');
    try {
      await accountFetch('/api/account/session-limit', { method: 'DELETE', body: JSON.stringify({ id }) });
      setFreed(true);
      setSessions((current) => current?.filter((session) => session.id !== id) ?? null);
      onFreed();
    } catch (e) {
      setError((e as Error).message);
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
        You already have {limit ?? 'the maximum number of'} active sessions
      </h2>
      <p className="text-body-sm text-on-surface-variant">
        Your plan allows {limit ?? 'a limited number of'} devices at once. Sign one out to continue.
      </p>
      <FormMessage tone="error">{error}</FormMessage>
      {freed ? (
        <FormMessage tone="success">Signed out. Now sign in again.</FormMessage>
      ) : sessions === null ? (
        !error && <p className="text-body-sm text-on-surface-variant">Loading your sessions…</p>
      ) : (
        <SessionList
          sessions={sessions}
          renderAction={(session) => (
            <Button
              size="sm"
              variant="neutral"
              disabled={busy !== null}
              onClick={() => void revoke(session.id)}
              aria-label={`Sign out ${session.device}`}
            >
              {busy === session.id ? 'Signing out…' : 'Sign out'}
            </Button>
          )}
        />
      )}
    </section>
  );
}
