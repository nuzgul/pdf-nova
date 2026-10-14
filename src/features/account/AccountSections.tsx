'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState, type FormEvent } from 'react';
import { ic_delete, ic_devices, ic_link, ic_person, ic_shield_lock } from '@/components/icons/paths';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ACCOUNT_CHANGED_EVENT } from '@/components/layout/AccountMenu';
import { withBasePath } from '@/config/base-path';
import { initialsOf } from '@/lib/auth/initials';
import { SOCIAL_PROVIDERS, providerLabel, type SocialProviderId } from '@/lib/auth/providers';
import { accountFetch, authClient } from './auth-client';
import { Card } from './Card';
import { authErrorMessage } from './error-messages';
import { FormMessage, PasswordField, TextField } from './fields';
import { SessionList, type SessionItem } from './SessionList';
import { SetPasswordForm } from './SetPasswordForm';
import { TwoFactorPanel } from './TwoFactorPanel';

function notifyHeader() {
  window.dispatchEvent(new Event(ACCOUNT_CHANGED_EVENT));
}

/** Name (editable), email with its verification state, and the initials avatar. */
export function ProfileSection({
  name,
  email,
  emailVerified,
  canSendEmail,
}: {
  name: string;
  email: string;
  emailVerified: boolean;
  canSendEmail: boolean;
}) {
  const router = useRouter();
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
      setMessage({ tone: 'error', text: authErrorMessage(error, 'Could not save your name.') });
      return;
    }
    setMessage({ tone: 'success', text: 'Saved.' });
    notifyHeader();
    router.refresh();
  }

  async function resend() {
    setMessage(null);
    const { error } = await authClient().sendVerificationEmail({
      email,
      callbackURL: withBasePath('/account'),
    });
    setMessage(
      error
        ? { tone: 'error', text: authErrorMessage(error, 'Could not send the email.') }
        : { tone: 'success', text: 'Verification email sent. Check your inbox.' },
    );
  }

  return (
    <Card id="profile" title="Profile" description="How you appear in PDF NOVA." icon={ic_person}>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        <span
          aria-hidden="true"
          className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-primary text-headline-sm text-on-primary"
        >
          {initialsOf(name, email)}
        </span>
        <form onSubmit={save} className="flex min-w-0 flex-1 flex-col gap-4">
          <TextField
            label="Name"
            field="name"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            autoComplete="name"
            required
            maxLength={100}
          />
          <div className="flex flex-col gap-1">
            <p className="text-label-md text-on-surface">Email</p>
            <p className="flex flex-wrap items-center gap-2 text-body-md text-on-surface">
              <span className="break-all">{email}</span>
              {emailVerified ? (
                <Badge tone="success">Verified</Badge>
              ) : (
                <Badge tone="warning">Not verified</Badge>
              )}
            </p>
            {!emailVerified &&
              (canSendEmail ? (
                <button
                  type="button"
                  onClick={() => void resend()}
                  className="w-fit text-body-sm text-primary underline underline-offset-2"
                >
                  Send the verification email again
                </button>
              ) : (
                <p className="text-body-sm text-on-surface-variant">
                  Email verification is not available yet because this site cannot send email.
                </p>
              ))}
          </div>
          <FormMessage tone={message?.tone ?? 'info'}>{message?.text}</FormMessage>
          <div>
            <Button type="submit" disabled={pending || value.trim() === name || value.trim() === ''}>
              {pending ? 'Saving…' : 'Save name'}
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
      callbackURL: withBasePath('/account'),
      errorCallbackURL: withBasePath('/account'),
    });
    if (failure) {
      setBusy(null);
      setError(authErrorMessage(failure, 'Could not connect that account.'));
    }
  }

  async function disconnect(method: ConnectedMethod) {
    setBusy(method.id);
    setError('');
    const { error: failure } = await authClient().unlinkAccount({ accountId: method.id });
    setBusy(null);
    if (failure) {
      setError(authErrorMessage(failure, 'Could not disconnect that account.'));
      return;
    }
    router.refresh();
  }

  return (
    <Card
      id="sign-in-methods"
      title="Sign-in methods"
      description="Ways you can sign in to this account."
      icon={ic_link}
    >
      <ul className="flex flex-col gap-2">
        {methods.map((method) => (
          <li
            key={method.id}
            className="flex flex-wrap items-center gap-3 rounded-xl bg-surface-container-low p-3"
          >
            <span className="min-w-0 flex-1 text-title-sm text-on-surface">
              {providerLabel(method.providerId)}
            </span>
            {method.providerId === 'credential' ? (
              <Badge tone="neutral">Password</Badge>
            ) : (
              <Button
                size="sm"
                variant="neutral"
                disabled={busy !== null || methods.length <= 1}
                title={methods.length <= 1 ? 'This is your only way to sign in' : undefined}
                onClick={() => void disconnect(method)}
                aria-label={`Disconnect ${providerLabel(method.providerId)}`}
              >
                {busy === method.id ? 'Disconnecting…' : 'Disconnect'}
              </Button>
            )}
          </li>
        ))}
      </ul>
      {connectable.length > 0 && (
        <div className="mt-4 flex flex-col gap-2">
          <p className="text-label-md text-on-surface">Connect another account</p>
          <div className="flex flex-wrap gap-2">
            {connectable.map(({ id, label }) => (
              <Button
                key={id}
                size="sm"
                variant="tonal"
                disabled={busy !== null}
                onClick={() => void connect(id)}
              >
                {busy === id ? 'Opening…' : label}
              </Button>
            ))}
          </div>
          <p className="text-body-sm text-on-surface-variant">
            Only an account with the same verified email address can be connected.
          </p>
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
      setError((e as Error).message);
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
      setError(authErrorMessage(failure, 'Could not sign out the other devices.'));
      return;
    }
    router.refresh();
  }

  return (
    <Card
      id="sessions"
      title="Active sessions"
      description="Browsers and devices that are signed in to your account."
      icon={ic_devices}
    >
      <SessionList
        sessions={sessions}
        renderAction={(session) =>
          session.current ? null : (
            <Button
              size="sm"
              variant="neutral"
              disabled={busy !== null}
              onClick={() => void revoke(session.id)}
              aria-label={`Sign out ${session.device}`}
            >
              {busy === session.id ? 'Signing out…' : 'Sign out'}
            </Button>
          )
        }
      />
      <div className="mt-3 flex flex-col gap-3">
        <FormMessage tone="error">{error}</FormMessage>
        {others.length > 0 && (
          <div>
            <Button variant="tonal" size="sm" disabled={busy !== null} onClick={() => void revokeAllOthers()}>
              {busy === 'all' ? 'Signing out…' : 'Sign out all other devices'}
            </Button>
          </div>
        )}
        <p className="text-body-sm text-on-surface-variant">“Last active” is updated about once a day.</p>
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
  const [pending, setPending] = useState(false);
  const [revokeOthers, setRevokeOthers] = useState(true);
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
      revokeOtherSessions: revokeOthers,
    });
    setPending(false);
    if (error) {
      setMessage({ tone: 'error', text: authErrorMessage(error, 'Could not change the password.') });
      return;
    }
    formRef.current?.reset();
    setMessage({ tone: 'success', text: 'Password changed.' });
    router.refresh();
  }

  return (
    <Card id="security" title="Security" description="Password and sign-in protection." icon={ic_shield_lock}>
      {hasPassword ? (
        <form ref={formRef} onSubmit={change} className="flex flex-col gap-4">
          <PasswordField label="Current password" field="current" autoComplete="current-password" required />
          <PasswordField
            label="New password"
            field="new"
            autoComplete="new-password"
            required
            minLength={10}
            maxLength={128}
            hint="At least 10 characters. Avoid common passwords."
          />
          <label className="flex items-center gap-2 text-body-md text-on-surface">
            <input
              type="checkbox"
              checked={revokeOthers}
              onChange={(event) => setRevokeOthers(event.target.checked)}
            />
            Sign out my other devices
          </label>
          <FormMessage tone={message?.tone ?? 'info'}>{message?.text}</FormMessage>
          <div>
            <Button type="submit" disabled={pending}>
              {pending ? 'Changing…' : 'Change password'}
            </Button>
          </div>
        </form>
      ) : (
        <SetPasswordForm
          providerNames={providerNames}
          emailVerified={emailVerified}
          canSendEmail={canSendEmail}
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
  const [pending, setPending] = useState(false);
  async function signOut() {
    setPending(true);
    await authClient().signOut();
    window.location.assign(withBasePath('/'));
  }
  return (
    <Button variant="neutral" block disabled={pending} onClick={() => void signOut()}>
      {pending ? 'Signing out…' : 'Sign out'}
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
      setError((e as Error).message);
      return;
    }
    window.location.assign(withBasePath('/'));
  }

  return (
    <Card
      id="delete"
      title="Delete account"
      description="Permanently removes your account, sign-in methods and sessions. This cannot be undone."
      icon={ic_delete}
    >
      <Button
        variant="danger"
        onClick={() => {
          setError('');
          dialogRef.current?.showModal();
        }}
      >
        Delete my account…
      </Button>
      <dialog
        ref={dialogRef}
        aria-labelledby="delete-dialog-heading"
        className="m-auto w-[min(28rem,92vw)] rounded-2xl bg-surface-container-lowest p-0 text-on-surface shadow-2xl backdrop:bg-on-surface/40"
      >
        <form onSubmit={remove} className="flex flex-col gap-4 p-5">
          <h2 id="delete-dialog-heading" className="text-headline-sm">
            Delete this account?
          </h2>
          <p className="text-body-md text-on-surface-variant">
            This permanently deletes the account for <strong className="break-all">{email}</strong>. You will
            be signed out everywhere. Files in your browser are not affected.
          </p>
          {hasPassword ? (
            <PasswordField
              label="Confirm with your password"
              field="password"
              autoComplete="current-password"
              required
            />
          ) : (
            <p className="text-body-sm text-on-surface-variant">
              You signed in without a password. For your security this only works if you signed in within the
              last 10 minutes.
            </p>
          )}
          {twoFactorEnabled && (
            <TextField
              label="Authenticator or backup code"
              field="code"
              autoComplete="one-time-code"
              required
              maxLength={32}
              hint="Two-factor sign-in is on: a 6-digit code from your app, or one of your backup codes."
            />
          )}
          <FormMessage tone="error">{error}</FormMessage>
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="neutral" onClick={() => dialogRef.current?.close()} disabled={pending}>
              Cancel
            </Button>
            <Button type="submit" variant="danger" disabled={pending}>
              {pending ? 'Deleting…' : 'Delete account'}
            </Button>
          </div>
        </form>
      </dialog>
    </Card>
  );
}
