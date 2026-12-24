'use client';

import { createContext, useContext, type ReactNode } from 'react';
import type { WorkspaceMessages, WorkspaceNamespace } from './messages/en/workspaces';

/**
 * Scoped client strings (src/i18n/messages/<locale>/workspaces/<namespace>.ts): each tool workspace and app
 * page gets only its own namespaces. English ships inside the lazy chunk that uses it (the component imports
 * its English file); other locales are sent by the server page in its own payload (`getWorkspaceMessages`),
 * so no dictionary ever lands in a shared chunk. See docs/I18N.md "Workspace strings".
 */
const ScopedMessages = createContext<Partial<WorkspaceMessages>>({});

/** Set by the server page: `<WorkspaceMessagesProvider messages={await getWorkspaceMessages(locale, [...])}>`. */
export function WorkspaceMessagesProvider({
  messages,
  children,
}: {
  /** Merged translations (undefined on English pages). */
  messages: Partial<WorkspaceMessages> | undefined;
  children: ReactNode;
}) {
  const parent = useContext(ScopedMessages);
  if (!messages) return children;
  return <ScopedMessages.Provider value={{ ...parent, ...messages }}>{children}</ScopedMessages.Provider>;
}

/**
 * A namespace exactly as the page sent it (`undefined` on English pages and for namespaces not sent), for code
 * that has its own English fallback, e.g. `errorText(err, useScopedMessages('errors'), locale)` for errors that
 * carry an English message. Avoids shipping an English dictionary just for a fallback.
 */
export function useScopedMessages<N extends WorkspaceNamespace>(namespace: N): unknown {
  return useContext(ScopedMessages)[namespace];
}

const withEnglish = new WeakMap<object, object>();

/**
 * The strings of one namespace in the page language:
 * `const t = useWorkspaceMessages('merge', en)` with `import en from '@/i18n/messages/en/workspaces/merge'`.
 * Sections the page did not send (see `getWorkspaceMessages`, e.g. `'editor.fonts'`) are English.
 */
export function useWorkspaceMessages<N extends WorkspaceNamespace>(
  namespace: N,
  english: WorkspaceMessages[N],
): WorkspaceMessages[N] {
  const scoped = useContext(ScopedMessages)[namespace];
  if (!scoped) return english;
  let merged = withEnglish.get(scoped);
  if (!merged) {
    merged = { ...english, ...scoped };
    withEnglish.set(scoped, merged);
  }
  return merged as WorkspaceMessages[N];
}
