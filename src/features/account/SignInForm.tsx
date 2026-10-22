'use client';

import { useState, type FormEvent } from 'react';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Turnstile } from '@/components/ui/Turnstile';
import { withBasePath } from '@/config/base-path';
import Link from '@/i18n/Link';
import type { SocialProviderId } from '@/lib/auth/providers';
import { OrDivider } from './AuthCard';
import { authClient } from './auth-client';
import { socialErrorMessage } from './error-messages';
import { FormMessage, PasswordField, TextField } from './fields';
import { ProviderButtons } from './ProviderButtons';
import { SessionLimitPanel } from './SessionLimitPanel';
import { TwoFactorChallenge } from './TwoFactorChallenge';
import { useAccountForms } from './useAccountForms';
import { useCaptchaToken } from './useCaptchaToken';

export function SignInForm({
  providers,
  next,
  notice,
  initialErrorCode,
  limitReached,
  secondStep,
  captchaSiteKey,
}: {
  providers: readonly SocialProviderId[];
  next: string;
  /** Positive message from the page (e.g. "Password changed. Sign in with the new one."). */
  notice?: string;
  /** The `?error=` code of a failed social sign-in (the message is built here, in the page language). */
  initialErrorCode?: string;
  /** The server refused a sign-in because of the session limit: show the "sign one out" panel. */
  limitReached?: boolean;
  /** A provider sign-in came back and the account has two-factor on: ask for the code straight away. */
  secondStep?: boolean;
  /** Turnstile site key when the bot check is on, else null. Shown only once the server asks for it (failed sign-ins). */
  captchaSiteKey: string | null;
}) {
  const { t, locale, authError } = useAccountForms();
  const [error, setError] = useState(socialErrorMessage(initialErrorCode, t, locale) ?? '');
  const [pending, setPending] = useState(false);
  const [showLimit, setShowLimit] = useState(Boolean(limitReached));
  // The email + password sign-in of an account with two-factor on answers "now the code" instead of a session.
  const [asksForCode, setAsksForCode] = useState(Boolean(secondStep));
  const captcha = useCaptchaToken();
  const [showCaptcha, setShowCaptcha] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError('');
    const { data, error: failure } = await authClient().signIn.email({
      email: String(form.get('email') ?? '').trim(),
      password: String(form.get('password') ?? ''),
      callbackURL: withBasePath(next),
      fetchOptions: captcha.fetchOptions,
    });
    if (showCaptcha) captcha.renew();
    if (!failure && (data as { twoFactorRedirect?: boolean } | null)?.twoFactorRedirect) {
      setPending(false);
      setAsksForCode(true);
      return;
    }
    if (!failure) {
      // Better Auth's client already navigates to callbackURL; this is only the fallback. Either way it is
      // a full navigation, so the header and every page read the new session from the server.
      if (!data?.redirect) window.location.assign(withBasePath(next));
      return;
    }
    setPending(false);
    if (failure.code === 'CAPTCHA_REQUIRED' || failure.code === 'CAPTCHA_FAILED') setShowCaptcha(true);
    if (failure.code === 'SESSION_LIMIT_REACHED') {
      setShowLimit(true);
      setError(authError(failure));
    } else {
      setError(authError(failure, t.signIn.failed));
    }
  }

  if (asksForCode) {
    return (
      <div className="flex flex-col gap-5">
        <TwoFactorChallenge
          next={next}
          onStartOver={(message) => {
            setAsksForCode(false);
            setError(message);
          }}
          onSessionLimit={(message) => {
            setAsksForCode(false);
            setShowLimit(true);
            setError(message);
          }}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {notice && <FormMessage tone="success">{notice}</FormMessage>}
      <ProviderButtons providers={providers} next={next} verb="Continue" onError={setError} />
      {providers.length > 0 && <OrDivider label={t.common.or} />}
      <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate={false}>
        <TextField
          label={t.common.email}
          field="email"
          type="email"
          autoComplete="email"
          required
          maxLength={254}
        />
        <PasswordField
          label={t.common.password}
          field="password"
          autoComplete="current-password"
          required
          maxLength={128}
        />
        {showCaptcha && (
          <Turnstile
            siteKey={captchaSiteKey}
            action="signin"
            onToken={captcha.setToken}
            resetKey={captcha.resetKey}
          />
        )}
        <FormMessage tone="error">{error}</FormMessage>
        {showLimit && <SessionLimitPanel onFreed={() => setError('')} />}
        <Button type="submit" block size="lg" disabled={pending}>
          {pending ? t.signIn.pending : t.signIn.submit}
        </Button>
        <p className="text-center text-body-sm">
          <Link href="/forgot-password" className="text-primary underline underline-offset-2">
            {t.signIn.forgotPassword}
          </Link>
        </p>
      </form>
      <ButtonLink href="/tools" variant="tonal" block>
        {t.common.continueAsGuest}
      </ButtonLink>
    </div>
  );
}
