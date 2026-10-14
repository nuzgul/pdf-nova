'use client';

import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { withBasePath } from '@/config/base-path';
import { authClient } from './auth-client';
import { authErrorMessage } from './error-messages';
import { FormMessage, TextField } from './fields';

/** Codes after which this challenge cannot continue: the person has to give the password (or the provider) again. */
const CHALLENGE_OVER = new Set([
  'INVALID_TWO_FACTOR_COOKIE',
  'TOO_MANY_ATTEMPTS_REQUEST_NEW_CODE',
  'ACCOUNT_TEMPORARILY_LOCKED',
  'SESSION_LIMIT_REACHED',
]);

/**
 * The second step of signing in: a code from the authenticator app, or a backup code. It comes after a right
 * password (the server then holds a 10-minute, signed, single-use challenge in a cookie) or after a provider
 * such as Google brought the person back. Nothing about the account is shown before this step succeeds.
 */
export function TwoFactorChallenge({
  next,
  onStartOver,
  onSessionLimit,
}: {
  /** Site-relative page to open afterwards (already validated). */
  next: string;
  /** Go back to the first step: the challenge ran out or was used up. */
  onStartOver: (message: string) => void;
  /** The plan's session limit refused the new session: show the "sign one out" panel. */
  onSessionLimit: (message: string) => void;
}) {
  const [backup, setBackup] = useState(false);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const entered = String(new FormData(event.currentTarget).get('code') ?? '');
    setPending(true);
    setError('');
    const { error: failure } = backup
      ? await authClient().twoFactor.verifyBackupCode({ code: entered.trim() })
      : await authClient().twoFactor.verifyTotp({ code: entered.replace(/\s+/g, '') });
    if (!failure) {
      // A full navigation, so the header and every page read the new session from the server.
      window.location.assign(withBasePath(next));
      return;
    }
    setPending(false);
    const message = authErrorMessage(failure, 'Could not check that code. Please try again.');
    if (failure.code === 'SESSION_LIMIT_REACHED') onSessionLimit(message);
    else if (failure.code && CHALLENGE_OVER.has(failure.code)) onStartOver(message);
    else setError(message);
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4" data-testid="two-factor-step">
      <div>
        <h2 className="text-title-md text-on-surface">Two-step verification</h2>
        <p className="text-body-sm text-on-surface-variant">
          {backup
            ? 'Enter one of your backup codes. Each code works once.'
            : 'Open your authenticator app and enter the 6-digit code for PDF NOVA.'}
        </p>
      </div>
      {backup ? (
        <TextField
          key="backup"
          label="Backup code"
          field="code"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          required
          maxLength={32}
          autoFocus
          className="font-mono"
        />
      ) : (
        <TextField
          key="totp"
          label="Authentication code"
          field="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9 ]*"
          maxLength={7}
          required
          autoFocus
          className="font-mono tracking-widest"
        />
      )}
      <FormMessage tone="error">{error}</FormMessage>
      <Button type="submit" block size="lg" disabled={pending}>
        {pending ? 'Checking…' : 'Verify and sign in'}
      </Button>
      <div className="flex flex-col items-center gap-2 text-body-sm">
        <button
          type="button"
          onClick={() => {
            setBackup((value) => !value);
            setError('');
          }}
          className="text-primary underline underline-offset-2"
        >
          {backup ? 'Use my authenticator app instead' : 'Use a backup code instead'}
        </button>
        <button
          type="button"
          onClick={() => onStartOver('')}
          className="text-on-surface-variant underline underline-offset-2"
        >
          Back to sign in
        </button>
      </div>
    </form>
  );
}
