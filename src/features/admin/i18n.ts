import 'server-only';
import { getLocale, getWorkspaceText } from '@/i18n/server';
import { localizePath } from '@/i18n/config';
import type { WorkspaceMessages, WorkspaceNamespace } from '@/i18n/messages/en/workspaces';
import { adminFormat, type AdminFormat } from './format';
import { isAdminLocale, type AdminLocale } from './locales';

/** The admin language of this request: the site language when the admin has it, else English. */
export async function getAdminLocale(): Promise<AdminLocale> {
  const locale = await getLocale();
  return isAdminLocale(locale) ? locale : 'en';
}

type AdminNamespace = Extract<WorkspaceNamespace, 'admin' | `admin-${string}`>;

export interface AdminText<N extends AdminNamespace> {
  locale: AdminLocale;
  /** The shared admin strings (shell, roles, table/pager/chart texts). */
  a: WorkspaceMessages['admin'];
  /** The module's own namespace. */
  t: WorkspaceMessages[N];
  /** Numbers, dates, money, durations, countries and plurals in the admin language. */
  f: AdminFormat;
}

/**
 * `const { t, a, f, locale } = await getAdminText('admin-users')` in an admin Server Component: the module's
 * strings in the admin language (English fallback per key), the shared ones and the formatters.
 */
export async function getAdminText<N extends AdminNamespace>(namespace: N): Promise<AdminText<N>> {
  const locale = await getAdminLocale();
  const [a, t] = await Promise.all([getWorkspaceText(locale, 'admin'), getWorkspaceText(locale, namespace)]);
  return { locale, a, t, f: adminFormat(locale, a.ui) };
}

/** The sign-in page in the admin language, coming back to the admin dashboard in that language. */
export async function adminSignInPath(): Promise<string> {
  const locale = await getAdminLocale();
  return localizePath(locale, `/sign-in?next=${encodeURIComponent(localizePath(locale, '/admin'))}`);
}
