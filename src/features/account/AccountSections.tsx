'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState, type FormEvent } from 'react';
import { ic_delete, ic_devices, ic_link, ic_person, ic_shield_lock } from '@/components/icons/paths';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Turnstile } from '@/components/ui/Turnstile';
import { ACCOUNT_CHANGED_EVENT } from '@/components/layout/AccountMenu';
import { fmt } from '@/i18n/format';
import { fmtNodes } from '@/i18n/nodes';
import { initialsOf } from '@/lib/auth/initials';
import { MIN_PASSWORD_LENGTH } from '@/lib/auth/password-problems';
import { SOCIAL_PROVIDERS, providerLabel, type SocialProviderId } from '@/lib/auth/providers';
import { accountFetch, authClient } from './auth-client';
import { Card } from './Card';
import { FormMessage, PasswordField, TextField } from './fields';
import { deviceLabel } from '@/lib/auth/devices';
import { SessionList, type SessionItem } from './SessionList';
import { SetPasswordForm } from './SetPasswordForm';
import { TwoFactorPanel } from './TwoFactorPanel';
import { useAccountForms } from './useAccountForms';
import { useCaptchaToken } from './useCaptchaToken';

function notifyHeader() {
  window.dispatchEvent(new Event(ACCOUNT_CHANGED_EVENT));
}

/** Name (editable), email with its verification state, and the initials avatar. */
export function ProfileSection({
  name,
  email,
  emailVerified,
  canSendEmail,
  captchaSiteKey,
}: {
  name: string;
  email: string;
  emailVerified: boolean;
  canSendEmail: boolean;
  /** Turnstile site key when the bot check is on (resending the verification mail needs it), else null. */
  captchaSiteKey: string | null;
}) {
  const router = useRouter();
  const { t, authError, appUrl } = useAccountForms();
  const captcha = useCaptchaToken();
  const [value, setValue] = useState(name);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<{ tone: 'error' | 'success'; text: string } | null>(null);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage(null);
    const { error } = await authClient().updateUser({ name: value.trim() });
    setPending(false);
    if (error) {
      setMessage({ tone: 'error', text: authError(error, t.profile.saveFailed) });
      return;
    }
    setMessage({ tone: 'success', text: t.profile.saved });
    notifyHeader();
    router.refresh();
  }

  async function resend() {
    setMessage(null);
    const { error } = await authClient().sendVerificationEmail({
      email,
      callbackURL: appUrl('/account'),
      fetchOptions: captcha.fetchOptions,
    });
    captcha.renew();
    setMessage(
      error
        ? { tone: 'error', text: authError(error, t.profile.resendFailed) }
        : { tone: 'success', text: t.profile.resent },
    );
  }

  return (
    <Card id="profile" title={t.profile.title} description={t.profile.description} icon={ic_person}>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        <span
          aria-hidden="true"
          className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-primary text-headline-sm text-on-primary"
        >
          {initialsOf(name, email)}
        </span>
        <form onSubmit={save} className="flex min-w-0 flex-1 flex-col gap-4">
          <TextField
            label={t.common.name}
            field="name"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            autoComplete="name"
            required
            maxLength={100}
          />
          <div className="flex flex-col gap-1">
            <p className="text-label-md text-on-surface">{t.common.email}</p>
            <p className="flex flex-wrap items-center gap-2 text-body-md text-on-surface">
              <span dir="ltr" className="break-all">
                {email}
              </span>
              {emailVerified ? (
                <Badge tone="success">{t.profile.verified}</Badge>
              ) : (
                <Badge tone="warning">{t.profile.notVerified}</Badge>
              )}
            </p>
            {!emailVerified &&
              (canSendEmail ? (
                <>
                  <Turnstile
                    siteKey={captchaSiteKey}
                    action="verify_email"
                    onToken={captcha.setToken}
                    resetKey={captcha.resetKey}
                  />
                  <button
                    type="button"
                    onClick={() => void resend()}
                    className="w-fit text-body-sm text-primary underline underline-offset-2"
                  >
                    {t.profile.resend}
                  </button>
                </>
              ) : (
                <p className="text-body-sm text-on-surface-variant">{t.profile.noMail}</p>
              ))}
          </div>
          <FormMessage tone={message?.tone ?? 'info'}>{message?.text}</FormMessage>
          <div>
            <Button type="submit" disabled={pending || value.trim() === name || value.trim() === ''}>
              {pending ? t.profile.saving : t.profile.save}
            </Button>
          </div>
        </form>
      </div>
    </Card>
  );
}

