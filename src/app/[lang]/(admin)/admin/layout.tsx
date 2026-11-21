import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import type { ReactNode } from 'react';
import Link from '@/i18n/Link';
import Image from 'next/image';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { withBasePath } from '@/config/base-path';
import { Icon } from '@/components/icons/Icon';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { AdminLanguageSwitcher } from '@/features/admin/AdminLanguageSwitcher';
import { AdminNav, AdminPage } from '@/features/admin/AdminNav';
import '@/features/admin/admin.css';
import { adminSignInPath, getAdminText } from '@/features/admin/i18n';
import { isAdminLocale } from '@/features/admin/locales';
import { ADMIN_NAV, currentGate } from '@/features/admin/server';
import { NotAvailable } from '@/features/admin/ui';
import { ExcludeThisBrowser } from '@/features/analytics/ExcludeThisBrowser';
import { getWorkspaceMessages } from '@/i18n/server';
import { WorkspaceMessagesProvider } from '@/i18n/workspace';
import { can } from '@/services/admin/rbac';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { a } = await getAdminText('admin');
  return {
    // The root layout's title template appends " | PDF NOVA".
    title: a.meta.title,
    robots: { index: false, follow: false, nocache: true },
  };
}

/**
 * Private admin application (/admin). Never linked from the customer navigation. The gate runs on the server
 * for every request (layout here, and again in each page and API route): signed-out → sign-in, not an admin →
 * access denied, admin without two-factor sign-in → asked to turn it on.
 * Languages: the site language when the admin has it — /admin (en), /fr/admin, /ar/admin (right-to-left);
 * src/proxy.ts sends the other site languages to /admin (src/features/admin/locales.ts).
 */
export default async function AdminLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isAdminLocale(lang)) notFound();
  const [gate, { a }] = await Promise.all([currentGate(), getAdminText('admin')]);
  const frame = (body: ReactNode) => (
    <main id="main" className="mx-auto flex min-h-screen max-w-xl flex-col justify-center gap-4 p-6">
      <BrandLogo height={28} />
      {body}
    </main>
  );
  if (gate.state === 'accounts-off')
    return frame(
      <NotAvailable title={a.gate.accountsOffTitle}>
        <p>{a.gate.accountsOffBody}</p>
      </NotAvailable>,
    );
  // Redirect here too (pages also do): a page's loading.tsx would otherwise stream a 200 before its redirect runs.
  if (gate.state === 'signed-out') redirect(await adminSignInPath());
  if (gate.state === 'denied')
    return frame(
      <NotAvailable title={a.gate.deniedTitle}>
        <p>{a.gate.deniedBody}</p>
        <p>
          <Link href="/" className="text-primary underline">
            {a.gate.backHome}
          </Link>
        </p>
      </NotAvailable>,
    );
  if (gate.state === 'needs-2fa')
    return frame(
      <NotAvailable title={a.gate.needs2faTitle}>
        <p>{a.gate.needs2faBody}</p>
        <p>
          <Link href="/account" className="text-primary underline">
            {a.gate.openSecurity}
          </Link>
        </p>
      </NotAvailable>,
    );

  const { admin } = gate;
  const nav = ADMIN_NAV.filter((item) => can(admin.role, item.permission));
  // Admin client components (AdminActions) get the shared strings and the admin API error texts.
  const messages = await getWorkspaceMessages(lang, [
    'admin',
    'admin-errors',
    'errors.api',
    'admin-billing', // TestCheckout
    'admin-analytics', // analytics/error.tsx
  ]);
  return (
    <WorkspaceMessagesProvider messages={messages}>
      <div className="nova-admin min-h-screen lg:flex lg:gap-2 lg:p-3">
        {/* Owner rule 2026-10-17: an admin's own devices are never counted (docs/ANALYTICS.md). */}
        <ExcludeThisBrowser />
        <aside
          aria-label={a.shell.sidebar}
          className="adm-rail rounded-b-[26px] lg:sticky lg:top-3 lg:flex lg:h-[calc(100dvh-1.5rem)] lg:w-[76px] lg:shrink-0 lg:flex-col lg:rounded-[30px] lg:py-4"
        >
          <div className="flex items-center gap-3 px-4 pt-4 pb-3 lg:justify-center lg:p-0 lg:pb-3">
            <Link
              href="/admin"
              aria-label={a.shell.home}
              className="adm-nav-link flex size-11 shrink-0 items-center justify-center rounded-full bg-white shadow-sm"
            >
              <Image
                src={withBasePath('/images/brand/mark.webp')}
                alt=""
                width={28}
                height={28}
                unoptimized
              />
            </Link>
            <span className="rounded-full bg-[var(--adm-lime)] px-2 py-0.5 text-[0.625rem] font-bold tracking-wider text-[var(--adm-on-lime)] lg:hidden">
              {a.shell.badge}
            </span>
          </div>
          <AdminNav
            items={nav.map((item) => ({
              href: item.href,
              label: a.nav[item.key],
              icon: <Icon name={item.icon} size={20} />,
            }))}
          />
        </aside>
        <div className="min-w-0 flex-1">
          <header className="adm-topbar sticky top-0 z-30 flex min-h-16 flex-wrap items-center justify-between gap-3 bg-surface/75 px-4 py-2 backdrop-blur-xl lg:top-3 lg:mx-2 lg:rounded-full lg:px-5">
            <span className="flex items-center gap-2 text-label-md text-on-surface-variant">
              <span
                className={
                  process.env.NODE_ENV === 'production'
                    ? 'inline-flex items-center gap-1.5 rounded-full bg-error/12 px-2.5 py-1 font-semibold text-error'
                    : 'inline-flex items-center gap-1.5 rounded-full bg-tertiary/12 px-2.5 py-1 font-semibold text-tertiary'
                }
              >
                <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
                {process.env.NODE_ENV === 'production' ? a.shell.production : a.shell.development}
              </span>
              <span className="hidden md:inline">{a.shell.warning}</span>
            </span>
            <span className="flex min-w-0 items-center gap-2 sm:gap-3">
              <AdminLanguageSwitcher label={a.shell.language} />
              <ThemeToggle />
              <span className="flex min-w-0 items-center gap-2">
                <span
                  aria-hidden="true"
                  className="hidden size-9 shrink-0 items-center justify-center rounded-full bg-primary-fixed text-title-sm text-on-primary-fixed uppercase sm:flex"
                >
                  {admin.email.charAt(0)}
                </span>
                <span className="min-w-0 text-end text-label-md sm:text-start">
                  <span className="block truncate text-on-surface">{admin.email}</span>
                  <span className="block text-label-sm text-on-surface-variant">{a.roles[admin.role]}</span>
                </span>
              </span>
              <Link
                href="/account"
                className="inline-flex min-h-9 items-center rounded-full bg-primary px-4 text-label-md text-on-primary transition-opacity hover:opacity-90"
              >
                {a.shell.account}
              </Link>
            </span>
          </header>
          <main id="main" className="mx-auto max-w-[1400px] p-4 lg:px-6 lg:pt-6 lg:pb-10">
            <AdminPage>{children}</AdminPage>
          </main>
        </div>
      </div>
    </WorkspaceMessagesProvider>
  );
}
