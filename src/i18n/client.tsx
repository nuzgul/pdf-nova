'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { DEFAULT_LOCALE, localizePath, type Locale } from './config';
import enClient from './messages/en/client';
import type { ClientMessages } from './messages/en';

interface I18nValue {
  locale: Locale;
  /** The `client` namespace only — the strings client components need (English unless a provider says otherwise). */
  m: ClientMessages;
}

const I18nContext = createContext<I18nValue>({ locale: DEFAULT_LOCALE, m: enClient });

/**
 * Gives client components their locale and the `client` dictionary namespace. Set once in the root layout;
 * English pages pass no messages (the English strings ship with the components anyway), other locales pass
 * the merged namespace from the server. Phase-2 workspace strings should be passed per tool page, not here.
 */
export function I18nProvider({
  locale,
  messages,
  children,
}: {
  locale: Locale;
  messages?: ClientMessages;
  children: ReactNode;
}) {
  return <I18nContext.Provider value={{ locale, m: messages ?? enClient }}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  return useContext(I18nContext);
}

/** `href` in the current locale, for router.push and other hand-built navigation. */
export function useLocalePath(): (href: string) => string {
  const { locale } = useI18n();
  return (href) => localizePath(locale, href);
}
