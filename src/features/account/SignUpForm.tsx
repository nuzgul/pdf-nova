'use client';

import { useState, type FormEvent } from 'react';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Turnstile } from '@/components/ui/Turnstile';
import Link from '@/i18n/Link';
import { fmt } from '@/i18n/format';
import { fmtNodes } from '@/i18n/nodes';
import { MIN_PASSWORD_LENGTH } from '@/lib/auth/password-problems';
import type { SocialProviderId } from '@/lib/auth/providers';
import { OrDivider } from './AuthCard';
import { authClient } from './auth-client';
import { FormMessage, PasswordField, TextField } from './fields';
import { ProviderButtons } from './ProviderButtons';
import { useAccountForms } from './useAccountForms';
import { useCaptchaToken } from './useCaptchaToken';

export function SignUpForm({
  providers,
  next,
  canSendEmail,
  captchaSiteKey,
}: {
  providers: readonly SocialProviderId[];
  next: string;
  /** Mail is configured: new accounts must confirm their address before the first sign-in. */
  canSendEmail: boolean;
  /** Turnstile site key when the bot check is on (every sign-up needs it), else null. */
  captchaSiteKey: string | null;
}) {
  const { t, authError, appUrl } = useAccountForms();
  const captcha = useCaptchaToken();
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
      // The link in the confirmation mail keeps where the person was going (a plan they chose, for example).
      callbackURL: appUrl(`/sign-in?verified=1&next=${encodeURIComponent(next)}`),
      fetchOptions: captcha.fetchOptions,
    });
    captcha.renew();
    if (failure) {
      setPending(false);
      setError(authError(failure, t.signUp.failed));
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
            <FormMessage tone="success">{fmt(t.signUp.checkInbox, { email: submittedEmail })}</FormMessage>
            <p className="text-body-sm text-on-surface-variant">{t.signUp.checkInboxNext}</p>
          </>
        ) : (
          <>
            <FormMessage tone="success">{fmt(t.signUp.thanks, { email: submittedEmail })}</FormMessage>
            <p className="text-body-sm text-on-surface-variant">{t.signUp.thanksNext}</p>
          </>
        )}
        <ButtonLink href={`/sign-in?next=${encodeURIComponent(next)}`} variant="tonal" block>
          {t.signUp.goToSignIn}
        </ButtonLink>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <ProviderButtons providers={providers} next={next} verb="Sign up" onError={setError} />
      {providers.length > 0 && <OrDivider label={t.common.or} />}
      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        <TextField label={t.common.name} field="name" autoComplete="name" required maxLength={100} />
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
          autoComplete="new-password"
          required
          minLength={MIN_PASSWORD_LENGTH}
          maxLength={128}
          hint={fmt(t.signUp.passwordHint, { min: MIN_PASSWORD_LENGTH })}
        />
        <Turnstile
          siteKey={captchaSiteKey}
          action="signup"
          onToken={captcha.setToken}
          resetKey={captcha.resetKey}
        />
        <FormMessage tone="error">{error}</FormMessage>
        {!canSendEmail && <FormMessage tone="info">{t.signUp.noEmail}</FormMessage>}
        <Button type="submit" block size="lg" disabled={pending}>
          {pending ? t.signUp.pending : t.signUp.submit}
        </Button>
        <p className="text-center text-body-sm text-on-surface-variant">
          {fmtNodes(t.signUp.legal, {
            terms: (
              <Link href="/terms" className="text-primary underline underline-offset-2">
                {t.signUp.terms}
              </Link>
            ),
            privacy: (
              <Link href="/privacy" className="text-primary underline underline-offset-2">
                {t.signUp.privacy}
              </Link>
            ),
          })}
        </p>
      </form>
      <ButtonLink href="/tools" variant="tonal" block>
        {t.common.continueAsGuest}
      </ButtonLink>
    </div>
  );
}
