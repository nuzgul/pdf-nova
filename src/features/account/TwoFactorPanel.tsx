'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { accountFetch, authClient } from './auth-client';
import { BackupCodes } from './BackupCodes';
import { authErrorMessage } from './error-messages';
import { FormMessage, PasswordField, TextField } from './fields';
import { QrCode } from './QrCode';

type Step =
  | { kind: 'idle' }
  | { kind: 'password' } // asking for the password to start the set-up
  | { kind: 'scan'; uri: string; secret: string; codes: string[] }
  | { kind: 'codes'; codes: string[] }
  | { kind: 'regenerate' } // asking for the password to make new backup codes
  | { kind: 'disable' }; // asking for the password and a code

/** Groups of four, so a secret typed by hand is easier to read. */
const spaced = (secret: string) => secret.replace(/(.{4})/g, '$1 ').trim();

/**
 * Two-factor sign-in: set up an authenticator app (QR code or key, then a first code), see how many backup
 * codes are left, make new ones, or turn it off (password and a code). All checks happen on the server; this only
 * walks the person through them. Needs a password on the account, so accounts that signed up with a provider add
 * one first (the section above).
 */
export function TwoFactorPanel({
  enabled,
  email,
  hasPassword,
  backupCodesLeft,
}: {
  enabled: boolean;
  email: string;
  hasPassword: boolean;
  backupCodesLeft: number | null;
}) {
  const router = useRouter();
  const [step, setStep] = useState<Step>({ kind: 'idle' });
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<{ tone: 'error' | 'success'; text: string } | null>(null);

  const fail = (text: string) => setMessage({ tone: 'error', text });
  const field = (event: FormEvent<HTMLFormElement>, name: string) =>
    String(new FormData(event.currentTarget).get(name) ?? '');
  const cancel = () => {
    setStep({ kind: 'idle' });
    setMessage(null);
  };

  async function start(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage(null);
    const { data, error } = await authClient().twoFactor.enable({ password: field(event, 'password') });
    setPending(false);
    if (error || !data || !('totpURI' in data)) {
      fail(authErrorMessage(error, 'Could not start the set-up. Please try again.'));
      return;
    }
    const secret = new URL(data.totpURI).searchParams.get('secret') ?? '';
    setStep({ kind: 'scan', uri: data.totpURI, secret, codes: data.backupCodes ?? [] });
  }

  async function confirm(event: FormEvent<HTMLFormElement>, codes: string[]) {
    event.preventDefault();
    setPending(true);
    setMessage(null);
    const { error } = await authClient().twoFactor.verifyTotp({
      code: field(event, 'code').replace(/\s+/g, ''),
    });
    setPending(false);
    if (error) {
      fail(authErrorMessage(error, 'Could not check that code. Please try again.'));
      return;
    }
    // Two-factor is on from here: the backup codes are shown now, once.
    setStep({ kind: 'codes', codes });
    router.refresh();
  }

  async function regenerate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage(null);
    const { data, error } = await authClient().twoFactor.generateBackupCodes({
      password: field(event, 'password'),
    });
    setPending(false);
    if (error || !data?.backupCodes) {
      fail(authErrorMessage(error, 'Could not make new backup codes.'));
      return;
    }
    setStep({ kind: 'codes', codes: data.backupCodes });
    router.refresh();
  }

  async function disable(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage(null);
    try {
      await accountFetch('/api/account/two-factor/disable', {
        method: 'POST',
        body: JSON.stringify({ password: field(event, 'password'), code: field(event, 'code') }),
      });
    } catch (e) {
      setPending(false);
      fail((e as Error).message);
      return;
    }
    setPending(false);
    setStep({ kind: 'idle' });
    setMessage({ tone: 'success', text: 'Two-factor sign-in is off.' });
    router.refresh();
  }

  const heading = (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <p className="text-title-sm text-on-surface">Two-factor sign-in</p>
        <p className="text-body-sm text-on-surface-variant">
          {enabled
            ? 'Signing in also asks for a code from your authenticator app.'
            : 'Ask for a code from an authenticator app each time you sign in.'}
        </p>
      </div>
      <Badge tone={enabled ? 'success' : 'neutral'}>{enabled ? 'On' : 'Off'}</Badge>
    </div>
  );

  return (
    <div
      className="mt-4 flex flex-col gap-4 rounded-xl bg-surface-container-low p-4"
      data-testid="two-factor"
    >
      {heading}

      {step.kind === 'scan' && (
        <form onSubmit={(event) => void confirm(event, step.codes)} className="flex flex-col gap-4">
          <ol className="list-decimal space-y-1 pl-5 text-body-md text-on-surface">
            <li>
              Open an authenticator app (Google Authenticator, Microsoft Authenticator, Aegis, 1Password…).
            </li>
            <li>Scan this code, or enter the key by hand.</li>
            <li>Type the 6-digit code the app shows.</li>
          </ol>
          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
            <QrCode value={step.uri} label="QR code for your authenticator app" />
            <div className="min-w-0">
              <p className="text-label-md text-on-surface">Key for manual entry</p>
              <p
                className="font-mono text-body-md break-all text-on-surface select-all"
                data-testid="totp-key"
              >
                {spaced(step.secret)}
              </p>
              <p className="text-body-sm text-on-surface-variant">Time-based, 6 digits, every 30 seconds.</p>
            </div>
          </div>
          <TextField
            label="6-digit code"
            field="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9 ]*"
            maxLength={7}
            required
            className="max-w-48 font-mono tracking-widest"
          />
          <FormMessage tone={message?.tone ?? 'info'}>{message?.text}</FormMessage>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={pending}>
              {pending ? 'Checking…' : 'Turn on'}
            </Button>
            <Button variant="neutral" onClick={cancel} disabled={pending}>
              Cancel
            </Button>
          </div>
        </form>
      )}

      {step.kind === 'codes' && (
        <BackupCodes
          codes={step.codes}
          email={email}
          onDone={() => {
            setStep({ kind: 'idle' });
            setMessage({ tone: 'success', text: 'Done. Keep your backup codes safe.' });
          }}
        />
      )}

      {(step.kind === 'password' || step.kind === 'regenerate' || step.kind === 'disable') && (
        <form
          onSubmit={(event) =>
            void (step.kind === 'password' ? start : step.kind === 'regenerate' ? regenerate : disable)(event)
          }
          className="flex flex-col gap-4"
        >
          <PasswordField
            label={step.kind === 'password' ? 'Confirm with your password' : 'Your password'}
            field="password"
            autoComplete="current-password"
            required
            maxLength={128}
          />
          {step.kind === 'disable' && (
            <TextField
              label="Authenticator or backup code"
              field="code"
              autoComplete="one-time-code"
              required
              maxLength={32}
              hint="A 6-digit code from your app, or one of your backup codes."
            />
          )}
          <FormMessage tone={message?.tone ?? 'info'}>{message?.text}</FormMessage>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" variant={step.kind === 'disable' ? 'danger' : 'primary'} disabled={pending}>
              {pending
                ? 'Please wait…'
                : step.kind === 'password'
                  ? 'Continue'
                  : step.kind === 'regenerate'
                    ? 'Make new backup codes'
                    : 'Turn off two-factor'}
            </Button>
            <Button variant="neutral" onClick={cancel} disabled={pending}>
              Cancel
            </Button>
          </div>
        </form>
      )}

      {step.kind === 'idle' && (
        <>
          <FormMessage tone={message?.tone ?? 'info'}>{message?.text}</FormMessage>
          {enabled ? (
            <>
              <p className="text-body-sm text-on-surface-variant">
                {backupCodesLeft === null
                  ? 'Backup codes are available.'
                  : backupCodesLeft === 0
                    ? 'You have no backup codes left. Make new ones.'
                    : `You have ${backupCodesLeft} unused backup ${backupCodesLeft === 1 ? 'code' : 'codes'}.`}
              </p>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="tonal" onClick={() => setStep({ kind: 'regenerate' })}>
                  Make new backup codes
                </Button>
                <Button size="sm" variant="neutral" onClick={() => setStep({ kind: 'disable' })}>
                  Turn off…
                </Button>
              </div>
            </>
          ) : hasPassword ? (
            <div>
              <Button size="sm" onClick={() => setStep({ kind: 'password' })}>
                Set up two-factor sign-in
              </Button>
            </div>
          ) : (
            <p className="text-body-sm text-on-surface-variant">
              Add a password above first. Two-factor sign-in needs one, and it also lets you sign in with your
              email.
            </p>
          )}
        </>
      )}
    </div>
  );
}
