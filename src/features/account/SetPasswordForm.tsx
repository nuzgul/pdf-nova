'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { fmt } from '@/i18n/format';
import { intlLocale } from '@/i18n/intl';
import { MIN_PASSWORD_LENGTH } from '@/lib/auth/password-problems';
import { accountFetch } from './auth-client';
import { FormMessage, PasswordField } from './fields';
import { useAccountForms } from './useAccountForms';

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
  onAdded,
}: {
  providerNames: string[];
  emailVerified: boolean;
  canSendEmail: boolean;
  /** Told the confirmation: this form is replaced by "change password" once the page refreshes. */
  onAdded: (text: string) => void;
}) {
  const router = useRouter();
  const { t, locale, apiError } = useAccountForms();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<{ tone: 'error' | 'success'; text: string } | null>(null);
  const via = providerNames.length
    ? new Intl.ListFormat(intlLocale(locale), { type: 'conjunction' }).format(providerNames)
    : t.setPassword.viaFallback;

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
      setMessage({ tone: 'error', text: apiError(e) });
      return;
    }
    setPending(false);
    form.reset();
    setMessage({ tone: 'success', text: t.setPassword.added });
    onAdded(t.setPassword.added);
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-body-md text-on-surface-variant">{fmt(t.setPassword.intro, { via })}</p>
      {emailVerified ? (
        <form onSubmit={submit} className="flex flex-col gap-4">
          <PasswordField
            label={t.common.newPassword}
            field="new"
            autoComplete="new-password"
            required
            minLength={MIN_PASSWORD_LENGTH}
            maxLength={128}
            hint={fmt(t.setPassword.passwordHint, { min: MIN_PASSWORD_LENGTH })}
          />
          <FormMessage tone={message?.tone ?? 'info'}>{message?.text}</FormMessage>
          <div>
            <Button type="submit" disabled={pending}>
              {pending ? t.setPassword.pending : t.setPassword.submit}
            </Button>
          </div>
        </form>
      ) : (
        <p className="rounded-xl bg-surface-container px-3 py-2 text-body-sm text-on-surface">
          {canSendEmail ? fmt(t.setPassword.verifyFirst, { resend: t.profile.resend }) : t.setPassword.noMail}
        </p>
      )}
    </div>
  );
}
