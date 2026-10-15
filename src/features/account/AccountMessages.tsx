import type { ReactNode } from 'react';
import { getLocale, getWorkspaceMessages } from '@/i18n/server';
import { WorkspaceMessagesProvider } from '@/i18n/workspace';

/**
 * Gives the account forms below it their strings in the page language: the `account-forms` namespace and the
 * `errors` namespace (server error keys). English pages send nothing extra. Wrap every page that renders
 * `src/features/account` client components.
 */
export async function AccountMessages({ children }: { children: ReactNode }) {
  const messages = await getWorkspaceMessages(await getLocale(), ['account-forms', 'errors.api']);
  return <WorkspaceMessagesProvider messages={messages}>{children}</WorkspaceMessagesProvider>;
}
