'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { Button, ButtonLink } from '@/components/ui/Button';
import { withBasePath } from '@/config/base-path';
import { authClient } from './auth-client';
import { authErrorMessage } from './error-messages';
import { FormMessage, PasswordField, TextField } from './fields';

/** Asks for a reset link. The answer is the same whether or not the address has an account. */
export function ForgotPasswordForm() {
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get('email') ?? '').trim();
    setPending(true);
    setError('');
    const { error: failure } = await authClient().requestPasswordReset({
      email,
      redirectTo: withBasePath('/reset-password'),
    });
    setPending(false);
    // Only rate limits and outages are reported; "no such account" never is.
    if (failure && (failure.status === 429 || failure.status >= 500)) {
      setError(authErrorMessage(failure, 'Could not send the email. Please try again later.'));
      return;
    }
    setSent(true);
  }

  if (sent) {
    return (
      <div className="flex flex-col gap-4">
        <FormMessage tone="success">
          If an account exists for that address, we have sent a link to reset the password. It works for one
          hour.
        </FormMessage>
        <ButtonLink href="/sign-in" variant="tonal" block>
          Back to sign in
        </ButtonLink>
      </div>
    );
  }
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <TextField label="Email" field="email" type="email" autoComplete="email" required maxLength={254} />
      <FormMessage tone="error">{error}</FormMessage>
      <Button type="submit" block size="lg" disabled={pending}>
        {pending ? 'Sending…' : 'Send reset link'}
      </Button>
      <p className="text-center text-body-sm">
        <Link href="/sign-in" className="text-primary underline underline-offset-2">
          Back to sign in
        </Link>
      </p>
    </form>
  );
}

/** Sets a new password from the emailed link (the token arrives in the page URL). */
export function ResetPasswordForm({ token }: { token: string }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const newPassword = String(new FormData(event.currentTarget).get('password') ?? '');
    setPending(true);
    setError('');
    const { error: failure } = await authClient().resetPassword({ newPassword, token });
    if (failure) {
      setPending(false);
      setError(authErrorMessage(failure, 'Could not change the password. Please request a new link.'));
      return;
    }
    window.location.assign(withBasePath('/sign-in?reset=1'));
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <PasswordField
        label="New password"
        field="password"
        autoComplete="new-password"
        required
        minLength={10}
        maxLength={128}
        hint="At least 10 characters. You will be signed out everywhere else."
      />
      <FormMessage tone="error">{error}</FormMessage>
      <Button type="submit" block size="lg" disabled={pending}>
        {pending ? 'Saving…' : 'Change password'}
      </Button>
    </form>
  );
}