export interface ConnectedMethod {
  /** Better Auth's id for this sign-in method row (not the provider's own user id). */
  id: string;
  providerId: string;
}

/** Sign-in methods: password and connected providers; connect another or disconnect (never the last one). */
export function SignInMethodsSection({
  methods,
  available,
}: {
  methods: ConnectedMethod[];
  /** Providers the server has credentials for. */
  available: readonly SocialProviderId[];
}) {
  const router = useRouter();
  const { t, authError, appUrl } = useAccountForms();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const connectable = SOCIAL_PROVIDERS.filter(
    (provider) => available.includes(provider.id) && !methods.some((m) => m.providerId === provider.id),
  );

  async function connect(provider: SocialProviderId) {
    setBusy(provider);
    setError('');
    const { error: failure } = await authClient().linkSocial({
      provider,
      callbackURL: appUrl('/account'),
      errorCallbackURL: appUrl('/account'),
    });
    if (failure) {
      setBusy(null);
      setError(authError(failure, t.methods.connectFailed));
    }
  }

  async function disconnect(method: ConnectedMethod) {
    setBusy(method.id);
    setError('');
    const { error: failure } = await authClient().unlinkAccount({ accountId: method.id });
    setBusy(null);
    if (failure) {
      setError(authError(failure, t.methods.disconnectFailed));
      return;
    }
    router.refresh();
  }

  return (
    <Card id="sign-in-methods" title={t.methods.title} description={t.methods.description} icon={ic_link}>
      <ul className="flex flex-col gap-2">
        {methods.map((method) => {
          const label =
            method.providerId === 'credential' ? t.methods.emailPassword : providerLabel(method.providerId);
          return (
            <li
              key={method.id}
              className="flex flex-wrap items-center gap-3 rounded-xl bg-surface-container-low p-3"
            >
              <span className="min-w-0 flex-1 text-title-sm text-on-surface">{label}</span>
              {method.providerId === 'credential' ? (
                <Badge tone="neutral">{t.methods.passwordBadge}</Badge>
              ) : (
                <Button
                  size="sm"
                  variant="neutral"
                  disabled={busy !== null || methods.length <= 1}
                  title={methods.length <= 1 ? t.methods.onlyOne : undefined}
                  onClick={() => void disconnect(method)}
                  aria-label={fmt(t.methods.disconnectLabel, { provider: label })}
                >
                  {busy === method.id ? t.methods.disconnecting : t.methods.disconnect}
                </Button>
              )}
            </li>
          );
        })}
      </ul>
      {connectable.length > 0 && (
        <div className="mt-4 flex flex-col gap-2">
          <p className="text-label-md text-on-surface">{t.methods.connectAnother}</p>
          <div className="flex flex-wrap gap-2">
            {connectable.map(({ id, label }) => (
              <Button
                key={id}
                size="sm"
                variant="tonal"
                disabled={busy !== null}
                onClick={() => void connect(id)}
              >
                {busy === id ? t.common.opening : label}
              </Button>
            ))}
          </div>
          <p className="text-body-sm text-on-surface-variant">{t.methods.sameEmail}</p>
        </div>
      )}
      <div className="mt-3">
        <FormMessage tone="error">{error}</FormMessage>
      </div>
    </Card>
  );
}

