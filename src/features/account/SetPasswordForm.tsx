'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { accountFetch } from './auth-client';
import { FormMessage, PasswordField } from './fields';

/**
 * For an account that signed up with Google, Microsoft, Apple or Facebook and so has no password: adds one, so
 * the person can also sign in with their email (and use two-factor sign-in, which needs a password). The server
 * applies the usual password rules and wants a recent sign-in and a verified email address; see
 * `setAccountPassword` in src/services/auth/account-security.ts.
 */
export function SetPasswordForm({
  providerNames,
  emailVerified,
  canSendEmail,
}: {
  providerNames: string[];
  emailVerified: boolean;
  canSendEmail: boolean;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<{ tone: 'error' | 'success'; text: string } | null>(null);
  const via = providerNames.join(' and ') || 'a connected account';

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const newPassword = String(new FormData(form).get('new') ?? '');
    setPending(true);
    setMessage(null);
    try {
      await accountFetch('/api/account/password', { method: 'POST', body: JSON.stringify({ newPassword }) });
    } catch (e) {
      setPending(false);
      setMessage({ tone: 'error', text: (e as Error).message });
      return;
    }
    setPending(false);
    form.reset();
    setMessage({ tone: 'success', text: 'Password added. You can now also sign in with your email.' });
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-body-md text-on-surface-variant">
        You sign in with {via}, so this account has no password yet. Add one to also sign in with your email
        address.
      </p>
      {emailVerified ? (
        <form onSubmit={submit} className="flex flex-col gap-4">
          <PasswordField
            label="New password"
            field="new"
            autoComplete="new-password"
            required
            minLength={10}
            maxLength={128}
            hint="At least 10 characters. Avoid common passwords. For your security you need to have signed in within the last 10 minutes."
          />
          <FormMessage tone={message?.tone ?? 'info'}>{message?.text}</FormMessage>
          <div>
            <Button type="submit" disabled={pending}>
              {pending ? 'Adding…' : 'Add password'}
            </Button>
          </div>
        </form>
      ) : (
        <p className="rounded-xl bg-surface-container px-3 py-2 text-body-sm text-on-surface">
          {canSendEmail
            ? 'Verify your email address first (see “Send the verification email again” in your profile), then come back to add a password.'
            : 'Adding a password needs a verified email address, and this site cannot send the verification email yet.'}
        </p>
      )}
    </div>
  );
}
