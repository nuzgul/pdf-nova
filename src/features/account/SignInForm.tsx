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
import { SessionLimitPanel } from './SessionLimitPanel';

export function SignInForm({
  providers,
  next,
  notice,
  initialError,
  limitReached,
}: {
  providers: readonly SocialProviderId[];
  next: string;
  /** Positive message from the page (e.g. "Password changed. Sign in with the new one."). */
  notice?: string;
  /** Message for a failed social sign-in the server already described (?error=…). */
  initialError?: string;
  /** The server refused a sign-in because of the session limit: show the "sign one out" panel. */
  limitReached?: boolean;
}) {
  const [error, setError] = useState(initialError ?? '');
  const [pending, setPending] = useState(false);
  const [showLimit, setShowLimit] = useState(Boolean(limitReached));

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError('');
    const { data, error: failure } = await authClient().signIn.email({
      email: String(form.get('email') ?? '').trim(),
      password: String(form.get('password') ?? ''),
      callbackURL: withBasePath(next),
    });
    if (!failure) {
      // Better Auth's client already navigates to callbackURL; this is only the fallback. Either way it is
      // a full navigation, so the header and every page read the new session from the server.
      if (!data?.redirect) window.location.assign(withBasePath(next));
      return;
    }
    setPending(false);
    if (failure.code === 'SESSION_LIMIT_REACHED') {
      setShowLimit(true);
      setError(authErrorMessage(failure));
    } else {
      setError(authErrorMessage(failure, 'Could not sign in. Please try again.'));
    }
  }

  return (
    <div className="flex flex-col gap-5">
      {notice && <FormMessage tone="success">{notice}</FormMessage>}
      <ProviderButtons providers={providers} next={next} verb="Continue" onError={setError} />
      {providers.length > 0 && <OrDivider />}
      <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate={false}>
        <TextField label="Email" field="email" type="email" autoComplete="email" required maxLength={254} />
        <PasswordField
          label="Password"
          field="password"
          autoComplete="current-password"
          required
          maxLength={128}
        />
        <FormMessage tone="error">{error}</FormMessage>
        {showLimit && <SessionLimitPanel onFreed={() => setError('')} />}
        <Button type="submit" block size="lg" disabled={pending}>
          {pending ? 'Signing in…' : 'Sign in'}
        </Button>
        <p className="text-center text-body-sm">
          <Link href="/forgot-password" className="text-primary underline underline-offset-2">
            Forgot your password?
          </Link>
        </p>
      </form>
      <ButtonLink href="/tools" variant="tonal" block>
        Continue as guest
      </ButtonLink>
    </div>
  );
}