/** Where you are signed in, with sign-out for each other device. */
export function SessionsSection({ sessions }: { sessions: SessionItem[] }) {
  const router = useRouter();
  const { t, authError, apiError } = useAccountForms();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const others = sessions.filter((session) => !session.current);

  async function revoke(id: string) {
    setBusy(id);
    setError('');
    try {
      await accountFetch('/api/account/sessions', { method: 'DELETE', body: JSON.stringify({ id }) });
      router.refresh();
    } catch (e) {
      setError(apiError(e));
    } finally {
      setBusy(null);
    }
  }

  async function revokeAllOthers() {
    setBusy('all');
    setError('');
    const { error: failure } = await authClient().revokeOtherSessions();
    setBusy(null);
    if (failure) {
      setError(authError(failure, t.sessions.signOutOthersFailed));
      return;
    }
    router.refresh();
  }

  return (
    <Card id="sessions" title={t.sessions.title} description={t.sessions.description} icon={ic_devices}>
      <SessionList
        sessions={sessions}
        renderAction={(session) =>
          session.current ? null : (
            <Button
              size="sm"
              variant="neutral"
              disabled={busy !== null}
              onClick={() => void revoke(session.id)}
              aria-label={fmt(t.sessions.signOutDevice, { device: deviceLabel(session.device, t) })}
            >
              {busy === session.id ? t.common.signingOut : t.common.signOut}
            </Button>
          )
        }
      />
      <div className="mt-3 flex flex-col gap-3">
        <FormMessage tone="error">{error}</FormMessage>
        {others.length > 0 && (
          <div>
            <Button variant="tonal" size="sm" disabled={busy !== null} onClick={() => void revokeAllOthers()}>
              {busy === 'all' ? t.common.signingOut : t.sessions.signOutOthers}
            </Button>
          </div>
        )}
        <p className="text-body-sm text-on-surface-variant">{t.sessions.updateNote}</p>
      </div>
    </Card>
  );
}

/** Change password (or add one to a provider-only account) and two-factor sign-in. */
export function SecuritySection({
  hasPassword,
  canSendEmail,
  providerNames,
  email,
  emailVerified,
  twoFactorEnabled,
  backupCodesLeft,
}: {
  hasPassword: boolean;
  canSendEmail: boolean;
  providerNames: string[];
  email: string;
  emailVerified: boolean;
  twoFactorEnabled: boolean;
  /** How many unused backup codes remain (null when unknown). Never the codes themselves. */
  backupCodesLeft: number | null;
}) {
  const router = useRouter();
  const { t, authError } = useAccountForms();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<{ tone: 'error' | 'success'; text: string } | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  async function change(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setMessage(null);
    const { error } = await authClient().changePassword({
      currentPassword: String(form.get('current') ?? ''),
      newPassword: String(form.get('new') ?? ''),
      // The server signs the other devices out in any case.
      revokeOtherSessions: true,
    });
    setPending(false);
    if (error) {
      setMessage({ tone: 'error', text: authError(error, t.security.changeFailed) });
      return;
    }
    formRef.current?.reset();
    setMessage({ tone: 'success', text: t.security.changed });
    router.refresh();
  }

  return (
    <Card id="security" title={t.security.title} description={t.security.description} icon={ic_shield_lock}>
      {hasPassword ? (
        <form ref={formRef} onSubmit={change} className="flex flex-col gap-4">
          <PasswordField
            label={t.common.currentPassword}
            field="current"
            autoComplete="current-password"
            required
          />
          <PasswordField
            label={t.common.newPassword}
            field="new"
            autoComplete="new-password"
            required
            minLength={MIN_PASSWORD_LENGTH}
            maxLength={128}
            hint={fmt(t.security.passwordHint, { min: MIN_PASSWORD_LENGTH })}
          />
          <p className="text-body-sm text-on-surface-variant">{t.security.othersSignedOut}</p>
          <FormMessage tone={message?.tone ?? 'info'}>{message?.text}</FormMessage>
          <div>
            <Button type="submit" disabled={pending}>
              {pending ? t.security.changing : t.common.changePassword}
            </Button>
          </div>
        </form>
      ) : (
        <SetPasswordForm
          providerNames={providerNames}
          emailVerified={emailVerified}
          canSendEmail={canSendEmail}
          onAdded={(text) => setMessage({ tone: 'success', text })}
        />
      )}
      <TwoFactorPanel
        enabled={twoFactorEnabled}
        email={email}
        hasPassword={hasPassword}
        backupCodesLeft={backupCodesLeft}
      />
    </Card>
  );
}

