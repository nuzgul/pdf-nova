'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { Button, ButtonLink } from '@/components/ui/Button';
import { withBasePath } from '@/config/base-path';
import type { SocialProviderId } from '@/lib/auth/providers';
import { OrDivider } from './AuthCard';
import { authClient } from './auth-client';
import { authErrorMessage } from './error-messages';
import { FormMessage, PasswordField, TextField } from './fields';
import { ProviderButtons } from './ProviderButtons';

export function SignUpForm({
  providers,
  next,
  canSendEmail,
}: {
  providers: readonly SocialProviderId[];
  next: string;
  /** Mail is configured: new accounts must confirm their address before the first sign-in. */
  canSendEmail: boolean;
}) {
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get('email') ?? '').trim();
    setPending(true);
    setError('');
    const { error: failure } = await authClient().signUp.email({
      name: String(form.get('name') ?? '').trim(),
      email,
      password: String(form.get('password') ?? ''),
      callbackURL: withBasePath('/sign-in?verified=1'),
    });
    if (failure) {
      setPending(false);
      setError(authErrorMessage(failure, 'Could not create the account. Please try again.'));
      return;
    }
    // Sign-up never signs anyone in, and answers the same whether or not the address already has an account
    // (so nobody can use this form to find out). The person signs in next, with mail or without.
    setPending(false);
    setSubmittedEmail(email);
  }

  if (submittedEmail) {
    return (
      <div className="flex flex-col gap-4">
        {canSendEmail ? (
          <>
            <FormMessage tone="success">
              Check your inbox. If {submittedEmail} can receive mail, a confirmation link is on its way.
            </FormMessage>
            <p className="text-body-sm text-on-surface-variant">
              Open the link to finish setting up your account, then sign in. The link works for 24 hours.
            </p>
          </>
        ) : (
          <>
            <FormMessage tone="success">
              Thanks. Now sign in with {submittedEmail} and your password to continue.
            </FormMessage>
            <p className="text-body-sm text-on-surface-variant">
              If you already had an account with this address, use the password you set back then.
            </p>
          </>
        )}
        <ButtonLink href={`/sign-in?next=${encodeURIComponent(next)}`} variant="tonal" block>
          Go to sign in
        </ButtonLink>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <ProviderButtons providers={providers} next={next} verb="Sign up" onError={setError} />
      {providers.length > 0 && <OrDivider />}
      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        <TextField label="Name" field="name" autoComplete="name" required maxLength={100} />
        <TextField label="Email" field="email" type="email" autoComplete="email" required maxLength={254} />
        <PasswordField
          label="Password"
          field="password"
          autoComplete="new-password"
          required
          minLength={10}
          maxLength={128}
          hint="At least 10 characters. Avoid common passwords. A short sentence works well."
        />
        <FormMessage tone="error">{error}</FormMessage>
        {!canSendEmail && (
          <FormMessage tone="info">
            This site cannot send email yet, so your address will show as not verified.
          </FormMessage>
        )}
        <Button type="submit" block size="lg" disabled={pending}>
          {pending ? 'Creating account…' : 'Create account'}
        </Button>
        <p className="text-center text-body-sm text-on-surface-variant">
          By creating an account you accept the{' '}
          <Link href="/terms" className="text-primary underline underline-offset-2">
            Terms of Use
          </Link>{' '}
          and the{' '}
          <Link href="/privacy" className="text-primary underline underline-offset-2">
            Privacy Policy
          </Link>
          . Creating an account does not upload any documents.
        </p>
      </form>
      <ButtonLink href="/tools" variant="tonal" block>
        Continue as guest
      </ButtonLink>
    </div>
  );
}
