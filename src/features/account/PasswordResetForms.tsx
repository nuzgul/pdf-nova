'use client';

import { useState, type FormEvent } from 'react';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Turnstile } from '@/components/ui/Turnstile';
import Link from '@/i18n/Link';
import { fmt } from '@/i18n/format';
import { MIN_PASSWORD_LENGTH } from '@/lib/auth/password-problems';
import { authClient } from './auth-client';
import { FormMessage, PasswordField, TextField } from './fields';
import { useAccountForms } from './useAccountForms';
import { useCaptchaToken } from './useCaptchaToken';

/** Asks for a reset link. The answer is the same whether or not the address has an account. */
export function ForgotPasswordForm({ captchaSiteKey }: { captchaSiteKey: string | null }) {
  const { t, authError, appUrl } = useAccountForms();
  const captcha = useCaptchaToken();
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
      redirectTo: appUrl('/reset-password'),
      fetchOptions: captcha.fetchOptions,
    });
    captcha.renew();
    setPending(false);
    // Only rate limits, the bot check and outages are reported; "no such account" never is.
    if (
      failure &&
      (failure.status === 429 || failure.status >= 500 || failure.code?.startsWith('CAPTCHA_'))
    ) {
      setError(authError(failure, t.reset.sendFailed));
      return;
    }
    setSent(true);
  }

  if (sent) {
    return (
      <div className="flex flex-col gap-4">
        <FormMessage tone="success">{t.reset.sent}</FormMessage>
        <ButtonLink href="/sign-in" variant="tonal" block>
          {t.common.backToSignIn}
        </ButtonLink>
      </div>
    );
  }
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <TextField
        label={t.common.email}
        field="email"
        type="email"
        autoComplete="email"
        required
        maxLength={254}
      />
      <Turnstile
        siteKey={captchaSiteKey}
        action="password_reset"
        onToken={captcha.setToken}
        resetKey={captcha.resetKey}
      />
      <FormMessage tone="error">{error}</FormMessage>
      <Button type="submit" block size="lg" disabled={pending}>
        {pending ? t.reset.sendPending : t.reset.send}
      </Button>
      <p className="text-center text-body-sm">
        <Link href="/sign-in" className="text-primary underline underline-offset-2">
          {t.common.backToSignIn}
        </Link>
      </p>
    </form>
  );
}

/** Sets a new password from the emailed link (the token arrives in the page URL). */
export function ResetPasswordForm({ token }: { token: string }) {
  const { t, authError, appUrl } = useAccountForms();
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
      setError(authError(failure, t.reset.changeFailed));
      return;
    }
    window.location.assign(appUrl('/sign-in?reset=1'));
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <PasswordField
        label={t.common.newPassword}
        field="password"
        autoComplete="new-password"
        required
        minLength={MIN_PASSWORD_LENGTH}
        maxLength={128}
        hint={fmt(t.reset.passwordHint, { min: MIN_PASSWORD_LENGTH })}
      />
      <FormMessage tone="error">{error}</FormMessage>
      <Button type="submit" block size="lg" disabled={pending}>
        {pending ? t.reset.savePending : t.common.changePassword}
      </Button>
    </form>
  );
}
