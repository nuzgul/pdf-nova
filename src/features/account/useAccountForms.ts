'use client';

import { useI18n, useLocalePath } from '@/i18n/client';
import en from '@/i18n/messages/en/workspaces/account-forms';
import { useScopedMessages, useWorkspaceMessages } from '@/i18n/workspace';
import { withBasePath } from '@/config/base-path';
import { accountErrorText, authErrorMessage, type AuthApiError } from './error-messages';

/**
 * What every account form needs: its strings (`account-forms`), the page language, the text of an error from the
 * Better Auth client (`authError`) or from our /api/account routes (`apiError`), and `appUrl` for the URLs handed
 * to Better Auth or `window.location` (`/sign-in` → `/pdf-nova/fr/sign-in`: language prefix, then base path).
 */
export function useAccountForms() {
  const { locale } = useI18n();
  const t = useWorkspaceMessages('account-forms', en);
  // Server errors carry their English message: only the page's translation is needed.
  const errors = useScopedMessages('errors');
  const localePath = useLocalePath();
  return {
    t,
    locale,
    authError: (error: AuthApiError | null | undefined, fallback?: string) =>
      authErrorMessage(error, t, locale, fallback),
    apiError: (error: unknown) => accountErrorText(error, t, errors, locale),
    appUrl: (href: string) => withBasePath(localePath(href)),
  };
}
