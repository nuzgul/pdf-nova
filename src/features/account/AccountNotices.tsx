import { FormMessage } from './fields';

/** Result messages for things that happen via redirects (e.g. connecting a provider that failed). */
export function AccountNotices({ linkError }: { linkError?: string }) {
  if (!linkError) return null;
  return <FormMessage tone="error">{linkError}</FormMessage>;
}
