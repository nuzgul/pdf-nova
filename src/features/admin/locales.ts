import type { Locale } from '@/i18n/config';

/**
 * Languages of the admin dashboard (client-safe). The admin follows the site language: /admin (English),
 * /fr/admin, /ar/admin (right-to-left). Other site languages have no admin translation: src/proxy.ts sends
 * /es|de|it/admin… to the English /admin… (307, query kept). See docs/I18N.md "Admin dashboard".
 */
export const ADMIN_LOCALES = ['en', 'fr', 'ar'] as const satisfies readonly Locale[];
export type AdminLocale = (typeof ADMIN_LOCALES)[number];

export function isAdminLocale(value: unknown): value is AdminLocale {
  return (ADMIN_LOCALES as readonly unknown[]).includes(value);
}

/** Workspace namespaces (src/i18n/messages/<locale>/workspaces/admin*.ts) only exist in the admin languages. */
export const isAdminNamespace = (namespace: string) =>
  namespace === 'admin' || namespace.startsWith('admin-');
