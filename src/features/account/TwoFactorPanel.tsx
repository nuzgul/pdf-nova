'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { plural } from '@/i18n/intl';
import { accountFetch, authClient } from './auth-client';
import { BackupCodes } from './BackupCodes';
import { FormMessage, PasswordField, TextField } from './fields';
import { QrCode } from './QrCode';
import { useAccountForms } from './useAccountForms';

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
  const { t, locale, authError, apiError } = useAccountForms();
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
      fail(authError(error, t.twoFactor.startFailed));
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
      fail(authError(error, t.twoFactor.checkFailed));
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
      fail(authError(error, t.twoFactor.backupFailed));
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
      fail(apiError(e));
      return;
    }
    setPending(false);
    setStep({ kind: 'idle' });
    setMessage({ tone: 'success', text: t.twoFactor.disabled });
    router.refresh();
  }

  const heading = (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <p className="text-title-sm text-on-surface">{t.twoFactor.title}</p>
        <p className="text-body-sm text-on-surface-variant">
          {enabled ? t.twoFactor.onDescription : t.twoFactor.offDescription}
        </p>
      </div>
      <Badge tone={enabled ? 'success' : 'neutral'}>{enabled ? t.twoFactor.on : t.twoFactor.off}</Badge>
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
          <ol className="list-decimal space-y-1 ps-5 text-body-md text-on-surface">
            <li>{t.twoFactor.step1}</li>
            <li>{t.twoFactor.step2}</li>
            <li>{t.twoFactor.step3}</li>
          </ol>
          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
            <QrCode value={step.uri} label={t.twoFactor.qrLabel} />
            <div className="min-w-0">
              <p className="text-label-md text-on-surface">{t.twoFactor.keyLabel}</p>
              <p
                dir="ltr"
                className="font-mono text-body-md break-all text-on-surface select-all"
                data-testid="totp-key"
              >
                {spaced(step.secret)}
              </p>
              <p className="text-body-sm text-on-surface-variant">{t.twoFactor.keyHint}</p>
            </div>
          </div>
          <TextField
            label={t.twoFactor.codeLabel}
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
              {pending ? t.common.checking : t.twoFactor.turnOn}
            </Button>
            <Button variant="neutral" onClick={cancel} disabled={pending}>
              {t.common.cancel}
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
            setMessage({ tone: 'success', text: t.twoFactor.done });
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
            label={step.kind === 'password' ? t.common.confirmWithPassword : t.twoFactor.yourPassword}
            field="password"
            autoComplete="current-password"
            required
            maxLength={128}
          />
          {step.kind === 'disable' && (
            <TextField
              label={t.common.authenticatorOrBackupCode}
              field="code"
              autoComplete="one-time-code"
              required
              maxLength={32}
              hint={t.twoFactor.codeHint}
            />
          )}
          <FormMessage tone={message?.tone ?? 'info'}>{message?.text}</FormMessage>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" variant={step.kind === 'disable' ? 'danger' : 'primary'} disabled={pending}>
              {pending
                ? t.twoFactor.wait
                : step.kind === 'password'
                  ? t.twoFactor.continue
                  : step.kind === 'regenerate'
                    ? t.twoFactor.makeBackupCodes
                    : t.twoFactor.turnOff}
            </Button>
            <Button variant="neutral" onClick={cancel} disabled={pending}>
              {t.common.cancel}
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
                  ? t.twoFactor.backupAvailable
                  : backupCodesLeft === 0
                    ? t.twoFactor.noBackupLeft
                    : plural(locale, t.twoFactor.backupLeft, backupCodesLeft)}
              </p>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="tonal" onClick={() => setStep({ kind: 'regenerate' })}>
                  {t.twoFactor.makeBackupCodes}
                </Button>
                <Button size="sm" variant="neutral" onClick={() => setStep({ kind: 'disable' })}>
                  {t.twoFactor.turnOffEllipsis}
                </Button>
              </div>
            </>
          ) : hasPassword ? (
            <div>
              <Button size="sm" onClick={() => setStep({ kind: 'password' })}>
                {t.twoFactor.setUp}
              </Button>
            </div>
          ) : (
            <p className="text-body-sm text-on-surface-variant">{t.twoFactor.needPassword}</p>
          )}
        </>
      )}
    </div>
  );
}