/** Sign out of this browser. */
export function SignOutButton() {
  const { t, appUrl } = useAccountForms();
  const [pending, setPending] = useState(false);
  async function signOut() {
    setPending(true);
    await authClient().signOut();
    window.location.assign(appUrl('/'));
  }
  return (
    <Button variant="neutral" block disabled={pending} onClick={() => void signOut()}>
      {pending ? t.common.signingOut : t.common.signOut}
    </Button>
  );
}

/** Permanent deletion, behind a confirmation dialog that asks for the password when there is one, and a code when two-factor is on. */
export function DeleteAccountSection({
  hasPassword,
  email,
  twoFactorEnabled,
}: {
  hasPassword: boolean;
  email: string;
  /** Two-factor sign-in is on: deleting also asks for a code. */
  twoFactorEnabled: boolean;
}) {
  const { t, apiError, appUrl } = useAccountForms();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  async function remove(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError('');
    try {
      // The server checks the password and, with two-factor on, a code too (/api/account/delete).
      await accountFetch('/api/account/delete', {
        method: 'POST',
        body: JSON.stringify({
          ...(hasPassword ? { password: String(form.get('password') ?? '') } : {}),
          ...(twoFactorEnabled ? { code: String(form.get('code') ?? '') } : {}),
        }),
      });
    } catch (e) {
      setPending(false);
      setError(apiError(e));
      return;
    }
    window.location.assign(appUrl('/'));
  }

  return (
    <Card
      id="delete"
      title={t.deleteAccount.title}
      description={t.deleteAccount.description}
      icon={ic_delete}
    >
      <Button
        variant="danger"
        onClick={() => {
          setError('');
          dialogRef.current?.showModal();
        }}
      >
        {t.deleteAccount.open}
      </Button>
      <dialog
        ref={dialogRef}
        aria-labelledby="delete-dialog-heading"
        className="motion-pop m-auto w-[min(28rem,92vw)] rounded-2xl bg-surface-container-lowest p-0 text-on-surface shadow-2xl backdrop:bg-on-surface/40"
      >
        <form onSubmit={remove} className="flex flex-col gap-4 p-5">
          <h2 id="delete-dialog-heading" className="text-headline-sm">
            {t.deleteAccount.dialogTitle}
          </h2>
          <p className="text-body-md text-on-surface-variant">
            {fmtNodes(t.deleteAccount.warning, {
              email: (
                <strong dir="ltr" className="break-all">
                  {email}
                </strong>
              ),
            })}
          </p>
          {hasPassword ? (
            <PasswordField
              label={t.common.confirmWithPassword}
              field="password"
              autoComplete="current-password"
              required
            />
          ) : (
            <p className="text-body-sm text-on-surface-variant">{t.deleteAccount.noPassword}</p>
          )}
          {twoFactorEnabled && (
            <TextField
              label={t.common.authenticatorOrBackupCode}
              field="code"
              autoComplete="one-time-code"
              required
              maxLength={32}
              hint={t.deleteAccount.codeHint}
            />
          )}
          <FormMessage tone="error">{error}</FormMessage>
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="neutral" onClick={() => dialogRef.current?.close()} disabled={pending}>
              {t.common.cancel}
            </Button>
            <Button type="submit" variant="danger" disabled={pending}>
              {pending ? t.deleteAccount.deleting : t.deleteAccount.confirm}
            </Button>
          </div>
        </form>
      </dialog>
    </Card>
  );
}
