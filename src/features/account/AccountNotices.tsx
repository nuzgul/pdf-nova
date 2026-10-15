'use client';

import { socialErrorMessage } from './error-messages';
import { FormMessage } from './fields';
import { useAccountForms } from './useAccountForms';

/** Result messages for things that happen via redirects (e.g. connecting a provider that failed). `errorCode` is the page's `?error=`. */
export function AccountNotices({ errorCode }: { errorCode?: string }) {
  const { t, locale } = useAccountForms();
  const linkError = socialErrorMessage(errorCode, t, locale);
  if (!linkError) return null;
  return <FormMessage tone="error">{linkError}</FormMessage>;
}
