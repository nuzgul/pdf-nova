'use client';

import { useState } from 'react';
import { withBasePath } from '@/config/base-path';
import { fmt } from '@/i18n/format';
import { SOCIAL_PROVIDERS, type SocialProviderId } from '@/lib/auth/providers';
import { authClient } from './auth-client';
import { ProviderIcon } from './ProviderIcon';
import { useAccountForms } from './useAccountForms';

/**
 * One-click sign-in buttons. Only providers the server has credentials for are passed in, so there
 * are never buttons that cannot work. Clicking asks the server for the provider's sign-in URL and
 * navigates the whole page there (no popup, no embedded script from the provider).
 */
export function ProviderButtons({
  providers,
  next,
  verb,
  onError,
}: {
  providers: readonly SocialProviderId[];
  /** Site-relative page to land on afterwards (already validated). */
  next: string;
  verb: 'Continue' | 'Sign up';
  onError: (message: string) => void;
}) {
  const { t, authError, appUrl } = useAccountForms();
  const [pending, setPending] = useState<SocialProviderId | null>(null);
  const visible = SOCIAL_PROVIDERS.filter((provider) => providers.includes(provider.id));
  if (visible.length === 0) return null;

  async function start(provider: SocialProviderId) {
    setPending(provider);
    onError('');
    const target = withBasePath(next);
    const { error } = await authClient().signIn.social({
      provider,
      callbackURL: target,
      newUserCallbackURL: target,
      errorCallbackURL: appUrl(`/sign-in?next=${encodeURIComponent(next)}`),
    });
    // On success the browser is already navigating away to the provider.
    if (error) {
      setPending(null);
      onError(authError(error, t.providers.failed));
    }
  }

  return (
    <ul className="flex flex-col gap-2" aria-label={t.providers.list}>
      {visible.map(({ id, label }) => (
        <li key={id}>
          <button
            type="button"
            onClick={() => void start(id)}
            disabled={pending !== null}
            className="flex min-h-11 w-full items-center justify-center gap-3 rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-2.5 text-title-sm text-on-surface transition-colors hover:bg-surface-container-low disabled:opacity-60"
          >
            <ProviderIcon id={id} />
            {pending === id
              ? t.common.opening
              : fmt(verb === 'Continue' ? t.providers.continueWith : t.providers.signUpWith, {
                  provider: label,
                })}
          </button>
        </li>
      ))}
    </ul>
  );
}
